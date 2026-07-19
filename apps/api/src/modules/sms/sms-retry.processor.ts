import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { SmsService } from "./sms.service";

@Injectable()
export class SmsRetryProcessor {
  private readonly logger = new Logger(SmsRetryProcessor.name);

  constructor(private readonly smsService: SmsService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async processRetries() {
    const result = await this.smsService.processDueRetries();

    if (result.processed > 0) {
      this.logger.log(`Processed ${result.processed} SMS retry jobs`);
    }
  }
}
