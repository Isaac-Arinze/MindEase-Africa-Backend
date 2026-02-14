import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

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
      console.warn(
        'Failed to parse DATABASE_URL, falling back to individual env vars:',
        error,
      );
    }
  }

  // Fall back to individual environment variables
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'mindease_db',
  };
}

export default registerAs('database', (): TypeOrmModuleOptions => {
  const dbConfig = parseDatabaseConfig();

  // Determine if SSL should be enabled for AWS RDS
  const hostToCheck = dbConfig.host || process.env.DB_HOST || '';
  const isAWSRDS = hostToCheck.includes('amazonaws.com') || hostToCheck.includes('rds.amazonaws.com');
  const isLocal = hostToCheck === 'localhost' || hostToCheck === '127.0.0.1';

  // Use SSL for AWS RDS and remote connections
  // const shouldUseSSL = !isLocal || process.env.DB_SSL === 'true';

  const shouldUseSSL = process.env.DB_SSL === 'true';

  const sslConfig = shouldUseSSL
    ? {
        rejectUnauthorized: false, // For development, use proper certs in production
      }
    : false;

  // Log connection info for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('🔌 Database Connection Config:');
    console.log(`   Host: ${dbConfig.host}`);
    console.log(`   Port: ${dbConfig.port}`);
    console.log(`   Database: ${dbConfig.database}`);
    console.log(`   SSL: ${shouldUseSSL ? 'Enabled' : 'Disabled'}`);
    console.log(`   AWS RDS: ${isAWSRDS ? 'Yes' : 'No'}`);
  }

  const config: TypeOrmModuleOptions = {
    type: 'postgres',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    schema: process.env.DB_SCHEMA || 'public',
    entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
    migrations: [join(__dirname, '../database/migrations/*{.ts,.js}')],
    synchronize:
      process.env.NODE_ENV !== 'production' &&
      process.env.DB_SYNCHRONIZE !== 'false',
    logging:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'schema']
        : ['error'],
    // Enable SSL for AWS RDS
    ssl: sslConfig,
    extra: {
      // Connection pool settings optimized for AWS RDS
      max: 20,
      min: 5,
      connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '60000', 10),
      idleTimeoutMillis: 30000,
      // Ensure the search path is set to public schema
      options: '-c search_path=public',
      // PostgreSQL specific timeout settings
      statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT || '60000', 10),
      query_timeout: parseInt(process.env.DB_QUERY_TIMEOUT || '60000', 10),
      // AWS RDS optimized connection settings
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
      application_name: 'mindease-api',
      // TCP keepalive settings for better connection stability with RDS
      tcpKeepAlive: true,
      tcpKeepAliveIdle: 30000, // 30 seconds
      tcpKeepAliveInterval: 10000, // 10 seconds
      tcpKeepAliveCount: 5,
    },
    // Add retry logic for failed connections
    retryAttempts: 3,
    retryDelay: 3000, // 3 seconds between retries
  };

  // Log final configuration for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('🔧 Final Database Configuration:');
    console.log(`   Connection Timeout: ${config.extra.connectionTimeoutMillis}ms`);
    console.log(`   Statement Timeout: ${config.extra.statement_timeout}ms`);
    console.log(`   Query Timeout: ${config.extra.query_timeout}ms`);
    console.log(`   Retry Attempts: ${config.retryAttempts}`);
    console.log(`   Keep Alive: ${config.extra.tcpKeepAlive ? 'Enabled' : 'Disabled'}`);
  }

  return config;
});
