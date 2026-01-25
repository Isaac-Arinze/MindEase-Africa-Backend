import { Injectable, BadRequestException } from '@nestjs/common';
import { UserRole } from '../../users/entities/user.entity';
import { RegisterIndividualDto } from '../dto/register-individual.dto';
import { RegisterTherapistDto } from '../dto/register-therapist.dto';
import { RegisterCaregiverDto } from '../dto/register-caregiver.dto';
import { RegisterNgoDto } from '../dto/register-ngo.dto';
import { RegisterParentGuardianDto } from '../dto/register-parent-guardian.dto';
import {
  TherapistData,
  CaregiverData,
  NgoData,
  ParentGuardianData,
} from '../../users/interfaces/role-specific-data.interface';

export interface RegistrationData {
  email: string;
  username: string;
  password: string;
  role: UserRole;
  areaOfSpecializationIds?: number[];
  profile: {
    fullname: string;
    phone?: string;
    dateOfBirth?: Date;
    gender?: string;
    city?: string;
    state?: string;
    country?: string;
    roleSpecificData?:
      | TherapistData
      | CaregiverData
      | NgoData
      | ParentGuardianData
      | null;
  };
}

@Injectable()
export class RegistrationService {
  /**
   * Validates terms acceptance for all user types
   */
  validateTermsAcceptance(termsAccepted: boolean): void {
    if (!termsAccepted) {
      throw new BadRequestException(
        'You must accept the terms of service and privacy policy',
      );
    }
  }

