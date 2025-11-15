const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function updateAdminPassword() {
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

    // New password
    const newPassword = 'admin@1234';
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update the admin password
    const updateRes = await client.query(
      `UPDATE users 
       SET password = $1, 
           "updatedAt" = NOW()
       WHERE email = 'admin@mindease.com'
       RETURNING id, email, username`,
      [hashedPassword]
    );

    if (updateRes.rows.length === 0) {
      console.log('No admin user found with email: admin@mindease.com');
      return;
    }

    console.log('✅ Admin password updated successfully!');
    console.log('Updated admin details:');
    console.table(updateRes.rows);
    console.log('\nYou can now login with:');
    console.log('Email: admin@mindease.com');
    console.log('Password: admin@1234');

  } catch (error) {
    console.error('Error updating admin password:', error);
  } finally {
    await client.end();
  }
}

updateAdminPassword().catch(console.error);
