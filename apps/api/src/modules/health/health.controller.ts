import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { HealthService } from "./health.service";

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get("health")
  health() {
    return {
      status: "ok",
      service: "webchat-api",
      timestamp: new Date().toISOString()
    };
  }

  @Get("ready")
  async ready() {
    const result = await this.healthService.checkReadiness();

    if (result.status !== "ok") {
      throw new ServiceUnavailableException(result);
    }

    return result;
  }
}
