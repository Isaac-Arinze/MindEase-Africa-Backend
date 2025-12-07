import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AppLoggerService } from '../services/logger.service';
import { BaseException } from '../exceptions/base.exception';

type ErrorResponseBody = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
    timestamp: string;
    correlationId?: string;
  };
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status: HttpStatus;
    let responseBody: ErrorResponseBody;

    if (exception instanceof BaseException) {
      // Handle custom exceptions
      status = exception.getStatus();
      responseBody = exception.getResponse() as ErrorResponseBody;
    } else if (exception instanceof HttpException) {
      // Handle standard NestJS exceptions
      status = exception.getStatus();
      const responseData = exception.getResponse();

      // Extract error details from BadRequestException (validation errors)
      let errorMessage: string;
      let errorDetails: unknown;

      if (typeof responseData === 'string') {
        errorMessage = responseData;
      } else if (typeof responseData === 'object' && responseData !== null) {
        const data = responseData as {
          message?: string | string[];
          errors?: unknown;
          [key: string]: unknown;
        };

        // Check if it's our enhanced validation error format
        if (data.errors) {
          errorMessage =
            typeof data.message === 'string'
              ? data.message
              : 'Validation failed';
          errorDetails = data;
        } else {
          errorMessage =
            typeof data.message === 'string' ? data.message : 'HTTP Exception';
          errorDetails = data;
        }
      } else {
        errorMessage = 'HTTP Exception';
      }

      responseBody = {
        success: false,
        error: {
          code: 'HTTP_EXCEPTION',
          message: errorMessage,
          details: errorDetails,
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
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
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
    } else if (
      status >= HttpStatus.BAD_REQUEST &&
      status < HttpStatus.INTERNAL_SERVER_ERROR
    ) {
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
