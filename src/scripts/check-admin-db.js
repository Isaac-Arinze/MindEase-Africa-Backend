const { Client } = require('pg');

async function checkAdmin() {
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

    // Check all admin users
    const res = await client.query(
      `SELECT id, email, username, "isVerified", "createdAt" FROM users WHERE role = 'admin' OR username = 'admin'`
    );

    console.log('\nAdmin users in database:');
    console.table(res.rows);

    if (res.rows.length === 0) {
      console.log('No admin users found in the database');
    } else {
      console.log('\nTo update an admin user, run:');
      console.log('node src/scripts/update-admin-credentials.js');
    }

  } catch (error) {
    console.error('Error checking admin users:', error);
  } finally {
    await client.end();
  }
}

checkAdmin().catch(console.error);
