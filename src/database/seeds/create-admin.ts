import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../users/entities/user.entity';
import { KycStatus } from '../../auth/enums/kyc-status.enum';
import * as bcrypt from 'bcryptjs';

/**
 * Script to create an admin user
 * Run with: npm run seed:admin
 */
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  console.log('🔧 Creating admin user...\n');

  try {
    // Check if admin already exists
    const existingAdmin = await usersService.findByEmail('admin@mindease.com');

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      console.log(
        '\nTo reset password, delete the user first or use a different email.\n',
      );
      await app.close();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    // Create admin user
    const admin = await usersService['usersRepository'].save({
      email: 'admin@mindease.com',
      username: 'admin',
      password: hashedPassword,
      role: UserRole.ADMIN,
      isActive: true,
      isVerified: true,
      kycStatus: KycStatus.NOT_REQUIRED,
    });

    // Create admin profile
    await usersService['profilesRepository'].save({
      user: admin,
      firstName: 'System',
      lastName: 'Administrator',
      phone: '+1234567890',
      bio: 'MindEase Platform Administrator',
      isProfileComplete: true,
      completionPercentage: 100,
    });

    console.log('✅ Admin user created successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:    admin@mindease.com');
    console.log('🔑 Password: Admin@123');
    console.log('👤 Role:     ADMIN');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  IMPORTANT: Change this password after first login!\n');
    console.log('You can now:');
    console.log('1. Login at POST /api/auth/login');
    console.log('2. Manage KYC at GET /api/kyc/pending');
    console.log('3. Verify users at POST /api/kyc/verify');
    console.log('4. Manage users at GET /api/users\n');
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    throw error;
  } finally {
    await app.close();
  }
}

bootstrap()
  .then(() => {
    console.log('✨ Seeding completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
