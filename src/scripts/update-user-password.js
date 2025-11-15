const { Client } = require('pg');
const bcrypt = require('bcrypt');

// Get email and password from command line arguments
const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.log('Usage: node update-user-password.js <email> <new-password>');
  process.exit(1);
}

async function updateUserPassword() {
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
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update the user's password
    const updateRes = await client.query(
      `UPDATE users 
       SET password = $1, 
           "updatedAt" = NOW()
       WHERE email = $2
       RETURNING id, email, username, "isVerified", "isActive"`,
      [hashedPassword, email]
    );

    if (updateRes.rows.length === 0) {
      console.log(`No user found with email: ${email}`);
      return;
    }

    console.log('✅ Password updated successfully!');
    console.log('Updated user details:');
    console.table(updateRes.rows);
    console.log('\nYou can now login with:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${newPassword}`);

  } catch (error) {
    console.error('Error updating password:', error);
  } finally {
    await client.end();
  }
}

updateUserPassword().catch(console.error);
