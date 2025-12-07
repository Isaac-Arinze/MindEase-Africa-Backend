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
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { EmailService } from '../email/email.service';

type TherapistProfileData = {
  licenseNumber: string;
  licenseType: string;
  licenseIssuingAuthority: string;
  yearsOfExperience: number;
  specializations: string[];
  qualifications: unknown[];
  professionalBio: string;
  clinicName?: string;
  clinicAddress?: string;
  consultationFee?: number;
  languagesSpoken?: string[];
  certifications?: string[];
};

type CaregiverProfileData = {
  supportGroupInterest?: boolean;
  preferredCommunicationMethod?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  additionalNotes?: string;
};

type NgoProfileData = {
  organizationContact: unknown;
  focusAreas: string[];
  description: string;
  website?: string;
  yearEstablished?: number;
  numberOfStaff?: number;
  numberOfVolunteers?: number;
  servicesOffered?: string[];
  targetDemographics?: string[];
  socialMediaLinks?: unknown;
};

@Injectable()
export class KycService {
  constructor(
    @InjectRepository(KycDocument)
    private kycDocumentRepository: Repository<KycDocument>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profilesRepository: Repository<Profile>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly emailService: EmailService,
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
   * Upload document to Cloudinary
   */
  private async uploadDocument(
    file: Express.Multer.File,
    userId: string,
    documentType: string,
  ) {
    try {
      const uploadResult = await this.cloudinaryService.uploadFile({
        file,
        options: {
          folder: `kyc/${userId}`,
          public_id: `${documentType}_${Date.now()}`,
        },
      });
      return {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } catch (error) {
      console.error('Error uploading document:', error);
      throw new BadRequestException('Failed to upload document');
    }
  }

  /**
   * Submit KYC documents
   */
  async submitKyc(
    userId: string,
    submitKycDto: SubmitKycDto,
    files?: Express.Multer.File[],
  ) {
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

    // Check if KYC is already submitted and not rejected
    if (
      user.kycStatus === KycStatus.PENDING ||
      user.kycStatus === KycStatus.VERIFIED
    ) {
      throw new BadRequestException(`KYC is already ${user.kycStatus}`);
    }

    // For therapists, require therapist profile data
    if (user.role === UserRole.THERAPIST && !submitKycDto.therapistProfile) {
      throw new BadRequestException(
        'Therapist profile data is required for KYC submission',
      );
    }

    // For NGOs, require NGO profile data
    if (user.role === UserRole.NGO && !submitKycDto.ngoProfile) {
      throw new BadRequestException(
        'NGO profile data is required for KYC submission',
      );
    }

    // Delete existing documents for this user
    await this.kycDocumentRepository.delete({ userId });

    // Process documents
    const savedDocuments = [];
    const fileMap = new Map(
      files?.map((file) => [file.originalname, file]) || [],
    );

    // Process each document
    for (const doc of submitKycDto.documents) {
      let documentUrl = doc.documentUrl;
      let publicId = doc.publicId;

      // Upload new file if provided
      if (typeof doc.file === 'string' && fileMap.has(doc.file)) {
        const file = fileMap.get(doc.file);
        const uploadResult = await this.uploadDocument(
          file,
          userId,
          doc.documentType,
        );
        documentUrl = uploadResult.url;
        publicId = uploadResult.publicId;
      }

      // Save document record
      const document = this.kycDocumentRepository.create({
        userId,
        documentType: doc.documentType,
        documentUrl,
        publicId,
        documentNumber: doc.documentNumber,
        issuedBy: doc.issuedBy,
        issuedDate: doc.issuedDate ? new Date(doc.issuedDate) : undefined,
        expiryDate: doc.expiryDate ? new Date(doc.expiryDate) : undefined,
        notes: doc.notes,
      });

      savedDocuments.push(await this.kycDocumentRepository.save(document));
    }

    // Update user profile based on role
    if (user.role === UserRole.THERAPIST && submitKycDto.therapistProfile) {
      await this.updateTherapistProfile(user, submitKycDto.therapistProfile);
    } else if (
      user.role === UserRole.CAREGIVER &&
      submitKycDto.caregiverProfile
    ) {
      await this.updateCaregiverProfile(user, submitKycDto.caregiverProfile);
    } else if (user.role === UserRole.NGO && submitKycDto.ngoProfile) {
      await this.updateNgoProfile(user, submitKycDto.ngoProfile);
    }

    // Update user KYC status to PENDING
    user.kycStatus = KycStatus.PENDING;
    user.kycSubmittedAt = new Date();
    await this.userRepository.save(user);

    // Send email notification
    if (user.email) {
      await this.emailService.sendKycStatusUpdate(
        user.email,
        user.profile?.firstName || 'User',
        KycStatus.PENDING,
        null,
      );
    }

    return {
      message: 'KYC documents submitted successfully. Awaiting verification.',
      kycStatus: user.kycStatus,
      documents: savedDocuments,
    };
  }

  /**
   * Get KYC status for a user
   */
  async getKycStatus(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: [
        'id',
        'role',
        'kycStatus',
        'kycSubmittedAt',
        'kycVerifiedAt',
        'kycRejectedAt',
        'kycRejectionReason',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const documents = await this.kycDocumentRepository.find({
      where: { userId },
      order: { uploadedAt: 'DESC' },
    });

    return {
      status: user.kycStatus,
      submittedAt: user.kycSubmittedAt?.toISOString(),
      verifiedAt: user.kycVerifiedAt?.toISOString(),
      rejectedAt: user.kycRejectedAt?.toISOString(),
      rejectionReason: user.kycRejectionReason,
      documents: documents.map((doc) => ({
        id: doc.id,
        documentType: doc.documentType,
        documentNumber: doc.documentNumber,
        documentUrl: doc.documentUrl,
        issuedBy: doc.issuedBy,
        issuedDate: doc.issuedDate?.toISOString(),
        expiryDate: doc.expiryDate?.toISOString(),
        uploadedAt: doc.uploadedAt.toISOString(),
        updatedAt: doc.updatedAt?.toISOString(),
      })),
      role: user.role,
      userId: user.id,
    };
  }

  /**
   * Get all pending KYC submissions
   */
  async getPendingKyc() {
    try {
      const users = await this.userRepository.find({
        where: { kycStatus: KycStatus.PENDING },
        relations: ['profile'],
      });

      return users.map((user) => ({
        id: user.id,
        email: user.email,
        role: user.role,
        kycStatus: user.kycStatus,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        profile: user.profile
          ? {
              firstName: user.profile.firstName,
              lastName: user.profile.lastName,
            }
          : undefined,
      }));
    } catch (error) {
      console.error('Error fetching pending KYC submissions:', error);
      throw new Error('Failed to fetch pending KYC submissions');
    }
  }

  /**
   * Verify KYC documents
   */
  async verifyKyc(verifyKycDto: VerifyKycDto) {
    const { userId, status, rejectionReason } = verifyKycDto;

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update KYC status
    user.kycStatus = status;
    user.kycRejectionReason = rejectionReason;

    // Update timestamps based on status
    const now = new Date();
    if (status === KycStatus.VERIFIED) {
      user.kycVerifiedAt = now;
      user.isVerified = true;
    } else if (status === KycStatus.REJECTED) {
      user.kycRejectedAt = now;
    }

    await this.userRepository.save(user);

    // Send email notification
    if (user.email) {
      await this.emailService.sendKycStatusUpdate(
        user.email,
        user.profile?.firstName || 'User',
        status,
        rejectionReason,
      );
    }

    return {
      success: true,
      message: 'KYC verification updated successfully',
      kycStatus: status,
    };
  }

  /**
   * Check if user's KYC is verified
   */
  async isKycVerified(userId: string): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'role', 'kycStatus'],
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

  /**
   * Update therapist profile with KYC data
   */
  private async updateTherapistProfile(
    user: User,
    therapistProfile: TherapistProfileData,
  ) {
    // Check if license number is unique
    const existingLicense = await this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.profile', 'profile')
      .where(
        'profile."roleSpecificData"->>\'licenseNumber\' = :licenseNumber AND user.id != :userId',
        {
          licenseNumber: therapistProfile.licenseNumber,
          userId: user.id,
        },
      )
      .getOne();

    if (existingLicense) {
      throw new BadRequestException(
        'License number already registered by another therapist',
      );
    }

    const therapistData = {
      licenseNumber: therapistProfile.licenseNumber,
      licenseType: therapistProfile.licenseType,
      licenseIssuingAuthority: therapistProfile.licenseIssuingAuthority,
      yearsOfExperience: therapistProfile.yearsOfExperience,
      specializations: therapistProfile.specializations,
      qualifications: therapistProfile.qualifications,
      professionalBio: therapistProfile.professionalBio,
      clinicName: therapistProfile.clinicName,
      clinicAddress: therapistProfile.clinicAddress,
      consultationFee: therapistProfile.consultationFee,
      languagesSpoken: therapistProfile.languagesSpoken,
      certifications: therapistProfile.certifications,
    };

    await this.profilesRepository.update(user.profile.id, {
      roleSpecificData: therapistData,
    });
  }

  /**
   * Update caregiver profile with KYC data
   */
  private async updateCaregiverProfile(
    user: User,
    caregiverProfile: CaregiverProfileData,
  ) {
    const existingData =
      (user.profile.roleSpecificData as CaregiverProfileData) || {};

    const caregiverData = {
      ...existingData,
      supportGroupInterest:
        caregiverProfile.supportGroupInterest ??
        existingData.supportGroupInterest,
      preferredCommunicationMethod:
        caregiverProfile.preferredCommunicationMethod ??
        existingData.preferredCommunicationMethod,
      emergencyContactName:
        caregiverProfile.emergencyContactName ??
        existingData.emergencyContactName,
      emergencyContactPhone:
        caregiverProfile.emergencyContactPhone ??
        existingData.emergencyContactPhone,
      emergencyContactRelation:
        caregiverProfile.emergencyContactRelation ??
        existingData.emergencyContactRelation,
      additionalNotes:
        caregiverProfile.additionalNotes ?? existingData.additionalNotes,
    };

    await this.profilesRepository.update(user.profile.id, {
      roleSpecificData: caregiverData,
    });
  }

  /**
   * Update NGO profile with KYC data
   */
  private async updateNgoProfile(user: User, ngoProfile: NgoProfileData) {
    const existingData =
      (user.profile.roleSpecificData as NgoProfileData) || {};

    const ngoData = {
      ...existingData,
      organizationContact: ngoProfile.organizationContact,
      focusAreas: ngoProfile.focusAreas,
      description: ngoProfile.description,
      website: ngoProfile.website,
      yearEstablished: ngoProfile.yearEstablished,
      numberOfStaff: ngoProfile.numberOfStaff,
      numberOfVolunteers: ngoProfile.numberOfVolunteers,
      servicesOffered: ngoProfile.servicesOffered,
      targetDemographics: ngoProfile.targetDemographics,
      socialMediaLinks: ngoProfile.socialMediaLinks,
    };

    await this.profilesRepository.update(user.profile.id, {
      roleSpecificData: ngoData,
    });
  }
}
