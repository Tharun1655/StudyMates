const express = require('express');
const { body, query } = require('express-validator');
const Group = require('../models/Group');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ─── GET /api/groups ──────────────────────────────────────
// List groups with optional search, pagination
router.get('/', protect, async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
    const skip = (page - 1) * limit;

    const filter = {};

    // Text search
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    // Course filter
    if (req.query.course) {
      filter.course = { $regex: req.query.course, $options: 'i' };
    }

    // Only public groups unless explicitly requesting own groups
    if (req.query.mine === 'true') {
      filter.members = req.user._id;
    } else {
      filter.isPrivate = false;
    }

    const [groups, total] = await Promise.all([
      Group.find(filter)
        .populate('creator', 'name email profilePicture')
        .populate('members', 'name email profilePicture')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Group.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        groups,
        page,
        totalPages: Math.ceil(total / limit),
        total,
      },
      message: 'Groups retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/groups/:id ──────────────────────────────────
router.get('/:id', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('creator', 'name email profilePicture')
      .populate('members', 'name email profilePicture');

    if (!group) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Group not found',
      });
    }

    res.json({
      success: true,
      data: group,
      message: 'Group retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/groups ─────────────────────────────────────
router.post(
  '/',
  protect,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Group name is required')
      .isLength({ max: 120 })
      .withMessage('Group name cannot exceed 120 characters'),
    body('course').trim().notEmpty().withMessage('Course is required'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('language').optional().trim(),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('maxMembers')
      .optional()
      .isInt({ min: 2, max: 100 })
      .withMessage('Max members must be between 2 and 100'),
    body('isPrivate')
      .optional()
      .isBoolean()
      .withMessage('isPrivate must be a boolean'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, course, description, language, tags, maxMembers, isPrivate } =
        req.body;

      const group = await Group.create({
        name,
        course,
        description,
        language,
        tags,
        maxMembers,
        isPrivate,
        creator: req.user._id,
        members: [req.user._id], // Creator is automatically a member
      });

      // Populate before returning
      await group.populate('creator', 'name email profilePicture');
      await group.populate('members', 'name email profilePicture');

      res.status(201).json({
        success: true,
        data: group,
        message: 'Group created successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/groups/:id ──────────────────────────────────
router.put(
  '/:id',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Group name cannot be empty')
      .isLength({ max: 120 })
      .withMessage('Group name cannot exceed 120 characters'),
    body('course').optional().trim().notEmpty().withMessage('Course cannot be empty'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('language').optional().trim(),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('maxMembers')
      .optional()
      .isInt({ min: 2, max: 100 })
      .withMessage('Max members must be between 2 and 100'),
    body('isPrivate')
      .optional()
      .isBoolean()
      .withMessage('isPrivate must be a boolean'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const group = await Group.findById(req.params.id);

      if (!group) {
        return res.status(404).json({
          success: false,
          data: null,
          message: 'Group not found',
        });
      }

      // Only the creator can update group details
      if (group.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          data: null,
          message: 'Only the group creator can update group details',
        });
      }

      const allowedFields = [
        'name',
        'course',
        'description',
        'language',
        'tags',
        'maxMembers',
        'isPrivate',
      ];
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          group[field] = req.body[field];
        }
      }

      await group.save();
      await group.populate('creator', 'name email profilePicture');
      await group.populate('members', 'name email profilePicture');

      res.json({
        success: true,
        data: group,
        message: 'Group updated successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/groups/:id ───────────────────────────────
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Group not found',
      });
    }

    if (group.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'Only the group creator can delete the group',
      });
    }

    await Group.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: null,
      message: 'Group deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/groups/:id/join ────────────────────────────
router.post('/:id/join', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Group not found',
      });
    }

    // Already a member?
    if (group.members.map((m) => m.toString()).includes(req.user._id.toString())) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'You are already a member of this group',
      });
    }

    // Group full?
    if (group.members.length >= group.maxMembers) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'This group has reached its maximum member limit',
      });
    }

    group.members.push(req.user._id);
    await group.save();

    // Notify existing members about the new member
    const notificationPromises = group.members
      .filter((m) => m.toString() !== req.user._id.toString())
      .map((memberId) =>
        Notification.create({
          userId: memberId,
          type: 'new_member',
          message: `${req.user.name} joined the group "${group.name}"`,
        })
      );
    await Promise.all(notificationPromises);

    // Push real-time notifications via Socket.io if available
    const io = req.app.get('io');
    const userSocketMap = req.app.get('userSocketMap');
    if (io && userSocketMap) {
      group.members
        .filter((m) => m.toString() !== req.user._id.toString())
        .forEach((memberId) => {
          const socketId = userSocketMap.get(memberId.toString());
          if (socketId) {
            io.to(socketId).emit('notification', {
              type: 'new_member',
              message: `${req.user.name} joined the group "${group.name}"`,
            });
          }
        });
    }

    await group.populate('creator', 'name email profilePicture');
    await group.populate('members', 'name email profilePicture');

    res.json({
      success: true,
      data: group,
      message: 'Joined group successfully',
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/groups/:id/leave ───────────────────────────
router.post('/:id/leave', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Group not found',
      });
    }

    // The creator cannot leave — they must delete the group
    if (group.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Group creator cannot leave. Delete the group instead.',
      });
    }

    const memberIndex = group.members.findIndex(
      (m) => m.toString() === req.user._id.toString()
    );

    if (memberIndex === -1) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'You are not a member of this group',
      });
    }

    group.members.splice(memberIndex, 1);
    await group.save();

    await group.populate('creator', 'name email profilePicture');
    await group.populate('members', 'name email profilePicture');

    res.json({
      success: true,
      data: group,
      message: 'Left group successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
