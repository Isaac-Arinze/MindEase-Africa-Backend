import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AppLoggerService } from '../services/logger.service';
import { BaseException } from '../exceptions/base.exception';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status: HttpStatus;
    let responseBody: any;

    if (exception instanceof BaseException) {
      // Handle custom exceptions
      status = exception.getStatus();
      responseBody = exception.getResponse();
    } else if (exception instanceof HttpException) {
      // Handle standard NestJS exceptions
      status = exception.getStatus();
      const responseData = exception.getResponse();

      responseBody = {
        success: false,
        error: {
          code: 'HTTP_EXCEPTION',
          message:
            typeof responseData === 'string'
              ? responseData
              : (responseData as any).message || 'HTTP Exception',
          details: typeof responseData === 'object' ? responseData : undefined,
          timestamp: new Date().toISOString(),
          correlationId: this.logger.getCorrelationId(),
        },
      };
    } else {
      // Handle unexpected errors
      status = HttpStatus.INTERNAL_SERVER_ERROR;

      // Log the original exception for debugging
      this.logger.logError({
        error: exception as Error,
        context: {
          method: request.method,
          url: request.url,
          userAgent: request.get('User-Agent'),
          ip: request.ip || request.connection.remoteAddress,
        },
      });

      responseBody = {
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected error occurred',
          timestamp: new Date().toISOString(),
          correlationId: this.logger.getCorrelationId(),
        },
      };
    }

    // Log error details for monitoring
    if (status >= 500) {
      this.logger.logError({
        error: exception as Error,
        message: `HTTP ${status} Error`,
        context: {
          statusCode: status,
          method: request.method,
          url: request.url,
          correlationId: this.logger.getCorrelationId(),
        },
      });
    } else if (status >= 400 && status < 500) {
      // Log client errors for monitoring
      this.logger.warn(
        `HTTP ${status} Error: ${responseBody.error?.message}`,
        JSON.stringify({
          context: {
            statusCode: status,
            method: request.method,
            url: request.url,
            correlationId: this.logger.getCorrelationId(),
          },
        }),
      );
    }

    response.status(status).json(responseBody);
  }
}
