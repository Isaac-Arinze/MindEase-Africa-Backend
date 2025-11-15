const fs = require('fs');
const path = require('path');

// Define the environment variables
const envVars = {
  NODE_ENV: 'development',
  PORT: '3000',
  JWT_SECRET: 'your-super-secret-key-change-this-in-production',
  JWT_EXPIRATION: '1d',
  DATABASE_URL: 'postgresql://mindease_db_cmmw_user:rxt6JYhL2UFjuvuJGVVEPqQeUuQhPAXm@dpg-d3ugdrbe5dus739m69f0-a.oregon-postgres.render.com:5432/mindease_db_cmmw?sslmode=require',
  SENDGRID_API_KEY: 'your-sendgrid-api-key',
  FRONTEND_URL: 'http://localhost:3001',
  GOOGLE_CLIENT_ID: 'your-google-client-id',
  GOOGLE_CLIENT_SECRET: 'your-google-client-secret'
};

// Create .env file content
let envContent = '';
for (const [key, value] of Object.entries(envVars)) {
  envContent += `${key}=${value}\n`;
}

// Write to .env file
const envPath = path.join(__dirname, '../../.env');
fs.writeFileSync(envPath, envContent);

console.log('✅ .env file created successfully!');
console.log('Please restart your application for the changes to take effect.');
