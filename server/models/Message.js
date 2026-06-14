const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: [true, 'Group ID is required'],
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sender is required'],
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      maxlength: [5000, 'Message cannot exceed 5000 characters'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // We use the explicit `timestamp` field instead of Mongoose timestamps
    timestamps: false,
  }
);

// ─── Index for paginated queries within a group ───────────
messageSchema.index({ groupId: 1, timestamp: -1 });

module.exports = mongoose.model('Message', messageSchema);
