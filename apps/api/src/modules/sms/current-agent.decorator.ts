import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { AuthenticatedAgent } from "./types/sms.types";

type RequestWithUser = {
  user?: AuthenticatedAgent;
};

export const CurrentAgent = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<RequestWithUser>();
  return request.user;
});
