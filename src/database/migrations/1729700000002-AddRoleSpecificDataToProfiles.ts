import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddRoleSpecificDataToProfiles1729700000002
  implements MigrationInterface
{
  name = 'AddRoleSpecificDataToProfiles1729700000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // If the profiles table doesn't exist yet (fresh database), skip this migration.
    const hasProfilesTable = await queryRunner.hasTable('profiles');
    if (!hasProfilesTable) {
      console.log(
        'ℹ️ Skipping AddRoleSpecificDataToProfiles1729700000002: "profiles" table does not exist yet.',
      );
      return;
    }

    // Check if roleSpecificData column exists
    const table = await queryRunner.getTable('profiles');
    const hasRoleSpecificData = table?.columns.find(
      (col) => col.name === 'roleSpecificData',
    );
    const hasIsProfileComplete = table?.columns.find(
      (col) => col.name === 'isProfileComplete',
    );
    const hasCompletionPercentage = table?.columns.find(
      (col) => col.name === 'completionPercentage',
    );

    // Add roleSpecificData JSONB column if it doesn't exist
    if (!hasRoleSpecificData) {
      await queryRunner.addColumn(
        'profiles',
        new TableColumn({
          name: 'roleSpecificData',
          type: 'jsonb',
          isNullable: true,
        }),
      );
    }

    // Add profile completion tracking fields if they don't exist
    if (!hasIsProfileComplete) {
      await queryRunner.addColumn(
        'profiles',
        new TableColumn({
          name: 'isProfileComplete',
          type: 'boolean',
          default: false,
        }),
      );
    }

    if (!hasCompletionPercentage) {
      await queryRunner.addColumn(
        'profiles',
        new TableColumn({
          name: 'completionPercentage',
          type: 'integer',
          default: 0,
        }),
      );
    }

    // Create GIN index for JSONB column for better query performance (if not exists)
    const indexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_profiles_role_specific_data'
    `);

    if (!indexExists || indexExists.length === 0) {
      await queryRunner.query(`
        CREATE INDEX "IDX_profiles_role_specific_data" 
        ON profiles USING GIN ("roleSpecificData");
      `);
    }

    console.log(
      '✅ Migration: Added role-specific data fields to profiles table',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_profiles_role_specific_data";`,
    );

    // Drop columns
    await queryRunner.dropColumn('profiles', 'completionPercentage');
    await queryRunner.dropColumn('profiles', 'isProfileComplete');
    await queryRunner.dropColumn('profiles', 'roleSpecificData');

    console.log(
      '✅ Rollback: Removed role-specific data fields from profiles table',
    );
  }
}
