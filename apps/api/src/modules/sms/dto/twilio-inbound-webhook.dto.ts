import { IsOptional, IsString } from "class-validator";

export class TwilioInboundWebhookDto {
  @IsString()
  MessageSid!: string;

  @IsOptional()
  @IsString()
  SmsSid?: string;

  @IsString()
  AccountSid!: string;

  @IsString()
  From!: string;

  @IsString()
  To!: string;

  @IsString()
  Body!: string;

  @IsOptional()
  @IsString()
  NumSegments?: string;
}
