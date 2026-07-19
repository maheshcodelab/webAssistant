import { Injectable, Logger, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";

type RequestWithUser = Request & {
  user?: {
    id?: string;
    businessId?: string;
  };
};

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger("HTTP");

  use(req: RequestWithUser, res: Response, next: NextFunction) {
    const startedAt = Date.now();
    const requestId = req.header("x-request-id") ?? randomUUID();

    res.setHeader("x-request-id", requestId);

    res.on("finish", () => {
      const durationMs = Date.now() - startedAt;
      const payload = {
        requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
        businessId: req.user?.businessId,
        actorId: req.user?.id,
        userAgent: req.header("user-agent"),
        ip: req.ip
      };

      const line = JSON.stringify(payload);

      if (res.statusCode >= 500) {
        this.logger.error(line);
      } else if (res.statusCode >= 400) {
        this.logger.warn(line);
      } else {
        this.logger.log(line);
      }
    });

    next();
  }
}
