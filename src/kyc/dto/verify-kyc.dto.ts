import { IsEnum, IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { KycStatus } from '../../auth/enums/kyc-status.enum';

export class VerifyKycDto {
  @ApiProperty({ description: 'User ID whose KYC to verify' })
  @IsUUID()
  userId: string;

  @ApiProperty({ enum: [KycStatus.VERIFIED, KycStatus.REJECTED] })
  @IsEnum([KycStatus.VERIFIED, KycStatus.REJECTED])
  status: KycStatus.VERIFIED | KycStatus.REJECTED;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
