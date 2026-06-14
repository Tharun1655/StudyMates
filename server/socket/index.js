const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

/**
 * Initialise Socket.io event handlers.
 *
 * @param {import('socket.io').Server} io  – the Socket.io server instance
 * @param {Map<string, string>} userSocketMap – userId → socketId map
 */
const initSocket = (io, userSocketMap) => {
  // ─── Auth middleware for Socket.io ────────────────────────
  // The client must send the JWT either as `auth.token` or as a
  // query param `?token=xxx` when connecting.
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token || socket.handshake.query?.token;

      if (!token) {
        return next(new Error('Authentication error — no token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name email');

      if (!user) {
        return next(new Error('Authentication error — user not found'));
      }

      // Attach user info to the socket for downstream handlers
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error — invalid token'));
    }
  });

  // ─── Connection handler ──────────────────────────────────
  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`🔌  Socket connected: ${socket.user.name} (${socket.id})`);

    // Track this user's socket for targeted notifications
    userSocketMap.set(userId, socket.id);

    // ── joinRoom ────────────────────────────────────────────
    socket.on('joinRoom', (groupId) => {
      if (!groupId) return;
      socket.join(groupId);
      console.log(`📥  ${socket.user.name} joined room ${groupId}`);
    });

    // ── leaveRoom ───────────────────────────────────────────
    socket.on('leaveRoom', (groupId) => {
      if (!groupId) return;
      socket.leave(groupId);
      console.log(`📤  ${socket.user.name} left room ${groupId}`);
    });

    // ── sendMessage ─────────────────────────────────────────
    // Payload: { groupId, content }
    // The sender is derived from the authenticated socket, not the payload,
    // to prevent spoofing.
    socket.on('sendMessage', async (data) => {
      try {
        const { groupId, content } = data || {};

        if (!groupId || !content) {
          return socket.emit('error', {
            message: 'groupId and content are required',
          });
        }

        // Persist to DB
        const message = await Message.create({
          groupId,
          sender: socket.user._id,
          content,
        });

        await message.populate('sender', 'name email profilePicture');

        const payload = {
          _id: message._id,
          groupId: message.groupId,
          sender: message.sender,
          content: message.content,
          timestamp: message.timestamp,
        };

        // Broadcast to everyone in the room (including sender for confirmation)
        io.to(groupId).emit('receiveMessage', payload);
      } catch (err) {
        console.error('Socket sendMessage error:', err.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // ── typing indicators (bonus) ───────────────────────────
    socket.on('typing', (groupId) => {
      if (!groupId) return;
      socket.to(groupId).emit('userTyping', {
        userId,
        name: socket.user.name,
      });
    });

    socket.on('stopTyping', (groupId) => {
      if (!groupId) return;
      socket.to(groupId).emit('userStopTyping', { userId });
    });

    // ── disconnect ──────────────────────────────────────────
    socket.on('disconnect', () => {
      userSocketMap.delete(userId);
      console.log(`❌  Socket disconnected: ${socket.user.name} (${socket.id})`);
    });
  });
};

module.exports = initSocket;
