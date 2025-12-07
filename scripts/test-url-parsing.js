const urlString = 'postgresql://postgres:Mindease@20@34.44.145.197:5432/mindease_db?sslmode=require';
try {
  const url = new URL(urlString);
  console.log('Hostname:', url.hostname);
  console.log('Username:', url.username);
  console.log('Password:', url.password);
} catch (e) {
  console.error('Error parsing URL:', e.message);
}

const encodedUrlString = 'postgresql://postgres:Mindease%4020@34.44.145.197:5432/mindease_db?sslmode=require';
try {
  const url = new URL(encodedUrlString);
  console.log('--- Encoded ---');
  console.log('Hostname:', url.hostname);
  console.log('Username:', decodeURIComponent(url.username));
  console.log('Password:', decodeURIComponent(url.password));
} catch (e) {
  console.error('Error parsing Encoded URL:', e.message);
}
