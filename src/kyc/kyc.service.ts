import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KycDocument } from './entities/kyc-document.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { VerifyKycDto } from './dto/verify-kyc.dto';

@Injectable()
export class KycService {
  constructor(
    @InjectRepository(KycDocument)
    private kycDocumentRepository: Repository<KycDocument>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profilesRepository: Repository<Profile>,
  ) {}

  /**
   * Check if a role requires KYC verification
   */
  static requiresKyc(role: UserRole): boolean {
    return [UserRole.THERAPIST, UserRole.CAREGIVER, UserRole.NGO].includes(
      role,
    );
  }

  /**
   * Submit KYC documents
   */
  async submitKyc(userId: string, submitKycDto: SubmitKycDto) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if role requires KYC
    if (!KycService.requiresKyc(user.role)) {
      throw new BadRequestException('KYC is not required for your role');
    }

    // Check if already verified
    if (user.kycStatus === KycStatus.VERIFIED) {
      throw new BadRequestException('KYC already verified');
    }

    // For therapists, require therapist profile data
    if (user.role === UserRole.THERAPIST && !submitKycDto.therapistProfile) {
      throw new BadRequestException('Therapist profile data is required for KYC submission');
    }

    // For NGOs, require NGO profile data
    if (user.role === UserRole.NGO && !submitKycDto.ngoProfile) {
      throw new BadRequestException('NGO profile data is required for KYC submission');
    }

    // Delete existing documents for this user
    await this.kycDocumentRepository.delete({ userId });

    // Save new documents
    const documents = submitKycDto.documents.map((doc) => {
      const document = this.kycDocumentRepository.create({
        ...doc,
        userId,
        issuedDate: doc.issuedDate ? new Date(doc.issuedDate) : undefined,
        expiryDate: doc.expiryDate ? new Date(doc.expiryDate) : undefined,
      });
      return document;
    });

    await this.kycDocumentRepository.save(documents);

    // If therapist, validate and update profile with therapist data
    if (user.role === UserRole.THERAPIST && submitKycDto.therapistProfile) {
      // Check if license number is unique
      const existingLicense = await this.userRepository
        .createQueryBuilder('user')
        .leftJoin('user.profile', 'profile')
        .where(
          'profile."roleSpecificData"->>\'licenseNumber\' = :licenseNumber AND user.id != :userId',
          {
            licenseNumber: submitKycDto.therapistProfile.licenseNumber,
            userId: user.id,
          },
        )
        .getOne();

      if (existingLicense) {
        throw new BadRequestException('License number already registered by another therapist');
      }

      const therapistData = {
        licenseNumber: submitKycDto.therapistProfile.licenseNumber,
        licenseType: submitKycDto.therapistProfile.licenseType,
        licenseIssuingAuthority: submitKycDto.therapistProfile.licenseIssuingAuthority,
        yearsOfExperience: submitKycDto.therapistProfile.yearsOfExperience,
        specializations: submitKycDto.therapistProfile.specializations,
        qualifications: submitKycDto.therapistProfile.qualifications,
        professionalBio: submitKycDto.therapistProfile.professionalBio,
        clinicName: submitKycDto.therapistProfile.clinicName,
        clinicAddress: submitKycDto.therapistProfile.clinicAddress,
        consultationFee: submitKycDto.therapistProfile.consultationFee,
        languagesSpoken: submitKycDto.therapistProfile.languagesSpoken,
        certifications: submitKycDto.therapistProfile.certifications,
      };

      await this.profilesRepository.update(user.profile.id, {
        roleSpecificData: therapistData,
      });
    }

    // If caregiver, update profile with caregiver data (merge with existing data)
    if (user.role === UserRole.CAREGIVER && submitKycDto.caregiverProfile) {
      // Get existing caregiver data
      const existingData = user.profile.roleSpecificData as any || {};

      const caregiverData = {
        ...existingData,
        supportGroupInterest: submitKycDto.caregiverProfile.supportGroupInterest ?? existingData.supportGroupInterest,
        preferredCommunicationMethod: submitKycDto.caregiverProfile.preferredCommunicationMethod ?? existingData.preferredCommunicationMethod,
        emergencyContact: submitKycDto.caregiverProfile.emergencyContact ?? existingData.emergencyContact,
      };

      await this.profilesRepository.update(user.profile.id, {
        roleSpecificData: caregiverData,
      });
    }

