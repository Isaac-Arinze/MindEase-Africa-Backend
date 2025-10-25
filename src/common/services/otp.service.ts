import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

export interface OtpResult {
  otp: string;
  hashedOtp: string;
  expiryDate: Date;
}

@Injectable()
export class OtpService {
  /**
   * Generate a 6-digit OTP
   * @param length - Length of OTP (default: 6)
   * @returns OTP string
   */
  generateOtp(length: number = 6): string {
    // Generate cryptographically secure random number
    const randomBytes = crypto.randomBytes(4);
    const randomNumber = randomBytes.readUInt32BE(0);
    
    // Convert to string and pad with zeros
    const otp = (randomNumber % Math.pow(10, length))
      .toString()
      .padStart(length, '0');
    
    return otp;
  }

  /**
   * Generate OTP with hash and expiry
   * @param expiryMinutes - Minutes until OTP expires (default: 10)
   * @returns OTP, hashed OTP, and expiry date
   */
  generateOtpWithExpiry(expiryMinutes: number = 10): OtpResult {
    const otp = this.generateOtp();
    const hashedOtp = this.hashOtp(otp);
    const expiryDate = new Date(Date.now() + expiryMinutes * 60 * 1000);

    return {
      otp,
      hashedOtp,
      expiryDate,
    };
  }

  /**
   * Hash OTP for secure storage
   * @param otp - Plain OTP
   * @returns Hashed OTP
   */
  hashOtp(otp: string): string {
    return crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');
  }

  /**
   * Verify OTP against hashed version
   * @param plainOtp - OTP provided by user
   * @param hashedOtp - Hashed OTP from database
   * @returns True if OTP matches
   */
  verifyOtp(plainOtp: string, hashedOtp: string): boolean {
    const hashedInput = this.hashOtp(plainOtp);
    return hashedInput === hashedOtp;
  }

  /**
   * Check if OTP has expired
   * @param expiryDate - OTP expiry date
   * @returns True if expired
   */
  isOtpExpired(expiryDate: Date): boolean {
    return new Date() > expiryDate;
  }

  /**
   * Format OTP for display (e.g., "123 456")
   * @param otp - OTP string
   * @returns Formatted OTP
   */
  formatOtp(otp: string): string {
    return otp.match(/.{1,3}/g)?.join(' ') || otp;
  }

  /**
   * Calculate remaining time until OTP expires
   * @param expiryDate - OTP expiry date
   * @returns Minutes remaining
   */
  getRemainingMinutes(expiryDate: Date): number {
    const now = new Date();
    const diff = expiryDate.getTime() - now.getTime();
    return Math.max(0, Math.floor(diff / (60 * 1000)));
  }
}
