import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { KycDocument } from '../kyc/entities/kyc-document.entity';
import { KycStatus } from '../auth/enums/kyc-status.enum';

// Parse database configuration from environment variables
function parseDatabaseConfig() {
  // If DATABASE_URL is provided, parse it
  if (process.env.DATABASE_URL) {
    try {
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
        database: url.pathname.replace('/', '').split('?')[0],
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

async function seedAdmin() {
  try {
    const dbConfig = parseDatabaseConfig();

    // Determine if SSL should be enabled
    const isLocal = dbConfig.host === 'localhost' || dbConfig.host === '127.0.0.1';
    const shouldUseSSL = !isLocal || process.env.DB_SSL === 'true';

    // Initialize your database connection
    const AppDataSource = new DataSource({
      type: 'postgres',
      host: dbConfig.host,
      port: dbConfig.port,
      username: dbConfig.username,
      password: dbConfig.password,
      database: dbConfig.database,
      entities: [User, Profile, KycDocument],
      synchronize: process.env.NODE_ENV !== 'production',
      ssl: shouldUseSSL ? { rejectUnauthorized: false } : false,
    });

    await AppDataSource.initialize();
    console.log('Database connection established');

    const userRepository = AppDataSource.getRepository(User);
    const profileRepository = AppDataSource.getRepository(Profile);

    // Check if admin already exists
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@mindease.com' },
    });

    if (existingAdmin) {
      console.log('Admin user already exists');
      await AppDataSource.destroy();
      return;
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin@123', salt);

    // Create admin profile
    const profile = profileRepository.create({
      fullname: 'Admin User',
      phoneNumber: '+1234567890',
    });
    await profileRepository.save(profile);

    // Create admin user with proper type casting
    const admin = userRepository.create({
      email: 'admin@mindease.com',
      username: 'admin',
      password: hashedPassword,
      role: UserRole.ADMIN,
      isEmailVerified: true,
      kycStatus: KycStatus.VERIFIED,
      profile,
    } as Partial<User>);

    await userRepository.save(admin);
    console.log('Admin user created successfully');
    console.log('Email: admin@mindease.com');
    console.log('Password: admin@123');

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error seeding admin user:', error);
    process.exit(1);
  }
}

// Run the seed function
seedAdmin().catch(console.error);
