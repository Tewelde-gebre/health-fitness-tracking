const express = require('express');
const router = express.Router();
const Exercise = require('../models/Exercise');
const HealthStats = require('../models/HealthStats');
const { protect } = require('../middleware/authmiddleware');

//@route    GET /api/exercise
//@desc     Get all exercises for logged-in user
//@access   Private
router.get('/', protect, async (req, res) => {
    try {
        const { date, startDate, endDate } = req.query;
        let query = { userId: req.user._id };

        if (date) {
            const targetDate = new Date(date);
            targetDate.setHours(0, 0, 0, 0);
            const nextDay = new Date(targetDate);
            nextDay.setDate(nextDay.getDate() + 1);

            query.date = {
                $gte: targetDate,
                $lt: nextDay
            };
        } else if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const exercises = await Exercise.find(query).sort({ date: -1 });
        res.json(exercises);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

//@route    POST /api/exercise
//@desc     Create new exercise entry
//@access   Private
router.post('/', protect, async (req, res) => {
    try {
        const { name, type, duration, caloriesBurned, date, intensity, completed } = req.body;

        if (!name || !duration || !caloriesBurned) {
            return res.status(400).json({ message: 'Please provide name, duration, and calories burned' });
        }

        const exercise = await Exercise.create({
            userId: req.user._id,
            name,
            type: type || 'Other',
            duration,
            caloriesBurned,
            date: date ? new Date(date) : new Date(),
            intensity: intensity || 'Medium',
            completed: completed || false
        });

        res.status(201).json(exercise);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

//@route    PUT /api/exercise/:id
//@desc     Update exercise entry
//@access   Private
router.put('/:id', protect, async (req, res) => {
    try {
        const exercise = await Exercise.findById(req.params.id);

        if (!exercise) {
            return res.status(404).json({ message: 'Exercise not found' });
        }

        if (exercise.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const wasCompleted = exercise.completed;
        const willBeCompleted = req.body.completed !== undefined ? req.body.completed : wasCompleted;

        const updatedExercise = await Exercise.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        // If newly completed, add to health stats
        if (!wasCompleted && willBeCompleted) {
            const today = new Date(updatedExercise.date);
            today.setHours(0, 0, 0, 0);

            await HealthStats.findOneAndUpdate(
                { userId: req.user._id, date: today },
                { $inc: { calories: updatedExercise.caloriesBurned } },
                { upsert: true, new: true }
            );
        } else if (wasCompleted && !willBeCompleted) {
            // If marked incomplete, subtract from health stats
            const today = new Date(updatedExercise.date);
            today.setHours(0, 0, 0, 0);

            await HealthStats.findOneAndUpdate(
                { userId: req.user._id, date: today },
                { $inc: { calories: -updatedExercise.caloriesBurned } }
            );
        }

        res.json(updatedExercise);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

//@route    DELETE /api/exercise/:id
//@desc     Delete exercise entry
//@access   Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const exercise = await Exercise.findById(req.params.id);

        if (!exercise) {
            return res.status(404).json({ message: 'Exercise not found' });
        }

        if (exercise.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await exercise.deleteOne();
        res.json({ message: 'Exercise removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