    // If NGO, update profile with NGO data
    if (user.role === UserRole.NGO && submitKycDto.ngoProfile) {
      // Get existing NGO data
      const existingData = user.profile.roleSpecificData as any || {};

      const ngoData = {
        ...existingData,
        organizationContact: submitKycDto.ngoProfile.organizationContact,
        focusAreas: submitKycDto.ngoProfile.focusAreas,
        description: submitKycDto.ngoProfile.description,
        website: submitKycDto.ngoProfile.website,
        yearEstablished: submitKycDto.ngoProfile.yearEstablished,
        numberOfStaff: submitKycDto.ngoProfile.numberOfStaff,
        numberOfVolunteers: submitKycDto.ngoProfile.numberOfVolunteers,
        servicesOffered: submitKycDto.ngoProfile.servicesOffered,
        targetDemographics: submitKycDto.ngoProfile.targetDemographics,
        socialMediaLinks: submitKycDto.ngoProfile.socialMediaLinks,
      };

      await this.profilesRepository.update(user.profile.id, {
        roleSpecificData: ngoData,
      });
    }

    // Update user KYC status to PENDING
    user.kycStatus = KycStatus.PENDING;
    user.kycSubmittedAt = new Date();
    await this.userRepository.save(user);

    return {
      message: 'KYC documents submitted successfully. Awaiting verification.',
      kycStatus: user.kycStatus,
    };
  }

  /**
   * Get KYC status and documents for a user
   */
  async getKycStatus(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const documents = await this.kycDocumentRepository.find({
      where: { userId },
      order: { uploadedAt: 'DESC' },
    });

    return {
      kycStatus: user.kycStatus,
      kycSubmittedAt: user.kycSubmittedAt,
      kycVerifiedAt: user.kycVerifiedAt,
      kycRejectedAt: user.kycRejectedAt,
      kycRejectionReason: user.kycRejectionReason,
      documents: documents.map((doc) => ({
        id: doc.id,
        documentType: doc.documentType,
        documentNumber: doc.documentNumber,
        issuedBy: doc.issuedBy,
        issuedDate: doc.issuedDate,
        expiryDate: doc.expiryDate,
        uploadedAt: doc.uploadedAt,
      })),
    };
  }

  /**
   * Get all pending KYC submissions (Admin only)
   */
  async getPendingKyc() {
    const users = await this.userRepository.find({
      where: { kycStatus: KycStatus.PENDING },
      relations: ['profile'],
      order: { kycSubmittedAt: 'DESC' },
    });

    return Promise.all(
      users.map(async (user) => {
        const documents = await this.kycDocumentRepository.find({
          where: { userId: user.id },
        });

        return {
          userId: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          profile: user.profile,
          kycSubmittedAt: user.kycSubmittedAt,
          documents,
        };
      }),
    );
  }

  /**
   * Verify or reject KYC (Admin only)
   */
  async verifyKyc(verifyKycDto: VerifyKycDto) {
    const user = await this.userRepository.findOne({
      where: { id: verifyKycDto.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.kycStatus !== KycStatus.PENDING) {
      throw new BadRequestException('KYC is not in pending status');
    }

    // Update KYC status
    user.kycStatus = verifyKycDto.status;

    if (verifyKycDto.status === KycStatus.VERIFIED) {
      user.kycVerifiedAt = new Date();
      user.kycRejectedAt = undefined;
      user.kycRejectionReason = undefined;
    } else if (verifyKycDto.status === KycStatus.REJECTED) {
      user.kycRejectedAt = new Date();
      user.kycVerifiedAt = undefined;
      user.kycRejectionReason =
        verifyKycDto.rejectionReason || 'Documents did not meet requirements';
    }

    await this.userRepository.save(user);

    return {
      message: `KYC ${verifyKycDto.status === KycStatus.VERIFIED ? 'verified' : 'rejected'} successfully`,
      kycStatus: user.kycStatus,
    };
  }

  /**
   * Check if user has verified KYC
   */
  async isKycVerified(userId: string): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      return false;
    }

    // If role doesn't require KYC, return true
    if (!KycService.requiresKyc(user.role)) {
      return true;
    }

    return user.kycStatus === KycStatus.VERIFIED;
  }
}
