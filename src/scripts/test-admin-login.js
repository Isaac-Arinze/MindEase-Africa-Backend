const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function testAdminLogin() {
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
    const testPasswords = [
      'admin@1234',
      'admin123',
      'password',
      'admin',
      'Admin@1234',
      'Admin1234',
      'admin@mindease'
    ];

    console.log('\n🔑 Testing passwords...');
    for (const password of testPasswords) {
      const isMatch = await bcrypt.compare(password, user.password);
      console.log(`Password "${password}": ${isMatch ? '✅ Match' : '❌ No match'}`);
      if (isMatch) {
        console.log(`\n✅ Correct password found: "${password}"`);
        console.log('\nYou can now login with:');
        console.log(`Email: ${user.email}`);
        console.log(`Password: ${password}`);
        return;
      }
    }

    console.log('\n❌ None of the test passwords matched.');
    console.log('\nGenerating a new password hash...');
    const newPassword = 'admin@1234';
    const newHash = await bcrypt.hash(newPassword, 10);
    
    console.log('New hash:', newHash);
    console.log('Updating password in database...');
    
    await client.query(
      `UPDATE users SET password = $1 WHERE id = $2`,
      [newHash, user.id]
    );
    
    console.log('✅ Password updated successfully!');
    console.log('\nYou can now login with:');
    console.log(`Email: ${user.email}`);
    console.log(`Password: ${newPassword}`);

  } catch (error) {
    console.error('Error testing admin login:', error);
  } finally {
    await client.end();
  }
}

testAdminLogin().catch(console.error);
