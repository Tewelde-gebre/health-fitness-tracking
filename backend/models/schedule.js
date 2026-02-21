const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true
    },
    date: {
        type: Date,
        required: [true, 'Please add a date']
    },
    startTime: {
        type: String,
        required: [true, 'Please add a start time'],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please use HH:MM format']
    },
    endTime: {
        type: String,
        required: [true, 'Please add an end time'],
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please use HH:MM format']
    }
}, {
    timestamps: true
});

// Index for efficient queries
scheduleSchema.index({ userId: 1, date: -1 });

// Validate that endTime is after startTime
scheduleSchema.pre('save', function (next) {
    const start = this.startTime.split(':').map(Number);
    const end = this.endTime.split(':').map(Number);

    const startMinutes = start[0] * 60 + start[1];
    const endMinutes = end[0] * 60 + end[1];

    if (endMinutes <= startMinutes) {
        next(new Error('End time must be after start time'));
    } else {
        next();
    }
});

module.exports = mongoose.model('Schedule', scheduleSchema);
