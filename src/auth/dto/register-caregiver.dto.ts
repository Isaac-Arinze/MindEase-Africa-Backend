import {
  IsString,
  IsNumber,
  IsArray,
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

class CaregiverDataDto {
  @ApiProperty({
    example: 'Professional Caregiver',
    enum: [
      'Professional Caregiver',
      'Mental Health Support Worker',
      'Community Health Worker',
      'Disability Support Worker',
      'Youth Support Worker',
      'Elderly Care Specialist',
      'Crisis Intervention Specialist',
      'Peer Support Specialist',
      'Other',
    ],
    description: 'Type of caregiving services provided',
  })
  @IsEnum([
    'Professional Caregiver',
    'Mental Health Support Worker',
    'Community Health Worker',
    'Disability Support Worker',
    'Youth Support Worker',
    'Elderly Care Specialist',
    'Crisis Intervention Specialist',
    'Peer Support Specialist',
    'Other',
  ])
  @IsNotEmpty()
  serviceType: string;

  @ApiProperty({
    example: 5,
    description: 'Years of experience in caregiving',
  })
  @IsNumber()
  @Min(0, { message: 'Years of experience cannot be negative' })
  @Max(50, { message: 'Years of experience cannot exceed 50' })
  @IsNotEmpty()
  yearsOfExperience: number;

  @ApiProperty({
    example: 'Licensed Caregiver, First Aid Certified',
    description: 'Professional certifications and licenses',
  })
  @IsString()
  @IsOptional()
  certifications?: string;

  @ApiProperty({
    example: ['Mental Health', 'Crisis Intervention', 'Community Outreach'],
    description: 'Areas of expertise',
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one area of expertise is required' })
  @IsString({ each: true })
  areasOfExpertise: string[];

  @ApiProperty({
    example: 'Available weekdays 9am-5pm',
    description: 'Service availability',
  })
  @IsString()
  @IsOptional()
  availability?: string;

  @ApiProperty({
    example: 'Home visits, Telehealth, Community centers',
    description: 'Service delivery methods',
  })
  @IsString()
  @IsOptional()
  serviceDeliveryMethods?: string;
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

  @ApiProperty({
    example: [16, 17, 18],
    description: 'Array of area of specialization IDs (must select at least one)',
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one area of specialization is required' })
  @IsNumber({}, { each: true })
  @IsOptional() // Will be validated as required in the controller/service
  areaOfSpecializationIds?: number[];
}
