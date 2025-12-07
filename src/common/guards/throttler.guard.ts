import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const request = req as { ips?: string[]; ip?: string };
    return Promise.resolve(
      request.ips?.length ? request.ips[0] : (request.ip ?? ''),
    );
  }
}
