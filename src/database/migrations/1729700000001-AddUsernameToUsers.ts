import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUsernameToUsers1729700000001 implements MigrationInterface {
  name = 'AddUsernameToUsers1729700000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // If the users table doesn't exist yet (fresh database), skip this migration.
    // Later migrations like RecreateAllTables1729800000000 will create the table
    // with the correct schema including the username column.
    const hasUsersTable = await queryRunner.hasTable('users');
    if (!hasUsersTable) {
      console.log(
        'ℹ️ Skipping AddUsernameToUsers1729700000001: "users" table does not exist yet.',
      );
      return;
    }

    // Check if username column exists
    const table = await queryRunner.getTable('users');
    const hasUsername = table?.columns.find((col) => col.name === 'username');

    if (!hasUsername) {
      // Add username column
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'username',
          type: 'varchar',
          length: '50',
          isNullable: true, // Temporarily nullable for migration
          isUnique: false, // Will add unique constraint after data migration
        }),
      );

      // Generate usernames for existing users
      await queryRunner.query(`
        UPDATE users 
        SET username = LOWER(
          CONCAT(
            SUBSTRING(email, 1, POSITION('@' IN email) - 1),
            '_',
            SUBSTRING(MD5(RANDOM()::text), 1, 4)
          )
        )
        WHERE username IS NULL;
      `);

      // Handle potential duplicates by appending random suffix
      await queryRunner.query(`
        WITH duplicates AS (
          SELECT username, ROW_NUMBER() OVER (PARTITION BY username ORDER BY "createdAt") as rn
          FROM users
        )
        UPDATE users u
        SET username = u.username || '_' || SUBSTRING(MD5(RANDOM()::text), 1, 6)
        FROM duplicates d
        WHERE u.username = d.username AND d.rn > 1;
      `);

      // Now make username NOT NULL and UNIQUE
      await queryRunner.query(`
        ALTER TABLE users 
        ALTER COLUMN username SET NOT NULL;
      `);
    }

    // Check if index exists before creating
    const indexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_users_username'
    `);

    if (!indexExists || indexExists.length === 0) {
      await queryRunner.query(`
        CREATE UNIQUE INDEX "IDX_users_username" ON users(username);
      `);
    }

    console.log('✅ Migration: Added username field to users table');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop unique index
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_username";`);

    // Drop username column
    await queryRunner.dropColumn('users', 'username');

    console.log('✅ Rollback: Removed username field from users table');
  }
}
