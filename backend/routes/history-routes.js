const express = require('express');
const router = express.Router();
const HealthStats = require('../models/HealthStats');
const Schedule = require('../models/schedule');
const { protect } = require('../middleware/authmiddleware');

// @route   GET /api/history
// @desc    Get aggregated history for a date range
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({ message: 'Please provide startDate and endDate' });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        // Fetch stats and schedules in parallel
        const [stats, schedules] = await Promise.all([
            HealthStats.find({
                userId: req.user._id,
                date: { $gte: start, $lte: end }
            }).sort({ date: 1 }),
            Schedule.find({
                userId: req.user._id,
                date: { $gte: start, $lte: end }
            }).sort({ date: 1 })
        ]);

        // Aggregate data
        const history = {
            summary: {
                totalSteps: stats.reduce((acc, s) => acc + s.steps, 0),
                totalCalories: stats.reduce((acc, s) => acc + s.calories, 0),
                totalDistance: stats.reduce((acc, s) => acc + s.distance, 0),
                totalSchedules: schedules.length,
                avgSteps: stats.length ? Math.round(stats.reduce((acc, s) => acc + s.steps, 0) / stats.length) : 0,
            },
            dailyBreakdown: stats.map(s => ({
                date: s.date,
                steps: s.steps,
                calories: s.calories,
                distance: s.distance,
                sleepHours: s.sleepHours,
                waterLiters: s.waterLiters,
                schedules: schedules.filter(sch =>
                    new Date(sch.date).toDateString() === new Date(s.date).toDateString()
                ).length
            }))
        };

        res.json(history);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
