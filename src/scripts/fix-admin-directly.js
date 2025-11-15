const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function fixAdminDirectly() {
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

    // First, check current admin users
    const checkRes = await client.query(
      `SELECT id, email, username, "isVerified", "isActive", "role" 
       FROM users 
       WHERE "role" = 'admin' OR username = 'admin'`
    );

    console.log('Current admin users:');
    console.table(checkRes.rows);

    // Hash the new password
    const newPassword = 'admin@1234';
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update or insert the admin user
    const updateRes = await client.query(`
      INSERT INTO users (
        id, email, username, password, role, "isVerified", "isActive", 
        "kycStatus", "createdAt", "updatedAt"
      ) 
      VALUES (
        '1ffee36e-37e1-43ed-a2b2-b0d61bbde1b7',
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
      ON CONFLICT (id) 
      DO UPDATE SET 
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        password = EXCLUDED.password,
        role = EXCLUDED.role,
        "isVerified" = EXCLUDED."isVerified",
        "isActive" = EXCLUDED."isActive",
        "updatedAt" = NOW()
      RETURNING id, email, username, "isVerified", "isActive"
    `, [hashedPassword]);

    console.log('\n✅ Admin user updated/created successfully!');
    console.log('Updated admin details:');
    console.table(updateRes.rows[0]);
    
    console.log('\nYou can now login with:');
    console.log('Email: admin@mindease.com');
    console.log('Password: admin@1234');

    // Verify the password
    const verifyRes = await client.query(
      'SELECT password FROM users WHERE email = $1',
      ['admin@mindease.com']
    );
    
    if (verifyRes.rows.length > 0) {
      const isMatch = await bcrypt.compare(newPassword, verifyRes.rows[0].password);
      console.log('\nPassword verification:', isMatch ? '✅ Match' : '❌ Mismatch');
    }

  } catch (error) {
    console.error('Error fixing admin user:', error);
  } finally {
    await client.end();
  }
}

fixAdminDirectly().catch(console.error);
