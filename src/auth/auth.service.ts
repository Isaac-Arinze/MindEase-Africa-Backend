import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  AuthenticationException,
  AuthorizationException,
  ConflictException as CustomConflictException,
} from '../common/exceptions/base.exception';
import { AppLoggerService } from '../common/services/logger.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { RegisterIndividualDto } from './dto/register-individual.dto';
import { RegisterTherapistDto } from './dto/register-therapist.dto';
import { RegisterCaregiverDto } from './dto/register-caregiver.dto';
import { RegisterNgoDto } from './dto/register-ngo.dto';
import { RegisterParentGuardianDto } from './dto/register-parent-guardian.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { EmailService } from '../common/services/email.service';
import { OtpService } from '../common/services/otp.service';
import {
  RegistrationService,
  RegistrationData,
} from './services/registration.service';
import { UserRole, User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private otpService: OtpService,
    private configService: ConfigService,
    private registrationService: RegistrationService,
    private emailService: EmailService,
    private logger: AppLoggerService,
  ) {}

  private async verifyPassword(
    plainTextPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    try {
      return await bcrypt.compare(plainTextPassword, hashedPassword);
    } catch (error) {
      console.error('Error comparing passwords:', error);
      return false;
    }
  }

  /**
   * Legacy register method - maintained for backward compatibility
   */
  async register(registerDto: RegisterDto) {
    // Block admin registration via public endpoint
    if (registerDto.role === UserRole.ADMIN) {
      throw new AuthorizationException(
        'Admin accounts cannot be created via public registration. Please contact system administrator.',
        this.logger.getCorrelationId(),
      );
    }

    // Check if email exists
    const existingEmail = await this.usersService.findByEmail(
      registerDto.email,
    );
    if (existingEmail) {
      throw new CustomConflictException(
        'Email already registered',
        undefined,
        this.logger.getCorrelationId(),
      );
    }

    // Check if username exists
    const existingUsername = await this.usersService.findByUsername(
      registerDto.username,
    );
    if (existingUsername) {
      throw new CustomConflictException(
        'Username already taken',
        undefined,
        this.logger.getCorrelationId(),
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    // Create user with profile (KYC status is automatically set in createWithVerification)
    const user = await this.usersService.createWithVerification({
      email: registerDto.email,
      username: registerDto.username,
      password: hashedPassword,
      role: registerDto.role,
      verificationToken: null, // Using OTP instead
      profile: {
        fullname: registerDto.fullname,
        phone: registerDto.phone,
      },
    });

    // Generate OTP (6-digit code, expires in 10 minutes)
    const { otp, expiryDate } = this.otpService.generateOtpWithExpiry(10);

    // Save OTP to user
    await this.usersService.updateVerificationOtp(user.id, otp, expiryDate);

    // Send OTP verification email
    try {
      await this.emailService.sendOtpVerificationEmail(
        user.email,
        otp,
        user.profile?.fullname?.split(' ')[0],
        10, // 10 minutes expiry
      );
      console.log(`✅ OTP verification email sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send OTP email:', error);
      console.log(`🔑 OTP for ${user.email}: ${otp}`);
    }

    return {
      user: this.sanitizeUser(user),
      message:
        'Registration successful. Please check your email for the verification code.',
      requiresVerification: true,
    };
  }

  /**
   * Register Individual user
   */
  async registerIndividual(dto: RegisterIndividualDto) {
    const registrationData =
      this.registrationService.processIndividualRegistration(dto);
    return this.processRegistration(registrationData);
  }

  /**
   * Register Therapist user
   */
  async registerTherapist(dto: RegisterTherapistDto) {
    // Therapist-specific data (including license number) will be validated during KYC
    const registrationData =
      this.registrationService.processTherapistRegistration(dto);
    return this.processRegistration(registrationData);
  }

  /**
   * Register Caregiver user
   */
  async registerCaregiver(dto: RegisterCaregiverDto) {
    const registrationData =
      this.registrationService.processCaregiverRegistration(dto);
    return this.processRegistration(registrationData);
  }

  /**
   * Register Parent/Guardian user
   */
  async registerParentGuardian(dto: RegisterParentGuardianDto) {
    const registrationData =
      this.registrationService.processParentGuardianRegistration(dto);
    return this.processRegistration(registrationData);
  }

  /**
   * Register NGO organization
   */
  async registerNgo(dto: RegisterNgoDto) {
    // Check if registration number is unique
    const existingRegistration =
      await this.usersService.findByRegistrationNumber(
        dto.ngoData.registrationNumber,
      );
    if (existingRegistration) {
      throw new CustomConflictException(
        'Organization registration number already exists',
        undefined,
        this.logger.getCorrelationId(),
      );
    }

    const registrationData =
      this.registrationService.processNgoRegistration(dto);
    return this.processRegistration(registrationData);
  }

  /**
   * Common registration processing logic
   */
  private async processRegistration(registrationData: RegistrationData) {
    // Check if email exists
    const existingEmail = await this.usersService.findByEmail(
      registrationData.email,
    );
    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    // Check if username exists
    const existingUsername = await this.usersService.findByUsername(
      registrationData.username,
    );
    if (existingUsername) {
      throw new ConflictException('Username already taken');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registrationData.password, 12);

    // Calculate profile completion
    const completionPercentage =
      this.registrationService.calculateProfileCompletion(
        registrationData.profile,
        registrationData.role,
      );

    // Create user with profile (without verification token)
    const user = await this.usersService.createWithVerification({
      email: registrationData.email,
      username: registrationData.username,
      password: hashedPassword,
      role: registrationData.role,
      verificationToken: null, // Not using token anymore
      areaOfSpecializationIds: registrationData.areaOfSpecializationIds,
      profile: {
        ...registrationData.profile,
        isProfileComplete: completionPercentage === 100,
        completionPercentage,
      },
    });

    // Generate OTP (6-digit code, expires in 10 minutes)
    const { otp, expiryDate } = this.otpService.generateOtpWithExpiry(10);

    // Save OTP to user
    await this.usersService.updateVerificationOtp(user.id, otp, expiryDate);

    // Send OTP verification email
    try {
      await this.emailService.sendOtpVerificationEmail(
        user.email,
        otp,
        user.profile?.fullname?.split(' ')[0],
        10, // 10 minutes expiry
      );
      console.log(`✅ OTP verification email sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send OTP email:', error);
      console.log(`🔑 OTP for ${user.email}: ${otp}`);
    }

    return {
      user: this.sanitizeUser(user),
      message:
        'Registration successful. Please check your email for the verification code.',
      requiresVerification: true,
    };
  }

  async login(loginDto: LoginDto) {
    // Normalize email
    const email = loginDto.email.toLowerCase().trim();
    this.logger.log(`Login attempt for: ${email}`, 'AuthService');

    // Find user
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      this.logger.warn(`User not found: ${email}`, 'AuthService');
      throw new AuthenticationException(
        'Invalid credentials',
        { email },
        this.logger.getCorrelationId(),
      );
    }

    // Debug info
    this.logger.debug(
      `User found: ${JSON.stringify({
        id: user.id,
        email: user.email,
        isActive: user.isActive,
        isVerified: user.isVerified,
        hasPassword: !!user.password,
        passwordHash: user.password?.substring(0, 10) + '...',
      })}`,
      'AuthService',
    );

    // Check if account is active
    if (!user.isActive) {
      this.logger.warn(
        `Login attempt for inactive user: ${user.id}`,
        'AuthService',
      );
      throw new UnauthorizedException('Account is suspended');
    }

    // Check if email is verified
    if (!user.isVerified) {
      this.logger.warn(
        `Login attempt with unverified email: ${user.id}`,
        'AuthService',
      );
      throw new UnauthorizedException(
        'Please verify your email address before logging in',
      );
    }

    // Verify password
    this.logger.debug('Verifying password...', 'AuthService');
    const isPasswordValid = await this.verifyPassword(
      loginDto.password,
      user.password,
    );
    this.logger.debug(`Password valid: ${isPasswordValid}`, 'AuthService');

    if (!isPasswordValid) {
      // Log additional debug info
      const testHash = await bcrypt.hash(loginDto.password, 10);
      this.logger.debug(`Test hash of input: ${testHash}`, 'AuthService');
      this.logger.debug(
        `Hash comparison result: ${testHash === user.password}`,
        'AuthService',
      );
      this.logger.warn(`Invalid password for user: ${user.id}`, 'AuthService');
      throw new UnauthorizedException('Invalid credentials');
    }

    console.log('Login successful for user:', user.id);

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // Update refresh token and last login
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);
    await this.usersService.updateLastLogin(user.id);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async refreshToken(userId: string, refreshToken: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null);
    return { message: 'Logged out successfully' };
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRATION'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('REFRESH_TOKEN_SECRET'),
        expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRATION'),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour in seconds
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(forgotPasswordDto.email);
    if (!user) {
      // Don't reveal if email exists or not for security
      return {
        message: 'If the email exists, a password reset link has been sent.',
      };
    }

    // Generate password reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(resetToken, 12);

    // Save reset token to user (expires in 1 hour)
    await this.usersService.updateResetToken(user.id, hashedToken);

    // Send email (if email service is available)
    try {
      await this.emailService.sendPasswordResetEmail(
        user.email,
        resetToken,
        user.profile?.fullname?.split(' ')[0],
      );
      console.log(`✅ Password reset email sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send password reset email:', error);
      console.log(`🔑 RESET TOKEN for ${user.email}: ${resetToken}`);
    }

    return {
      message: 'If the email exists, a password reset link has been sent.',
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, newPassword } = resetPasswordDto;

    // Find user by reset token
    const user = await this.usersService.findByResetToken(token);
    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update user password and clear reset token
    await this.usersService.updatePassword(user.id, hashedPassword);
    await this.usersService.clearResetToken(user.id);

    return { message: 'Password reset successfully' };
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { token } = verifyEmailDto;

    // Find user by verification token
    const user = await this.usersService.findByVerificationToken(token);
    if (!user) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    // Mark user as verified and clear verification token
    await this.usersService.verifyUser(user.id);
    await this.usersService.clearVerificationToken(user.id);

    // Send welcome email after successful verification
    try {
      await this.emailService.sendWelcomeEmail(
        user.email,
        user.profile?.fullname?.split(' ')[0] || 'User',
        user.role,
      );
      console.log(`✅ Welcome email sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send welcome email:', error);
      // Don't fail verification if welcome email fails
    }

    return { message: 'Email verified successfully' };
  }

  async resendVerificationEmail(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isVerified) {
      throw new BadRequestException('User is already verified');
    }

    // Generate new OTP
    const { otp, expiryDate } = this.otpService.generateOtpWithExpiry(10);

    // Save OTP
    await this.usersService.updateVerificationOtp(user.id, otp, expiryDate);

    // Send OTP email
    try {
      await this.emailService.sendOtpVerificationEmail(
        user.email,
        otp,
        user.profile?.fullname?.split(' ')[0],
        10,
      );
      console.log(`✅ OTP verification email sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send OTP email:', error);
      console.log(`🔑 OTP for ${user.email}: ${otp}`);
    }

    return { message: 'Verification code sent successfully' };
  }

  /**
   * Verify email with OTP
   */
  async verifyEmailWithOtp(otp: string) {
    // Find user by OTP
    const user = await this.usersService.findByVerificationOtp(otp);

    if (!user) {
      throw new BadRequestException('Invalid verification code');
    }

    // Check if OTP expired
    if (
      !user.verificationOtpExpiry ||
      user.verificationOtpExpiry < new Date()
    ) {
      throw new BadRequestException(
        'Verification code has expired. Please request a new one.',
      );
    }

    // Mark user as verified and clear OTP
    await this.usersService.verifyUser(user.id);
    await this.usersService.clearVerificationOtp(user.id);

    // Send welcome email
    try {
      await this.emailService.sendWelcomeEmail(
        user.email,
        user.profile?.fullname?.split(' ')[0] || 'User',
        user.role,
      );
      console.log(`✅ Welcome email sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send welcome email:', error);
    }

    return { message: 'Email verified successfully' };
  }

  /**
   * Request password reset with OTP
   */
  async forgotPasswordWithOtp(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      // Don't reveal if email exists
      return { message: 'If the email exists, a reset code has been sent.' };
    }

    // Generate OTP
    const { otp, expiryDate } = this.otpService.generateOtpWithExpiry(10);

    // Save OTP
    await this.usersService.updateResetOtp(user.id, otp, expiryDate);

    // Send OTP email
    try {
      await this.emailService.sendOtpPasswordResetEmail(
        user.email,
        otp,
        user.profile?.fullname?.split(' ')[0],
        10,
      );
      console.log(`✅ Password reset OTP sent to ${user.email}`);
    } catch (error) {
      console.error('❌ Failed to send OTP:', error);
      console.log(`🔑 Reset OTP for ${user.email}: ${otp}`);
    }

    return { message: 'If the email exists, a reset code has been sent.' };
  }

  /**
   * Reset password with OTP
   */
  async resetPasswordWithOtp(otp: string, newPassword: string) {
    // Find user by OTP
    const user = await this.usersService.findByResetOtp(otp);

    if (!user) {
      throw new BadRequestException('Invalid reset code');
    }

    // Check if OTP expired
    if (!user.resetOtpExpiry || user.resetOtpExpiry < new Date()) {
      throw new BadRequestException(
        'Reset code has expired. Please request a new one.',
      );
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password and clear OTP
    await this.usersService.updatePassword(user.id, hashedPassword);
    await this.usersService.clearResetOtp(user.id);

    return { message: 'Password reset successfully' };
  }

  /**
   * Google OAuth login
   */
  async loginWithGoogle(googleUser: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    accessToken: string;
  }) {
    const { email, firstName, lastName, picture } = googleUser;

    // Find user by email
    let user = await this.usersService.findByEmail(email);

    if (user) {
      if (!user.isActive) {
        throw new UnauthorizedException('Account is suspended');
      }

      // Since Google verified, mark as verified if not
      if (!user.isVerified) {
        await this.usersService.verifyUser(user.id);
      }
    } else {
      // New user, create with Google data
      const username = await this.generateUsernameFromEmail(email);
      const fakePassword = bcrypt.hashSync(
        crypto.randomBytes(32).toString('hex'),
        12,
      ); // Random password for OAuth users

      // Create user as Individual by default
      user = await this.usersService.createWithVerification({
        email,
        username,
        password: fakePassword,
        role: UserRole.USER,
        verificationToken: null,
        profile: {
          fullname: `${firstName} ${lastName}`.trim(),
          avatarUrl: picture,
          // Set profile as complete since OAuth provides what we need
          isProfileComplete: true,
          completionPercentage: 100,
        },
      });

      // Mark user as verified since Google did
      await this.usersService.verifyUser(user.id);

      // Send welcome email
      try {
        await this.emailService.sendWelcomeEmail(
          user.email,
          firstName,
          user.role,
        );
        console.log(`✅ Welcome email sent to ${user.email} via Google OAuth`);
      } catch (error) {
        console.error('❌ Failed to send welcome email:', error);
      }
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // Update refresh token and last login
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);
    await this.usersService.updateLastLogin(user.id);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  /**
   * Generate a unique username from email
   */
  private async generateUsernameFromEmail(email: string): Promise<string> {
    const baseUsername = email
      .split('@')[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    let username = baseUsername;
    let counter = 1;

    // Ensure uniqueness
    while (true) {
      const existingUser = await this.usersService.findByUsername(username);
      if (!existingUser) return username;
      username = `${baseUsername}${counter}`;
      counter++;
      if (counter > 100) {
        // Fallback: generate completely random
        username = crypto.randomBytes(8).toString('hex');
      }
    }
  }

  sanitizeUser(user: User) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, refreshToken, ...sanitized } = user;
    return sanitized;
  }
}
