import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { AreaOfSpecialization } from './entities/area-of-specialization.entity';
import { KycStatus } from '../auth/enums/kyc-status.enum';
// import * as bcrypt from 'bcrypt';
// import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateTherapistProfileDto } from './dto/update-therapist-profile.dto';
import { TherapistData } from './interfaces/role-specific-data.interface';

interface CreateUserWithVerificationData {
  email: string;
  username: string;
  password: string;
  role: UserRole;
  verificationToken: string;
  areaOfSpecializationIds?: number[];
  profile: Partial<Profile>;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Profile)
    private profilesRepository: Repository<Profile>,
  ) {}

  async createWithVerification(
    userData: CreateUserWithVerificationData,
  ): Promise<User> {
    return await this.usersRepository.manager.transaction(async (manager) => {
      // Determine KYC status based on role
      const requiresKyc = [
        UserRole.THERAPIST,
        UserRole.CAREGIVER,
        UserRole.NGO,
      ].includes(userData.role);
      const kycStatus = requiresKyc
        ? KycStatus.PENDING
        : KycStatus.NOT_REQUIRED;

      const user = manager.create(User, {
        email: userData.email,
        username: userData.username,
        password: userData.password,
        role: userData.role,
        verificationToken: userData.verificationToken,
        isVerified: false,
        kycStatus,
      });

      const savedUser = await manager.save(User, user);

      // Create profile
      const profile = manager.create(Profile, {
        ...userData.profile,
        user: savedUser,
      });
      await manager.save(Profile, profile);

      // Create area of specialization relationships for therapists and caregivers
      if (userData.areaOfSpecializationIds && userData.areaOfSpecializationIds.length > 0) {
        for (const specializationId of userData.areaOfSpecializationIds) {
          // Verify the specialization exists
          const specialization = await manager.findOne(AreaOfSpecialization, {
            where: { id: specializationId.toString() },
          });
          if (!specialization) {
            throw new Error(`Area of specialization with ID ${specializationId} not found`);
          }

          // Create the relationship
          await manager.query(
            'INSERT INTO therapist_specializations ("userId", "areaOfSpecializationId") VALUES ($1, $2)',
            [savedUser.id, specializationId]
          );
        }
      }

      const result = await manager.findOne(User, {
        where: { id: savedUser.id },
        relations: ['profile'],
      });
      if (!result) {
        throw new Error('Failed to retrieve created user');
      }
      return result;
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['profile'],
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { username: username.toLowerCase() },
      relations: ['profile'],
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['profile'],
    });
  }

  async findByLicenseNumber(licenseNumber: string): Promise<User | null> {
    const profiles = await this.profilesRepository
      .createQueryBuilder('profile')
      .leftJoinAndSelect('profile.user', 'user')
      .where(
        'profile."roleSpecificData"->>\'licenseNumber\' = :licenseNumber',
        {
          licenseNumber,
        },
      )
      .getOne();

    return profiles?.user || null;
  }

  async findByRegistrationNumber(
    registrationNumber: string,
  ): Promise<User | null> {
    const profiles = await this.profilesRepository
      .createQueryBuilder('profile')
      .leftJoinAndSelect('profile.user', 'user')
      .where(
        'profile."roleSpecificData"->>\'registrationNumber\' = :registrationNumber',
        {
          registrationNumber,
        },
      )
      .getOne();

    return profiles?.user || null;
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string | null,
  ): Promise<void> {
    const hashedToken = refreshToken
      ? await bcrypt.hash(refreshToken, 12)
      : undefined;

    await this.usersRepository.update(userId, {
      refreshToken: hashedToken,
    });
  }

  async updateResetToken(userId: string, resetToken: string): Promise<void> {
    await this.usersRepository.update(userId, {
      resetToken: resetToken,
    });
  }

  async findByResetToken(token: string): Promise<User | null> {
    // Since we're storing hashed tokens, we need to find all users with reset tokens and compare
    const users = await this.usersRepository.find({
      where: {
        resetToken: Not(IsNull()),
      },
      relations: ['profile'],
    });

    for (const user of users) {
      if (user.resetToken && (await bcrypt.compare(token, user.resetToken))) {
        return user;
      }
    }

    return null;
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await this.usersRepository.update(userId, {
      password: hashedPassword,
      resetToken: undefined,
    });
  }

  async clearResetToken(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      resetToken: undefined,
    });
  }

  async findByVerificationToken(token: string): Promise<User | null> {
    // Since we're storing hashed tokens, we need to find all users with verification tokens and compare
    const users = await this.usersRepository.find({
      where: {
        verificationToken: Not(IsNull()),
      },
      relations: ['profile'],
    });

    for (const user of users) {
      if (
        user.verificationToken &&
        (await bcrypt.compare(token, user.verificationToken))
      ) {
        return user;
      }
    }

    return null;
  }

  async verifyUser(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      isVerified: true,
      verificationToken: undefined,
    });
  }

  async clearVerificationToken(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      verificationToken: undefined,
    });
  }

  // OTP Methods (plain text storage)
  async updateVerificationOtp(
    userId: string,
    otp: string,
    expiryDate: Date,
  ): Promise<void> {
    await this.usersRepository.update(userId, {
      verificationOtp: otp,
      verificationOtpExpiry: expiryDate,
    });
  }

  async updateResetOtp(
    userId: string,
    otp: string,
    expiryDate: Date,
  ): Promise<void> {
    await this.usersRepository.update(userId, {
      resetOtp: otp,
      resetOtpExpiry: expiryDate,
    });
  }

  async findByVerificationOtp(otp: string): Promise<User | null> {
    // Direct comparison - OTPs are now stored as plain text
    return await this.usersRepository.findOne({
      where: {
        verificationOtp: otp,
      },
      relations: ['profile'],
    });
  }

  async findByResetOtp(otp: string): Promise<User | null> {
    // Direct comparison - OTPs are now stored as plain text
    return await this.usersRepository.findOne({
      where: {
        resetOtp: otp,
      },
      relations: ['profile'],
    });
  }

  async clearVerificationOtp(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      verificationOtp: undefined,
      verificationOtpExpiry: undefined,
    });
  }

  async clearResetOtp(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      resetOtp: undefined,
      resetOtpExpiry: undefined,
    });
  }

  async updateVerificationToken(
    userId: string,
    verificationToken: string,
  ): Promise<void> {
    await this.usersRepository.update(userId, {
      verificationToken: verificationToken,
    });
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      lastLogin: new Date(),
    });
  }

  async updateProfile(
    userId: string,
    updateData: Partial<UpdateProfileDto>,
  ): Promise<Profile> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.profilesRepository.update(user.profile.id, updateData);
    const updatedProfile = await this.profilesRepository.findOne({
      where: { id: user.profile.id },
    });
    if (!updatedProfile) {
      throw new NotFoundException('Profile not found');
    }
    return updatedProfile;
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      relations: ['profile'],
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id: id.toString() },
      relations: ['profile'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async update(
    id: number,
    updateUserDto: Partial<UpdateUserDto>,
  ): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }

  async createProfile(
    userId: number,
    updateProfileDto: UpdateProfileDto,
  ): Promise<Profile> {
    const user = await this.findOne(userId);
    const profile = this.profilesRepository.create({
      ...updateProfileDto,
      user,
    });
    const savedProfile = await this.profilesRepository.save(profile);
    return Array.isArray(savedProfile) ? savedProfile[0] : savedProfile;
  }

  async getProfile(userId: number): Promise<Profile> {
    const user = await this.findById(userId.toString());
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    if (!user.profile) {
      throw new NotFoundException(`Profile for user ID ${userId} not found`);
    }
    return user.profile;
  }

  async updateUser(user: User): Promise<User> {
    return this.usersRepository.save(user);
  }

  async removeUser(user: User): Promise<void> {
    await this.usersRepository.remove(user);
  }

  async createProfileByUserId(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<Profile> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    const profile = this.profilesRepository.create({
      ...updateProfileDto,
      user,
    });
    const savedProfile = await this.profilesRepository.save(profile);
    return Array.isArray(savedProfile) ? savedProfile[0] : savedProfile;
  }

  async getProfileByUserId(userId: string): Promise<Profile> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    if (!user.profile) {
      throw new NotFoundException(`Profile for user ID ${userId} not found`);
    }
    return user.profile;
  }

  async updateTherapistProfile(
    userId: string,
    therapistData: UpdateTherapistProfileDto,
  ): Promise<Profile> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.THERAPIST) {
      throw new NotFoundException('User is not a therapist');
    }

    const therapistProfileData: TherapistData = {
      licenseNumber: therapistData.licenseNumber,
      licenseType: therapistData.licenseType,
      licenseIssuingAuthority: therapistData.licenseIssuingAuthority,
      yearsOfExperience: therapistData.yearsOfExperience,
      specializations: therapistData.specializations,
      qualifications: therapistData.qualifications,
      professionalBio: therapistData.professionalBio,
      clinicName: therapistData.clinicName,
      clinicAddress: therapistData.clinicAddress,
      consultationFee: therapistData.consultationFee,
      languagesSpoken: therapistData.languagesSpoken,
      certifications: therapistData.certifications,
    };

    await this.profilesRepository.update(user.profile.id, {
      roleSpecificData: therapistProfileData,
    });

    const updatedProfile = await this.profilesRepository.findOne({
      where: { id: user.profile.id },
    });
    if (!updatedProfile) {
      throw new NotFoundException('Profile not found');
    }
    return updatedProfile;
  }
}
