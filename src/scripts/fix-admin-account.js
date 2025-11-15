const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function fixAdminAccount() {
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

    // Hash the password
    const newPassword = 'admin@1234';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update the admin user with all necessary fields
    const updateRes = await client.query(
      `UPDATE users 
       SET email = $1, 
           password = $2,
           "isVerified" = true,
           "isActive" = true
       WHERE username = 'admin' 
       RETURNING id, email, username, "isVerified", "isActive"`,
      ['admins@mindease.com', hashedPassword]
    );

    if (updateRes.rows.length === 0) {
      console.log('No admin user found with username "admin"');
      return;
    }

    console.log('\nAdmin account fixed successfully!');
    console.log('Updated admin details:');
    console.table(updateRes.rows[0]);
    console.log('\nYou can now login with:');
    console.log('Email: admins@mindease.com');
    console.log('Password: admin@1234');

  } catch (error) {
    console.error('Error fixing admin account:', error);
  } finally {
    await client.end();
  }
}

fixAdminAccount().catch(console.error);
