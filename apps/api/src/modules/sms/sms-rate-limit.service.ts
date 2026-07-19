import { HttpException, HttpStatus, Injectable } from "@nestjs/common";

type Bucket = {
  count: number;
  resetAt: number;
};

@Injectable()
export class SmsRateLimitService {
  private readonly buckets = new Map<string, Bucket>();

  assertAllowed(key: string, limit: number, ttlMs: number) {
    const now = Date.now();
    const current = this.buckets.get(key);

    if (!current || current.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + ttlMs });
      return;
    }

    if (current.count >= limit) {
      throw new HttpException("SMS rate limit exceeded", HttpStatus.TOO_MANY_REQUESTS);
    }

    current.count += 1;
  }
}
