import {
  Controller,
  Get,
  Body,
  Param,
  Delete,
  Patch,
  UseGuards,
  Query,
  Post,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { KycVerificationDto } from './dto/kyc-verification.dto';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { User } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ========== KYC Management ==========

  @Get('kyc/pending')
  @ApiOperation({ summary: 'Get all pending KYC submissions' })
  @ApiResponse({ status: 200, description: 'Pending KYC submissions retrieved successfully' })
  async getPendingKycSubmissions() {
    return this.adminService.getPendingKycSubmissions();
  }

  @Get('kyc/user/:userId')
  @ApiOperation({ summary: 'Get KYC details for a specific user' })
  @ApiParam({ name: 'userId', description: 'User ID', type: String })
  @ApiResponse({ status: 200, description: 'KYC details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserKycDetails(@Param('userId') userId: string) {
    return this.adminService.getUserKycDetails(userId);
  }

  @Post('kyc/verify/:userId')
  @ApiOperation({ summary: 'Verify user KYC' })
  @ApiParam({ name: 'userId', description: 'User ID', type: String })
  @ApiBody({ type: KycVerificationDto })
  @ApiResponse({ status: 200, description: 'KYC verification processed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid KYC status' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyUserKyc(
    @Param('userId') userId: string,
    @Body() verificationDto: KycVerificationDto,
  ) {
    // Validate status
    if (!Object.values(KycStatus).includes(verificationDto.status)) {
      throw new BadRequestException('Invalid KYC status');
    }

    return this.adminService.verifyUserKyc(userId, verificationDto);
  }

  // ========== User Management ==========

  @Get('users')
  @ApiOperation({ summary: 'Get all users with filters (Admin only)' })
  @ApiQuery({ name: 'role', required: false, enum: Role })
  @ApiQuery({ name: 'kycStatus', required: false })
  @ApiQuery({ name: 'isVerified', required: false, type: Boolean })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async getAllUsers(
    @Query('role') role?: string,
    @Query('kycStatus') kycStatus?: string,
    @Query('isVerified') isVerified?: string,
    @Query('isActive') isActive?: string,
  ) {
    return this.adminService.getAllUsers({
      role,
      kycStatus,
      isVerified: isVerified === 'true',
      isActive: isActive === 'true',
    });
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get detailed user information (Admin only)' })
  @ApiResponse({ status: 200, description: 'User details retrieved' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserDetails(@Param('id') id: string) {
    return this.adminService.getUserDetails(id);
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Update user account status (Admin only)' })
  @ApiResponse({ status: 200, description: 'User status updated' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUserStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateUserStatusDto,
  ) {
    return this.adminService.updateUserStatus(id, updateStatusDto);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete user account (Admin only)' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  // ========== Dashboard Statistics ==========

  @Get('dashboard/stats')
  @ApiOperation({ summary: 'Get platform statistics (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('dashboard/kyc-stats')
  @ApiOperation({ summary: 'Get KYC verification statistics (Admin only)' })
  @ApiResponse({ status: 200, description: 'KYC stats retrieved' })
  async getKycStats() {
    return this.adminService.getKycStats();
  }

  @Get('dashboard/recent-users')
  @ApiOperation({ summary: 'Get recently registered users (Admin only)' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Recent users retrieved' })
  async getRecentUsers(@Query('limit') limit?: string) {
    return this.adminService.getRecentUsers(limit ? parseInt(limit) : 10);
  }

  // ========== User Search ==========

  @Get('search/users')
  @ApiOperation({
    summary: 'Search users by email, username, or name (Admin only)',
  })
  @ApiQuery({ name: 'q', required: true })
  @ApiResponse({ status: 200, description: 'Search results' })
  async searchUsers(@Query('q') query: string) {
    return this.adminService.searchUsers(query);
  }

  // ========== User Creation ==========

  @Post('users')
  @ApiOperation({ summary: 'Create a new user (Admin only)' })
  @ApiResponse({ 
    status: 201, 
    description: 'User created successfully',
    type: User,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'Email or username already in use' })
  async createUser(@Body() createUserDto: CreateUserAdminDto) {
    const user = await this.adminService.createUser(createUserDto);
    
    return {
      message: 'User created successfully',
      data: user,
      nextSteps: [
        'User needs to complete their profile',
        ...(createUserDto.role !== 'user' ? ['User needs to complete KYC verification'] : []),
        ...(createUserDto.sendVerificationEmail ? 
          ['Verification email sent with temporary password'] : 
          ['Please provide the temporary password to the user']
        )
      ]
    };
  }

  // ========== Therapist Management ==========

  @Get('therapists')
  @ApiOperation({ summary: 'Get all therapists (Admin only)' })
  @ApiQuery({ name: 'kycStatus', required: false })
  @ApiResponse({ status: 200, description: 'Therapists retrieved' })
  async getTherapists(@Query('kycStatus') kycStatus?: string) {
    return this.adminService.getTherapistsByStatus(kycStatus);
  }

  @Get('therapists/:id/details')
  @ApiOperation({ summary: 'Get detailed therapist information (Admin only)' })
  @ApiResponse({ status: 200, description: 'Therapist details retrieved' })
  async getTherapistDetails(@Param('id') id: string) {
    return this.adminService.getTherapistDetails(id);
  }
}
