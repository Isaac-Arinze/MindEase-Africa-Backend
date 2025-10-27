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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { JournalService } from './journal.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { JournalVisibility } from './entities/journal.entity';

@ApiTags('Journal')
@Controller('journal')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class JournalController {
  constructor(private readonly journalService: JournalService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new journal entry' })
  @ApiResponse({
    status: 201,
    description: 'Journal entry created successfully',
  })
  async create(@Body() createJournalDto: CreateJournalDto, @User() user) {
    const journal = await this.journalService.create(user, createJournalDto);
    return {
      success: true,
      message: 'Journal entry created successfully',
      data: journal,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all journal entries for the current user' })
  async findAll(
    @User('id') userId: string,
    @Query('visibility') visibility?: JournalVisibility,
  ) {
    const journals = await this.journalService.findAll(userId, visibility);
    return {
      success: true,
      data: journals,
    };
  }

  @Get('public')
  @ApiOperation({ summary: 'Get public journal entries' })
  async getPublicJournals(@Query('limit') limit?: string) {
    const journals = await this.journalService.getPublicJournals(
      limit ? parseInt(limit) : 20,
    );
    return {
      success: true,
      data: journals,
    };
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent journal entries' })
  async getRecent(@User('id') userId: string, @Query('limit') limit?: string) {
    const journals = await this.journalService.getRecentJournals(
      userId,
      limit ? parseInt(limit) : 10,
    );
    return {
      success: true,
      data: journals,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get journal statistics' })
  async getStats(@User('id') userId: string, @Query('days') days?: string) {
    const stats = await this.journalService.getJournalStats(
      userId,
      days ? parseInt(days) : 30,
    );
    return {
      success: true,
      data: stats,
    };
  }

  @Get('search')
  @ApiOperation({ summary: 'Search journal entries' })
  async searchJournals(
    @User('id') userId: string,
    @Query('q') searchTerm: string,
    @Query('visibility') visibility?: JournalVisibility,
  ) {
    const journals = await this.journalService.searchJournals(
      userId,
      searchTerm,
      visibility,
    );
    return {
      success: true,
      data: journals,
    };
  }

  @Get('tag/:tag')
  @ApiOperation({ summary: 'Get journal entries by tag' })
  async findByTag(@Param('tag') tag: string, @User('id') userId: string) {
    const journals = await this.journalService.findByTag(userId, tag);
    return {
      success: true,
      data: journals,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific journal entry' })
  async findOne(@Param('id') id: string, @User('id') userId: string) {
    const journal = await this.journalService.findOne(id, userId);
    return {
      success: true,
      data: journal,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a journal entry' })
  async update(
    @Param('id') id: string,
    @Body() updateJournalDto: Partial<CreateJournalDto>,
    @User('id') userId: string,
  ) {
    const journal = await this.journalService.update(
      id,
      userId,
      updateJournalDto,
    );
    return {
      success: true,
      message: 'Journal entry updated successfully',
      data: journal,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a journal entry' })
  async remove(@Param('id') id: string, @User('id') userId: string) {
    await this.journalService.remove(id, userId);
    return {
      success: true,
      message: 'Journal entry deleted successfully',
    };
  }
}
