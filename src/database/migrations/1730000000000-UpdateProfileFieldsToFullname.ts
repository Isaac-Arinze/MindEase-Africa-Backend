import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class UpdateProfileFieldsToFullname1730000000000
  implements MigrationInterface
{
  name = 'UpdateProfileFieldsToFullname1730000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if profiles table exists
    const table = await queryRunner.getTable('profiles');
    if (!table) {
      console.log('⚠️  Profiles table does not exist, skipping migration');
      return;
    }

    const hasFirstName = table.columns.find((col) => col.name === 'firstName');
    const hasLastName = table.columns.find((col) => col.name === 'lastName');
    const hasFullname = table.columns.find((col) => col.name === 'fullname');

    // Add fullname column if it doesn't exist
    if (!hasFullname) {
      await queryRunner.addColumn(
        'profiles',
        new TableColumn({
          name: 'fullname',
          type: 'varchar',
          isNullable: true, // Temporarily nullable for migration
        }),
      );
      console.log('✅ Added fullname column to profiles table');
    }

    // Migrate data from firstName and lastName to fullname
    if (hasFirstName && hasLastName) {
      await queryRunner.query(`
        UPDATE profiles 
        SET fullname = TRIM(CONCAT(COALESCE("firstName", ''), ' ', COALESCE("lastName", '')))
        WHERE fullname IS NULL OR fullname = '';
      `);
      console.log('✅ Migrated firstName and lastName data to fullname');

      // Drop firstName and lastName columns
      await queryRunner.dropColumn('profiles', 'firstName');
      await queryRunner.dropColumn('profiles', 'lastName');
      console.log('✅ Dropped firstName and lastName columns');
    }

    // Make fullname NOT NULL
    await queryRunner.query(`
      ALTER TABLE profiles 
      ALTER COLUMN fullname SET NOT NULL;
    `);
    console.log('✅ Set fullname column to NOT NULL');

    // Check if bio column exists and drop it
    const hasBio = table.columns.find((col) => col.name === 'bio');
    if (hasBio) {
      await queryRunner.dropColumn('profiles', 'bio');
      console.log('✅ Dropped bio column from profiles table');
    }

    console.log(
      '✅ Migration complete: Updated profile fields to use fullname and removed bio',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if profiles table exists
    const table = await queryRunner.getTable('profiles');
    if (!table) {
      console.log('⚠️  Profiles table does not exist, skipping rollback');
      return;
    }

    // Add firstName and lastName columns back
    await queryRunner.addColumn(
      'profiles',
      new TableColumn({
        name: 'firstName',
        type: 'varchar',
        isNullable: false,
      }),
    );

    await queryRunner.addColumn(
      'profiles',
      new TableColumn({
        name: 'lastName',
        type: 'varchar',
        isNullable: false,
      }),
    );

    // Migrate data back from fullname to firstName and lastName
    await queryRunner.query(`
      UPDATE profiles 
      SET 
        "firstName" = SPLIT_PART(fullname, ' ', 1),
        "lastName" = CASE 
          WHEN ARRAY_LENGTH(STRING_TO_ARRAY(fullname, ' '), 1) > 1 
          THEN SUBSTRING(fullname FROM POSITION(' ' IN fullname) + 1)
          ELSE ''
        END
      WHERE fullname IS NOT NULL;
    `);

    // Drop fullname column
    await queryRunner.dropColumn('profiles', 'fullname');

    // Add bio column back
    await queryRunner.addColumn(
      'profiles',
      new TableColumn({
        name: 'bio',
        type: 'text',
        isNullable: true,
      }),
    );

    console.log(
      '✅ Rollback complete: Restored firstName, lastName, and bio fields',
    );
  }
}
