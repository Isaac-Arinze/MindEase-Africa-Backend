import {
  IsString,
  IsNumber,
  IsArray,
  IsBoolean,
  IsEnum,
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

class EmergencyContactDto {
  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '+2348012345678' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Spouse' })
  @IsString()
  @IsNotEmpty()
  relationship: string;
}

class CaregiverDataDto {
  @ApiProperty({
    example: 'Parent',
    enum: [
      'Parent',
      'Guardian',
      'Grandparent',
      'Foster Parent',
      'Professional Caregiver',
      'Other',
    ],
    description: 'Relationship to the child/children',
  })
  @IsEnum([
    'Parent',
    'Guardian',
    'Grandparent',
    'Foster Parent',
    'Professional Caregiver',
    'Other',
  ])
  @IsNotEmpty()
  relationshipToChild: string;

  @ApiProperty({ example: 2, description: 'Number of children under care' })
  @IsNumber()
  @Min(1, { message: 'Number of children must be at least 1' })
  @Max(20, { message: 'Number of children cannot exceed 20' })
  @IsNotEmpty()
  numberOfChildren: number;

  @ApiProperty({
    example: ['0-5', '6-12'],
    description: 'Age ranges of children',
    type: [String],
    enum: ['0-5', '6-12', '13-17', '18+'],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one age range is required' })
  @IsString({ each: true })
  childrenAgeRanges: string[];

  @ApiProperty({
    example: ['Autism', 'ADHD'],
    description: 'Primary concerns or conditions',
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one primary concern is required' })
  @IsString({ each: true })
  primaryConcerns: string[];

  @ApiProperty({
    example: true,
    description: 'Interest in joining support groups',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  supportGroupInterest?: boolean;

  @ApiProperty({
    example: 'Email',
    enum: ['Email', 'Phone', 'SMS', 'WhatsApp'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['Email', 'Phone', 'SMS', 'WhatsApp'])
  preferredCommunicationMethod?: string;

  @ApiProperty({ type: EmergencyContactDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmergencyContactDto)
  emergencyContact?: EmergencyContactDto;
}

export class RegisterCaregiverDto extends RegisterIndividualDto {
  @ApiProperty({
    type: CaregiverDataDto,
    description: 'Caregiver-specific information',
  })
  @ValidateNested()
  @Type(() => CaregiverDataDto)
  @IsNotEmpty()
  caregiverData: CaregiverDataDto;
}
