import {
  IsString,
  IsEnum,
  IsArray,
  IsOptional,
  IsObject,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JournalVisibility } from '../entities/journal.entity';

export class CreateJournalDto {
  @ApiProperty({ example: 'My Daily Reflections' })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'Today I felt grateful for the little things in life...',
  })
  @IsString()
  content: string;

  @ApiProperty({
    example: 'private',
    enum: JournalVisibility,
    required: false,
  })
  @IsOptional()
  @IsEnum(JournalVisibility)
  visibility?: JournalVisibility;

  @ApiProperty({
    example: ['gratitude', 'reflection', 'mindfulness'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({
    example: { level: 4, description: 'Feeling peaceful' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  mood?: {
    level: number;
    description?: string;
  };
}
