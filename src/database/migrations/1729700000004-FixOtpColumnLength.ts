import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixOtpColumnLength1729700000004 implements MigrationInterface {
  name = 'FixOtpColumnLength1729700000004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasUsersTable = await queryRunner.hasTable('users');
    if (!hasUsersTable) {
      console.log(
        'ℹ️ Skipping FixOtpColumnLength1729700000004: "users" table does not exist yet.',
      );
      return;
    }

    // Alter verificationOtp column to accept 64 characters (SHA-256 hash length)
    await queryRunner.query(`
      ALTER TABLE "users" 
      ALTER COLUMN "verificationOtp" TYPE VARCHAR(64)
    `);

    // Alter resetOtp column to accept 64 characters (SHA-256 hash length)
    await queryRunner.query(`
      ALTER TABLE "users" 
      ALTER COLUMN "resetOtp" TYPE VARCHAR(64)
    `);

    console.log(
      '✅ Migration: Updated OTP columns to accept 64 characters for hashed values',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert back to 6 characters
    await queryRunner.query(`
      ALTER TABLE "users" 
      ALTER COLUMN "verificationOtp" TYPE VARCHAR(6)
    `);

    await queryRunner.query(`
      ALTER TABLE "users" 
      ALTER COLUMN "resetOtp" TYPE VARCHAR(6)
    `);

    console.log('✅ Rollback: Reverted OTP columns to 6 characters');
  }
}
