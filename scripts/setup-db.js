const { Client } = require('pg');

async function setupDatabase() {
  const client = new Client({
    host: 'mindease-db.cv02iucgknn9.eu-north-1.rds.amazonaws.com',
    port: 5432,
    user: 'postgres',
    password: 'Mindease20',
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log('📌 Connecting to RDS (postgres database)...');
    await client.connect();
    console.log('✅ Connected!\n');

    // List existing databases
    console.log('📋 Existing databases:');
    const result = await client.query("SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname;");
    result.rows.forEach(row => console.log(`   - ${row.datname}`));
    console.log('');

    // Check if mindease-db exists
    const dbExists = result.rows.some(row => row.datname === 'mindease-db');
    
    if (dbExists) {
      console.log('✅ Database "mindease-db" already exists!');
    } else {
      console.log('❌ Database "mindease-db" does not exist. Creating it...');
      await client.query('CREATE DATABASE "mindease-db";');
      console.log('✅ Database "mindease-db" created successfully!\n');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupDatabase();
