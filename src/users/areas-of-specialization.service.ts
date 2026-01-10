import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { AreaOfSpecialization } from './entities/area-of-specialization.entity';

@Injectable()
export class AreasOfSpecializationService {
  constructor(
    @InjectRepository(AreaOfSpecialization)
    private readonly areaRepository: Repository<AreaOfSpecialization>,
  ) {}

  /**
   * Get all active areas of specialization
   */
  async findAll(): Promise<AreaOfSpecialization[]> {
    return this.areaRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  /**
   * Get areas of specialization by category
   */
  async findByCategory(category: 'therapist' | 'caregiver'): Promise<AreaOfSpecialization[]> {
    return this.areaRepository.find({
      where: { category, isActive: true },
      order: { name: 'ASC' },
    });
  }

  /**
   * Get area by ID
   */
  async findById(id: string): Promise<AreaOfSpecialization | null> {
    return this.areaRepository.findOne({
      where: { id, isActive: true },
    });
  }

  /**
   * Get areas by IDs
   */
  async findByIds(ids: string[]): Promise<AreaOfSpecialization[]> {
    return this.areaRepository.find({
      where: { id: In(ids), isActive: true },
    });
  }
}