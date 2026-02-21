const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

dotenv.config();
const connectDB = require('./config/db');

connectDB();

const app = express();
const session = require('express-session');
const passport = require('passport');
const configurePassport = require('./config/passport');

app.use(cors());
app.use(express.json());

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'fitness_secret_key',
    resave: false,
    saveUninitialized: false
}));

// Initialize Passport
configurePassport();
app.use(passport.initialize());
app.use(passport.session());

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Simple test route
app.get('/', (req, res) => {
    res.send('Fitness Tracking Backend is running!');
});

// Routes placeholders
app.use('/api/auth', require('./routes/auth-routes'));
app.use('/api/stats', require('./routes/stats-routes'));
app.use('/api/schedule', require('./routes/schedule-routes'));
app.use('/api/upload', require('./routes/upload-routes'));
app.use('/api/history', require('./routes/history-routes'));
app.use('/api/exercise', require('./routes/exercise-routes'));
app.use('/api/settings', require('./routes/settings-routes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
