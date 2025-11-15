const { Client } = require('pg');

async function deleteAdmin() {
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

    // Delete the admin user by ID
    const deleteRes = await client.query(
      `DELETE FROM users 
       WHERE id = '1ffee36e-37e1-43ed-a2b2-b0d61bbde1b7'
       RETURNING id, email, username`
    );

    if (deleteRes.rows.length === 0) {
      console.log('No admin user found with the specified ID');
      return;
    }

    console.log('✅ Admin user deleted successfully!');
    console.log('Deleted admin:');
    console.table(deleteRes.rows[0]);

  } catch (error) {
    console.error('Error deleting admin user:', error);
  } finally {
    await client.end();
  }
}

deleteAdmin().catch(console.error);
