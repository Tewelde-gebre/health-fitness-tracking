const mongoose = require('mongoose');

const healthStatsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    steps: {
        type: Number,
        default: 0,
        min: 0
    },
    calories: {
        type: Number,
        default: 0,
        min: 0
    },
    distance: {
        type: Number,
        default: 0,
        min: 0,
        // Distance in kilometers
    },
    sleepHours: {
        type: Number,
        default: 0,
        min: 0,
        max: 24
    },
    waterLiters: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
});

// Create compound index for efficient queries
healthStatsSchema.index({ userId: 1, date: -1 });

// Ensure only one stats entry per user per day
healthStatsSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('HealthStats', healthStatsSchema);
