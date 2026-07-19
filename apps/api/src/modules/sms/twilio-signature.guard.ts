import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import twilio from "twilio";

type WebhookRequest = {
  protocol: string;
  originalUrl: string;
  headers: Record<string, string | string[] | undefined>;
  body: Record<string, string>;
  get(name: string): string | undefined;
};

@Injectable()
export class TwilioSignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<WebhookRequest>();
    const authToken = this.config.get<string>("TWILIO_AUTH_TOKEN");
    const signature = request.get("x-twilio-signature");

    if (!authToken || !signature) {
      throw new ForbiddenException("Invalid Twilio signature");
    }

    const publicBaseUrl = this.config.get<string>("TWILIO_WEBHOOK_BASE_URL");
    const requestUrl = publicBaseUrl
      ? `${publicBaseUrl.replace(/\/$/, "")}${request.originalUrl}`
      : `${request.protocol}://${request.get("host")}${request.originalUrl}`;

    const valid = twilio.validateRequest(authToken, signature, requestUrl, request.body);

    if (!valid) {
      throw new ForbiddenException("Invalid Twilio signature");
    }

    return true;
  }
}
