import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class SendSmsDto {
  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsString()
  agentId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1600)
  body!: string;

  @IsOptional()
  @IsString()
  clientMessageId?: string;
}
