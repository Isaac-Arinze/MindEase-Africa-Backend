import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddOtpFields1729700000003 implements MigrationInterface {
  name = 'AddOtpFields1729700000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // If the users table doesn't exist yet (fresh database), skip this migration.
    const hasUsersTable = await queryRunner.hasTable('users');
    if (!hasUsersTable) {
      console.log(
        'ℹ️ Skipping AddOtpFields1729700000003: "users" table does not exist yet.',
      );
      return;
    }

    // Check if columns exist before adding
    const table = await queryRunner.getTable('users');
    const hasVerificationOtp = table?.columns.find(
      (col) => col.name === 'verificationOtp',
    );
    const hasVerificationOtpExpiry = table?.columns.find(
      (col) => col.name === 'verificationOtpExpiry',
    );
    const hasResetOtp = table?.columns.find((col) => col.name === 'resetOtp');
    const hasResetOtpExpiry = table?.columns.find(
      (col) => col.name === 'resetOtpExpiry',
    );

    // Add verification OTP field
    if (!hasVerificationOtp) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'verificationOtp',
          type: 'varchar',
          length: '6',
          isNullable: true,
        }),
      );
    }

    // Add verification OTP expiry
    if (!hasVerificationOtpExpiry) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'verificationOtpExpiry',
          type: 'timestamp',
          isNullable: true,
        }),
      );
    }

    // Add password reset OTP field
    if (!hasResetOtp) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'resetOtp',
          type: 'varchar',
          length: '6',
          isNullable: true,
        }),
      );
    }

    // Add reset OTP expiry
    if (!hasResetOtpExpiry) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'resetOtpExpiry',
          type: 'timestamp',
          isNullable: true,
        }),
      );
    }

    console.log('✅ Migration: Added OTP fields to users table');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop OTP columns
    await queryRunner.dropColumn('users', 'resetOtpExpiry');
    await queryRunner.dropColumn('users', 'resetOtp');
    await queryRunner.dropColumn('users', 'verificationOtpExpiry');
    await queryRunner.dropColumn('users', 'verificationOtp');

    console.log('✅ Rollback: Removed OTP fields from users table');
  }
}
