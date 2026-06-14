const express = require('express');
const { body } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ─── PUT /api/users/profile ───────────────────────────────
// Update the authenticated user's profile
router.put(
  '/profile',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Name cannot be empty')
      .isLength({ max: 100 })
      .withMessage('Name cannot exceed 100 characters'),
    body('major')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Major cannot exceed 100 characters'),
    body('courses')
      .optional()
      .isArray()
      .withMessage('Courses must be an array'),
    body('availability')
      .optional()
      .isArray()
      .withMessage('Availability must be an array'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Bio cannot exceed 500 characters'),
    body('profilePicture')
      .optional()
      .trim()
      .isURL()
      .withMessage('Profile picture must be a valid URL'),
  ],
  validate,
  async (req, res, next) => {
    try {
      // Only allow these fields to be updated
      const allowedFields = [
        'name',
        'major',
        'courses',
        'availability',
        'bio',
        'profilePicture',
      ];
      const updates = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      const user = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true,
      });

      res.json({
        success: true,
        data: user,
        message: 'Profile updated successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /api/users/profile/:id ───────────────────────────
// Get any user's public profile
router.get('/profile/:id', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name email major courses availability bio profilePicture createdAt'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
      message: 'User profile retrieved',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
