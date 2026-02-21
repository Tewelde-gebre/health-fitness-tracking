const express = require('express');
const router = express.Router();
const HealthStats = require('../models/HealthStats');
const { protect } = require('../middleware/authmiddleware');

// @route   GET /api/stats/today
// @desc    Get today's health stats for logged-in user
// @access  Private
router.get('/today', protect, async (req, res) => {
    try {
        // Get today's date at midnight
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Find stats for today
        const stats = await HealthStats.findOne({
            userId: req.user._id,
            date: {
                $gte: today,
                $lt: tomorrow
            }
        });

        if (stats) {
            res.json(stats);
        } else {
            res.json({
                message: 'No stats for today',
                steps: 0,
                calories: 0,
                distance: 0,
                sleepHours: 0,
                waterLiters: 0
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/stats/monthly
// @desc    Get aggregated monthly stats
// @access  Private
router.get('/monthly', protect, async (req, res) => {
    try {
        // Get first day of current month
        const firstDayOfMonth = new Date();
        firstDayOfMonth.setDate(1);
        firstDayOfMonth.setHours(0, 0, 0, 0);

        // Get first day of next month
        const firstDayOfNextMonth = new Date(firstDayOfMonth);
        firstDayOfNextMonth.setMonth(firstDayOfNextMonth.getMonth() + 1);

        // Find all stats for current month
        const monthlyStats = await HealthStats.find({
            userId: req.user._id,
            date: {
                $gte: firstDayOfMonth,
                $lt: firstDayOfNextMonth
            }
        }).sort({ date: 1 });

        // Calculate aggregated data
        const aggregated = {
            totalDays: monthlyStats.length,
            totalSteps: 0,
            totalCalories: 0,
            totalDistance: 0,
            totalSleepHours: 0,
            totalWaterLiters: 0,
            averageSteps: 0,
            averageCalories: 0,
            averageDistance: 0,
            averageSleepHours: 0,
            averageWaterLiters: 0,
            dailyStats: monthlyStats
        };

        if (monthlyStats.length > 0) {
            monthlyStats.forEach(stat => {
                aggregated.totalSteps += stat.steps;
                aggregated.totalCalories += stat.calories;
                aggregated.totalDistance += stat.distance;
                aggregated.totalSleepHours += stat.sleepHours;
                aggregated.totalWaterLiters += stat.waterLiters;
            });

            aggregated.averageSteps = Math.round(aggregated.totalSteps / monthlyStats.length);
            aggregated.averageCalories = Math.round(aggregated.totalCalories / monthlyStats.length);
            aggregated.averageDistance = parseFloat((aggregated.totalDistance / monthlyStats.length).toFixed(2));
            aggregated.averageSleepHours = parseFloat((aggregated.totalSleepHours / monthlyStats.length).toFixed(1));
            aggregated.averageWaterLiters = parseFloat((aggregated.totalWaterLiters / monthlyStats.length).toFixed(1));
        }

        res.json(aggregated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/stats
// @desc    Create or update health stats for a specific date
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { steps, calories, distance, sleepHours, waterLiters, date } = req.body;

        // Use provided date or default to today
        const statsDate = date ? new Date(date) : new Date();
        statsDate.setHours(0, 0, 0, 0);

        // Check if stats already exist for this date
        let stats = await HealthStats.findOne({
            userId: req.user._id,
            date: statsDate
        });

        if (stats) {
            // Update existing stats
            stats.steps = steps !== undefined ? steps : stats.steps;
            stats.calories = calories !== undefined ? calories : stats.calories;
            stats.distance = distance !== undefined ? distance : stats.distance;
            stats.sleepHours = sleepHours !== undefined ? sleepHours : stats.sleepHours;
            stats.waterLiters = waterLiters !== undefined ? waterLiters : stats.waterLiters;

            await stats.save();
            res.json(stats);
        } else {
            // Create new stats
            stats = await HealthStats.create({
                userId: req.user._id,
                date: statsDate,
                steps: steps || 0,
                calories: calories || 0,
                distance: distance || 0,
                sleepHours: sleepHours || 0,
                waterLiters: waterLiters || 0
            });
            res.status(201).json(stats);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/stats
// @desc    Get all health stats for logged-in user (with optional date range)
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let query = { userId: req.user._id };

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const stats = await HealthStats.find(query).sort({ date: -1 });
        res.json(stats);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
