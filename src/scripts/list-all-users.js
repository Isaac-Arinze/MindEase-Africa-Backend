const { Client } = require('pg');

async function listAllUsers() {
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

    // List all users
    const res = await client.query(
      `SELECT id, email, username, "isVerified", "isActive", "role", "createdAt" 
       FROM users 
       ORDER BY "createdAt" DESC`
    );

    if (res.rows.length === 0) {
      console.log('No users found in the database');
      return;
    }

    console.log('\nAll users in the database:');
    console.table(res.rows);

  } catch (error) {
    console.error('Error listing users:', error);
  } finally {
    await client.end();
  }
}

listAllUsers().catch(console.error);
