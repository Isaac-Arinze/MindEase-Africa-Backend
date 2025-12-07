import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { User } from '../../users/entities/user.entity';
import { Logger } from '@nestjs/common';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('RequestLogger');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: User }>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, originalUrl: url } = request;
    const userAgent = request.get('User-Agent') || '';
    const ip = request.ip || request.connection?.remoteAddress || '';

    const userId = request.user?.id;
    const startTime = Date.now();

    // Log incoming request with body for debugging
    const requestBody = this.getRequestBodyToLog(request);
    this.logger.log(
      `${method} ${url} - User: ${userId || 'Anonymous'} | IP: ${ip} | ${userAgent || 'Unknown'}`,
    );
    if (requestBody) {
      this.logger.debug(`Request body: ${JSON.stringify(requestBody)}`);
    }

    return next.handle().pipe(
      tap({
        next: (_responseData) => {
          const duration = Date.now() - startTime;
          this.logger.log(
            `${method} ${url} completed in ${duration}ms - Status: ${response.statusCode}`,
          );
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          const statusCode = this.getStatusCode(error, response.statusCode);
          const errorMessage = error.message || 'Unknown error';

          this.logger.error(
            `Request failed: ${method} ${url} | Duration: ${duration}ms | Status: ${statusCode} | Error: ${errorMessage} | IP: ${ip} | User: ${userId || 'Anonymous'}`,
            error.stack,
          );
        },
      }),
    );
  }

  private getStatusCode(error: unknown, defaultStatus: number): number {
    if (error instanceof HttpException) {
      return error.getStatus();
    }
    // Check if it's a validation error (400 status)
    if (error instanceof Error && error.message === 'Validation failed') {
      return 400;
    }
    return defaultStatus;
  }

  private getRequestBodyToLog(
    request: Request,
  ): Record<string, unknown> | null {
    // Only log request body for POST, PUT, PATCH methods and for small payloads
    const shouldLogBody =
      ['POST', 'PUT', 'PATCH'].includes(request.method) &&
      request.body &&
      typeof request.body === 'object';

    if (!shouldLogBody) {
      return null;
    }

    // Sanitize sensitive fields
    const sanitizedBody = { ...request.body };

    // Remove sensitive fields
    const sensitiveFields = [
      'password',
      'confirmPassword',
      'currentPassword',
      'newPassword',
      'token',
      'otp',
    ];
    sensitiveFields.forEach((field) => {
      if (sanitizedBody[field]) {
        sanitizedBody[field] = '[REDACTED]';
      }
    });

    // Limit body size for logging
    const bodyString = JSON.stringify(sanitizedBody);
    if (bodyString.length > 2000) {
      return { ...sanitizedBody, __truncated: true };
    }

    return sanitizedBody;
  }
}
