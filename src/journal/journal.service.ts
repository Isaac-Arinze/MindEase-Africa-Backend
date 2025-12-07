import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like, FindOperator } from 'typeorm';
import { Journal, JournalVisibility } from './entities/journal.entity';
import { CreateJournalDto } from './dto/create-journal.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class JournalService {
  constructor(
    @InjectRepository(Journal)
    private journalRepository: Repository<Journal>,
  ) {}

  async create(
    user: User,
    createJournalDto: CreateJournalDto,
  ): Promise<Journal> {
    const journal = this.journalRepository.create({
      ...createJournalDto,
      user,
    });

    return this.journalRepository.save(journal);
  }

  async findAll(
    userId: string,
    visibility?: JournalVisibility,
  ): Promise<Journal[]> {
    const whereConditions: {
      user: { id: string };
      visibility?: JournalVisibility;
    } = {
      user: { id: userId },
    };

    if (visibility) {
      whereConditions.visibility = visibility;
    }

    return this.journalRepository.find({
      where: whereConditions,
      order: { createdAt: 'DESC' },
      relations: ['user'],
    });
  }

  async findOne(id: string, userId: string): Promise<Journal> {
    const journal = await this.journalRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['user'],
    });

    if (!journal) {
      throw new NotFoundException(`Journal entry with ID ${id} not found`);
    }

    return journal;
  }

  async findByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<Journal[]> {
    return this.journalRepository.find({
      where: {
        user: { id: userId },
        createdAt: Between(startDate, endDate),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async searchJournals(
    userId: string,
    searchTerm: string,
    visibility?: JournalVisibility,
  ): Promise<Journal[]> {
    const whereConditions: {
      user: { id: string };
      title: FindOperator<string>;
      visibility?: JournalVisibility;
    } = {
      user: { id: userId },
      title: Like(`%${searchTerm}%`),
    };

    if (visibility) {
      whereConditions.visibility = visibility;
    }

    return this.journalRepository.find({
      where: whereConditions,
      order: { createdAt: 'DESC' },
    });
  }

  async findByTag(userId: string, tag: string): Promise<Journal[]> {
    return this.journalRepository
      .createQueryBuilder('journal')
      .where('journal.userId = :userId', { userId })
      .andWhere(':tag = ANY(journal.tags)', { tag })
      .orderBy('journal.createdAt', 'DESC')
      .getMany();
  }

  async getJournalStats(
    userId: string,
    days: number = 30,
  ): Promise<{
    totalEntries: number;
    visibilityCounts: Record<JournalVisibility, number>;
    topTags: Array<{ tag: string; count: number }>;
    period: string;
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const journals = await this.journalRepository.find({
      where: {
        user: { id: userId },
        createdAt: Between(startDate, new Date()),
      },
    });

    const totalEntries = journals.length;

    // Count by visibility
    const visibilityCounts = journals.reduce<Record<JournalVisibility, number>>(
      (acc, journal) => {
        acc[journal.visibility] = (acc[journal.visibility] || 0) + 1;
        return acc;
      },
      {} as Record<JournalVisibility, number>,
    );

    // Get all unique tags
    const allTags = journals
      .filter((j) => j.tags && j.tags.length > 0)
      .flatMap((j) => j.tags);

    const tagCounts = allTags.reduce<Record<string, number>>((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {});

    // Top tags
    const topTags = Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    return {
      totalEntries,
      visibilityCounts,
      topTags,
      period: `${days} days`,
    };
  }

  async update(
    id: string,
    userId: string,
    updateJournalDto: Partial<CreateJournalDto>,
  ): Promise<Journal> {
    const journal = await this.findOne(id, userId);

    Object.assign(journal, updateJournalDto);
    return this.journalRepository.save(journal);
  }

  async remove(id: string, userId: string): Promise<void> {
    const journal = await this.findOne(id, userId);
    await this.journalRepository.remove(journal);
  }

  async getRecentJournals(
    userId: string,
    limit: number = 10,
  ): Promise<Journal[]> {
    return this.journalRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getPublicJournals(limit: number = 20): Promise<Journal[]> {
    return this.journalRepository.find({
      where: { visibility: JournalVisibility.PUBLIC },
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['user'],
    });
  }

  async getJournalsByTherapist(therapistId: string): Promise<Journal[]> {
    return this.journalRepository.find({
      where: {
        visibility: JournalVisibility.THERAPIST_ONLY,
        user: { id: therapistId },
      },
      order: { createdAt: 'DESC' },
    });
  }
}
