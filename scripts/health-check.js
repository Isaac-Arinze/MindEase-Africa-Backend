#!/usr/bin/env node

/**
 * Simple health check script for GCP Cloud Run deployment
 * Usage: node scripts/health-check.js [url]
 */

const https = require('https');
const http = require('http');

const url = process.argv[2] || 'http://localhost:3000';
const healthUrl = `${url}/api/v1/health`;

console.log('🔍 Checking MindEase API health...');
console.log(`URL: ${healthUrl}`);
console.log('');

function checkHealth(url) {
  return new Promise((resolve, reject) => {
    const module = url.startsWith('https://') ? https : http;

    const req = module.request(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const healthData = JSON.parse(data);
            resolve({
              status: 'healthy',
              statusCode: res.statusCode,
              data: healthData
            });
          } catch (e) {
            resolve({
              status: 'healthy',
              statusCode: res.statusCode,
              data: data
            });
          }
        } else {
          reject({
            status: 'unhealthy',
            statusCode: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', (err) => {
      reject({
        status: 'error',
        error: err.message
      });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      reject({
        status: 'timeout',
        error: 'Request timeout after 10 seconds'
      });
    });

    req.end();
  });
}

async function main() {
  try {
    const result = await checkHealth(healthUrl);

    console.log('✅ API is healthy!');
    console.log(`Status Code: ${result.statusCode}`);

    if (result.data) {
      console.log('Health Data:', JSON.stringify(result.data, null, 2));
    }

    console.log('');
    console.log('🎉 Health check completed successfully!');

  } catch (error) {
    console.log('❌ Health check failed!');
    console.log(`Error: ${error.error || error.status}`);

    if (error.statusCode) {
      console.log(`Status Code: ${error.statusCode}`);
    }

    if (error.data) {
      console.log('Response:', error.data);
    }

    console.log('');
    console.log('🔧 Troubleshooting:');
    console.log('1. Check if the API server is running');
    console.log('2. Verify the URL is correct');
    console.log('3. Check if all environment variables are set');
    console.log('4. Ensure the database is connected');

    process.exit(1);
  }
}

main();
