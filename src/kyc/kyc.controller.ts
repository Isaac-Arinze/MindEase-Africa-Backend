import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { KycService } from './kyc.service';
import { KycDocumentDto } from './dto/submit-kyc.dto';
import { VerifyKycDto } from './dto/verify-kyc.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { SkipKycCheck } from '../common/decorators/skip-kyc-check.decorator';
import { KycStatusResponseDto } from './dto/kyc-status-response.dto';

interface RequestWithUser extends Request {
  user: {
    id: string;
    role: Role;
  };
}

@ApiTags('KYC')
@Controller('kyc')
@SkipKycCheck()
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post('submit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.THERAPIST, Role.CAREGIVER, Role.NGO)
  @UseInterceptors(FilesInterceptor('files', 10)) // Max 10 files
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Submit KYC documents for verification',
    description: `Submit KYC documents with role-specific profile information.`,
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['documents'],
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Document files to upload (max 10)',
        },
        documents: {
          type: 'string',
          description: 'JSON string of document metadata array',
          example: JSON.stringify([
            {
              documentType: 'PASSPORT',
              documentNumber: 'A12345678',
              issuedBy: 'Government',
              issuedDate: '2020-01-01',
              expiryDate: '2030-01-01',
              notes: 'Primary ID document',
            },
          ]),
        },
        therapistProfile: {
          type: 'string',
          description:
            'JSON string of therapist profile (required for THERAPIST role)',
          example: JSON.stringify({
            specialization: 'Clinical Psychology',
            yearsOfExperience: 5,
            licenseNumber: 'PSY-12345',
            certifications: ['CBT', 'DBT'],
          }),
        },
        caregiverProfile: {
          type: 'string',
          description:
            'JSON string of caregiver profile (required for CAREGIVER role)',
          example: JSON.stringify({
            experience: '3_5_YEARS',
            qualifications: ['First Aid Certified', 'CPR Certified'],
            languages: ['English', 'Spanish'],
          }),
        },
        ngoProfile: {
          type: 'string',
          description: 'JSON string of NGO profile (required for NGO role)',
          example: JSON.stringify({
            organizationName: 'HealthCare NGO',
            registrationNumber: 'NGO-12345',
            address: '123 Main St, City',
          }),
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'KYC submitted successfully',
    type: KycStatusResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Role not allowed' })
  async submitKyc(
    @Req() req: RequestWithUser,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: Record<string, string>,
  ) {
    try {
      // Parse the JSON strings from form data
      const documents: KycDocumentDto[] = body.documents
        ? (JSON.parse(body.documents) as KycDocumentDto[])
        : [];

      // Parse role-specific profiles if they exist
      const profiles = {
        therapistProfile: body.therapistProfile
          ? JSON.parse(body.therapistProfile)
          : undefined,
        caregiverProfile: body.caregiverProfile
          ? JSON.parse(body.caregiverProfile)
          : undefined,
        ngoProfile: body.ngoProfile ? JSON.parse(body.ngoProfile) : undefined,
      };

      // Validate files
      if (!files?.length) {
        throw new BadRequestException('At least one file is required');
      }

      if (files.length > 10) {
        throw new BadRequestException(
          'Maximum 10 files allowed per submission',
        );
      }

      // Map files to documents
      const documentsWithFiles: KycDocumentDto[] = documents.map(
        (rawDoc, index) => {
          if (!files[index]) {
            throw new BadRequestException(
              `Missing file for document at index ${index}`,
            );
          }

          const doc = rawDoc as unknown as KycDocumentDto;

          return {
            ...doc,
            file: files[index],
          };
        },
      );

      // Validate role-specific requirements
      const { role } = req.user;
      if (role === Role.THERAPIST && !profiles.therapistProfile) {
        throw new BadRequestException('Therapist profile is required');
      }
      if (role === Role.CAREGIVER && !profiles.caregiverProfile) {
        throw new BadRequestException('Caregiver profile is required');
      }
      if (role === Role.NGO && !profiles.ngoProfile) {
        throw new BadRequestException('NGO profile is required');
      }

      const result = await this.kycService.submitKyc(req.user.id, {
        documents: documentsWithFiles,
        ...profiles,
      });

      return result;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new BadRequestException('Invalid JSON in form data');
      }
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to process KYC submission');
    }
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get KYC status and documents' })
  @ApiResponse({
    status: 200,
    description: 'KYC status retrieved successfully',
    type: KycStatusResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getKycStatus(@Req() req: RequestWithUser) {
    return this.kycService.getKycStatus(req.user.id);
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all pending KYC submissions (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Pending KYC submissions retrieved',
    type: [KycStatusResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getPendingKyc() {
    return this.kycService.getPendingKyc();
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify or reject KYC submission (Admin only)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['userId', 'status'],
      properties: {
        userId: {
          type: 'string',
          format: 'uuid',
          description: 'ID of the user whose KYC is being verified',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
        status: {
          type: 'string',
          enum: [KycStatus.VERIFIED, KycStatus.REJECTED],
          description: 'New status for the KYC verification',
          example: KycStatus.VERIFIED,
        },
        rejectionReason: {
          type: 'string',
          description: 'Required if status is REJECTED',
          example: 'Document quality is too low',
          nullable: true,
        },
      },
      example: {
        userId: '123e4567-e89b-12d3-a456-426614174000',
        status: KycStatus.VERIFIED,
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'KYC verified/rejected successfully',
    type: KycStatusResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request - invalid status' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyKyc(
    @Req() req: RequestWithUser,
    @Body() verifyKycDto: VerifyKycDto,
  ) {
    return this.kycService.verifyKyc(verifyKycDto);
  }
}
