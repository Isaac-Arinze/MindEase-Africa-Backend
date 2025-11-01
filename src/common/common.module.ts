import { Module } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { OtpService } from './services/otp.service';
import { AppLoggerService } from './services/logger.service';

@Module({
  providers: [EmailService, OtpService, AppLoggerService],
  exports: [EmailService, OtpService, AppLoggerService],
})
export class CommonModule {}
