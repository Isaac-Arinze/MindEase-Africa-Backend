const bcrypt = require('bcrypt');

async function testLogin() {
  const hash = "$2b$12$d6RnuVcSJByeQcuYQtvhqeS4FAd5JhjbQLozJbF0H3sGAStbKqNIS";
  const password = "admin@1234";
  
  console.log('Testing password:', password);
  console.log('Against hash:', hash);
  
  try {
    const isMatch = await bcrypt.compare(password, hash);
    console.log('Password match:', isMatch);
    
    if (isMatch) {
      console.log('✅ Password matches! The credentials are correct.');
      console.log('\nTry logging in with:');
      console.log('Email: admin@mindease.com');
      console.log('Password: admin@1234');
      console.log('\nIf login still fails, check:');
      console.log('1. Application logs for errors');
      console.log('2. Database connection in your .env file');
      console.log('3. JWT_SECRET in your .env file');
    } else {
      console.log('❌ Password does not match!');
      console.log('The password in the database does not match "admin@1234"');
    }
  } catch (error) {
    console.error('Error comparing passwords:', error);
  }
}

testLogin().catch(console.error);
