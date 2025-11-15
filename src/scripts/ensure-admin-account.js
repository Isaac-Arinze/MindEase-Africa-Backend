const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function ensureAdminAccount() {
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

    // Check if admin exists
    const checkRes = await client.query(
      `SELECT id, email, username, "isVerified", "isActive", "role" FROM users WHERE username = 'admin' OR email = 'admins@mindease.com'`
    );

    const adminData = {
      email: 'admins@mindease.com',
      username: 'admin',
      password: 'admin@1234',
      role: 'admin',
      isVerified: true,
      isActive: true
    };

    let adminId;

    if (checkRes.rows.length === 0) {
      console.log('No admin user found. Creating one...');
      // Hash password
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      
      // Create admin user
      const insertRes = await client.query(
        `INSERT INTO users (email, username, password, role, "isVerified", "isActive", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
         RETURNING id`,
        [
          adminData.email,
          adminData.username,
          hashedPassword,
          adminData.role,
          adminData.isVerified,
          adminData.isActive
        ]
      );
      adminId = insertRes.rows[0].id;
      console.log('✅ Admin user created successfully');
    } else {
      adminId = checkRes.rows[0].id;
      console.log('Admin user found. Updating...');
      
      // Update existing admin
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      await client.query(
        `UPDATE users 
         SET email = $1,
             username = $2,
             password = $3,
             role = $4,
             "isVerified" = $5,
             "isActive" = $6,
             "updatedAt" = NOW()
         WHERE id = $7`,
        [
          adminData.email,
          adminData.username,
          hashedPassword,
          adminData.role,
          adminData.isVerified,
          adminData.isActive,
          adminId
        ]
      );
      console.log('✅ Admin user updated successfully');
    }

    // Create or update admin profile
    await client.query(
      `INSERT INTO profiles ("user_id", "fullname", "createdAt", "updatedAt")
       VALUES ($1, 'Administrator', NOW(), NOW())
       ON CONFLICT ("user_id") 
       DO UPDATE SET "fullname" = 'Administrator', "updatedAt" = NOW()
       RETURNING id`,
      [adminId]
    );

    console.log('✅ Admin profile ensured');
    
    // Verify the admin user
    const verifyRes = await client.query(
      `SELECT id, email, username, "isVerified", "isActive", "role" 
       FROM users 
       WHERE id = $1`,
      [adminId]
    );

    console.log('\n✅ Admin account details:');
    console.table(verifyRes.rows[0]);
    console.log('\n✅ You can now login with:');
    console.log(`Email: ${adminData.email}`);
    console.log(`Password: ${adminData.password}`);

  } catch (error) {
    console.error('Error ensuring admin account:', error);
  } finally {
    await client.end();
  }
}

ensureAdminAccount().catch(console.error);
