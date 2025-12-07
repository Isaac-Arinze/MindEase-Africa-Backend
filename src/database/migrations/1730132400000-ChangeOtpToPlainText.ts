import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeOtpToPlainText1730132400000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasUsersTable = await queryRunner.hasTable('users');
    if (!hasUsersTable) {
      console.log(
        'ℹ️ Skipping ChangeOtpToPlainText1730132400000: "users" table does not exist yet.',
      );
      return;
    }

    // Change verification_otp column from VARCHAR(64) to VARCHAR(10)
    await queryRunner.query(`
      ALTER TABLE "public"."users" 
      ALTER COLUMN "verificationOtp" TYPE VARCHAR(10)
    `);

    // Change reset_otp column from VARCHAR(64) to VARCHAR(10)
    await queryRunner.query(`
      ALTER TABLE "public"."users" 
      ALTER COLUMN "resetOtp" TYPE VARCHAR(10)
    `);

    // Clear existing OTPs since they are hashed (64 chars) and won't work with new plain text system
    await queryRunner.query(`
      UPDATE "public"."users" 
      SET "verificationOtp" = NULL, 
          "resetOtp" = NULL
      WHERE "verificationOtp" IS NOT NULL 
         OR "resetOtp" IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert back to VARCHAR(64) for hashed OTPs
    await queryRunner.query(`
      ALTER TABLE "public"."users" 
      ALTER COLUMN "verificationOtp" TYPE VARCHAR(64)
    `);

    await queryRunner.query(`
      ALTER TABLE "public"."users" 
      ALTER COLUMN "resetOtp" TYPE VARCHAR(64)
    `);

    // Clear OTPs again since plain text won't work with hash system
    await queryRunner.query(`
      UPDATE "public"."users" 
      SET "verificationOtp" = NULL, 
          "resetOtp" = NULL
      WHERE "verificationOtp" IS NOT NULL 
         OR "resetOtp" IS NOT NULL
    `);
  }
}
