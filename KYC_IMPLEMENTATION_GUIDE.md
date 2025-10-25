# KYC Implementation Guide

## Overview
This document describes the Know Your Customer (KYC) verification system implemented for the MindEase API. KYC verification is mandatory for users with roles **CAREGIVER**, **NGO**, and **THERAPIST** before they can access protected resources.

## Table of Contents
1. [Architecture](#architecture)
2. [Database Schema](#database-schema)
3. [API Endpoints](#api-endpoints)
4. [Registration Flow](#registration-flow)
5. [Access Control](#access-control)
6. [Testing](#testing)
7. [LDAP Integration](#ldap-integration)

---

## Architecture

### Core Components

1. **KycStatus Enum** (`src/auth/enums/kyc-status.enum.ts`)
   - `NOT_REQUIRED` - For roles that don't need KYC (USER, ADMIN)
   - `PENDING` - KYC submitted, awaiting admin verification
   - `VERIFIED` - KYC approved, full access granted
   - `REJECTED` - KYC rejected, resubmission required

2. **User Entity Extensions** (`src/users/entities/user.entity.ts`)
   - `kycStatus`: Current KYC verification status
   - `kycSubmittedAt`: Timestamp of KYC submission
   - `kycVerifiedAt`: Timestamp of admin verification
   - `kycRejectedAt`: Timestamp of rejection
   - `kycRejectionReason`: Admin's reason for rejection

3. **KycDocument Entity** (`src/kyc/entities/kyc-document.entity.ts`)
   - Stores uploaded KYC documents with metadata
   - Supports multiple document types (ID, license, certificates, etc.)

4. **KycVerificationGuard** (`src/common/guards/kyc-verification.guard.ts`)
   - Enforces KYC verification for protected endpoints
   - Can be bypassed with `@SkipKycCheck()` decorator

---

## Database Schema

### Users Table (Extended)
```sql
ALTER TABLE users ADD COLUMN kycStatus users_kycstatus_enum DEFAULT 'not_required';
ALTER TABLE users ADD COLUMN kycSubmittedAt TIMESTAMP;
ALTER TABLE users ADD COLUMN kycVerifiedAt TIMESTAMP;
ALTER TABLE users ADD COLUMN kycRejectedAt TIMESTAMP;
ALTER TABLE users ADD COLUMN kycRejectionReason TEXT;
```

### KYC Documents Table
```sql
CREATE TABLE kyc_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  documentType kyc_documents_documenttype_enum NOT NULL,
  documentUrl TEXT NOT NULL,
  documentNumber VARCHAR,
  issuedBy VARCHAR,
  issuedDate TIMESTAMP,
  expiryDate TIMESTAMP,
  notes TEXT,
  uploadedAt TIMESTAMP DEFAULT now(),
  updatedAt TIMESTAMP DEFAULT now(),
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
);
```

### Migrations
Run migrations in order:
```bash
npm run migration:run
```

Migrations included:
1. `1729900000000-AddKycFieldsToUsers.ts` - Adds KYC fields to users table
2. `1729900000001-CreateKycDocumentsTable.ts` - Creates kyc_documents table

---

## API Endpoints

### 1. Submit KYC Documents
**POST** `/api/kyc/submit`

Submit KYC documents for verification.

**Authorization:** Bearer token required

**Request Body:**
```json
{
  "documents": [
    {
      "documentType": "professional_license",
      "documentUrl": "https://storage.example.com/license.pdf",
      "documentNumber": "LIC-12345",
      "issuedBy": "State Medical Board",
      "issuedDate": "2020-01-15",
      "expiryDate": "2025-01-15",
      "notes": "Valid therapist license"
    }
  ]
}
```

**Document Types:**
- `id_card`
- `passport`
- `drivers_license`
- `professional_license`
- `registration_certificate`
- `proof_of_address`
- `other`

**Response (200):**
```json
{
  "message": "KYC documents submitted successfully. Awaiting verification.",
  "kycStatus": "pending"
}
```

**Error Responses:**
- `400` - KYC not required for role or already verified
- `401` - Unauthorized
- `404` - User not found

---

### 2. Get KYC Status
**GET** `/api/kyc/status`

Retrieve current KYC status and submitted documents.

**Authorization:** Bearer token required

**Response (200):**
```json
{
  "kycStatus": "pending",
  "kycSubmittedAt": "2024-10-25T10:30:00Z",
  "kycVerifiedAt": null,
  "kycRejectedAt": null,
  "kycRejectionReason": null,
  "documents": [
    {
      "id": "uuid",
      "documentType": "professional_license",
      "documentNumber": "LIC-12345",
      "issuedBy": "State Medical Board",
      "issuedDate": "2020-01-15",
      "expiryDate": "2025-01-15",
      "uploadedAt": "2024-10-25T10:30:00Z"
    }
  ]
}
```

---

### 3. Get Pending KYC Submissions (Admin)
**GET** `/api/kyc/pending`

List all users with pending KYC submissions.

**Authorization:** Bearer token required (Admin role only)

**Response (200):**
```json
[
  {
    "userId": "uuid",
    "email": "therapist@example.com",
    "username": "dr_smith",
    "role": "therapist",
    "profile": {
      "firstName": "John",
      "lastName": "Smith"
    },
    "kycSubmittedAt": "2024-10-25T10:30:00Z",
    "documents": [...]
  }
]
```

---

### 4. Verify/Reject KYC (Admin)
**POST** `/api/kyc/verify`

Approve or reject a user's KYC submission.

**Authorization:** Bearer token required (Admin role only)

**Request Body (Verify):**
```json
{
  "userId": "uuid",
  "status": "verified"
}
```

**Request Body (Reject):**
```json
{
  "userId": "uuid",
  "status": "rejected",
  "rejectionReason": "License has expired. Please submit a valid license."
}
```

**Response (200):**
```json
{
  "message": "KYC verified successfully",
  "kycStatus": "verified"
}
```

---

## Registration Flow

### For Restricted Roles (THERAPIST, CAREGIVER, NGO)

1. **User registers** via `/api/auth/register/therapist`
   - Account created with `kycStatus = PENDING`
   - User receives verification email

2. **User verifies email** via OTP
   - Account becomes `isVerified = true`
   - Can log in but cannot access protected resources

3. **User logs in**
   - Receives JWT token
   - Gets 403 error when trying to access protected endpoints

4. **User submits KYC** via `/api/kyc/submit`
   - Uploads required documents
   - `kycStatus` remains `PENDING`

5. **Admin reviews KYC** via `/api/kyc/pending`
   - Admin verifies documents
   - Approves or rejects via `/api/kyc/verify`

6. **If approved:**
   - `kycStatus = VERIFIED`
   - User gains full access to protected endpoints

7. **If rejected:**
   - `kycStatus = REJECTED`
   - User must resubmit documents with corrections

### For Non-Restricted Roles (USER, ADMIN)

1. **User registers** via `/api/auth/register/individual`
   - Account created with `kycStatus = NOT_REQUIRED`
   - No KYC needed

2. **Full access immediately** after email verification

---

## Access Control

### Using KycVerificationGuard

#### Global Application (Recommended for production)
Add to `app.module.ts`:
```typescript
{
  provide: APP_GUARD,
  useClass: KycVerificationGuard,
}
```

#### Per-Controller/Route
```typescript
@Controller('therapist')
@UseGuards(JwtAuthGuard, KycVerificationGuard)
export class TherapistController {
  // All routes protected by KYC check
}
```

#### Skip KYC Check for Specific Endpoints
```typescript
@Controller('public')
export class PublicController {
  @Get('info')
  @SkipKycCheck()
  getInfo() {
    // Accessible without KYC verification
  }
}
```

### Controllers with @SkipKycCheck() Applied

The following controllers skip KYC checks:
1. **AuthController** - All auth endpoints (login, register, password reset)
2. **KycController** - KYC submission and status endpoints

### Error Response Format

When KYC verification fails, users receive:
```json
{
  "statusCode": 403,
  "message": "KYC verification required",
  "error": "Forbidden",
  "kycStatus": "pending",
  "details": "Your KYC is under review"
}
```

**Status-specific messages:**
- `NOT_REQUIRED` → "Please submit KYC documents"
- `PENDING` → "Your KYC is under review"
- `REJECTED` → "KYC rejected: [reason]. Please resubmit your documents"

---

## Testing

### Test Scenario 1: Therapist Registration

```bash
# 1. Register as therapist
POST /api/auth/register/therapist
{
  "email": "therapist@example.com",
  "password": "SecurePass123!",
  "username": "dr_john",
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+1234567890",
  "therapistData": {
    "licenseNumber": "LIC-12345",
    "specialization": "Clinical Psychology",
    "yearsOfExperience": 5
  }
}
# Response: User created with kycStatus = "pending"

# 2. Verify email with OTP
POST /api/auth/verify-otp
{
  "otp": "123456"
}

# 3. Login
POST /api/auth/login
{
  "email": "therapist@example.com",
  "password": "SecurePass123!"
}
# Response: JWT token

# 4. Try accessing protected endpoint (FAILS)
GET /api/therapist/sessions
Authorization: Bearer <token>
# Response: 403 Forbidden - "KYC verification required"

# 5. Check KYC status
GET /api/kyc/status
Authorization: Bearer <token>
# Response: kycStatus = "pending", no documents

# 6. Submit KYC documents
POST /api/kyc/submit
Authorization: Bearer <token>
{
  "documents": [
    {
      "documentType": "professional_license",
      "documentUrl": "https://example.com/license.pdf",
      "documentNumber": "LIC-12345",
      "issuedBy": "State Board",
      "issuedDate": "2020-01-01",
      "expiryDate": "2025-01-01"
    }
  ]
}

# 7. Admin verifies KYC
POST /api/kyc/verify
Authorization: Bearer <admin-token>
{
  "userId": "<therapist-user-id>",
  "status": "verified"
}

# 8. Try accessing protected endpoint (SUCCESS)
GET /api/therapist/sessions
Authorization: Bearer <token>
# Response: 200 OK
```

### Test Scenario 2: Individual User Registration

```bash
# 1. Register as individual user
POST /api/auth/register/individual
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "username": "john_doe",
  "firstName": "John",
  "lastName": "Doe"
}
# Response: User created with kycStatus = "not_required"

# 2. Verify email and login

# 3. Access all endpoints immediately (no KYC needed)
```

### Database Verification Queries

```sql
-- Check user KYC status
SELECT id, email, role, "kycStatus", "kycSubmittedAt", "kycVerifiedAt" 
FROM users 
WHERE role IN ('therapist', 'caregiver', 'ngo');

-- Check submitted documents
SELECT u.email, kd."documentType", kd."documentNumber", kd."uploadedAt"
FROM kyc_documents kd
JOIN users u ON kd."userId" = u.id
ORDER BY kd."uploadedAt" DESC;

-- Check pending KYC submissions
SELECT email, username, role, "kycSubmittedAt"
FROM users
WHERE "kycStatus" = 'pending';
```

---

## LDAP Integration

### For Future LDAP Implementation

When implementing LDAP authentication, update the LDAP sync logic:

```typescript
// In ldap.service.ts or auth.service.ts

async syncLdapUser(ldapUser: any) {
  // Determine KYC status based on role
  const requiresKyc = [UserRole.THERAPIST, UserRole.CAREGIVER, UserRole.NGO]
    .includes(ldapUser.role);
  
  const user = await this.usersRepository.save({
    ...ldapUser,
    kycStatus: requiresKyc ? KycStatus.PENDING : KycStatus.NOT_REQUIRED,
    isVerified: true, // LDAP users are pre-verified
  });
  
  return user;
}
```

**Important:** LDAP users with restricted roles will still need to submit KYC documents after first login.

---

## Security Considerations

1. **Document Storage**: Store documents in secure object storage (S3, Supabase Storage, etc.)
2. **Access Control**: Only admins can verify KYC; users can only view their own documents
3. **Audit Trail**: All KYC status changes are timestamped
4. **HTTPS Required**: Always use HTTPS in production for document URL transmission
5. **File Validation**: Implement file type and size validation on upload
6. **Rate Limiting**: Apply rate limits to KYC submission endpoint

---

## Configuration

### Environment Variables
No additional environment variables required. KYC module uses existing database connection.

### Feature Flags
To disable KYC checks globally (for testing):
```typescript
// In kyc-verification.guard.ts
async canActivate(context: ExecutionContext): Promise<boolean> {
  if (process.env.DISABLE_KYC_CHECK === 'true') {
    return true;
  }
  // ... rest of the logic
}
```

---

## Troubleshooting

### Issue: User with verified KYC still gets 403

**Solution:** Check that:
1. KYC guard is registered properly
2. User's `kycStatus` is exactly `'verified'` in database
3. JWT token contains correct user ID

### Issue: Non-restricted roles getting KYC errors

**Solution:** Verify that:
1. User's `kycStatus` is `'not_required'`
2. Role check logic in guard is correct

### Issue: KYC documents not saving

**Solution:** Check that:
1. `KycDocument` entity is loaded in TypeORM
2. Database migration was run successfully
3. Foreign key constraint is valid

---

## API Summary

| Endpoint | Method | Auth | Role | Purpose |
|----------|--------|------|------|---------|
| `/api/kyc/submit` | POST | ✓ | Any (restricted) | Submit KYC documents |
| `/api/kyc/status` | GET | ✓ | Any | View KYC status |
| `/api/kyc/pending` | GET | ✓ | Admin | List pending KYC |
| `/api/kyc/verify` | POST | ✓ | Admin | Approve/reject KYC |

---

## Future Enhancements

1. **Document Upload Endpoint**: Add file upload endpoint instead of URL-based submission
2. **Email Notifications**: Notify users when KYC is verified/rejected
3. **KYC Expiration**: Auto-reject KYC after documents expire
4. **Bulk Admin Actions**: Allow admins to verify multiple KYCs at once
5. **Document Templates**: Provide document requirement templates per role
6. **KYC Analytics**: Dashboard showing KYC approval rates and times

---

## Support

For issues or questions, contact the development team or refer to the main API documentation.
