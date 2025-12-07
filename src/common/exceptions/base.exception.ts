import { HttpException, HttpStatus } from '@nestjs/common';

export interface ErrorDetails {
  code: string;
  message: string;
  details?: unknown;
  timestamp?: string;
  correlationId?: string;
}

export abstract class BaseException extends HttpException {
  public readonly errorCode: string;
  public readonly correlationId: string;
  public readonly details?: unknown;

  constructor(
    errorCode: string,
    message: string,
    status: HttpStatus,
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      {
        success: false,
        error: {
          code: errorCode,
          message,
          details,
          timestamp: new Date().toISOString(),
          correlationId,
        },
      },
      status,
    );

    this.errorCode = errorCode;
    this.details = details;
    this.correlationId = correlationId;
  }
}

export class ValidationException extends BaseException {
  constructor(
    message: string = 'Validation failed',
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      'VALIDATION_ERROR',
      message,
      HttpStatus.BAD_REQUEST,
      details,
      correlationId,
    );
  }
}

export class AuthenticationException extends BaseException {
  constructor(
    message: string = 'Authentication failed',
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      'AUTHENTICATION_ERROR',
      message,
      HttpStatus.UNAUTHORIZED,
      details,
      correlationId,
    );
  }
}

export class AuthorizationException extends BaseException {
  constructor(
    message: string = 'Insufficient permissions',
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      'AUTHORIZATION_ERROR',
      message,
      HttpStatus.FORBIDDEN,
      details,
      correlationId,
    );
  }
}

export class NotFoundException extends BaseException {
  constructor(resource: string = 'Resource', correlationId?: string) {
    super(
      'RESOURCE_NOT_FOUND',
      `${resource} not found`,
      HttpStatus.NOT_FOUND,
      undefined,
      correlationId,
    );
  }
}

export class ConflictException extends BaseException {
  constructor(
    message: string = 'Resource already exists',
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      'RESOURCE_CONFLICT',
      message,
      HttpStatus.CONFLICT,
      details,
      correlationId,
    );
  }
}

export class BusinessLogicException extends BaseException {
  constructor(
    message: string,
    errorCode: string = 'BUSINESS_LOGIC_ERROR',
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      errorCode,
      message,
      HttpStatus.UNPROCESSABLE_ENTITY,
      details,
      correlationId,
    );
  }
}

export class ExternalServiceException extends BaseException {
  constructor(
    message: string,
    service: string,
    details?: unknown,
    correlationId?: string,
  ) {
    super(
      'EXTERNAL_SERVICE_ERROR',
      `External service error: ${service} - ${message}`,
      HttpStatus.BAD_GATEWAY,
      details,
      correlationId,
    );
  }
}

export class DatabaseException extends BaseException {
  constructor(operation: string, details?: unknown, correlationId?: string) {
    super(
      'DATABASE_ERROR',
      `Database operation failed: ${operation}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      details,
      correlationId,
    );
  }
}

export class ConfigurationException extends BaseException {
  constructor(setting: string, correlationId?: string) {
    super(
      'CONFIGURATION_ERROR',
      `Configuration error: ${setting}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      undefined,
      correlationId,
    );
  }
}

export class ThrottlingException extends BaseException {
  constructor(message: string = 'Too many requests', correlationId?: string) {
    super(
      'RATE_LIMIT_EXCEEDED',
      message,
      HttpStatus.TOO_MANY_REQUESTS,
      undefined,
      correlationId,
    );
  }
}
