const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function checkAdminPassword() {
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

    // Get the admin user
    const res = await client.query(
      `SELECT id, email, username, password, "isVerified", "isActive" FROM users WHERE username = 'admin' OR email = 'admins@mindease.com'`
    );

    if (res.rows.length === 0) {
      console.log('No admin user found');
      return;
    }

    const admin = res.rows[0];
    console.log('\nAdmin user found:');
    console.table([{
      id: admin.id,
      email: admin.email,
      username: admin.username,
      isVerified: admin.isVerified,
      isActive: admin.isActive,
      passwordHash: admin.password ? '********' : 'No password set',
      passwordStartsWith: admin.password ? admin.password.substring(0, 10) + '...' : 'N/A'
    }]);

    // Test password
    const passwordToTest = 'admin@1234';
    const passwordMatch = admin.password ? await bcrypt.compare(passwordToTest, admin.password) : false;
    
    console.log('\nPassword Test:');
    console.log(`Testing password: ${passwordToTest}`);
    console.log(`Password matches: ${passwordMatch ? '✅ YES' : '❌ NO'}`);

    if (!passwordMatch) {
      console.log('\nTrying to update password...');
      const newHashedPassword = await bcrypt.hash(passwordToTest, 10);
      await client.query(
        `UPDATE users SET password = $1 WHERE id = $2`,
        [newHashedPassword, admin.id]
      );
      console.log('✅ Password updated successfully!');
      console.log('New password hash:', newHashedPassword);
    }

  } catch (error) {
    console.error('Error checking admin password:', error);
  } finally {
    await client.end();
  }
}

checkAdminPassword().catch(console.error);