  /**
   * Validates password confirmation
   */
  validatePasswordMatch(password: string, confirmPassword: string): void {
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }
  }

  /**
   * Processes Individual user registration
   */
  processIndividualRegistration(dto: RegisterIndividualDto): RegistrationData {
    this.validateTermsAcceptance(dto.termsAccepted);
    this.validatePasswordMatch(dto.password, dto.confirmPassword);

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.USER,
      profile: {
        fullname: dto.fullname,
        phone: dto.phone,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        city: dto.location.city,
        state: dto.location.state,
        country: dto.location.country,
        roleSpecificData: null,
      },
    };
  }

  /**
   * Processes Therapist user registration
   */
  processTherapistRegistration(dto: RegisterTherapistDto): RegistrationData {
    this.validateTermsAcceptance(dto.termsAccepted);
    this.validatePasswordMatch(dto.password, dto.confirmPassword);

    // Validate that area of specialization IDs are provided
    if (!dto.areaOfSpecializationIds || dto.areaOfSpecializationIds.length === 0) {
      throw new BadRequestException('At least one area of specialization is required for therapists');
    }

    // Therapist-specific data will be collected during KYC verification
    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.THERAPIST,
      areaOfSpecializationIds: dto.areaOfSpecializationIds,
      profile: {
        fullname: dto.fullname,
        phone: dto.phone,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        city: dto.location.city,
        state: dto.location.state,
        country: dto.location.country,
        roleSpecificData: null, // Therapist data collected during KYC
      },
    };
  }

  processCaregiverRegistration(dto: RegisterCaregiverDto): RegistrationData {
    this.validateTermsAcceptance(dto.termsAccepted);
    this.validatePasswordMatch(dto.password, dto.confirmPassword);

    // Validate that area of specialization IDs are provided
    if (!dto.areaOfSpecializationIds || dto.areaOfSpecializationIds.length === 0) {
      throw new BadRequestException('At least one area of specialization is required for caregivers');
    }

    const caregiverData: CaregiverData = {
      serviceType: dto.caregiverData.serviceType,
      yearsOfExperience: dto.caregiverData.yearsOfExperience,
      certifications: dto.caregiverData.certifications,
      areasOfExpertise: dto.caregiverData.areasOfExpertise,
      availability: dto.caregiverData.availability,
      serviceDeliveryMethods: dto.caregiverData.serviceDeliveryMethods,
    };

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.CAREGIVER,
      areaOfSpecializationIds: dto.areaOfSpecializationIds,
      profile: {
        fullname: dto.fullname,
        phone: dto.phone,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        city: dto.location.city,
        state: dto.location.state,
        country: dto.location.country,
        roleSpecificData: caregiverData,
      },
    };
  }

  processParentGuardianRegistration(
    dto: RegisterParentGuardianDto,
  ): RegistrationData {
    this.validateTermsAcceptance(dto.termsAccepted);
    this.validatePasswordMatch(dto.password, dto.confirmPassword);

    const parentGuardianData: ParentGuardianData = {
      type: 'parent_guardian',
      relationshipToChild: dto.relationshipToChild,
      child: dto.child
        ? {
            name: dto.child.name,
            ageRange: dto.child.ageRange,
            primaryConcerns: dto.child.primaryConcerns,
          }
        : undefined,
      goals: dto.goals,
      prefersTherapy: dto.prefersTherapy,
      prefersEducationalResources: dto.prefersEducationalResources,
      prefersCommunitySupport: dto.prefersCommunitySupport,
    };

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.PARENT_GUARDIAN,
      profile: {
        fullname: dto.fullname,
        phone: dto.phone,
        dateOfBirth: new Date(dto.dateOfBirth),
        city: dto.location.city,
        state: dto.location.state,
        country: dto.location.country,
        roleSpecificData: parentGuardianData,
      },
    };
  }

  /**
   * Processes NGO organization registration
   */
  processNgoRegistration(dto: RegisterNgoDto): RegistrationData {
    this.validateTermsAcceptance(dto.termsAccepted);
    this.validatePasswordMatch(dto.password, dto.confirmPassword);

    const ngoData: NgoData = {
      organizationName: dto.ngoData.organizationName,
      registrationNumber: dto.ngoData.registrationNumber,
      organizationType: dto.ngoData.organizationType,
      contactPerson: dto.ngoData.contactPerson,
    };

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.NGO,
      profile: {
        fullname: dto.ngoData.contactPerson.name,
        phone: dto.ngoData.contactPerson.phone, // Use contact person phone for now
        city: 'Lagos', // Default city, will be updated during KYC
        state: 'Lagos State', // Default state, will be updated during KYC
        country: 'Nigeria', // Default country, will be updated during KYC
        roleSpecificData: ngoData,
      },
    };
  }

  /**
   * Calculates profile completion percentage based on filled fields
   */
  calculateProfileCompletion(
    profileData: Record<string, unknown>,
    role: UserRole,
  ): number {
    const requiredFields = this.getRequiredFieldsByRole(role);
    const filledFields = requiredFields.filter((field) => {
      const value = this.getNestedValue(profileData, field);
      return value !== null && value !== undefined && value !== '';
    });

    return Math.round((filledFields.length / requiredFields.length) * 100);
  }

  /**
   * Gets required fields based on user role
   */
  private getRequiredFieldsByRole(role: UserRole): string[] {
    const baseFields = [
      'fullname',
      'phone',
      'dateOfBirth',
      'gender',
      'city',
      'state',
      'country',
    ];

    switch (role) {
      case UserRole.THERAPIST:
        // For therapists, role-specific data is collected after KYC, so only base fields are required
        return baseFields;
      case UserRole.CAREGIVER:
        return [
          ...baseFields,
          'roleSpecificData.serviceType',
          'roleSpecificData.yearsOfExperience',
          'roleSpecificData.areasOfExpertise',
        ];
      case UserRole.PARENT_GUARDIAN:
        return [...baseFields, 'roleSpecificData.relationshipToChild'];
      case UserRole.NGO:
        return [
          'fullname',
          'phone',
          'city',
          'state',
          'country',
          'roleSpecificData.organizationName',
          'roleSpecificData.registrationNumber',
          'roleSpecificData.organizationType',
          'roleSpecificData.contactPerson',
        ];
      default:
        return baseFields;
    }
  }

  /**
   * Gets nested value from object using dot notation
   */
  private getNestedValue(
    obj: Record<string, unknown> | undefined,
    path: string,
  ): unknown {
    return path.split('.').reduce<unknown>((current, prop) => {
      if (current && typeof current === 'object') {
        const record = current as Record<string, unknown>;
        return record[prop];
      }
      return undefined;
    }, obj);
  }
}
