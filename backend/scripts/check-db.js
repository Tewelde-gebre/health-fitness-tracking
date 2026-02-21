const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars from ../.env
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/user');

const checkDatabase = async () => {
    try {
        const uri = process.env.MONGO_URI;
        console.log('Connecting to MongoDB to fetch users...');

        await mongoose.connect(uri);
        console.log('Connected successfully.\n');

        const users = await User.find({});

        if (users.length === 0) {
            console.log('No users found in the database.');
        } else {
            console.log(`Found ${users.length} user(s):`);
            users.forEach((user, index) => {
                console.log(`${index + 1}. Name: ${user.name}`);
                console.log(`   Email: ${user.email}`);
                console.log(`   ID: ${user._id}`);
                console.log(`   Created At: ${user.createdAt}`);
                console.log('-----------------------------');
            });
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Error fetching users:', error.message);
        process.exit(1);
    }
};

checkDatabase();
