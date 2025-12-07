import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsEnum,
  IsBoolean,
  IsDateString,
  Matches,
  IsNotEmpty,
  ValidateNested,
  IsOptional,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Match } from '../../common/decorators/match.decorator';
import { IsMinAge } from '../../common/validators/age.validator';

class LocationDto {
  @ApiProperty({ example: 'Lagos' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Lagos State' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: 'Nigeria', default: 'Nigeria' })
  @IsString()
  @IsNotEmpty()
  country: string;
}

class ChildInfoDto {
  @ApiProperty({ example: 'My son', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    example: '5_12',
    enum: ['0_4', '5_12', '13_17'],
    description: 'Age range of the child being supported',
    required: false,
  })
  @IsOptional()
  @IsEnum(['0_4', '5_12', '13_17'])
  ageRange?: '0_4' | '5_12' | '13_17';

  @ApiProperty({
    example: ['autism', 'ADHD'],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  primaryConcerns?: string[];
}

export class RegisterParentGuardianDto {
  @ApiProperty({
    example: 'parent@example.com',
    description: 'Parent/guardian email address',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'janedoe_parent',
    description:
      'Unique username (3-30 characters, alphanumeric and underscore only)',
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

  @ApiProperty({
    example: 'SecurePass123!',
    description:
      'Password (min 8 characters, must include uppercase, lowercase, number, and special character)',
  })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  })
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    example: 'SecurePass123!',
    description: 'Password confirmation (must match password)',
  })
  @IsString()
  @IsNotEmpty()
  @Match('password', { message: 'Passwords do not match' })
  confirmPassword: string;

  @ApiProperty({ example: 'Jane Doe', description: 'Full name' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @IsNotEmpty()
  fullname: string;

  @ApiProperty({
    example: 'parent',
    enum: ['parent', 'guardian', 'foster_parent', 'other'],
    description: 'Relationship to the child',
  })
  @IsEnum(['parent', 'guardian', 'foster_parent', 'other'])
  @IsNotEmpty()
  relationshipToChild: 'parent' | 'guardian' | 'foster_parent' | 'other';

  @ApiProperty({
    example: '+2348012345678',
    description: 'Phone number in E.164 format',
  })
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +2348012345678)',
  })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    example: '1990-01-15',
    description: 'Date of birth (YYYY-MM-DD, must be at least 18 years old)',
  })
  @IsDateString()
  @IsMinAge(18, { message: 'You must be at least 18 years old to register' })
  @IsNotEmpty()
  dateOfBirth: string;

  @ApiProperty({ type: LocationDto, description: 'User location' })
  @ValidateNested()
  @Type(() => LocationDto)
  @IsNotEmpty()
  location: LocationDto;

  @ApiProperty({
    type: ChildInfoDto,
    required: false,
    description: 'Basic information about the child being supported',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ChildInfoDto)
  child?: ChildInfoDto;

  @ApiProperty({
    example: ['improve communication', 'manage meltdowns'],
    type: [String],
    required: false,
    description: 'Main goals for using the platform as a parent/guardian',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  goals?: string[];

  @ApiProperty({
    example: true,
    description: 'Interested in connecting with therapists',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  prefersTherapy?: boolean;

  @ApiProperty({
    example: true,
    description: 'Interested in guides/courses and educational resources',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  prefersEducationalResources?: boolean;

  @ApiProperty({
    example: true,
    description: 'Interested in peer/community support',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  prefersCommunitySupport?: boolean;

  @ApiProperty({
    example: true,
    description: 'Must accept terms of service and privacy policy',
  })
  @IsBoolean()
  @IsNotEmpty()
  termsAccepted: boolean;
}
