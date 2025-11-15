const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function updateAdminCredentials() {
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

    // Hash the new password
    const newPassword = 'admin@1234';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update the admin user
    const updateRes = await client.query(
      `UPDATE users 
       SET email = $1, 
           password = $2,
           "isVerified" = true
       WHERE username = 'admin' 
       RETURNING id, email, username, "isVerified"`,
      ['admins@mindease.com', hashedPassword]
    );

    if (updateRes.rows.length === 0) {
      console.log('No admin user found with username "admin"');
      return;
    }

    console.log('\nAdmin credentials updated successfully!');
    console.log('New credentials:');
    console.log({
      email: updateRes.rows[0].email,
      password: newPassword, // Only show the plain password this once
      isVerified: updateRes.rows[0].isVerified
    });

  } catch (error) {
    console.error('Error updating admin credentials:', error);
  } finally {
    await client.end();
  }
}

updateAdminCredentials().catch(console.error);
