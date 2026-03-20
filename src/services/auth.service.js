// ─────────────────────────────────────────
//  Auth Service  — Business Logic Layer
//
//  SOLID principles applied:
//  S — Single responsibility: only auth business rules live here
//  O — Open/Closed: extend by adding methods, not editing existing ones
//  D — Dependency Inversion: controller depends on this abstraction,
//      not directly on User model or bcrypt
// ─────────────────────────────────────────
const jwt    = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User   = require('../models/user.model');
const logger = require('../utils/logger');
const {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} = require('../errors/AppError');

// ── Private helper – sign a JWT ────────────────────────────
const _signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ── Private helper – shape the user payload sent to client ─
const _userPayload = (user) => ({
  id:    user._id,
  name:  user.name,
  email: user.email,
  role:  user.role,
});

const AuthService = {
  /**
   * Register a new user.
   * @returns {{ user, token }}
   */
  async register({ name, email, password }) {
    const existing = await User.findOne({ email });
    if (existing) throw new ConflictError('Email already registered');

    const user  = await User.create({ name, email, password });
    const token = _signToken(user._id);

    logger.info(`New user registered: ${email}`);
    return { user: _userPayload(user), token };
  },

  /**
   * Authenticate a user with email + password.
   * @returns {{ user, token }}
   */
  async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = _signToken(user._id);
    logger.info(`User logged in: ${email}`);
    return { user: _userPayload(user), token };
  },

  /**
   * Return the profile of an already-authenticated user.
   * @param {object} authUser  req.user attached by protect middleware
   * @returns {{ user }}
   */
  getProfile(authUser) {
    return { user: _userPayload(authUser) };
  },

  /**
   * Update name / email for the authenticated user.
   * @returns {{ user }}
   */
  async updateProfile(authUserId, { name, email }) {
    // Guard: new email must not already belong to a different account
    if (email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id !== String(authUserId)) {
        throw new ConflictError('Email already in use by another account');
      }
    }

    const updates = {};
    if (name)  updates.name  = name;
    if (email) updates.email = email;

    const user = await User.findByIdAndUpdate(authUserId, updates);
    if (!user) throw new NotFoundError('User not found');

    logger.info(`Profile updated: ${user.email}`);
    return { user: _userPayload(user) };
  },

  /**
   * Change the authenticated user's password.
   */
  async changePassword(authUser, { currentPassword, newPassword }) {
    // Re-fetch with password field to verify
    const user = await User.findOne({ email: authUser.email }).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await User.updatePassword(authUser._id, hashed);
    logger.info(`Password changed: ${authUser.email}`);
  },
};

module.exports = AuthService;
