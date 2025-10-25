import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mindease_db',
    
    // Explicitly set schema to 'public' (Supabase default)
    schema: process.env.DB_SCHEMA || 'public',
    
    entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
    migrations: [join(__dirname, '../database/migrations/*{.ts,.js}')],
    
    // IMPORTANT: Set to false when connecting to existing Supabase tables
    // Use 'true' only for initial development or local setup
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    
    // Enable logging to debug connection issues
    logging: process.env.DB_LOGGING === 'true' ? ['query', 'error', 'schema'] : ['error'],
    
    // SSL configuration for Supabase
    ssl:
      process.env.DB_HOST && process.env.DB_HOST.includes('supabase.co')
        ? { rejectUnauthorized: false }
        : process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false,
    
    // Extra connection options for Supabase compatibility
    extra: {
      // Set search path to ensure we look in the public schema
      options: '-c search_path=public',
      // Connection pool settings for Supabase
      max: 20,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
    },
  }),
);
