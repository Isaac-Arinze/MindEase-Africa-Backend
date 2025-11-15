const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function updateAdminById() {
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
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the admin user by ID
    const updateRes = await client.query(
      `UPDATE users 
       SET email = 'admin@mindease.com',
           username = 'admin',
           password = $1,
           "isVerified" = true,
           "isActive" = true,
           "updatedAt" = NOW()
       WHERE id = '1ffee36e-37e1-43ed-a2b2-b0d61bbde1b7'
       RETURNING id, email, username, "isVerified", "isActive"`,
      [hashedPassword]
    );

    if (updateRes.rows.length === 0) {
      console.log('No admin user found with the specified ID');
      return;
    }

    console.log('✅ Admin user updated successfully!');
    console.log('Updated admin details:');
    console.table(updateRes.rows[0]);
    
    console.log('\nYou can now login with:');
    console.log('Email: admin@mindease.com');
    console.log('Password: admin@1234');

  } catch (error) {
    console.error('Error updating admin user:', error);
  } finally {
    await client.end();
  }
}

updateAdminById().catch(console.error);
