import { Injectable, NotFoundException } from '@nestjs/common';

// ⚠️ TEMPORARY STUB SERVICE - MongoDB Migration In Progress
// This is a placeholder that allows the app to compile
// All methods throw "Not Implemented" errors

// TODO: Convert this service to use Mongoose instead of TypeORM
// See MONGODB_MIGRATION_GUIDE.md for instructions

@Injectable()
export class UsersService {
  constructor() {
    console.warn('⚠️⚠️⚠️ UsersService is currently DISABLED during MongoDB migration ⚠️⚠️⚠️');
    console.warn('All user-related endpoints will return 501 Not Implemented');
    console.warn('See MONGODB_MIGRATION_GUIDE.md to complete the migration');
  }

  private notImplemented(): never {
    throw new Error('UsersService methods are disabled during MongoDB migration. Please convert entities to Mongoose schemas.');
  }

  async create(userData: any): Promise<any> {
    this.notImplemented();
  }

  async createWithVerification(userData: any): Promise<any> {
    this.notImplemented();
  }

  async findByEmail(email: string): Promise<any> {
    this.notImplemented();
  }

  async findByUsername(username: string): Promise<any> {
    this.notImplemented();
  }

  async findById(id: string): Promise<any> {
    this.notImplemented();
  }

  async findByLicenseNumber(licenseNumber: string): Promise<any> {
    this.notImplemented();
  }

  async findByRegistrationNumber(registrationNumber: string): Promise<any> {
    this.notImplemented();
  }

  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    this.notImplemented();
  }

  async updateResetToken(userId: string, resetToken: string): Promise<void> {
    this.notImplemented();
  }

  async findByResetToken(token: string): Promise<any> {
    this.notImplemented();
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    this.notImplemented();
  }

  async clearResetToken(userId: string): Promise<void> {
    this.notImplemented();
  }

  async findByVerificationToken(token: string): Promise<any> {
    this.notImplemented();
  }

  async verifyUser(userId: string): Promise<void> {
    this.notImplemented();
  }

  async clearVerificationToken(userId: string): Promise<void> {
    this.notImplemented();
  }

  async updateVerificationToken(userId: string, verificationToken: string): Promise<void> {
    this.notImplemented();
  }

  async updateVerificationOtp(userId: string, hashedOtp: string, expiryDate: Date): Promise<void> {
    this.notImplemented();
  }

  async updateResetOtp(userId: string, hashedOtp: string, expiryDate: Date): Promise<void> {
    this.notImplemented();
  }

  async findByVerificationOtp(otp: string): Promise<any> {
    this.notImplemented();
  }

  async findByResetOtp(otp: string): Promise<any> {
    this.notImplemented();
  }

  async clearVerificationOtp(userId: string): Promise<void> {
    this.notImplemented();
  }

  async clearResetOtp(userId: string): Promise<void> {
    this.notImplemented();
  }

  async updateLastLogin(userId: string): Promise<void> {
    this.notImplemented();
  }

  async updateProfile(userId: string, updateData: any): Promise<any> {
    this.notImplemented();
  }

  async findAll(): Promise<any[]> {
    this.notImplemented();
  }

  async findOne(id: number): Promise<any> {
    this.notImplemented();
  }

  async update(id: number, updateUserDto: Partial<any>): Promise<any> {
    this.notImplemented();
  }

  async remove(id: number): Promise<void> {
    this.notImplemented();
  }

  async createProfile(userId: number, updateProfileDto: any): Promise<any> {
    this.notImplemented();
  }

  async getProfile(userId: number): Promise<any> {
    this.notImplemented();
  }

  async updateUser(user: any): Promise<any> {
    this.notImplemented();
  }

  async removeUser(user: any): Promise<void> {
    this.notImplemented();
  }

  async createProfileByUserId(userId: string, updateProfileDto: any): Promise<any> {
    this.notImplemented();
  }

  async getProfileByUserId(userId: string): Promise<any> {
    this.notImplemented();
  }
}
