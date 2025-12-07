import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class KycDocumentDto {
  @ApiProperty({
    description: 'Type of the document',
    example: 'PASSPORT',
    enum: ['PASSPORT', 'ID_CARD', 'DRIVERS_LICENSE', 'UTILITY_BILL', 'OTHER'],
  })
  @IsString()
  @IsNotEmpty()
  documentType: string;

  @ApiProperty({
    description: 'Document number or identifier',
    example: 'A12345678',
    required: false,
  })
  @IsString()
  @IsOptional()
  documentNumber?: string;

  @ApiProperty({
    description: 'Issuing authority of the document',
    example: 'Federal Government',
    required: false,
  })
  @IsString()
  @IsOptional()
  issuedBy?: string;

  @ApiProperty({
    description: 'Date when the document was issued (YYYY-MM-DD)',
    example: '2020-01-01',
    required: false,
  })
  @IsString()
  @IsOptional()
  issuedDate?: string;

  @ApiProperty({
    description: 'Expiration date of the document (YYYY-MM-DD)',
    example: '2030-01-01',
    required: false,
  })
  @IsString()
  @IsOptional()
  expiryDate?: string;

  @ApiProperty({
    description: 'Additional notes about the document',
    example: 'Primary ID document',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class TherapistProfileDto {
  @ApiProperty({ example: 'Clinical Psychology' })
  @IsString()
  @IsNotEmpty()
  specialization: string;

  @ApiProperty({ example: 5 })
  @IsNotEmpty()
  yearsOfExperience: number;

  @ApiProperty({ example: 'PSY-12345' })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({ example: ['CBT', 'DBT'], type: [String] })
  @IsArray()
  @IsOptional()
  certifications?: string[];
}

export class CaregiverProfileDto {
  @ApiProperty({ example: '3_5_YEARS' })
  @IsString()
  @IsNotEmpty()
  experience: string;

  @ApiProperty({
    example: ['First Aid Certified', 'CPR Certified'],
    type: [String],
  })
  @IsArray()
  @IsOptional()
  qualifications?: string[];

  @ApiProperty({ example: ['English', 'Spanish'], type: [String] })
  @IsArray()
  @IsOptional()
  languages?: string[];
}

export class NgoProfileDto {
  @ApiProperty({ example: 'HealthCare NGO' })
  @IsString()
  @IsNotEmpty()
  organizationName: string;

  @ApiProperty({ example: 'NGO-12345' })
  @IsString()
  @IsNotEmpty()
  registrationNumber: string;

  @ApiProperty({ example: '123 Main St, City' })
  @IsString()
  @IsOptional()
  address?: string;
}

export class SubmitKycDto {
  @ApiProperty({
    description: 'Array of document metadata',
    type: [KycDocumentDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => KycDocumentDto)
  documents: KycDocumentDto[];

  @ApiProperty({
    description: 'Therapist profile (required for THERAPIST role)',
    type: TherapistProfileDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TherapistProfileDto)
  therapistProfile?: TherapistProfileDto;

  @ApiProperty({
    description: 'Caregiver profile (required for CAREGIVER role)',
    type: CaregiverProfileDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CaregiverProfileDto)
  caregiverProfile?: CaregiverProfileDto;

  @ApiProperty({
    description: 'NGO profile (required for NGO role)',
    type: NgoProfileDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => NgoProfileDto)
  ngoProfile?: NgoProfileDto;
}
