import {
  IsEnum,
  IsString,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  IsNumber,
  MinLength,
  MaxLength,
  Min,
  Max,
  ArrayMinSize,
  IsNotEmpty,
  IsBoolean,
  IsEmail,
  IsUrl,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DocumentType } from '../entities/kyc-document.entity';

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

class TherapistProfileDto {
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

class AddressDto {
  @ApiProperty({ example: '123 Main Street' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: 'Lagos' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Lagos State' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: 'Nigeria' })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ example: '100001' })
  @IsString()
  @IsNotEmpty()
  postalCode: string;
}

class OrganizationContactDto {
  @ApiProperty({ example: 'info@ngo.org' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '+2348012345678' })
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/)
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ type: AddressDto })
  @ValidateNested()
  @Type(() => AddressDto)
  @IsNotEmpty()
  address: AddressDto;
}

class SocialMediaLinksDto {
  @ApiProperty({ example: 'https://facebook.com/ngo', required: false })
  @IsOptional()
  @IsUrl()
  facebook?: string;

  @ApiProperty({ example: 'https://twitter.com/ngo', required: false })
  @IsOptional()
  @IsUrl()
  twitter?: string;

  @ApiProperty({ example: 'https://linkedin.com/company/ngo', required: false })
  @IsOptional()
  @IsUrl()
  linkedin?: string;

  @ApiProperty({ example: 'https://instagram.com/ngo', required: false })
  @IsOptional()
  @IsUrl()
  instagram?: string;
}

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

class CaregiverProfileDto {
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
    required: false,
  })
  @IsOptional()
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
  serviceType?: string;

  @ApiProperty({
    example: 5,
    description: 'Years of experience in caregiving',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  yearsOfExperience?: number;

  @ApiProperty({
    example: 'Licensed Caregiver, First Aid Certified',
    description: 'Professional certifications and licenses',
    required: false,
  })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({
    example: ['Mental Health', 'Crisis Intervention', 'Community Outreach'],
    description: 'Areas of expertise',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  areasOfExpertise?: string[];

  @ApiProperty({
    example: 'Available weekdays 9am-5pm',
    description: 'Service availability',
    required: false,
  })
  @IsOptional()
  @IsString()
  availability?: string;

  @ApiProperty({
    example: 'Home visits, Telehealth, Community centers',
    description: 'Service delivery methods',
    required: false,
  })
  @IsOptional()
  @IsString()
  serviceDeliveryMethods?: string;
}

class NgoProfileDto {
  @ApiProperty({
    type: OrganizationContactDto,
    description: 'Organization contact details',
  })
  @ValidateNested()
  @Type(() => OrganizationContactDto)
  organizationContact: OrganizationContactDto;

  @ApiProperty({
    example: ['Mental Health Advocacy', 'Youth Support', 'Community Outreach'],
    description: 'Primary focus areas',
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one focus area is required' })
  @IsString({ each: true })
  focusAreas: string[];

  @ApiProperty({
    example:
      'We are a non-profit organization dedicated to improving mental health awareness...',
    description: 'Organization description (100-2000 characters)',
  })
  @IsString()
  @MinLength(100, { message: 'Description must be at least 100 characters' })
  @MaxLength(2000, { message: 'Description cannot exceed 2000 characters' })
  description: string;

  @ApiProperty({ example: 'https://www.ngo.org', required: false })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiProperty({
    example: 2015,
    description: 'Year organization was established',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear())
  yearEstablished?: number;

  @ApiProperty({
    example: 25,
    description: 'Number of full-time staff',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  numberOfStaff?: number;

  @ApiProperty({
    example: 50,
    description: 'Number of volunteers',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  numberOfVolunteers?: number;

  @ApiProperty({
    example: ['Counseling', 'Support Groups', 'Workshops'],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  servicesOffered?: string[];

  @ApiProperty({
    example: ['Youth', 'Adults', 'Families'],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetDemographics?: string[];

  @ApiProperty({ type: SocialMediaLinksDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => SocialMediaLinksDto)
  socialMediaLinks?: SocialMediaLinksDto;
}

export class KycDocumentDto {
  @ApiProperty({ enum: DocumentType })
  @IsEnum(DocumentType)
  documentType: DocumentType;

  @ApiProperty({
    description: 'File to upload (if not providing URL)',
    type: 'string',
    format: 'binary',
    required: false,
  })
  @IsOptional()
  file?: unknown;

  @ApiProperty({
    description:
      'URL of an already uploaded document (if not uploading a file)',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  documentUrl?: string;

  @ApiProperty({
    description: 'Public ID of the document in Cloudinary (for updates)',
    required: false,
  })
  @IsOptional()
  @IsString()
  publicId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  issuedBy?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  issuedDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class SubmitKycDto {
  @ApiProperty({ type: [KycDocumentDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => KycDocumentDto)
  documents: KycDocumentDto[];

  @ApiProperty({
    type: TherapistProfileDto,
    description: 'Therapist profile data (required for therapist role)',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TherapistProfileDto)
  therapistProfile?: TherapistProfileDto;

  @ApiProperty({
    type: CaregiverProfileDto,
    description: 'Caregiver profile data (optional for caregiver role)',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CaregiverProfileDto)
  caregiverProfile?: CaregiverProfileDto;

  @ApiProperty({
    type: NgoProfileDto,
    description: 'NGO profile data (required for NGO role)',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => NgoProfileDto)
  ngoProfile?: NgoProfileDto;
}
