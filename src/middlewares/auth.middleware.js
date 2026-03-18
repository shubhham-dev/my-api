// ─────────────────────────────────────────
//  DAY 3 — JWT Auth Middleware
// ─────────────────────────────────────────
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { UnauthorizedError } = require('../errors/AppError');

/**
 * protect  – verifies the Bearer token and attaches req.user
 */
const protect = async (req, res, next) => {
  try {
    // 1. Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new UnauthorizedError('No token provided'));
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Check user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new UnauthorizedError('User belonging to this token no longer exists'));
    }

    // 4. Attach user to request
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Invalid token'));
    }
    if (err.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token has expired, please log in again'));
    }
    next(err);
  }
};

/**
 * restrictTo(...roles)  – role-based access control
 * Usage: router.delete('/:id', protect, restrictTo('admin'), handler)
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new (require('../errors/AppError').ForbiddenError)(
          `Role '${req.user.role}' is not allowed to perform this action`
        )
      );
    }
    next();
  };
};

module.exports = { protect, restrictTo };
