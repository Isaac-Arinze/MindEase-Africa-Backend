import { IsEnum, IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MoodLevel } from '../entities/mood.entity';

export class CreateMoodDto {
  @ApiProperty({
    example: 4,
    enum: MoodLevel,
    description: 'Mood level from 1 (very bad) to 5 (very good)',
  })
  @IsEnum(MoodLevel)
  level: MoodLevel;

  @ApiProperty({
    example: 'Feeling great after morning meditation',
    required: false,
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({
    example: ['work stress', 'lack of sleep'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  triggers?: string[];

  @ApiProperty({
    example: ['meditation', 'exercise', 'talked to friend'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  activities?: string[];
}
