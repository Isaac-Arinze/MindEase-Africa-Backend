import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { MoodService } from './mood.service';
import { CreateMoodDto } from './dto/create-mood.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@ApiTags('Mood Tracking')
@Controller('mood')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MoodController {
  constructor(private readonly moodService: MoodService) {}

  @Post()
  @ApiOperation({ summary: 'Record a new mood entry' })
  @ApiResponse({ status: 201, description: 'Mood entry created successfully' })
  async create(@Body() createMoodDto: CreateMoodDto, @User() user) {
    const mood = await this.moodService.create(user, createMoodDto);
    return {
      success: true,
      message: 'Mood recorded successfully',
      data: mood,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all mood entries for the current user' })
  async findAll(@User('id') userId: string) {
    const moods = await this.moodService.findAll(userId);
    return {
      success: true,
      data: moods,
    };
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent mood entries' })
  async getRecent(@User('id') userId: string, @Query('limit') limit?: string) {
    const moods = await this.moodService.getRecentMoods(
      userId,
      limit ? parseInt(limit) : 10,
    );
    return {
      success: true,
      data: moods,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get mood statistics' })
  async getStats(
    @User('id') userId: string,
    @Query('days') days?: string,
  ) {
    const stats = await this.moodService.getMoodStats(
      userId,
      days ? parseInt(days) : 30,
    );
    return {
      success: true,
      data: stats,
    };
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get weekly mood trends' })
  async getTrends(@User('id') userId: string) {
    const trends = await this.moodService.getWeeklyTrends(userId);
    return {
      success: true,
      data: trends,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific mood entry' })
  async findOne(@Param('id') id: string, @User('id') userId: string) {
    const mood = await this.moodService.findOne(id, userId);
    return {
      success: true,
      data: mood,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a mood entry' })
  async update(
    @Param('id') id: string,
    @Body() updateMoodDto: Partial<CreateMoodDto>,
    @User('id') userId: string,
  ) {
    const mood = await this.moodService.update(id, userId, updateMoodDto);
    return {
      success: true,
      message: 'Mood updated successfully',
      data: mood,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a mood entry' })
  async remove(@Param('id') id: string, @User('id') userId: string) {
    await this.moodService.remove(id, userId);
    return {
      success: true,
      message: 'Mood entry deleted successfully',
    };
  }
}
