import { Injectable } from '@nestjs/common';
import { JwtModuleOptions, JwtOptionsFactory } from '@nestjs/jwt';
import { JwtSignOptions } from '@nestjs/jwt/dist/interfaces/jwt-module-options.interface';

@Injectable()
export class JwtConfigService implements JwtOptionsFactory {
  createJwtOptions(): JwtModuleOptions {
    return {
      secret: process.env.JWT_SECRET || 'fallback-secret',
      signOptions: {
        expiresIn: this.getExpirationTime(process.env.JWT_EXPIRATION),
      } as JwtSignOptions,
    };
  }

  get secret(): string {
    return process.env.JWT_SECRET || 'fallback-secret';
  }

  get refreshSecret(): string {
    return process.env.REFRESH_TOKEN_SECRET || 'fallback-refresh-secret';
  }

  get expiresIn(): string | number {
    return this.getExpirationTime(process.env.JWT_EXPIRATION);
  }

  get refreshExpiresIn(): string | number {
    return this.getExpirationTime(process.env.REFRESH_TOKEN_EXPIRATION);
  }

  private getExpirationTime(expiration: string | undefined): string | number {
    if (!expiration) return '1h';

    // If it's already in human-readable format, return as-is
    if (expiration.match(/^\d+[smhd]$/)) {
      return expiration;
    }

    // If it's in milliseconds, convert to seconds for JWT library
    const milliseconds = parseInt(expiration, 10);
    if (milliseconds > 1000) {
      return Math.floor(milliseconds / 1000);
    }

    return expiration;
  }
}
