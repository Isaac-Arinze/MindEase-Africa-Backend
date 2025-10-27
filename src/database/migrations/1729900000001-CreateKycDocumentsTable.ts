import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateKycDocumentsTable1729900000001
  implements MigrationInterface
{
  name = 'CreateKycDocumentsTable1729900000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum type already exists
    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'kyc_documents_documenttype_enum'
    `);

    // Create document_type enum only if it doesn't exist
    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(`
        CREATE TYPE "public"."kyc_documents_documenttype_enum" AS ENUM (
          'id_card',
          'passport',
          'drivers_license',
          'professional_license',
          'registration_certificate',
          'proof_of_address',
          'other'
        )
      `);
      console.log('✅ Created kyc_documents_documenttype_enum type');
    } else {
      console.log(
        'ℹ️  kyc_documents_documenttype_enum type already exists, skipping',
      );
    }

    // Check if table already exists
    const tableExists = await queryRunner.hasTable('kyc_documents');

    if (!tableExists) {
      // Create kyc_documents table
      await queryRunner.query(`
        CREATE TABLE "public"."kyc_documents" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "documentType" "public"."kyc_documents_documenttype_enum" NOT NULL,
          "documentUrl" text NOT NULL,
          "documentNumber" character varying,
          "issuedBy" character varying,
          "issuedDate" TIMESTAMP,
          "expiryDate" TIMESTAMP,
          "notes" text,
          "uploadedAt" TIMESTAMP NOT NULL DEFAULT now(),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
          "userId" uuid NOT NULL,
          CONSTRAINT "PK_kyc_documents" PRIMARY KEY ("id")
        )
      `);
      console.log('✅ Created kyc_documents table');

      // Create index on userId for faster lookups
      await queryRunner.query(`
        CREATE INDEX "IDX_kyc_documents_userId" ON "public"."kyc_documents" ("userId")
      `);
      console.log('✅ Created index on userId');

      // Add foreign key constraint
      await queryRunner.query(`
        ALTER TABLE "public"."kyc_documents"
        ADD CONSTRAINT "FK_kyc_documents_user"
        FOREIGN KEY ("userId")
        REFERENCES "public"."users"("id")
        ON DELETE CASCADE
        ON UPDATE NO ACTION
      `);
      console.log('✅ Added foreign key constraint');
    } else {
      console.log('ℹ️  kyc_documents table already exists, skipping');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraint
    await queryRunner.query(`
      ALTER TABLE "public"."kyc_documents"
      DROP CONSTRAINT "FK_kyc_documents_user"
    `);

    // Drop index
    await queryRunner.query(`
      DROP INDEX "public"."IDX_kyc_documents_userId"
    `);

    // Drop table
    await queryRunner.query(`
      DROP TABLE "public"."kyc_documents"
    `);

    // Drop enum type
    await queryRunner.query(`
      DROP TYPE "public"."kyc_documents_documenttype_enum"
    `);
  }
}
