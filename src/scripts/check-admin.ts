import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { KycDocument } from '../kyc/entities/kyc-document.entity';
import * as bcrypt from 'bcryptjs';

async function checkAdmin() {
  const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'dpg-d3ugdrbe5dus739m69f0-a.oregon-postgres.render.com',
    port: 5432,
    username: 'mindease_db_cmmw_user',
    password: 'rxt6JYhL2UFjuvuJGVVEPqQeUuQhPAXm',
    database: 'mindease_db_cmmw',
    entities: [User, Profile, KycDocument],
    ssl: true,
  });

  try {
    await AppDataSource.initialize();
    console.log('Database connection established');

    // Simple query to check if admin user exists
    const admin = await AppDataSource.manager.query(
      `SELECT id, email, username, role, "isVerified", password FROM users WHERE email = $1`,
      ['admin@mindease.com'],
    );

    if (!admin || admin.length === 0) {
      console.log('Admin user not found');
      return;
    }

    const adminUser = admin[0];
    console.log('Admin user found:');
    console.log({
      id: adminUser.id,
      email: adminUser.email,
      username: adminUser.username,
      role: adminUser.role,
      isVerified: adminUser.isVerified,
      password: adminUser.password ? 'Password is set' : 'No password set',
      passwordStartsWith: adminUser.password?.substring(0, 10) + '...',
    });

    // Verify the password
    const passwordMatch = adminUser.password
      ? await bcrypt.compare('admin@123', adminUser.password)
      : false;
    console.log('Password matches:', passwordMatch);
  } catch (error) {
    console.error('Error checking admin user:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

checkAdmin().catch(console.error);
