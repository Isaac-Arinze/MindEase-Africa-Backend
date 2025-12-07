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
      console.warn('Failed to parse DATABASE_URL, falling back to individual env vars:', error);
    }
  }

  // Fall back to individual environment variables
  return {
    host: process.env.DB_HOST || '34.44.145.197', // GCP Cloud SQL public IP
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'Mindease@20',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'mindease_db',
  };
}

export default registerAs('database', (): TypeOrmModuleOptions => {
  const dbConfig = parseDatabaseConfig();
  
  // Determine if SSL should be enabled
  // Check both environment variable and actual host value
  const hostToCheck = dbConfig.host || process.env.DB_HOST || '';
  const isUnixSocket = hostToCheck.startsWith('/cloudsql/');
  const isGCPCloudSQL = 
    hostToCheck === '34.44.145.197' || // Known GCP Cloud SQL IP
    hostToCheck.includes('gcp') || 
    hostToCheck.includes('cloudsql') ||
    hostToCheck.includes('googleapis.com') ||
    process.env.GCP_CLOUD_SQL === 'true';
  
  const isCloudProvider = 
    hostToCheck.includes('supabase') ||
    hostToCheck.includes('render.com') ||
    hostToCheck.includes('neon.tech') ||
    hostToCheck.includes('amazonaws.com') ||
    hostToCheck.includes('azure.com');
  
  // When using the Cloud SQL Unix socket (/cloudsql/INSTANCE), SSL is handled by the connector
  const shouldUseSSL = 
    !isUnixSocket &&
    process.env.DB_SSL !== 'false' && 
    (isGCPCloudSQL ||
     isCloudProvider ||
     process.env.DATABASE_URL?.includes('sslmode=require') ||
     process.env.DATABASE_URL?.includes('ssl=true') ||
     process.env.DB_SSL === 'true');

  const sslConfig = shouldUseSSL ? {
    rejectUnauthorized: false, // For development only, use proper certs in production
  } : false;

  // Log connection info for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('🔌 Database Connection Config:');
    console.log(`   Host: ${dbConfig.host}`);
    console.log(`   Port: ${dbConfig.port}`);
    console.log(`   Database: ${dbConfig.database}`);
    console.log(`   Unix Socket: ${isUnixSocket ? 'Yes' : 'No'}`);
    console.log(`   SSL: ${shouldUseSSL ? 'Enabled' : 'Disabled'}`);
    console.log(`   GCP Cloud SQL: ${isGCPCloudSQL ? 'Yes' : 'No'}`);
  }

  return {
    type: 'postgres',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    schema: process.env.DB_SCHEMA || 'public',
    entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
    migrations: [join(__dirname, '../database/migrations/*{.ts,.js}')],
    synchronize: process.env.NODE_ENV !== 'production' && process.env.DB_SYNCHRONIZE !== 'false',
    logging: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'schema']
      : ['error'],
    // Enable SSL only when needed (not for Cloud SQL Unix socket)
    ssl: sslConfig,
    extra: {
      // Connection pool settings
      max: 20,
      connectionTimeoutMillis: 30000, // Increased timeout for GCP
      idleTimeoutMillis: 30000,
      // Ensure the search path is set to public schema
      options: '-c search_path=public',
      // Additional connection settings for GCP Cloud SQL
      ...(isGCPCloudSQL && {
        keepAlive: true,
        keepAliveInitialDelayMillis: 10000,
      }),
    },
  };
});
