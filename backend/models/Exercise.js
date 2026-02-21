const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Please add an exercise name'],
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Please add a type'],
        enum: ['Cardio', 'Strength', 'Yoga', 'Other'],
        default: 'Other'
    },
    duration: {
        type: Number,
        required: [true, 'Please add duration in minutes']
    },
    caloriesBurned: {
        type: Number,
        required: [true, 'Please add calories burned']
    },
    date: {
        type: Date,
        default: Date.now
    },
    completed: {
        type: Boolean,
        default: false
    },
    intensity: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium'
    }
}, {
    timestamps: true
});

// Index for efficient queries
exerciseSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Exercise', exerciseSchema);
