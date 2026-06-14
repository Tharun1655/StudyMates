const express = require('express');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── GET /api/notifications ──────────────────────────────
// List notifications for the authenticated user (newest first)
router.get('/', protect, async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );
    const skip = (page - 1) * limit;

    const filter = { userId: req.user._id };

    // Optional: filter by read status
    if (req.query.read === 'true') filter.read = true;
    if (req.query.read === 'false') filter.read = false;

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        notifications,
        page,
        totalPages: Math.ceil(total / limit),
        total,
        unreadCount: await Notification.countDocuments({
          userId: req.user._id,
          read: false,
        }),
      },
      message: 'Notifications retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── PUT /api/notifications/read-all ─────────────────────
// Mark all notifications for the user as read
router.put('/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { read: true }
    );

    res.json({
      success: true,
      data: null,
      message: 'All notifications marked as read',
    });
  } catch (err) {
    next(err);
  }
});

// ─── PUT /api/notifications/:id/read ─────────────────────
// Mark a single notification as read
router.put('/:id/read', protect, async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user._id, // Ensure ownership
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Notification not found',
      });
    }

    notification.read = true;
    await notification.save();

    res.json({
      success: true,
      data: notification,
      message: 'Notification marked as read',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
