import { IsOptional, IsString } from "class-validator";

export class TwilioStatusWebhookDto {
  @IsString()
  MessageSid!: string;

  @IsString()
  MessageStatus!: string;

  @IsOptional()
  @IsString()
  ErrorCode?: string;

  @IsOptional()
  @IsString()
  ErrorMessage?: string;

  @IsOptional()
  @IsString()
  SmsSid?: string;

  @IsOptional()
  @IsString()
  To?: string;

  @IsOptional()
  @IsString()
  From?: string;
}
