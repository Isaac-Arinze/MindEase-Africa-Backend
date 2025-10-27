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

export class RegisterIndividualDto {
  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'User email address',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'johndoe',
    description:
      'Unique username (3-30 characters, alphanumeric and underscore only)',
  })
  @IsString()
  @MinLength(3, { message: 'Username must be at least 3 characters long' })
  @MaxLength(30, { message: 'Username cannot exceed 30 characters' })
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
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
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

  @ApiProperty({ example: 'John Doe', description: 'Full name' })
  @IsString()
  @MinLength(2, { message: 'Full name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Full name cannot exceed 100 characters' })
  @IsNotEmpty()
  fullname: string;

  @ApiProperty({
    example: 'male',
    enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    description: 'Gender',
  })
  @IsEnum(['male', 'female', 'other', 'prefer_not_to_say'], {
    message: 'Gender must be one of: male, female, other, prefer_not_to_say',
  })
  @IsNotEmpty()
  gender: string;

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
    description: 'Date of birth (YYYY-MM-DD, must be at least 13 years old)',
  })
  @IsDateString(
    {},
    { message: 'Date of birth must be a valid date in YYYY-MM-DD format' },
  )
  @IsMinAge(13, { message: 'You must be at least 13 years old to register' })
  @IsNotEmpty()
  dateOfBirth: string;

  @ApiProperty({ type: LocationDto, description: 'User location' })
  @ValidateNested()
  @Type(() => LocationDto)
  @IsNotEmpty()
  location: LocationDto;

  @ApiProperty({
    example: true,
    description: 'Must accept terms of service and privacy policy',
  })
  @IsBoolean()
  @IsNotEmpty()
  termsAccepted: boolean;
}
