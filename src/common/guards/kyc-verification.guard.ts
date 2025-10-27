import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../users/entities/user.entity';
import { KycStatus } from '../../auth/enums/kyc-status.enum';

export const SKIP_KYC_CHECK = 'skipKycCheck';

/**
 * Guard to enforce KYC verification for restricted roles
 * Add @SkipKycCheck() decorator to bypass this guard on specific endpoints
 */
@Injectable()
export class KycVerificationGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if KYC check should be skipped for this endpoint
    const skipKycCheck = this.reflector.getAllAndOverride<boolean>(
      SKIP_KYC_CHECK,
      [context.getHandler(), context.getClass()],
    );

    if (skipKycCheck) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.sub;

    if (!userId) {
      // No user in request - let auth guard handle it
      return true;
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      return false;
    }

    // Check if user's role requires KYC
    const requiresKyc = [
      UserRole.THERAPIST,
      UserRole.CAREGIVER,
      UserRole.NGO,
    ].includes(user.role);

    if (!requiresKyc) {
      // Role doesn't require KYC, allow access
      return true;
    }

    // Check if KYC is verified
    if (user.kycStatus !== KycStatus.VERIFIED) {
      throw new ForbiddenException({
        statusCode: 403,
        message: 'KYC verification required',
        error: 'Forbidden',
        kycStatus: user.kycStatus,
        details:
          user.kycStatus === KycStatus.NOT_REQUIRED
            ? 'Please submit KYC documents'
            : user.kycStatus === KycStatus.PENDING
              ? 'Your KYC is under review'
              : user.kycStatus === KycStatus.REJECTED
                ? `KYC rejected: ${user.kycRejectionReason || 'Please resubmit your documents'}`
                : 'KYC verification required',
      });
    }

    return true;
  }
}
