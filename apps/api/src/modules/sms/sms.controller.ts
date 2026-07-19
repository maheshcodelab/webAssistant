import { Body, Controller, Header, Param, Post, UseGuards } from "@nestjs/common";
import { SendSmsDto } from "./dto/send-sms.dto";
import { TwilioInboundWebhookDto } from "./dto/twilio-inbound-webhook.dto";
import { TwilioStatusWebhookDto } from "./dto/twilio-status-webhook.dto";
import { CurrentAgent } from "./current-agent.decorator";
import { SmsService } from "./sms.service";
import { TwilioSignatureGuard } from "./twilio-signature.guard";
import { AuthenticatedAgent } from "./types/sms.types";

@Controller("api/v1")
export class SmsController {
  constructor(private readonly smsService: SmsService) {}

  @Post("conversations/:conversationId/sms")
  async sendSms(
    @CurrentAgent() agent: AuthenticatedAgent,
    @Param("conversationId") conversationId: string,
    @Body() dto: SendSmsDto
  ) {
    return this.smsService.sendOutboundSms(agent, { ...dto, conversationId });
  }

  @Post("webhooks/twilio/inbound-sms")
  @UseGuards(TwilioSignatureGuard)
  @Header("Content-Type", "text/xml")
  async inboundSms(@Body() dto: TwilioInboundWebhookDto) {
    await this.smsService.handleInboundWebhook(dto);
    return "<Response></Response>";
  }

  @Post("webhooks/twilio/status-callback")
  @UseGuards(TwilioSignatureGuard)
  async statusCallback(@Body() dto: TwilioStatusWebhookDto) {
    return this.smsService.handleStatusWebhook(dto);
  }
}
