// Role-specific data interfaces for polymorphic profile data

export interface TherapistData {
  licenseNumber: string;
  licenseType: string;
  licenseIssuingAuthority: string;
  yearsOfExperience: number;
  specializations: string[];
  qualifications: Array<{
    degree: string;
    institution: string;
    year: number;
  }>;
  professionalBio: string;
  clinicName?: string;
  clinicAddress?: string;
  consultationFee?: number;
  availabilitySchedule?: {
    [day: string]: {
      start: string;
      end: string;
    };
  };
  languagesSpoken?: string[];
  certifications?: string[];
}

export interface CaregiverData {
  relationshipToChild: string;
  numberOfChildren: number;
  childrenAgeRanges: string[];
  primaryConcerns: string[];
  supportGroupInterest?: boolean;
  preferredCommunicationMethod?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface NgoData {
  organizationName: string;
  registrationNumber: string;
  organizationType: string;
  contactPerson: {
    name: string;
    email: string;
    phone: string;
  };
  organizationContact?: {
    email: string;
    phone: string;
    address: {
      street: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
    };
  };
  focusAreas?: string[];
  description?: string;
  website?: string;
  yearEstablished?: number;
  numberOfStaff?: number;
  numberOfVolunteers?: number;
  servicesOffered?: string[];
  targetDemographics?: string[];
  socialMediaLinks?: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
  };
}

export type RoleSpecificData = TherapistData | CaregiverData | NgoData | null;
