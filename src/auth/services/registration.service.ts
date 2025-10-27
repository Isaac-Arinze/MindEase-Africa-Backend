import { Injectable, BadRequestException } from '@nestjs/common';
import { UserRole } from '../../users/entities/user.entity';
import { RegisterIndividualDto } from '../dto/register-individual.dto';
import { RegisterTherapistDto } from '../dto/register-therapist.dto';
import { RegisterCaregiverDto } from '../dto/register-caregiver.dto';
import { RegisterNgoDto } from '../dto/register-ngo.dto';
import {
  TherapistData,
  CaregiverData,
  NgoData,
} from '../../users/interfaces/role-specific-data.interface';

export interface RegistrationData {
  email: string;
  username: string;
  password: string;
  role: UserRole;
  profile: {
    fullname: string;
    phone?: string;
    dateOfBirth?: Date;
    gender?: string;
    city?: string;
    state?: string;
    country?: string;
    roleSpecificData?: TherapistData | CaregiverData | NgoData | null;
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

    const therapistData: TherapistData = {
      licenseNumber: dto.therapistData.licenseNumber,
      licenseType: dto.therapistData.licenseType,
      licenseIssuingAuthority: dto.therapistData.licenseIssuingAuthority,
      yearsOfExperience: dto.therapistData.yearsOfExperience,
      specializations: dto.therapistData.specializations,
      qualifications: dto.therapistData.qualifications,
      professionalBio: dto.therapistData.professionalBio,
      clinicName: dto.therapistData.clinicName,
      clinicAddress: dto.therapistData.clinicAddress,
      consultationFee: dto.therapistData.consultationFee,
      languagesSpoken: dto.therapistData.languagesSpoken,
      certifications: dto.therapistData.certifications,
    };

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.THERAPIST,
      profile: {
        fullname: dto.fullname,
        phone: dto.phone,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        city: dto.location.city,
        state: dto.location.state,
        country: dto.location.country,
        roleSpecificData: therapistData,
      },
    };
  }

  /**
   * Processes Caregiver user registration
   */
  processCaregiverRegistration(dto: RegisterCaregiverDto): RegistrationData {
    this.validateTermsAcceptance(dto.termsAccepted);
    this.validatePasswordMatch(dto.password, dto.confirmPassword);

    const caregiverData: CaregiverData = {
      relationshipToChild: dto.caregiverData.relationshipToChild,
      numberOfChildren: dto.caregiverData.numberOfChildren,
      childrenAgeRanges: dto.caregiverData.childrenAgeRanges,
      primaryConcerns: dto.caregiverData.primaryConcerns,
      supportGroupInterest: dto.caregiverData.supportGroupInterest,
      preferredCommunicationMethod:
        dto.caregiverData.preferredCommunicationMethod,
      emergencyContact: dto.caregiverData.emergencyContact,
    };

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.CAREGIVER,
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
      organizationContact: dto.ngoData.organizationContact,
      focusAreas: dto.ngoData.focusAreas,
      description: dto.ngoData.description,
      website: dto.ngoData.website,
      yearEstablished: dto.ngoData.yearEstablished,
      numberOfStaff: dto.ngoData.numberOfStaff,
      numberOfVolunteers: dto.ngoData.numberOfVolunteers,
      servicesOffered: dto.ngoData.servicesOffered,
      targetDemographics: dto.ngoData.targetDemographics,
      socialMediaLinks: dto.ngoData.socialMediaLinks,
    };

    return {
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      password: dto.password,
      role: UserRole.NGO,
      profile: {
        fullname: dto.ngoData.contactPerson.name,
        phone: dto.ngoData.organizationContact.phone,
        city: dto.ngoData.organizationContact.address.city,
        state: dto.ngoData.organizationContact.address.state,
        country: dto.ngoData.organizationContact.address.country,
        roleSpecificData: ngoData,
      },
    };
  }

  /**
   * Calculates profile completion percentage based on filled fields
   */
  calculateProfileCompletion(profileData: any, role: UserRole): number {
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
        return [
          ...baseFields,
          'roleSpecificData.licenseNumber',
          'roleSpecificData.licenseType',
          'roleSpecificData.licenseIssuingAuthority',
          'roleSpecificData.yearsOfExperience',
          'roleSpecificData.specializations',
          'roleSpecificData.qualifications',
          'roleSpecificData.professionalBio',
        ];
      case UserRole.CAREGIVER:
        return [
          ...baseFields,
          'roleSpecificData.relationshipToChild',
          'roleSpecificData.numberOfChildren',
          'roleSpecificData.childrenAgeRanges',
          'roleSpecificData.primaryConcerns',
        ];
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
          'roleSpecificData.organizationContact',
          'roleSpecificData.focusAreas',
          'roleSpecificData.description',
        ];
      default:
        return baseFields;
    }
  }

  /**
   * Gets nested value from object using dot notation
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }
}
