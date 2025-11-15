import { ApiProperty } from '@nestjs/swagger';
import { KycStatus } from '../../auth/enums/kyc-status.enum';

export class KycDocumentDto {
  @ApiProperty({
    description: 'Unique identifier for the KYC document',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Type of the KYC document',
    enum: ['PASSPORT', 'ID_CARD', 'DRIVERS_LICENSE', 'UTILITY_BILL', 'OTHER'],
    example: 'PASSPORT',
  })
  documentType: string;

  @ApiProperty({
    description: 'Document number or identifier',
    example: 'A12345678',
    required: false,
  })
  documentNumber?: string;

  @ApiProperty({
    description: 'URL to access the uploaded document',
    example: 'https://example.com/documents/123',
  })
  documentUrl: string;

  @ApiProperty({
    description: 'Issuing authority of the document',
    example: 'Federal Government',
    required: false,
  })
  issuedBy?: string;

  @ApiProperty({
    description: 'Date when the document was issued',
    type: 'string',
    format: 'date',
    example: '2023-01-15',
    required: false,
  })
  issuedDate?: string;

  @ApiProperty({
    description: 'Expiration date of the document',
    type: 'string',
    format: 'date',
    example: '2030-01-15',
    required: false,
  })
  expiryDate?: string;

  @ApiProperty({
    description: 'Date and time when the document was uploaded',
    type: 'string',
    format: 'date-time',
    example: '2023-01-15T10:30:00Z',
  })
  uploadedAt: string;

  @ApiProperty({
    description: 'Date and time when the document was last updated',
    type: 'string',
    format: 'date-time',
    example: '2023-01-15T10:30:00Z',
    required: false,
  })
  updatedAt?: string;
}

export class KycStatusResponseDto {
  @ApiProperty({
    description: 'Current KYC status of the user',
    enum: KycStatus,
    example: KycStatus.PENDING,
  })
  status: KycStatus;

  @ApiProperty({
    description: 'Date and time when KYC was submitted',
    type: 'string',
    format: 'date-time',
    example: '2023-01-15T10:30:00Z',
    required: false,
  })
  submittedAt?: string;

  @ApiProperty({
    description: 'Date and time when KYC was verified',
    type: 'string',
    format: 'date-time',
    example: '2023-01-16T14:20:00Z',
    required: false,
  })
  verifiedAt?: string;

  @ApiProperty({
    description: 'Date and time when KYC was rejected',
    type: 'string',
    format: 'date-time',
    example: '2023-01-16T14:20:00Z',
    required: false,
  })
  rejectedAt?: string;

  @ApiProperty({
    description: 'Reason for KYC rejection, if applicable',
    example: 'Document quality is too low',
    required: false,
  })
  rejectionReason?: string;

  @ApiProperty({
    description: 'Array of submitted KYC documents',
    type: [KycDocumentDto],
  })
  documents: KycDocumentDto[];

  @ApiProperty({
    description: 'User role for which KYC was submitted',
    enum: ['THERAPIST', 'CAREGIVER', 'NGO'],
    example: 'THERAPIST',
  })
  role: string;

  @ApiProperty({
    description: 'ID of the user who submitted the KYC',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;
}
