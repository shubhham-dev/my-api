// ─────────────────────────────────────────
//  DAY 2 — Auth Controller  (register + login)
//  DAY 3 — getMe (protected route)
// ─────────────────────────────────────────
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { AppError } = require('../errors/AppError');   // Day 3
const logger = require('../utils/logger');            // Day 3

// Helper – sign a JWT
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Helper – build consistent auth response
const sendTokenResponse = (user, statusCode, message, res) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    message,
    token,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
};

// ── DAY 2 ──────────────────────────────────
// @desc   Register a new user
// @route  POST /api/v1/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(new AppError('Please provide name, email and password', 400));
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError('Email already registered', 409));
    }

    const user = await User.create({ name, email, password });

    logger.info(`New user registered: ${email}`);          // Day 3
    sendTokenResponse(user, 201, 'User registered successfully', res);
  } catch (err) {
    next(err);
  }
};

// ── DAY 2 ──────────────────────────────────
// @desc   Login user
// @route  POST /api/v1/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Invalid email or password', 401));
    }

    logger.info(`User logged in: ${email}`);               // Day 3
    sendTokenResponse(user, 200, 'Login successful', res);
  } catch (err) {
    next(err);
  }
};

// ── DAY 3 ──────────────────────────────────
// @desc   Get current logged-in user (protected)
// @route  GET /api/v1/auth/me
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
