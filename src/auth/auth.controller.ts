import { Request, Response } from 'express';
import { User } from '../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user?: User;
}

import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { RegisterIndividualDto } from './dto/register-individual.dto';
import { RegisterTherapistDto } from './dto/register-therapist.dto';
import { RegisterCaregiverDto } from './dto/register-caregiver.dto';
import { RegisterNgoDto } from './dto/register-ngo.dto';
import { RegisterParentGuardianDto } from './dto/register-parent-guardian.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import {
  VerifyOtpDto,
  ResendOtpDto,
  ResetPasswordWithOtpDto,
} from './dto/verify-otp.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { SkipKycCheck } from '../common/decorators/skip-kyc-check.decorator';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@ApiTags('Authentication')
@Controller('auth')
@SkipKycCheck()
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register a new user (Legacy - use role-specific endpoints)',
  })
  async register(@Body() registerDto: RegisterDto) {
    const result = await this.authService.register(registerDto);
    return {
      success: true,
      message: 'Registration successful',
      data: result,
    };
  }

  @Post('register/individual')
  @ApiOperation({ summary: 'Register as an Individual user' })
  async registerIndividual(@Body() registerDto: RegisterIndividualDto) {
    const result = await this.authService.registerIndividual(registerDto);
    return {
      success: true,
      message: 'Individual account created successfully',
      data: result,
    };
  }

  @Post('register/therapist')
  @ApiOperation({ summary: 'Register as a Therapist' })
  async registerTherapist(@Body() registerDto: RegisterTherapistDto) {
    const result = await this.authService.registerTherapist(registerDto);
    return {
      success: true,
      message: 'Therapist account created successfully',
      data: result,
    };
  }

  @Post('register/caregiver')
  @ApiOperation({
    summary: 'Register as a Caregiver / Special Needs Professional',
  })
  async registerCaregiver(@Body() registerDto: RegisterCaregiverDto) {
    const result = await this.authService.registerCaregiver(registerDto);
    return {
      success: true,
      message: 'Caregiver account created successfully',
      data: result,
    };
  }

  @Post('register/parent-guardian')
  @ApiOperation({ summary: 'Register as a Parent / Guardian' })
  async registerParentGuardian(@Body() registerDto: RegisterParentGuardianDto) {
    const result = await this.authService.registerParentGuardian(registerDto);
    return {
      success: true,
      message: 'Parent/Guardian account created successfully',
      data: result,
    };
  }

  @Post('register/ngo')
  @ApiOperation({ summary: 'Register as an NGO Organization' })
  async registerNgo(@Body() registerDto: RegisterNgoDto) {
    const result = await this.authService.registerNgo(registerDto);
    return {
      success: true,
      message: 'NGO organization account created successfully',
      data: result,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  async login(@Body() loginDto: LoginDto) {
    const result = await this.authService.login(loginDto);
    return {
      success: true,
      data: result,
    };
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const result = await this.authService.refreshToken(
      req.user.id,
      refreshTokenDto.refreshToken,
    );
    return {
      success: true,
      data: result,
    };
  }

  @Post('test-auth')
  @ApiOperation({ summary: 'Test authentication (debug endpoint)' })
  async testAuth(@Body() credentials: { email: string; password: string }) {
    // Direct test with known hash
    const knownHash =
      '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW'; // 'admin@123'
    const isMatch = await bcrypt.compare(credentials.password, knownHash);

    // Test with user from DB
    const user = await this.usersService.findByEmail(credentials.email);
    let dbMatch = false;
    if (user) {
      dbMatch = await bcrypt.compare(credentials.password, user.password);
    }

    return {
      input: {
        email: credentials.email,
        passwordLength: credentials.password.length,
      },
      knownHash: {
        match: isMatch,
        hash: knownHash,
      },
      database: {
        userExists: !!user,
        passwordMatch: dbMatch,
        storedHash: user ? user.password.substring(0, 30) + '...' : null,
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        bcryptVersion: 'bcryptjs',
      },
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user' })
  async logout(@Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    await this.authService.logout(userId);
    return { message: 'Logged out successfully' };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset' })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    const result = await this.authService.forgotPassword(forgotPasswordDto);
    return {
      success: true,
      ...result,
    };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    const result = await this.authService.resetPassword(resetPasswordDto);
    return {
      success: true,
      ...result,
    };
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify email with token' })
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    const result = await this.authService.verifyEmail(verifyEmailDto);
    return {
      success: true,
      ...result,
    };
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend email verification code' })
  async resendVerificationEmail(
    @Body() resendVerificationDto: ResendVerificationDto,
  ) {
    const result = await this.authService.resendVerificationEmail(
      resendVerificationDto.email,
    );
    return {
      success: true,
      ...result,
    };
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify email with OTP code' })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    const result = await this.authService.verifyEmailWithOtp(verifyOtpDto.otp);
    return {
      success: true,
      ...result,
    };
  }

  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend verification OTP' })
  async resendOtp(@Body() resendOtpDto: ResendOtpDto) {
    const result = await this.authService.resendVerificationEmail(
      resendOtpDto.email,
    );
    return {
      success: true,
      ...result,
    };
  }

  @Post('forgot-password-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset OTP' })
  async forgotPasswordOtp(@Body() forgotPasswordDto: ForgotPasswordDto) {
    const result = await this.authService.forgotPasswordWithOtp(
      forgotPasswordDto.email,
    );
    return {
      success: true,
      ...result,
    };
  }

  @Post('reset-password-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with OTP' })
  async resetPasswordOtp(@Body() resetPasswordDto: ResetPasswordWithOtpDto) {
    const result = await this.authService.resetPasswordWithOtp(
      resetPasswordDto.otp,
      resetPasswordDto.newPassword,
    );
    return {
      success: true,
      ...result,
    };
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth login' })
  async googleAuth(@Req() _req: Request) {
    // Intentionally left blank - handled by Google OAuth guard/strategy
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  async googleAuthRedirect(@Req() _req, @Res() res: Response) {
    try {
      const result = await this.authService.loginWithGoogle(_req.user);
      return res.json({
        success: true,
        message: 'Google authentication successful',
        data: result,
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getCurrentUser(@Req() req: AuthenticatedRequest) {
    return {
      success: true,
      data: this.authService.sanitizeUser(req.user),
    };
  }
}
