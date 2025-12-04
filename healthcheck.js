const http = require('http');

// Simple health check - just verify the server is listening
const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/',
  method: 'GET',
  timeout: 5000  // Increased timeout
};

const req = http.request(options, (res) => {
  // Any response means the server is listening
  console.log(`Health check passed: Server responding on port 3000`);
  process.exit(0);
});

req.on('error', (err) => {
  console.error(`Health check failed: ${err.message}`);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('Health check failed: Request timeout');
  req.destroy();
  process.exit(1);
});

console.log('Performing health check on port 3000...');
req.end();
