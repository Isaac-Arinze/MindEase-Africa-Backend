const { Client } = require('pg');

async function deleteAdminByEmail() {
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

    // Delete the admin user by email
    const deleteRes = await client.query(
      `DELETE FROM users 
       WHERE email = 'admins@mindease.com' OR email = 'admin@mindease.com'
       RETURNING id, email, username`
    );

    if (deleteRes.rows.length === 0) {
      console.log('No admin users found with the specified emails');
      return;
    }

    console.log('✅ Admin user(s) deleted successfully!');
    console.log('Deleted admin(s):');
    console.table(deleteRes.rows);

  } catch (error) {
    console.error('Error deleting admin user(s):', error);
  } finally {
    await client.end();
  }
}

deleteAdminByEmail().catch(console.error);
