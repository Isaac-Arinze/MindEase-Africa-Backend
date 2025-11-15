const { Client } = require('pg');

async function listAdminUsers() {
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

    // List all admin users
    const res = await client.query(
      `SELECT id, email, username, "isVerified", "isActive", "role" 
       FROM users 
       WHERE "role" = 'admin'`
    );

    if (res.rows.length === 0) {
      console.log('No admin users found in the database');
      return;
    }

    console.log('\nAdmin users in the database:');
    console.table(res.rows);

    console.log('\nTo update a user\'s password, run:');
    console.log('node src/scripts/update-user-password.js <email> <new-password>');

  } catch (error) {
    console.error('Error listing admin users:', error);
  } finally {
    await client.end();
  }
}

listAdminUsers().catch(console.error);
