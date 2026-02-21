const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { protect } = require('../middleware/authmiddleware');

// @route   PUT /api/settings
// @desc    Update user settings and profile
// @access  Private
router.put('/', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('+password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update basic info
        if (req.body.name) user.name = req.body.name;
        if (req.body.weight) user.weight = req.body.weight;
        if (req.body.height) user.height = req.body.height;
        if (req.body.bloodType !== undefined) user.bloodType = req.body.bloodType;
        if (req.body.gender !== undefined) user.gender = req.body.gender;
        if (req.body.age !== undefined) user.age = req.body.age;
        if (req.body.hometown !== undefined) user.hometown = req.body.hometown;
        if (req.body.jobTitle !== undefined) user.jobTitle = req.body.jobTitle;
        if (req.body.company !== undefined) user.company = req.body.company;
        if (req.body.aboutMe !== undefined) user.aboutMe = req.body.aboutMe;
        if (req.body.avatar !== undefined) user.avatar = req.body.avatar;

        // Update settings
        if (req.body.settings) {
            user.settings = {
                ...user.settings,
                ...req.body.settings
            };
        }

        // Handle password change
        if (req.body.currentPassword && req.body.newPassword) {
            const isMatch = await user.matchPassword(req.body.currentPassword);
            if (!isMatch) {
                return res.status(401).json({ message: 'Incorrect current password' });
            }
            user.password = req.body.newPassword;
        }

        const updatedUser = await user.save();

        // Remove password from response
        const userObject = updatedUser.toObject();
        delete userObject.password;

        res.json(userObject);
    } catch (error) {
        console.error('Settings update error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
