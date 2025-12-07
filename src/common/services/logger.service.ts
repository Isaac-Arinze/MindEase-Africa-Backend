import { Injectable, Logger, Scope } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

export interface LogContext {
  correlationId?: string;
  userId?: string;
  requestId?: string;
  method?: string;
  url?: string;
  userAgent?: string;
  ip?: string;
  [key: string]: unknown;
}

export interface ErrorLogData {
  error: Error;
  message?: string;
  context?: LogContext;
  stack?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class AppLoggerService extends Logger {
  private correlationId: string;

  constructor(private configService: ConfigService) {
    super('MindEase');
    this.correlationId = uuidv4();
  }

  setCorrelationId(id: string): void {
    this.correlationId = id;
  }

  getCorrelationId(): string {
    return this.correlationId;
  }

  logRequest(request: Request, userId?: string): void {
    const context: LogContext = {
      correlationId: this.correlationId,
      userId,
      method: request.method,
      url: request.originalUrl,
      userAgent: request.get('User-Agent'),
      ip: request.ip || request.connection.remoteAddress,
    };

    this.log(
      JSON.stringify({
        message: 'Incoming request',
        context,
      }),
      'RequestLogger',
    );
  }

  logError(errorData: ErrorLogData): void {
    const { error, message, context = {}, stack } = errorData;

    const logData = {
      message: message || error.message,
      error: {
        name: error.name,
        message: error.message,
        stack: stack || error.stack,
      },
      context: {
        correlationId: this.correlationId,
        ...context,
      },
      timestamp: new Date().toISOString(),
    };

    // Log to console with structured format for development
    if (this.isDevelopment()) {
      console.error('🚨 Error:', JSON.stringify(logData, null, 2));
    }

    // In production, this would integrate with external logging services
    super.error(logData, error.stack, 'ErrorLogger');
  }

  logDatabaseError(
    operation: string,
    error: unknown,
    context?: LogContext,
  ): void {
    this.logError({
      error: new Error(`Database operation failed: ${operation}`),
      message: `Database operation failed: ${operation}`,
      context: {
        operation,
        ...context,
      },
    });
  }

  logExternalServiceError(
    service: string,
    error: unknown,
    context?: LogContext,
  ): void {
    const errorMessage =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : 'Unknown error';

    this.logError({
      error: new Error(`External service error: ${service}`),
      message: `External service error: ${service} - ${errorMessage}`,
      context: {
        service,
        ...context,
      },
    });
  }

  logBusinessLogicError(
    message: string,
    details?: unknown,
    context?: LogContext,
  ): void {
    this.logError({
      error: new Error(`Business logic error: ${message}`),
      context: {
        details,
        ...context,
      },
    });
  }

  logSecurityEvent(
    event: string,
    details?: unknown,
    context?: LogContext,
  ): void {
    const logData = {
      event,
      details,
      context: {
        correlationId: this.correlationId,
        ...context,
      },
      timestamp: new Date().toISOString(),
    };

    if (this.isDevelopment()) {
      console.warn('🔒 Security Event:', JSON.stringify(logData, null, 2));
    }

    this.warn(`Security Event: ${event}`, JSON.stringify(logData));
  }

  logPerformance(
    operation: string,
    duration: number,
    context?: LogContext,
  ): void {
    const logData = {
      operation,
      duration,
      context: {
        correlationId: this.correlationId,
        ...context,
      },
      timestamp: new Date().toISOString(),
    };

    this.log(
      JSON.stringify({
        message: `Performance: ${operation} took ${duration}ms`,
        performance: logData,
      }),
      'PerformanceLogger',
    );
  }

  private isDevelopment(): boolean {
    return this.configService.get<string>('NODE_ENV') === 'development';
  }

  // Helper methods for common scenarios
  logAuthFailure(email: string, reason: string, context?: LogContext): void {
    this.logSecurityEvent(
      'Authentication failed',
      {
        email,
        reason,
      },
      context,
    );
  }

  logAuthSuccess(userId: string, context?: LogContext): void {
    this.log(
      'Authentication successful',
      JSON.stringify({
        context: {
          correlationId: this.correlationId,
          userId,
          ...context,
        },
      }),
    );
  }

  logResourceAccess(
    resourceType: string,
    resourceId: string,
    action: string,
    context?: LogContext,
  ): void {
    this.log(
      `${action} ${resourceType} ${resourceId}`,
      JSON.stringify({
        context: {
          correlationId: this.correlationId,
          resourceType,
          resourceId,
          action,
          ...context,
        },
      }),
    );
  }
}
