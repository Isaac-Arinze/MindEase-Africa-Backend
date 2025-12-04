import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { KycDocument } from '../kyc/entities/kyc-document.entity';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { Role } from '../auth/enums/role.enum';

async function seedAdmin() {
  try {
    // Initialize your database connection
    const AppDataSource = new DataSource({
      type: 'postgres',
      host: 'dpg-d3ugdrbe5dus739m69f0-a.oregon-postgres.render.com',
      port: 5432,
      username: 'mindease_db_cmmw_user',
      password: 'rxt6JYhL2UFjuvuJGVVEPqQeUuQhPAXm',
      database: 'mindease_db_cmmw',
      entities: [User, Profile, KycDocument],
      synchronize: true, // Be careful with this in production
      ssl: true, // Required for Render.com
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
      firstName: 'Admin',
      lastName: 'User',
      phoneNumber: '+1234567890',
    });
    await profileRepository.save(profile);

    // Create admin user with proper type casting
    const admin = userRepository.create({
      email: 'admin@mindease.com',
      username: 'admin',
      password: hashedPassword,
      role: Role.ADMIN,
      isEmailVerified: true,
      kycStatus: KycStatus.VERIFIED,
      profile,
    } as any); // Using type assertion to handle strict type checking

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
