import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddKycFieldsToUsers1729900000000 implements MigrationInterface {
  name = 'AddKycFieldsToUsers1729900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum type already exists
    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'users_kycstatus_enum'
    `);

    // Create kyc_status enum type only if it doesn't exist
    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(`
        CREATE TYPE "public"."users_kycstatus_enum" AS ENUM (
          'not_required',
          'pending',
          'verified',
          'rejected'
        )
      `);
      console.log('✅ Created users_kycstatus_enum type');
    } else {
      console.log('ℹ️  users_kycstatus_enum type already exists, skipping');
    }

    // Check if table exists
    const table = await queryRunner.getTable('users');
    if (!table) {
      console.log('⚠️  Users table does not exist, skipping column additions');
      return;
    }

    // Add KYC columns to users table (only if they don't exist)
    if (!table.columns.find((col) => col.name === 'kycStatus')) {
      await queryRunner.query(`
        ALTER TABLE "public"."users"
        ADD COLUMN "kycStatus" "public"."users_kycstatus_enum" NOT NULL DEFAULT 'not_required'
      `);
      console.log('✅ Added kycStatus column');
    }

    if (!table.columns.find((col) => col.name === 'kycSubmittedAt')) {
      await queryRunner.query(`
        ALTER TABLE "public"."users"
        ADD COLUMN "kycSubmittedAt" TIMESTAMP
      `);
      console.log('✅ Added kycSubmittedAt column');
    }

    if (!table.columns.find((col) => col.name === 'kycVerifiedAt')) {
      await queryRunner.query(`
        ALTER TABLE "public"."users"
        ADD COLUMN "kycVerifiedAt" TIMESTAMP
      `);
      console.log('✅ Added kycVerifiedAt column');
    }

    if (!table.columns.find((col) => col.name === 'kycRejectedAt')) {
      await queryRunner.query(`
        ALTER TABLE "public"."users"
        ADD COLUMN "kycRejectedAt" TIMESTAMP
      `);
      console.log('✅ Added kycRejectedAt column');
    }

    if (!table.columns.find((col) => col.name === 'kycRejectionReason')) {
      await queryRunner.query(`
        ALTER TABLE "public"."users"
        ADD COLUMN "kycRejectionReason" TEXT
      `);
      console.log('✅ Added kycRejectionReason column');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove KYC columns
    await queryRunner.query(`
      ALTER TABLE "public"."users"
      DROP COLUMN "kycRejectionReason"
    `);

    await queryRunner.query(`
      ALTER TABLE "public"."users"
      DROP COLUMN "kycRejectedAt"
    `);

    await queryRunner.query(`
      ALTER TABLE "public"."users"
      DROP COLUMN "kycVerifiedAt"
    `);

    await queryRunner.query(`
      ALTER TABLE "public"."users"
      DROP COLUMN "kycSubmittedAt"
    `);

    await queryRunner.query(`
      ALTER TABLE "public"."users"
      DROP COLUMN "kycStatus"
    `);

    // Drop enum type
    await queryRunner.query(`
      DROP TYPE "public"."users_kycstatus_enum"
    `);
  }
}
