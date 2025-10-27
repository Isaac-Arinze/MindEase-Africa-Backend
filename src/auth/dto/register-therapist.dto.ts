import {
  IsString,
  IsNumber,
  IsArray,
  MinLength,
  MaxLength,
  Min,
  Max,
  ArrayMinSize,
  ValidateNested,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { RegisterIndividualDto } from './register-individual.dto';

class QualificationDto {
  @ApiProperty({ example: 'PhD in Clinical Psychology' })
  @IsString()
  @IsNotEmpty()
  degree: string;

  @ApiProperty({ example: 'University of Lagos' })
  @IsString()
  @IsNotEmpty()
  institution: string;

  @ApiProperty({ example: 2015 })
  @IsNumber()
  @Min(1950)
  @Max(new Date().getFullYear())
  year: number;
}

class TherapistDataDto {
  @ApiProperty({
    example: 'PSY-NG-12345',
    description: 'Professional license number',
  })
  @IsString()
  @MinLength(5)
  @MaxLength(20)
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({ example: 'Licensed Clinical Psychologist' })
  @IsString()
  @IsNotEmpty()
  licenseType: string;

  @ApiProperty({ example: 'Nigerian Psychological Association' })
  @IsString()
  @IsNotEmpty()
  licenseIssuingAuthority: string;

  @ApiProperty({ example: 5, description: 'Years of professional experience' })
  @IsNumber()
  @Min(0)
  @Max(70)
  @IsNotEmpty()
  yearsOfExperience: number;

  @ApiProperty({
    example: ['Anxiety', 'Depression', 'PTSD'],
    description: 'Areas of specialization',
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one specialization is required' })
  @IsString({ each: true })
  specializations: string[];

  @ApiProperty({
    type: [QualificationDto],
    description: 'Educational qualifications',
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one qualification is required' })
  @ValidateNested({ each: true })
  @Type(() => QualificationDto)
  qualifications: QualificationDto[];

  @ApiProperty({
    example:
      'Experienced clinical psychologist specializing in cognitive behavioral therapy...',
    description: 'Professional biography (100-1000 characters)',
  })
  @IsString()
  @MinLength(100, {
    message: 'Professional bio must be at least 100 characters',
  })
  @MaxLength(1000, {
    message: 'Professional bio cannot exceed 1000 characters',
  })
  @IsNotEmpty()
  professionalBio: string;

  @ApiProperty({ example: 'MindCare Clinic', required: false })
  @IsOptional()
  @IsString()
  clinicName?: string;

  @ApiProperty({ example: '123 Main Street, Lagos', required: false })
  @IsOptional()
  @IsString()
  clinicAddress?: string;

  @ApiProperty({
    example: 15000,
    description: 'Consultation fee in local currency',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  consultationFee?: number;

  @ApiProperty({
    example: ['English', 'Yoruba', 'Igbo'],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languagesSpoken?: string[];

  @ApiProperty({
    example: ['CBT Certification', 'Trauma-Informed Care'],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];
}

export class RegisterTherapistDto extends RegisterIndividualDto {
  @ApiProperty({
    type: TherapistDataDto,
    description: 'Therapist-specific professional information',
  })
  @ValidateNested()
  @Type(() => TherapistDataDto)
  @IsNotEmpty()
  therapistData: TherapistDataDto;
}
