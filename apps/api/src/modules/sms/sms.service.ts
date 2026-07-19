import { BadRequestException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  MessageChannel,
  MessageDirection,
  MessageSenderType,
  MessageStatus,
  Prisma,
  SmsDirection,
  SmsStatus
} from "@prisma/client";
import twilio, { Twilio } from "twilio";
import { PrismaService } from "../../prisma/prisma.service";
import { SendSmsDto } from "./dto/send-sms.dto";
import { TwilioInboundWebhookDto } from "./dto/twilio-inbound-webhook.dto";
import { TwilioStatusWebhookDto } from "./dto/twilio-status-webhook.dto";
import { SmsRateLimitService } from "./sms-rate-limit.service";
import { AuthenticatedAgent, TwilioSendResult } from "./types/sms.types";

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly client: Twilio;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly rateLimit: SmsRateLimitService
  ) {
    const accountSid = this.config.getOrThrow<string>("TWILIO_ACCOUNT_SID");
    const authToken = this.config.getOrThrow<string>("TWILIO_AUTH_TOKEN");
    this.client = twilio(accountSid, authToken);
  }

  async sendOutboundSms(actor: AuthenticatedAgent, dto: SendSmsDto & { conversationId: string }) {
    this.rateLimit.assertAllowed(`sms:business:${actor.businessId}`, 120, 60_000);
    this.rateLimit.assertAllowed(`sms:agent:${actor.id}`, 30, 60_000);

    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: dto.conversationId,
        businessId: actor.businessId,
        deletedAt: null
      },
      include: {
        business: true,
        customer: true
      }
    });

    if (!conversation) {
      throw new NotFoundException("Conversation not found");
    }

    if (!conversation.customer.phoneNumber) {
      throw new BadRequestException("Customer phone number is required before SMS handoff");
    }

    const toNumber = conversation.customer.phoneNumber;
    const fromNumber = conversation.business.twilioPhoneNumber;
    const messagingServiceSid = conversation.business.twilioMessagingServiceSid;

    if (!fromNumber && !messagingServiceSid) {
      throw new BadRequestException("Business is missing Twilio sender configuration");
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          businessId: actor.businessId,
          conversationId: conversation.id,
          customerId: conversation.customerId,
          agentId: dto.agentId,
          clientMessageId: dto.clientMessageId,
          senderType: MessageSenderType.AGENT,
          channel: MessageChannel.SMS,
          direction: MessageDirection.OUTBOUND,
          status: MessageStatus.QUEUED,
          body: dto.body
        }
      });

      const smsLog = await tx.smsLog.create({
        data: {
          businessId: actor.businessId,
          conversationId: conversation.id,
          customerId: conversation.customerId,
          agentId: dto.agentId,
          messageId: message.id,
          direction: SmsDirection.OUTBOUND,
          status: SmsStatus.QUEUED,
          fromNumber: fromNumber ?? messagingServiceSid ?? "messaging-service",
          toNumber,
          body: dto.body
        }
      });

      await tx.conversation.update({
        where: { id: conversation.id },
        data: {
          lastMessageAt: new Date(),
          lastMessageText: dto.body,
          customerUnreadCount: { increment: 1 }
        }
      });

      return { message, smsLog };
    });

    try {
      const result = await this.sendViaTwilio({
        body: dto.body,
        to: toNumber,
        from: fromNumber ?? undefined,
        messagingServiceSid: messagingServiceSid ?? undefined
      });

      const updated = await this.prisma.$transaction(async (tx) => {
        const smsLog = await tx.smsLog.update({
          where: { id: created.smsLog.id },
          data: {
            status: this.mapTwilioInitialStatus(result.status),
            providerSid: result.sid,
            segments: result.numSegments ? Number(result.numSegments) : undefined,
            price: result.price ? result.price : undefined,
            currency: result.priceUnit ?? undefined,
            providerPayload: result,
            sentAt: new Date()
          }
        });

        const message = await tx.message.update({
          where: { id: created.message.id },
          data: {
            status: MessageStatus.SENT
          }
        });

        return { message, smsLog };
      });

      this.logger.log(`Sent SMS ${updated.smsLog.providerSid} for conversation ${conversation.id}`);
      return updated;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown Twilio send failure";
      await this.markOutboundFailure(created.smsLog.id, created.message.id, message);
      this.logger.error(`Outbound SMS failed for conversation ${conversation.id}: ${message}`);
      throw new BadRequestException("SMS provider rejected the message");
    }
  }

  async handleInboundWebhook(dto: TwilioInboundWebhookDto) {
    const existing = await this.prisma.smsLog.findUnique({
      where: { providerSid: dto.MessageSid }
    });

    if (existing) {
      return { duplicate: true, smsLogId: existing.id };
    }

    const business = await this.prisma.business.findFirst({
      where: {
        twilioPhoneNumber: dto.To,
        deletedAt: null
      }
    });

    if (!business) {
      this.logger.warn(`Inbound SMS to unmapped number ${dto.To} from ${dto.From}`);
      return { ignored: true };
    }

    const customer = await this.prisma.customer.upsert({
      where: {
        id: await this.findCustomerIdByPhone(business.id, dto.From)
      },
      update: {
        phoneNumber: dto.From,
        updatedAt: new Date()
      },
      create: {
        businessId: business.id,
        phoneNumber: dto.From
      }
    });

    const conversation =
      (await this.prisma.conversation.findFirst({
        where: {
          businessId: business.id,
          customerId: customer.id,
          status: { in: ["OPEN", "PENDING"] },
          deletedAt: null
        },
        orderBy: { lastMessageAt: "desc" }
      })) ??
      (await this.prisma.conversation.create({
        data: {
          businessId: business.id,
          customerId: customer.id,
          status: "OPEN"
        }
      }));

    const result = await this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          businessId: business.id,
          conversationId: conversation.id,
          customerId: customer.id,
          senderType: MessageSenderType.CUSTOMER,
          channel: MessageChannel.SMS,
          direction: MessageDirection.INBOUND,
          status: MessageStatus.DELIVERED,
          body: dto.Body,
          deliveredAt: new Date()
        }
      });

      const smsLog = await tx.smsLog.create({
        data: {
          businessId: business.id,
          conversationId: conversation.id,
          customerId: customer.id,
          messageId: message.id,
          direction: SmsDirection.INBOUND,
          status: SmsStatus.RECEIVED,
          fromNumber: dto.From,
          toNumber: dto.To,
          body: dto.Body,
          providerSid: dto.MessageSid,
          segments: dto.NumSegments ? Number(dto.NumSegments) : undefined,
          providerPayload: dto as unknown as Prisma.InputJsonValue,
          receivedAt: new Date()
        }
      });

      await tx.conversation.update({
        where: { id: conversation.id },
        data: {
          lastMessageAt: new Date(),
          lastMessageText: dto.Body,
          agentUnreadCount: { increment: 1 }
        }
      });

      return { message, smsLog };
    });

    this.logger.log(`Received inbound SMS ${dto.MessageSid} for conversation ${conversation.id}`);
    return result;
  }

  async handleStatusWebhook(dto: TwilioStatusWebhookDto) {
    const smsLog = await this.prisma.smsLog.findUnique({
      where: { providerSid: dto.MessageSid },
      include: { message: true }
    });

    if (!smsLog) {
      this.logger.warn(`Status callback for unknown Twilio SID ${dto.MessageSid}`);
      return { ignored: true };
    }

    const mappedSmsStatus = this.mapTwilioCallbackStatus(dto.MessageStatus);
    const mappedMessageStatus = this.mapMessageStatus(mappedSmsStatus);

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedSmsLog = await tx.smsLog.update({
        where: { id: smsLog.id },
        data: {
          status: mappedSmsStatus,
          errorCode: dto.ErrorCode,
          errorMessage: dto.ErrorMessage,
          providerPayload: dto as unknown as Prisma.InputJsonValue,
          deliveredAt: mappedSmsStatus === SmsStatus.DELIVERED ? new Date() : smsLog.deliveredAt
        }
      });

      const updatedMessage = smsLog.messageId
        ? await tx.message.update({
            where: { id: smsLog.messageId },
            data: {
              status: mappedMessageStatus,
              deliveredAt: mappedMessageStatus === MessageStatus.DELIVERED ? new Date() : smsLog.message?.deliveredAt
            }
          })
        : null;

      if (mappedSmsStatus === SmsStatus.FAILED || mappedSmsStatus === SmsStatus.UNDELIVERED) {
        await tx.smsRetryJob.create({
          data: {
            businessId: smsLog.businessId,
            smsLogId: smsLog.id,
            nextRunAt: this.nextRetryAt(0),
            lastError: dto.ErrorMessage ?? dto.ErrorCode ?? `Twilio status ${dto.MessageStatus}`
          }
        });
      }

      return { smsLog: updatedSmsLog, message: updatedMessage };
    });

    this.logger.log(`Updated SMS ${dto.MessageSid} to ${dto.MessageStatus}`);
    return updated;
  }

  async processDueRetries(limit = 25) {
    const jobs = await this.prisma.smsRetryJob.findMany({
      where: {
        status: "PENDING",
        nextRunAt: { lte: new Date() }
      },
      include: { smsLog: true, business: true },
      orderBy: { nextRunAt: "asc" },
      take: limit
    });

    for (const job of jobs) {
      await this.prisma.smsRetryJob.update({
        where: { id: job.id },
        data: { status: "PROCESSING" }
      });

      try {
        if (!job.smsLog.body) {
          throw new Error("Cannot retry SMS without body");
        }

        const result = await this.sendViaTwilio({
          body: job.smsLog.body,
          to: job.smsLog.toNumber,
          from: job.business.twilioPhoneNumber ?? undefined,
          messagingServiceSid: job.business.twilioMessagingServiceSid ?? undefined
        });

        await this.prisma.$transaction([
          this.prisma.smsLog.update({
            where: { id: job.smsLogId },
            data: {
              status: this.mapTwilioInitialStatus(result.status),
              providerSid: result.sid,
              providerPayload: result,
              sentAt: new Date(),
              errorCode: null,
              errorMessage: null
            }
          }),
          this.prisma.smsRetryJob.update({
            where: { id: job.id },
            data: {
              status: "SUCCEEDED",
              attempts: { increment: 1 }
            }
          })
        ]);
      } catch (error) {
        const attempts = job.attempts + 1;
        const lastError = error instanceof Error ? error.message : "Unknown retry failure";
        await this.prisma.smsRetryJob.update({
          where: { id: job.id },
          data: {
            status: attempts >= job.maxAttempts ? "FAILED" : "PENDING",
            attempts,
            nextRunAt: this.nextRetryAt(attempts),
            lastError
          }
        });
      }
    }

    return { processed: jobs.length };
  }

  private async sendViaTwilio(input: {
    body: string;
    to: string;
    from?: string;
    messagingServiceSid?: string;
  }): Promise<TwilioSendResult> {
    const statusCallback = this.config.get<string>("TWILIO_STATUS_CALLBACK_URL");
    const message = await this.client.messages.create({
      body: input.body,
      to: input.to,
      from: input.messagingServiceSid ? undefined : input.from,
      messagingServiceSid: input.messagingServiceSid,
      statusCallback
    });

    return {
      sid: message.sid,
      status: message.status,
      numSegments: message.numSegments,
      price: message.price,
      priceUnit: message.priceUnit
    };
  }

  private async markOutboundFailure(smsLogId: string, messageId: string, errorMessage: string) {
    await this.prisma.$transaction([
      this.prisma.smsLog.update({
        where: { id: smsLogId },
        data: {
          status: SmsStatus.FAILED,
          errorMessage
        }
      }),
      this.prisma.message.update({
        where: { id: messageId },
        data: {
          status: MessageStatus.FAILED
        }
      }),
      this.prisma.smsRetryJob.create({
        data: {
          businessId: (await this.prisma.smsLog.findUniqueOrThrow({ where: { id: smsLogId } })).businessId,
          smsLogId,
          nextRunAt: this.nextRetryAt(0),
          lastError: errorMessage
        }
      })
    ]);
  }

  private async findCustomerIdByPhone(businessId: string, phoneNumber: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        businessId,
        phoneNumber,
        deletedAt: null
      },
      select: { id: true }
    });

    return customer?.id ?? "__create_new_customer__";
  }

  private mapTwilioInitialStatus(status: string): SmsStatus {
    if (status === "queued" || status === "accepted") return SmsStatus.QUEUED;
    if (status === "sending") return SmsStatus.SENDING;
    if (status === "sent") return SmsStatus.SENT;
    if (status === "delivered") return SmsStatus.DELIVERED;
    if (status === "failed") return SmsStatus.FAILED;
    if (status === "undelivered") return SmsStatus.UNDELIVERED;
    return SmsStatus.QUEUED;
  }

  private mapTwilioCallbackStatus(status: string): SmsStatus {
    return this.mapTwilioInitialStatus(status);
  }

  private mapMessageStatus(status: SmsStatus): MessageStatus {
    if (status === SmsStatus.DELIVERED) return MessageStatus.DELIVERED;
    if (status === SmsStatus.FAILED || status === SmsStatus.UNDELIVERED) return MessageStatus.FAILED;
    if (status === SmsStatus.SENT || status === SmsStatus.SENDING || status === SmsStatus.QUEUED) return MessageStatus.SENT;
    return MessageStatus.SENT;
  }

  private nextRetryAt(attempt: number) {
    const delaySeconds = Math.min(60 * 30, 2 ** attempt * 30);
    return new Date(Date.now() + delaySeconds * 1000);
  }
}
