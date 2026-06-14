const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      maxlength: [120, 'Group name cannot exceed 120 characters'],
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    language: {
      type: String,
      trim: true,
      default: 'English',
    },
    tags: {
      type: [String],
      default: [],
    },
    maxMembers: {
      type: Number,
      default: 10,
      min: [2, 'A group must allow at least 2 members'],
      max: [100, 'A group cannot exceed 100 members'],
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

// ─── Compound text index for searching groups ─────────────
groupSchema.index({ name: 'text', course: 'text', tags: 'text' });

module.exports = mongoose.model('Group', groupSchema);
