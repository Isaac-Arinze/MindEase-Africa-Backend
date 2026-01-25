import { IsArray, IsNumber, IsOptional, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RegisterIndividualDto } from './register-individual.dto';

export class RegisterTherapistDto extends RegisterIndividualDto {
  @ApiProperty({
    example: [1, 2, 3],
    description: 'Array of area of specialization IDs (must select at least one)',
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one area of specialization is required' })
  @IsNumber({}, { each: true })
  @IsOptional() 
  areaOfSpecializationIds?: number[];
}
