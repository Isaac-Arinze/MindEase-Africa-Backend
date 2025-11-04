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
