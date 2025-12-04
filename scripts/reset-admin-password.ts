import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import * as bcrypt from 'bcryptjs';

/**
 * Script to reset admin password
 * Run with: npx ts-node scripts/reset-admin-password.ts
 */
async function resetAdminPassword() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  console.log('🔧 Resetting admin password...\n');

  try {
    // Find admin user
    const admin = await usersService.findByEmail('admin@mindease.com');

    if (!admin) {
      console.log('❌ Admin user not found!');
      console.log('Creating new admin user...\n');
      
      // Hash password with bcryptjs
      const hashedPassword = await bcrypt.hash('admin@123', 12);
      
      // Create admin user using the repository directly
      const newAdmin = await usersService['usersRepository'].save({
        email: 'admin@mindease.com',
        username: 'admin',
        password: hashedPassword,
        role: 'admin' as any,
        isActive: true,
        isVerified: true,
        kycStatus: 'not_required' as any,
      });

      console.log('✅ Admin user created successfully!\n');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📧 Email:    admin@mindease.com');
      console.log('🔑 Password: admin@123');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      
      await app.close();
      return;
    }

    console.log('✅ Admin user found!');
    console.log(`   ID: ${admin.id}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Username: ${admin.username}\n`);

    // Hash new password with bcryptjs
    const newPassword = 'admin@123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await usersService['usersRepository'].update(
      { id: admin.id },
      { password: hashedPassword }
    );

    console.log('✅ Admin password reset successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:    admin@mindease.com');
    console.log('🔑 Password: admin@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('You can now login with these credentials.\n');

  } catch (error) {
    console.error('❌ Error resetting admin password:', error);
    throw error;
  } finally {
    await app.close();
  }
}

resetAdminPassword()
  .then(() => {
    console.log('✨ Password reset completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  });

