import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => {
    // Check if DATABASE_URL is provided (Render/PostgreSQL)
    if (process.env.DATABASE_URL) {
      return {
        type: 'postgres',
        url: process.env.DATABASE_URL,
        entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
        migrations: [join(__dirname, '../database/migrations/*{.ts,.js}')],
        synchronize: process.env.DB_SYNCHRONIZE === 'true',
        logging: process.env.DB_LOGGING === 'true' ? ['query', 'error', 'schema'] : ['error'],
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        extra: {
          max: 20,
          connectionTimeoutMillis: 10000,
          idleTimeoutMillis: 30000,
        },
      };
    }

    // Fallback to individual database variables (local development)
    return {
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'mindease_db',
      schema: process.env.DB_SCHEMA || 'public',
      entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
      migrations: [join(__dirname, '../database/migrations/*{.ts,.js}')],
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
      logging: process.env.DB_LOGGING === 'true' ? ['query', 'error', 'schema'] : ['error'],
      ssl:
        process.env.DB_HOST && process.env.DB_HOST.includes('supabase.co')
          ? { rejectUnauthorized: false }
          : process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : false,
      extra: {
        options: '-c search_path=public',
        max: 20,
        connectionTimeoutMillis: 10000,
        idleTimeoutMillis: 30000,
      },
    };
  },
);
