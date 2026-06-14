const express = require('express');
const { body } = require('express-validator');
const Message = require('../models/Message');
const Group = require('../models/Group');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ─── GET /api/messages/:groupId ───────────────────────────
// Paginated messages for a group (default last 50, cursor-based via `before`)
router.get('/:groupId', protect, async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);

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
        message: 'You must be a member of this group to view messages',
      });
    }

    // Optional cursor: load messages older than this timestamp
    const filter = { groupId };
    if (req.query.before) {
      filter.timestamp = { $lt: new Date(req.query.before) };
    }

    const messages = await Message.find(filter)
      .populate('sender', 'name email profilePicture')
      .sort({ timestamp: -1 })
      .limit(limit);

    // Return oldest-first order for the client to append naturally
    messages.reverse();

    res.json({
      success: true,
      data: {
        messages,
        hasMore: messages.length === limit,
      },
      message: 'Messages retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/messages/:groupId ──────────────────────────
// Send a message to a group (REST fallback; primary path is Socket.io)
router.post(
  '/:groupId',
  protect,
  [
    body('content')
      .trim()
      .notEmpty()
      .withMessage('Message content is required')
      .isLength({ max: 5000 })
      .withMessage('Message cannot exceed 5000 characters'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { groupId } = req.params;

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
          message: 'You must be a member of this group to send messages',
        });
      }

      const message = await Message.create({
        groupId,
        sender: req.user._id,
        content: req.body.content,
      });

      await message.populate('sender', 'name email profilePicture');

      // Broadcast via Socket.io if available
      const io = req.app.get('io');
      if (io) {
        io.to(groupId).emit('receiveMessage', {
          _id: message._id,
          groupId: message.groupId,
          sender: message.sender,
          content: message.content,
          timestamp: message.timestamp,
        });
      }

      res.status(201).json({
        success: true,
        data: message,
        message: 'Message sent',
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
