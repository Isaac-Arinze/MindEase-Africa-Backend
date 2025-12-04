import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Load environment variables
dotenv.config();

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
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'mindease_db',
  };
}

/**
 * Database Connection Diagnostic Script
 * 
 * This script tests your connection to PostgreSQL database (GCP Cloud SQL, Supabase, etc.)
 * and verifies that all tables are visible to the application.
 */
async function testDatabaseConnection() {
  console.log('🔍 Starting Database Connection Diagnostics...\n');
  
  const dbConfig = parseDatabaseConfig();
  
  // Determine if SSL should be enabled
  const hostToCheck = dbConfig.host || process.env.DB_HOST || '';
  const isGCPCloudSQL = 
    hostToCheck === '34.44.145.197' ||
    hostToCheck.includes('gcp') || 
    hostToCheck.includes('cloudsql') ||
    hostToCheck.includes('googleapis.com') ||
    process.env.GCP_CLOUD_SQL === 'true';
  
  const isCloudProvider = 
    hostToCheck.includes('supabase') ||
    hostToCheck.includes('render.com') ||
    hostToCheck.includes('neon.tech') ||
    hostToCheck.includes('amazonaws.com') ||
    hostToCheck.includes('azure.com') ||
    process.env.DATABASE_URL?.includes('sslmode=require') ||
    process.env.DATABASE_URL?.includes('ssl=true');
  
  const shouldUseSSL = 
    process.env.DB_SSL !== 'false' && 
    (isGCPCloudSQL || isCloudProvider || process.env.DB_SSL === 'true');
  
  // Display current configuration
  console.log('📋 Current Configuration:');
  console.log('  Host:', dbConfig.host);
  console.log('  Port:', dbConfig.port);
  console.log('  Database:', dbConfig.database);
  console.log('  Username:', dbConfig.username);
  console.log('  Schema:', process.env.DB_SCHEMA || 'public');
  console.log('  SSL:', shouldUseSSL ? 'Enabled' : 'Disabled');
  console.log('  Provider:', isGCPCloudSQL ? 'GCP Cloud SQL' : isCloudProvider ? 'Cloud Provider' : 'Local/Other');
  console.log('');

  // Create a test connection
  const dataSource = new DataSource({
    type: 'postgres',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    schema: process.env.DB_SCHEMA || 'public',
    entities: [join(__dirname, '../src/**/*.entity{.ts,.js}')],
    ssl: shouldUseSSL ? { rejectUnauthorized: false } : false,
    extra: {
      options: '-c search_path=public',
      max: 5,
      connectionTimeoutMillis: 30000, // Increased for cloud connections
    },
  });

  try {
    // Test 1: Basic Connection
    console.log('🔌 Test 1: Establishing connection...');
    await dataSource.initialize();
    console.log('✅ Connection successful!\n');

    // Test 2: Query PostgreSQL Version
    console.log('🔌 Test 2: Checking PostgreSQL version...');
    const versionResult = await dataSource.query('SELECT version()');
    console.log('✅ PostgreSQL Version:', versionResult[0].version.split('\n')[0]);
    console.log('');

    // Test 3: Check Current Schema
    console.log('🔌 Test 3: Checking current schema...');
    const schemaResult = await dataSource.query('SELECT current_schema()');
    console.log('✅ Current Schema:', schemaResult[0].current_schema);
    console.log('');

    // Test 4: List All Tables in Public Schema
    console.log('🔌 Test 4: Listing all tables in public schema...');
    const tablesResult = await dataSource.query(`
      SELECT tablename 
      FROM pg_catalog.pg_tables 
      WHERE schemaname = 'public' 
      ORDER BY tablename;
    `);
    
    if (tablesResult.length === 0) {
      console.log('⚠️  WARNING: No tables found in public schema!');
      console.log('   This could mean:');
      console.log('   - Tables exist in a different schema');
      console.log('   - Tables have not been created yet');
      console.log('   - Connection is to the wrong database');
    } else {
      console.log('✅ Found', tablesResult.length, 'tables:');
      tablesResult.forEach((row: any) => {
        console.log('   -', row.tablename);
      });
    }
    console.log('');

    // Test 5: Check for Expected Tables
    console.log('🔌 Test 5: Checking for expected tables...');
    const expectedTables = ['users', 'profiles', 'moods', 'journals'];
    const foundTables = tablesResult.map((row: any) => row.tablename);
    
    for (const table of expectedTables) {
      if (foundTables.includes(table)) {
        console.log(`✅ Table '${table}' exists`);
        
        // Count rows in table
        const countResult = await dataSource.query(
          `SELECT COUNT(*) as count FROM public.${table}`
        );
        console.log(`   Records: ${countResult[0].count}`);
      } else {
        console.log(`❌ Table '${table}' NOT FOUND`);
      }
    }
    console.log('');

    // Test 6: Check Table Structure for 'users' if it exists
    if (foundTables.includes('users')) {
      console.log('🔌 Test 6: Checking users table structure...');
      const columnsResult = await dataSource.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public' 
        AND table_name = 'users'
        ORDER BY ordinal_position;
      `);
      
      console.log('✅ Users table columns:');
      columnsResult.forEach((col: any) => {
        console.log(`   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }
    console.log('');

    // Test 7: Check All Schemas
    console.log('🔌 Test 7: Listing all available schemas...');
    const schemasResult = await dataSource.query(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name NOT IN ('pg_catalog', 'information_schema')
      ORDER BY schema_name;
    `);
    console.log('✅ Available schemas:');
    schemasResult.forEach((row: any) => {
      console.log('   -', row.schema_name);
    });
    console.log('');

    // Final Summary
    console.log('📊 Diagnostic Summary:');
    console.log('-----------------------------------');
    console.log('✅ Database connection: SUCCESS');
    console.log('✅ Total tables found:', tablesResult.length);
    console.log('✅ Expected tables found:', expectedTables.filter(t => foundTables.includes(t)).length, '/', expectedTables.length);
    
    if (expectedTables.every(t => foundTables.includes(t))) {
      console.log('\n🎉 All checks passed! Your database is properly configured.');
    } else {
      console.log('\n⚠️  Some tables are missing. You may need to:');
      console.log('   1. Run migrations: npm run typeorm:run');
      console.log('   2. Or enable synchronize temporarily: DB_SYNCHRONIZE=true in .env');
      console.log('   3. Check if tables exist in a different schema');
    }

  } catch (error) {
    console.error('\n❌ Error during diagnostic:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
        console.log('\n💡 Connection Error - Check:');
        console.log('   1. DB_HOST is correct in your .env file');
        console.log('   2. Your internet connection');
        console.log('   3. Supabase project is running');
      } else if (error.message.includes('password authentication failed')) {
        console.log('\n💡 Authentication Error - Check:');
        console.log('   1. DB_USERNAME is correct');
        console.log('   2. DB_PASSWORD is correct');
        console.log('   3. User has access to the database');
      } else if (error.message.includes('does not exist')) {
        console.log('\n💡 Database/Table Not Found - Check:');
        console.log('   1. DB_NAME matches your Supabase database name');
        console.log('   2. Tables have been created in Supabase');
        console.log('   3. You\'re connecting to the correct project');
      }
    }
  } finally {
    // Close connection
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log('\n🔌 Connection closed.');
    }
  }
}

// Run the diagnostic
testDatabaseConnection()
  .then(() => {
    console.log('\n✨ Diagnostic complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Diagnostic failed:', error);
    process.exit(1);
  });
