const express = require('express');
const router = express.Router();
const Schedule = require('../models/schedule');
const { protect } = require('../middleware/authmiddleware');

// @route   GET /api/schedule
// @desc    Get all schedules for logged-in user (with optional date filter)
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { date, startDate, endDate } = req.query;

        let query = { userId: req.user._id };

        if (date) {
            // Filter by specific date
            const targetDate = new Date(date);
            targetDate.setHours(0, 0, 0, 0);
            const nextDay = new Date(targetDate);
            nextDay.setDate(nextDay.getDate() + 1);

            query.date = {
                $gte: targetDate,
                $lt: nextDay
            };
        } else if (startDate || endDate) {
            // Filter by date range
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const schedules = await Schedule.find(query).sort({ date: 1, startTime: 1 });
        res.json(schedules);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/schedule
// @desc    Create new schedule entry
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { title, date, startTime, endTime } = req.body;

        // Validation
        if (!title || !date || !startTime || !endTime) {
            return res.status(400).json({
                message: 'Please provide title, date, startTime, and endTime'
            });
        }

        // Create schedule
        const schedule = await Schedule.create({
            userId: req.user._id,
            title,
            date: new Date(date),
            startTime,
            endTime
        });

        res.status(201).json(schedule);
    } catch (error) {
        console.error(error);
        if (error.message.includes('End time must be after start time')) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    }
});

// @route   PUT /api/schedule/:id
// @desc    Update existing schedule
// @access  Private
router.put('/:id', protect, async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            return res.status(404).json({ message: 'Schedule not found' });
        }

        // Check if user owns this schedule
        if (schedule.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this schedule' });
        }

        // Update fields
        const { title, date, startTime, endTime } = req.body;

        if (title) schedule.title = title;
        if (date) schedule.date = new Date(date);
        if (startTime) schedule.startTime = startTime;
        if (endTime) schedule.endTime = endTime;

        await schedule.save();
        res.json(schedule);
    } catch (error) {
        console.error(error);
        if (error.message.includes('End time must be after start time')) {
            res.status(400).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    }
});

// @route   DELETE /api/schedule/:id
// @desc    Delete schedule entry
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            return res.status(404).json({ message: 'Schedule not found' });
        }

        // Check if user owns this schedule
        if (schedule.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this schedule' });
        }

        await schedule.deleteOne();
        res.json({ message: 'Schedule removed', id: req.params.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
