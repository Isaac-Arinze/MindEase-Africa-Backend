import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { KycStatus } from '../../auth/enums/kyc-status.enum';

export class KycVerificationDto {
  @ApiProperty({
    enum: KycStatus,
    description: 'New KYC status',
    example: KycStatus.VERIFIED,
  })
  @IsEnum(KycStatus)
  @IsNotEmpty()
  status: KycStatus;

  @ApiProperty({
    description: 'Optional rejection reason if status is REJECTED',
    example: 'Document quality is too low',
    required: false,
  })
  @IsString()
  @IsOptional()
  rejectionReason?: string;

  @ApiProperty({
    description: 'Admin notes about the verification',
    example: 'All documents verified successfully',
    required: false,
  })
  @IsString()
  @IsOptional()
  adminNotes?: string;
}
