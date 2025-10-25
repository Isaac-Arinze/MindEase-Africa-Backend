import { Module } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { OtpService } from './services/otp.service';

@Module({
  providers: [EmailService, OtpService],
  exports: [EmailService, OtpService],
})
export class CommonModule {}
