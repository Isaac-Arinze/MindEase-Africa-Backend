import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { KycService } from './kyc.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { VerifyKycDto } from './dto/verify-kyc.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { SkipKycCheck } from '../common/decorators/skip-kyc-check.decorator';

@ApiTags('KYC')
@Controller('kyc')
@SkipKycCheck()
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post('submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit KYC documents for verification' })
  @ApiResponse({
    status: 200,
    description: 'KYC documents submitted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid data or KYC not required',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async submitKyc(@Req() req: any, @Body() submitKycDto: SubmitKycDto) {
    return this.kycService.submitKyc(req.user.sub, submitKycDto);
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get KYC status and documents' })
  @ApiResponse({
    status: 200,
    description: 'KYC status retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getKycStatus(@Req() req: any) {
    return this.kycService.getKycStatus(req.user.sub);
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all pending KYC submissions (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Pending KYC submissions retrieved',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getPendingKyc() {
    return this.kycService.getPendingKyc();
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify or reject KYC submission (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'KYC verified/rejected successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - invalid status' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyKyc(@Body() verifyKycDto: VerifyKycDto) {
    return this.kycService.verifyKyc(verifyKycDto);
  }
}
