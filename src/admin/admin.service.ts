import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
  ) {}

  /**
   * Get all users with optional filters
   */
  async getAllUsers(filters: {
    role?: string;
    kycStatus?: string;
    isVerified?: boolean;
    isActive?: boolean;
  }) {
    const where: Partial<User> = {};

    if (filters.role) {
      if (Object.values(UserRole).includes(filters.role as UserRole)) {
        where.role = filters.role as UserRole;
      }
    }
    if (filters.kycStatus) {
      if (Object.values(KycStatus).includes(filters.kycStatus as KycStatus)) {
        where.kycStatus = filters.kycStatus as KycStatus;
      }
    }
    if (filters.isVerified !== undefined) where.isVerified = filters.isVerified;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const users = await this.userRepository.find({
      where,
      relations: ['profile'],
      order: { createdAt: 'DESC' },
    });

    return {
      total: users.length,
      users: users.map((user) => this.sanitizeUser(user)),
    };
  }

  /**
   * Get detailed user information
   */
  async getUserDetails(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      ...this.sanitizeUser(user),
      metadata: {
        accountAge: this.calculateAccountAge(user.createdAt),
        lastLoginDaysAgo: user.lastLogin
          ? Math.floor(
              (Date.now() - user.lastLogin.getTime()) / (1000 * 60 * 60 * 24),
            )
          : null,
      },
    };
  }

  /**
   * Update user account status
   */
  async updateUserStatus(userId: string, updateStatusDto: UpdateUserStatusDto) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateStatusDto.isActive !== undefined) {
      user.isActive = updateStatusDto.isActive;
    }

    if (updateStatusDto.isVerified !== undefined) {
      user.isVerified = updateStatusDto.isVerified;
    }

    await this.userRepository.save(user);

    return {
      message: 'User status updated successfully',
      user: this.sanitizeUser(user),
    };
  }

  /**
   * Delete user account
   */
  async deleteUser(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === UserRole.ADMIN) {
      throw new Error('Cannot delete admin users');
    }

    await this.userRepository.remove(user);

    return {
      message: 'User deleted successfully',
      deletedUserId: userId,
    };
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    const [
      totalUsers,
      verifiedUsers,
      activeUsers,
      therapists,
      caregivers,
      ngos,
      pendingKyc,
      verifiedKyc,
      rejectedKyc,
    ] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { isVerified: true } }),
      this.userRepository.count({ where: { isActive: true } }),
      this.userRepository.count({ where: { role: UserRole.THERAPIST } }),
      this.userRepository.count({ where: { role: UserRole.CAREGIVER } }),
      this.userRepository.count({ where: { role: UserRole.NGO } }),
      this.userRepository.count({ where: { kycStatus: KycStatus.PENDING } }),
      this.userRepository.count({ where: { kycStatus: KycStatus.VERIFIED } }),
      this.userRepository.count({ where: { kycStatus: KycStatus.REJECTED } }),
    ]);

    // Get registrations in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentRegistrations = await this.userRepository
      .createQueryBuilder('user')
      .where('user.createdAt >= :date', { date: sevenDaysAgo })
      .getCount();

    return {
      users: {
        total: totalUsers,
        verified: verifiedUsers,
        active: activeUsers,
        recentRegistrations,
      },
      roles: {
        therapists,
        caregivers,
        ngos,
        regular: totalUsers - therapists - caregivers - ngos,
      },
      kyc: {
        pending: pendingKyc,
        verified: verifiedKyc,
        rejected: rejectedKyc,
        total: pendingKyc + verifiedKyc + rejectedKyc,
      },
    };
  }

  /**
   * Get KYC statistics
   */
  async getKycStats() {
    const stats: Array<{
      status: string;
      role: string;
      count: string;
    }> = await this.userRepository
      .createQueryBuilder('user')
      .select('user.kycStatus', 'status')
      .addSelect('user.role', 'role')
      .addSelect('COUNT(*)', 'count')
      .where('user.kycStatus != :notRequired', {
        notRequired: KycStatus.NOT_REQUIRED,
      })
      .groupBy('user.kycStatus')
      .addGroupBy('user.role')
      .getRawMany();

    return {
      breakdown: stats,
      summary: {
        pending: stats
          .filter((s) => s.status === (KycStatus.PENDING as string))
          .reduce((sum, s) => sum + parseInt(s.count), 0),
        verified: stats
          .filter((s) => s.status === (KycStatus.VERIFIED as string))
          .reduce((sum, s) => sum + parseInt(s.count), 0),
        rejected: stats
          .filter((s) => s.status === (KycStatus.REJECTED as string))
          .reduce((sum, s) => sum + parseInt(s.count), 0),
      },
    };
  }

  /**
   * Get recently registered users
   */
  async getRecentUsers(limit: number = 10) {
    const users = await this.userRepository.find({
      relations: ['profile'],
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return users.map((user) => this.sanitizeUser(user));
  }

  /**
   * Search users by email, username, or name
   */
  async searchUsers(query: string) {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.profile', 'profile')
      .where('user.email LIKE :query', { query: `%${query}%` })
      .orWhere('user.username LIKE :query', { query: `%${query}%` })
      .orWhere('profile.fullname LIKE :query', { query: `%${query}%` })
      .take(20)
      .getMany();

    return {
      count: users.length,
      results: users.map((user) => this.sanitizeUser(user)),
    };
  }

  /**
   * Get therapists by KYC status
   */
  async getTherapistsByStatus(kycStatus?: string) {
    const where: Partial<User> = { role: UserRole.THERAPIST };
    if (kycStatus) {
      if (Object.values(KycStatus).includes(kycStatus as KycStatus)) {
        where.kycStatus = kycStatus as KycStatus;
      }
    }

    const therapists = await this.userRepository.find({
      where,
      relations: ['profile'],
      order: { createdAt: 'DESC' },
    });

    return {
      total: therapists.length,
      therapists: therapists.map((user) => this.sanitizeUser(user)),
    };
  }

  /**
   * Get detailed therapist information
   */
  async getTherapistDetails(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId, role: UserRole.THERAPIST },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException('Therapist not found');
    }

    return {
      ...this.sanitizeUser(user),
      therapistData: user.profile?.roleSpecificData || {},
    };
  }

  /**
   * Sanitize user data (remove sensitive fields)
   */
  private sanitizeUser(user: User) {
    const {
      password: _password,
      refreshToken: _refreshToken,
      resetToken: _resetToken,
      verificationToken: _verificationToken,
      resetOtp: _resetOtp,
      verificationOtp: _verificationOtp,
      ...sanitized
    } = user;
    // Sensitive fields are intentionally extracted and discarded
    void [
      _password,
      _refreshToken,
      _resetToken,
      _verificationToken,
      _resetOtp,
      _verificationOtp,
    ];
    return sanitized;
  }

  /**
   * Calculate account age in days
   */
  private calculateAccountAge(createdAt: Date): number {
    return Math.floor(
      (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24),
    );
  }
}
