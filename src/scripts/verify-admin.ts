import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { KycDocument } from '../kyc/entities/kyc-document.entity';

async function verifyAdmin() {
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

    // Update the admin user to set isVerified to true
    const result = await AppDataSource.manager.query(
      `UPDATE users SET "isVerified" = true WHERE email = $1 RETURNING id, email, "isVerified"`,
      ['admin@mindease.com'],
    );

    if (result && result.length > 0) {
      console.log('Admin user verified successfully:');
      console.log(result[0]);
    } else {
      console.log('Admin user not found');
    }
  } catch (error) {
    console.error('Error verifying admin user:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

verifyAdmin().catch(console.error);
