import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { RegistrationService } from './services/registration.service';
import { UsersModule } from '../users/users.module';
import { CommonModule } from '../common/common.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { TestEmailController } from './test-email.controller';

@Module({
  imports: [
    UsersModule,
    CommonModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        // Get JWT secret from config
        const secret = configService.get('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET is not defined in environment variables');
        }

        // Get expiration with a safe default
        const expiresIn = configService.get('JWT_EXPIRATION', '1d');

        // Convert numeric string to number if needed
        const expiresInValue = isNaN(Number(expiresIn))
          ? expiresIn
          : Number(expiresIn);

        // Ensure the value is within reasonable limits (30 days max)
        const maxExpiration = 60 * 60 * 24 * 30; // 30 days in seconds
        if (
          typeof expiresInValue === 'number' &&
          expiresInValue > maxExpiration
        ) {
          console.warn(
            `JWT_EXPIRATION (${expiresInValue}) is too long. Capping at ${maxExpiration} seconds.`,
          );
          return {
            secret,
            signOptions: {
              expiresIn: maxExpiration,
            },
          };
        }

        return {
          secret,
          signOptions: {
            expiresIn: expiresInValue,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, TestEmailController],
  providers: [AuthService, RegistrationService, JwtStrategy, GoogleStrategy],
  exports: [AuthService],
})
export class AuthModule {}
