console.log('Starting check-auth.js...');
const dotenvResult = require('dotenv').config();
if (dotenvResult.error) {
    console.error('Dotenv Error:', dotenvResult.error);
}
console.log('Dotenv parsed:', dotenvResult.parsed);

const uri = process.env.MONGO_URI;

if (!uri) {
    console.error('ERROR: MONGO_URI is missing from .env file');
    process.exit(1);
}

if (uri.includes('<db_password>')) {
    console.error('\n\x1b[31m[CRITICAL ERROR] You have not replaced the password placeholder!\x1b[0m');
    console.error('Please open "backend/.env" and replace "<db_password>" with your actual MongoDB password.');
    console.error('Example: mongodb+srv://tewe:myRealPassword123@cluster0...\n');
    process.exit(1);
}

console.log('\n\x1b[32m[SUCCESS] Password placeholder has been replaced.\x1b[0m');
console.log('Trying to connect with provided credentials...');

const mongoose = require('mongoose');
const dns = require('dns');

// Apply same DNS fix
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (error) { }

mongoose.connect(uri)
    .then(() => {
        console.log('\n\x1b[32m[SUCCESS] Connected to MongoDB successfully!\x1b[0m');
        console.log('You can now run "npm run dev".\n');
        process.exit(0);
    })
    .catch(err => {
        console.error('\n\x1b[31m[CONNECTION ERROR] Authentication failed even with a password.\x1b[0m');
        console.error('Make sure your password is correct and does not contain unescaped special characters.');
        console.error('Error details:', err.message, '\n');
        process.exit(1);
    });
