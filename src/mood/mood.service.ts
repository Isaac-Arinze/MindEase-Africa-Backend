import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Mood } from './entities/mood.entity';
import { CreateMoodDto } from './dto/create-mood.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class MoodService {
  constructor(
    @InjectRepository(Mood)
    private moodRepository: Repository<Mood>,
  ) {}

  async create(user: User, createMoodDto: CreateMoodDto): Promise<Mood> {
    const mood = this.moodRepository.create({
      ...createMoodDto,
      user,
    });

    return this.moodRepository.save(mood);
  }

  async findAll(userId: string): Promise<Mood[]> {
    return this.moodRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Mood> {
    const mood = await this.moodRepository.findOne({
      where: { id, user: { id: userId } },
    });

    if (!mood) {
      throw new NotFoundException(`Mood entry with ID ${id} not found`);
    }

    return mood;
  }

  async findByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<Mood[]> {
    return this.moodRepository.find({
      where: {
        user: { id: userId },
        createdAt: Between(startDate, endDate),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async getMoodStats(
    userId: string,
    days: number = 30,
  ): Promise<{
    totalEntries: number;
    averageMood: number;
    moodCounts: Record<number, number>;
    period: string;
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moods = await this.moodRepository.find({
      where: {
        user: { id: userId },
        createdAt: Between(startDate, new Date()),
      },
    });

    const totalEntries = moods.length;
    const averageMood =
      totalEntries > 0
        ? moods.reduce((sum, mood) => sum + mood.level, 0) / totalEntries
        : 0;

    const moodCounts = moods.reduce((acc, mood) => {
      acc[mood.level] = (acc[mood.level] || 0) + 1;
      return acc;
    }, {});

    return {
      totalEntries,
      averageMood: Math.round(averageMood * 10) / 10,
      moodCounts,
      period: `${days} days`,
    };
  }

  async getWeeklyTrends(
    userId: string,
  ): Promise<
    Array<{ date: string; averageMood: number; totalEntries: number }>
  > {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const moods = await this.findByDateRange(userId, startDate, endDate);

    // Group by day
    const dailyMoods = moods.reduce((acc, mood) => {
      const dateKey = mood.createdAt.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(mood);
      return acc;
    }, {});

    // Calculate daily averages
    const trends = Object.entries(dailyMoods).map(([date, dayMoods]) => ({
      date,
      averageMood:
        (dayMoods as Mood[]).reduce(
          (sum: number, mood: Mood) => sum + mood.level,
          0,
        ) / (dayMoods as Mood[]).length,
      totalEntries: (dayMoods as Mood[]).length,
    }));

    return trends.sort((a, b) => a.date.localeCompare(b.date));
  }

  async update(
    id: string,
    userId: string,
    updateMoodDto: Partial<CreateMoodDto>,
  ): Promise<Mood> {
    const mood = await this.findOne(id, userId);

    Object.assign(mood, updateMoodDto);
    return this.moodRepository.save(mood);
  }

  async remove(id: string, userId: string): Promise<void> {
    const mood = await this.findOne(id, userId);
    await this.moodRepository.remove(mood);
  }

  async getRecentMoods(userId: string, limit: number = 10): Promise<Mood[]> {
    return this.moodRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
