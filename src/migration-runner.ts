import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './users/entities/user.entity';
import { Profile } from './users/entities/profile.entity';
import { Mood } from './mood/entities/mood.entity';
import { Journal } from './journal/entities/journal.entity';
import { KycDocument } from './kyc/entities/kyc-document.entity';

// Load environment variables from .env file
config();

/**
 * Parse DATABASE_URL if provided, otherwise use individual environment variables
 */
function parseDatabaseConfig(): {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
} {
  // If DATABASE_URL is provided, parse it
  if (process.env.DATABASE_URL) {
    try {
      // Handle both postgres:// and postgresql:// URLs
      let databaseUrl = process.env.DATABASE_URL;
      if (databaseUrl.startsWith('postgres://')) {
        databaseUrl = databaseUrl.replace('postgres://', 'postgresql://');
      }
      const url = new URL(databaseUrl);
      return {
        host: url.hostname,
        port: parseInt(url.port || '5432', 10),
        username: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname.replace('/', '').split('?')[0], // Remove query params
      };
    } catch (error) {
      console.warn('Failed to parse DATABASE_URL, falling back to individual env vars:', error);
    }
  }

  // Fall back to individual environment variables
  return {
    host: process.env.DB_HOST || '34.44.145.197',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'Mindease@20',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'mindease_db',
  };
}

async function runMigrations() {
  const dbConfig = parseDatabaseConfig();
  
  // Determine if SSL should be enabled
  const shouldUseSSL = 
    process.env.DB_SSL !== 'false' && 
    (process.env.DB_HOST?.includes('gcp') || 
     process.env.DB_HOST?.includes('cloudsql') ||
     process.env.DB_HOST?.includes('supabase') ||
     process.env.DB_HOST?.includes('render.com') ||
     process.env.DB_HOST?.includes('neon.tech') ||
     process.env.DATABASE_URL?.includes('sslmode=require') ||
     process.env.DATABASE_URL?.includes('ssl=true'));

  const dataSource = new DataSource({
    type: 'postgres',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    schema: process.env.DB_SCHEMA || 'public',
    entities: [User, Profile, Mood, Journal, KycDocument],
    migrations: ['src/database/migrations/*{.ts,.js}'],
    synchronize: false,
    ssl: shouldUseSSL ? {
      rejectUnauthorized: false
    } : false,
    extra: {
      max: 20,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
      options: '-c search_path=public'
    }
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