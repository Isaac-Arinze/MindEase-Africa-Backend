const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function verifyAdminLogin() {
  const client = new Client({
    host: 'dpg-d3ugdrbe5dus739m69f0-a.oregon-postgres.render.com',
    port: 5432,
    user: 'mindease_db_cmmw_user',
    password: 'rxt6JYhL2UFjuvuJGVVEPqQeUuQhPAXm',
    database: 'mindease_db_cmmw',
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Get admin user
    const res = await client.query(
      `SELECT id, email, username, password, "isVerified", "isActive", role 
       FROM users 
       WHERE email = 'admin@mindease.com'`
    );

    if (res.rows.length === 0) {
      console.log('❌ No admin user found with email: admin@mindease.com');
      return;
    }

    const user = res.rows[0];
    console.log('✅ Admin user found:');
    console.table([{
      id: user.id,
      email: user.email,
      username: user.username,
      isVerified: user.isVerified,
      isActive: user.isActive,
      role: user.role
    }]);

    // Test password
    const password = 'admin@1234';
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('\n🔑 Password verification:', isPasswordValid ? '✅ Valid' : '❌ Invalid');

    if (!isPasswordValid) {
      console.log('\nTrying to update password...');
      const newHash = await bcrypt.hash(password, 10);
      await client.query(
        `UPDATE users SET password = $1 WHERE id = $2`,
        [newHash, user.id]
      );
      console.log('✅ Password updated successfully!');
      console.log('New hash:', newHash);
    }

    // Check for any potential issues
    if (!user.isVerified) {
      console.log('\n⚠️  Warning: User is not verified');
      console.log('Updating isVerified to true...');
      await client.query(
        `UPDATE users SET "isVerified" = true WHERE id = $1`,
        [user.id]
      );
      console.log('✅ User verified');
    }

    if (!user.isActive) {
      console.log('\n⚠️  Warning: User is not active');
      console.log('Updating isActive to true...');
      await client.query(
        `UPDATE users SET "isActive" = true WHERE id = $1`,
        [user.id]
      );
      console.log('✅ User activated');
    }

    console.log('\n✅ Verification complete. Try logging in again.');

  } catch (error) {
    console.error('Error verifying admin login:', error);
  } finally {
    await client.end();
  }
}

verifyAdminLogin().catch(console.error);
