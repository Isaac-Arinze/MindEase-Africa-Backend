import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AreasOfSpecializationService } from './areas-of-specialization.service';

@ApiTags('Areas of Specialization')
@Controller('public')
export class PublicUsersController {
  constructor(
    private readonly areasOfSpecializationService: AreasOfSpecializationService,
  ) {}

  @Get('areas-of-specialization/:category')
  async getAreasOfSpecializationByCategory(
    @Param('category') category: 'therapist' | 'caregiver',
  ) {
    return this.areasOfSpecializationService.findByCategory(category);
  }


  @Get('areas-of-specialization')
  async getAllAreasOfSpecialization() {
    return this.areasOfSpecializationService.findAll();
  }
}