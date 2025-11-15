import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './users/entities/user.entity';
import { Profile } from './users/entities/profile.entity';
import { Mood } from './mood/entities/mood.entity';
import { Journal } from './journal/entities/journal.entity';
import { KycDocument } from './kyc/entities/kyc-document.entity';

// Load environment variables from .env file
config();

async function runMigrations() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'postgres',
    schema: process.env.DB_SCHEMA || 'public',
    entities: [User, Profile, Mood, Journal, KycDocument],
    migrations: ['src/database/migrations/*{.ts,.js}'],
    synchronize: false, // Always false for migrations
    // SSL configuration for Supabase
    ssl:
      process.env.DB_HOST && process.env.DB_HOST.includes('supabase.co')
        ? { rejectUnauthorized: false }
        : process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : false,
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connected successfully');

    const migrations = await dataSource.runMigrations();
    console.log('✅ Migrations completed successfully', migrations);

    await dataSource.destroy();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

void runMigrations();
