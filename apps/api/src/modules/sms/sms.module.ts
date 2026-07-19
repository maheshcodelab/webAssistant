import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { PrismaModule } from "../../prisma/prisma.module";
import { SmsController } from "./sms.controller";
import { SmsRateLimitService } from "./sms-rate-limit.service";
import { SmsRetryProcessor } from "./sms-retry.processor";
import { SmsService } from "./sms.service";
import { TwilioSignatureGuard } from "./twilio-signature.guard";

@Module({
  imports: [ConfigModule, ScheduleModule.forRoot(), PrismaModule],
  controllers: [SmsController],
  providers: [SmsService, SmsRateLimitService, SmsRetryProcessor, TwilioSignatureGuard],
  exports: [SmsService]
})
export class SmsModule {}
