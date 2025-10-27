import {
  IsString,
  IsNumber,
  IsArray,
  IsEmail,
  IsUrl,
  MinLength,
  MaxLength,
  Min,
  Max,
  ArrayMinSize,
  ValidateNested,
  IsNotEmpty,
  IsOptional,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class ContactPersonDto {
  @ApiProperty({ example: 'John Smith' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'john.smith@ngo.org' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '+2348012345678' })
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/)
  @IsNotEmpty()
  phone: string;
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

class NgoDataDto {
  @ApiProperty({
    example: 'MindCare Foundation',
    description: 'Official organization name',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @IsNotEmpty()
  organizationName: string;

  @ApiProperty({
    example: 'NGO-NG-2020-12345',
    description: 'Official registration number',
  })
  @IsString()
  @MinLength(5)
  @MaxLength(30)
  @IsNotEmpty()
  registrationNumber: string;

  @ApiProperty({
    example: 'Non-Profit',
    enum: [
      'Non-Profit',
      'Community Group',
      'Foundation',
      'Charity',
      'Social Enterprise',
    ],
  })
  @IsString()
  @IsNotEmpty()
  organizationType: string;

  @ApiProperty({
    type: ContactPersonDto,
    description: 'Primary contact person details',
  })
  @ValidateNested()
  @Type(() => ContactPersonDto)
  @IsNotEmpty()
  contactPerson: ContactPersonDto;

  @ApiProperty({
    type: OrganizationContactDto,
    description: 'Organization contact details',
  })
  @ValidateNested()
  @Type(() => OrganizationContactDto)
  @IsNotEmpty()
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
  @IsNotEmpty()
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

export class RegisterNgoDto {
  @ApiProperty({
    example: 'info@ngo.org',
    description: 'Organization email address',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'mindcare_foundation',
    description: 'Unique username for the organization',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z][a-zA-Z0-9_]*$/, {
    message:
      'Username must start with a letter and contain only letters, numbers, and underscores',
  })
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain uppercase, lowercase, number, and special character',
  })
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @IsNotEmpty()
  confirmPassword: string;

  @ApiProperty({ example: true })
  @IsNotEmpty()
  termsAccepted: boolean;

  @ApiProperty({ type: NgoDataDto, description: 'NGO organization details' })
  @ValidateNested()
  @Type(() => NgoDataDto)
  @IsNotEmpty()
  ngoData: NgoDataDto;
}
