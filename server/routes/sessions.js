const express = require('express');
const { body } = require('express-validator');
const Session = require('../models/Session');
const Group = require('../models/Group');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ─── POST /api/sessions ──────────────────────────────────
// Create a new study session for a group
router.post(
  '/',
  protect,
  [
    body('groupId')
      .notEmpty()
      .withMessage('Group ID is required')
      .isMongoId()
      .withMessage('Invalid Group ID'),
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Session title is required')
      .isLength({ max: 200 })
      .withMessage('Title cannot exceed 200 characters'),
    body('startTime')
      .notEmpty()
      .withMessage('Start time is required')
      .isISO8601()
      .withMessage('Start time must be a valid ISO 8601 date'),
    body('endTime')
      .notEmpty()
      .withMessage('End time is required')
      .isISO8601()
      .withMessage('End time must be a valid ISO 8601 date'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('location')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Location cannot exceed 500 characters'),
    body('type')
      .optional()
      .isIn(['online', 'in-person'])
      .withMessage('Type must be online or in-person'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { groupId, title, startTime, endTime, description, location, type } = req.body;

      // Verify group exists and user is a member
      const group = await Group.findById(groupId);
      if (!group) {
        return res.status(404).json({
          success: false,
          data: null,
          message: 'Group not found',
        });
      }

      const isMember = group.members
        .map((m) => m.toString())
        .includes(req.user._id.toString());
      if (!isMember) {
        return res.status(403).json({
          success: false,
          data: null,
          message: 'You must be a member of this group to create a session',
        });
      }

      const session = await Session.create({
        groupId,
        title,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        description,
        location,
        type,
        createdBy: req.user._id,
      });

      await session.populate('createdBy', 'name email profilePicture');

      // Notify all group members about the new session
      const notificationPromises = group.members
        .filter((m) => m.toString() !== req.user._id.toString())
        .map((memberId) =>
          Notification.create({
            userId: memberId,
            type: 'session_reminder',
            message: `New study session "${title}" scheduled in "${group.name}"`,
          })
        );
      await Promise.all(notificationPromises);

      // Push real-time notifications via Socket.io
      const io = req.app.get('io');
      const userSocketMap = req.app.get('userSocketMap');
      if (io && userSocketMap) {
        group.members
          .filter((m) => m.toString() !== req.user._id.toString())
          .forEach((memberId) => {
            const socketId = userSocketMap.get(memberId.toString());
            if (socketId) {
              io.to(socketId).emit('notification', {
                type: 'session_reminder',
                message: `New study session "${title}" scheduled in "${group.name}"`,
              });
            }
          });
      }

      res.status(201).json({
        success: true,
        data: session,
        message: 'Session created successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /api/sessions/upcoming ──────────────────────────
// List all upcoming sessions for all groups the user is in
router.get('/upcoming', protect, async (req, res, next) => {
  try {
    // 1. Find all groups user belongs to
    const groups = await Group.find({ members: req.user._id });
    const groupIds = groups.map((g) => g._id);

    // 2. Find sessions in those groups scheduled in the future (endTime >= now)
    const sessions = await Session.find({
      groupId: { $in: groupIds },
      endTime: { $gte: new Date() },
    })
      .populate('groupId', 'name')
      .populate('createdBy', 'name email profilePicture')
      .sort({ startTime: 1 });

    res.json({
      success: true,
      data: sessions,
      message: 'Upcoming sessions retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/sessions/:groupId ───────────────────────────
// List all sessions for a group (upcoming first)
router.get('/:groupId', protect, async (req, res, next) => {
  try {
    const { groupId } = req.params;

    // Verify group exists
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Group not found',
      });
    }

    const sessions = await Session.find({ groupId })
      .populate('createdBy', 'name email profilePicture')
      .sort({ startTime: 1 });

    res.json({
      success: true,
      data: sessions,
      message: 'Sessions retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/sessions/:id ─────────────────────────────
// Delete a session (only the creator can delete)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Session not found',
      });
    }

    if (session.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'Only the session creator can delete this session',
      });
    }

    await Session.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: null,
      message: 'Session deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
