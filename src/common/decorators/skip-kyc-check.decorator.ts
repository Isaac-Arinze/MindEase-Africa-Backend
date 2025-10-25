import { SetMetadata } from '@nestjs/common';
import { SKIP_KYC_CHECK } from '../guards/kyc-verification.guard';

/**
 * Decorator to skip KYC verification check for specific endpoints
 * Use this on auth endpoints, public endpoints, and KYC submission endpoints
 */
export const SkipKycCheck = () => SetMetadata(SKIP_KYC_CHECK, true);
