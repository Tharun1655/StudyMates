const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes – verifies the JWT from the Authorization header
 * (Bearer <token>) or from an httpOnly cookie named `token`.
 *
 * On success, attaches `req.user` (full user doc minus passwordHash).
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // 2. Fallback to cookie
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Not authorized — no token provided',
      });
    }

    // 3. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach user to request (exclude passwordHash)
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Not authorized — user no longer exists',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    // Differentiate expired vs. malformed tokens
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Not authorized — token expired',
      });
    }
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Not authorized — invalid token',
    });
  }
};

module.exports = { protect };
