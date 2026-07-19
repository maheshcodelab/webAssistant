import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import net from "node:net";

type DependencyCheck = {
  status: "ok" | "error" | "skipped";
  latencyMs?: number;
  error?: string;
};

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async checkReadiness() {
    const database = await this.checkDatabase();
    const redis = await this.checkRedis();
    const status = database.status === "ok" && redis.status !== "error" ? "ok" : "error";

    return {
      status,
      dependencies: {
        database,
        redis
      },
      timestamp: new Date().toISOString()
    };
  }

  private async checkDatabase(): Promise<DependencyCheck> {
    const startedAt = Date.now();

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: "ok", latencyMs: Date.now() - startedAt };
    } catch (error) {
      return {
        status: "error",
        latencyMs: Date.now() - startedAt,
        error: error instanceof Error ? error.message : "Unknown database error"
      };
    }
  }

  private async checkRedis(): Promise<DependencyCheck> {
    if (!process.env.REDIS_URL) {
      return { status: "skipped" };
    }

    const startedAt = Date.now();

    try {
      await this.checkTcpUrl(process.env.REDIS_URL);
      return { status: "ok", latencyMs: Date.now() - startedAt };
    } catch (error) {
      return {
        status: "error",
        latencyMs: Date.now() - startedAt,
        error: error instanceof Error ? error.message : "Unknown Redis error"
      };
    }
  }

  private checkTcpUrl(value: string) {
    return new Promise<void>((resolve, reject) => {
      const url = new URL(value);
      const socket = net.createConnection({
        host: url.hostname,
        port: Number(url.port || 6379),
        timeout: 2000
      });

      socket.once("connect", () => {
        socket.end();
        resolve();
      });
      socket.once("timeout", () => {
        socket.destroy();
        reject(new Error("Redis connection timed out"));
      });
      socket.once("error", reject);
    });
  }
}
