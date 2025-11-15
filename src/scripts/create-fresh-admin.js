const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function createFreshAdmin() {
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

    // Check if admin already exists
    const checkRes = await client.query(
      `SELECT id, email, username FROM users WHERE email = 'admin@mindease.com' OR username = 'admin'`
    );

    if (checkRes.rows.length > 0) {
      console.log('Admin user already exists. Please delete it first.');
      console.table(checkRes.rows);
      return;
    }

    // Hash the password
    const password = 'admin@1234';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the admin user
    const insertRes = await client.query(`
      INSERT INTO users (
        id, email, username, password, role, "isVerified", "isActive", 
        "kycStatus", "createdAt", "updatedAt"
      ) 
      VALUES (
        gen_random_uuid(),
        'admin@mindease.com',
        'admin',
        $1,
        'admin',
        true,
        true,
        'not_required',
        NOW(),
        NOW()
      )
      RETURNING id, email, username, "isVerified", "isActive"
    `, [hashedPassword]);

    console.log('✅ Admin user created successfully!');
    console.log('Admin details:');
    console.table(insertRes.rows[0]);
    
    console.log('\nYou can now login with:');
    console.log('Email: admin@mindease.com');
    console.log('Password: admin@1234');

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await client.end();
  }
}

createFreshAdmin().catch(console.error);
