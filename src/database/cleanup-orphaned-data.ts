import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Mood } from '../mood/entities/mood.entity';
import { Journal } from '../journal/entities/journal.entity';
import { Profile } from '../users/entities/profile.entity';

export async function cleanupOrphanedData(
  dataSource: DataSource,
): Promise<void> {
  console.log('Starting cleanup of orphaned data...');

  try {
    // Check if users table exists
    const usersTableExists = await dataSource.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'users'
      );
    `);

    if (usersTableExists[0].exists) {
      // Users table exists, delete only orphaned records
      const moodsDeleted = await dataSource
        .createQueryBuilder()
        .delete()
        .from(Mood)
        .where('userId NOT IN (SELECT id FROM users)')
        .execute();

      console.log(`Deleted ${moodsDeleted.affected} orphaned mood records`);

      const journalsDeleted = await dataSource
        .createQueryBuilder()
        .delete()
        .from(Journal)
        .where('userId NOT IN (SELECT id FROM users)')
        .execute();

      console.log(
        `Deleted ${journalsDeleted.affected} orphaned journal records`,
      );

      // Check if profiles table has userId column
      const profileColumns = await dataSource.query(`
        SELECT column_name FROM information_schema.columns
        WHERE table_name = 'profiles' AND column_name LIKE '%user%'
      `);

      if (profileColumns.length > 0) {
        const userColumn = profileColumns.find((col) =>
          col.column_name.includes('user'),
        );
        if (userColumn) {
          const profilesDeleted = await dataSource
            .createQueryBuilder()
            .delete()
            .from(Profile)
            .where(`${userColumn.column_name} NOT IN (SELECT id FROM users)`)
            .execute();

          console.log(
            `Deleted ${profilesDeleted.affected} orphaned profile records`,
          );
        }
      } else {
        console.log('No user-related columns found in profiles table');
      }
    } else {
      // Users table doesn't exist, delete all records from related tables
      console.log('Users table does not exist, clearing all related data...');

      const moodsDeleted = await dataSource
        .createQueryBuilder()
        .delete()
        .from(Mood)
        .execute();

      console.log(`Deleted ${moodsDeleted.affected} mood records`);

      const journalsDeleted = await dataSource
        .createQueryBuilder()
        .delete()
        .from(Journal)
        .execute();

      console.log(`Deleted ${journalsDeleted.affected} journal records`);

      const profilesDeleted = await dataSource
        .createQueryBuilder()
        .delete()
        .from(Profile)
        .execute();

      console.log(`Deleted ${profilesDeleted.affected} profile records`);
    }

    console.log('Cleanup completed');
  } catch (error) {
    console.error('Error during cleanup:', error);

    // If it's a relation doesn't exist error, try to clear tables directly
    if (
      error.message &&
      error.message.includes('relation "users" does not exist')
    ) {
      console.log('Users table missing, clearing all related data...');

      try {
        await dataSource.createQueryBuilder().delete().from(Mood).execute();
        await dataSource.createQueryBuilder().delete().from(Journal).execute();
        await dataSource.createQueryBuilder().delete().from(Profile).execute();
        console.log('Successfully cleared all related data');
      } catch (clearError) {
        console.error('Error clearing data:', clearError);
      }
    } else {
      throw error;
    }
  }
}
