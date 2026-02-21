const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      console.error('MONGO_URI is not defined in .env file');
      process.exit(1);
    }

    // Add connection event listeners for better debugging
    mongoose.connection.on('connecting', () => console.log('Mongoose: Connecting to MongoDB...'));
    mongoose.connection.on('connected', () => console.log('Mongoose: Connected to MongoDB Atlas'));
    mongoose.connection.on('error', (err) => {
      if (err.message.includes('querySrv EREFUSED')) {
        console.error('\n' + '='.repeat(50));
        console.error('DNS RESOLUTION ERROR DETECTED');
        console.error('Your DNS (likely your ISP) cannot resolve the MongoDB Atlas address.');
        console.error('FIX: Change your DNS to Google (8.8.8.8) or Cloudflare (1.1.1.1).');
        console.error('OR: Use the older "Standard Connection String" format from Atlas.');
        console.error('='.repeat(50) + '\n');
      } else {
        console.error(`Mongoose connection error: ${err.message}`);
      }
    });
    mongoose.connection.on('disconnected', () => console.log('Mongoose: Disconnected'));

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error.message.includes('querySrv EREFUSED')) {
      console.error('\n' + '!'.repeat(50));
      console.error('DATABASE CONNECTION FAILED: DNS ERROR');
      console.error('Your internet provider is blocking MongoDB Atlas DNS lookups.');
      console.error('PLEASE CHANGE YOUR COMPUTER\'S DNS TO 8.8.8.8');
      console.error('!'.repeat(50) + '\n');
    } else {
      console.error(`Database connection error: ${error.message}`);
    }
    process.exit(1);
  }
};

module.exports = connectDB;
