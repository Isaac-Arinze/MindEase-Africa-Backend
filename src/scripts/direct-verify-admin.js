const { Client } = require('pg');

async function verifyAdmin() {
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

    // First, check the current state
    const checkRes = await client.query(
      'SELECT id, email, username, "isVerified" FROM users WHERE email = $1',
      ['admin@mindease.com']
    );

    if (checkRes.rows.length === 0) {
      console.log('Admin user not found');
      return;
    }

    console.log('Current admin user state:');
    console.log(checkRes.rows[0]);

    // Update the user
    const updateRes = await client.query(
      'UPDATE users SET "isVerified" = true WHERE email = $1 RETURNING id, email, "isVerified"',
      ['admin@mindease.com']
    );

    console.log('\nUpdated admin user:');
    console.log(updateRes.rows[0]);
    console.log('\nAdmin user verified successfully!');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

verifyAdmin().catch(console.error);
