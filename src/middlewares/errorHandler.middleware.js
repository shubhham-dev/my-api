// ─────────────────────────────────────────
//  DAY 3 — Global Error Handler Middleware
// ─────────────────────────────────────────
const logger = require('../utils/logger');
const { AppError } = require('../errors/AppError');

// ── Mongoose / JWT helpers ──────────────────────────────────

/** Mongoose cast error → bad ObjectId in URL */
const handleCastErrorDB = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

/** Mongoose duplicate key (e.g. unique email) */
const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return new AppError(`Duplicate value for field '${field}': "${value}". Please use another value.`, 409);
};

/** Mongoose validation error */
const handleValidationErrorDB = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('. ')}`, 422);
};

/** Invalid JWT signature */
const handleJWTError = () =>
  new AppError('Invalid token. Please log in again.', 401);

/** Expired JWT */
const handleJWTExpiredError = () =>
  new AppError('Your token has expired. Please log in again.', 401);

// ── Response senders ───────────────────────────────────────

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
    });
  }

  // Programming or unknown error: don't leak details
  logger.error('UNEXPECTED ERROR', err);
  res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong. Please try again later.',
  });
};

// ── Main Middleware ────────────────────────────────────────

const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  logger.error(`${err.statusCode} – ${err.message}  [${req.method} ${req.originalUrl}]`);

  if (process.env.NODE_ENV === 'development') {
    return sendErrorDev(err, res);
  }

  // Production: normalise known library errors into AppErrors
  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);

  // Mongoose "buffering timed out" / no DB connection
  // ZodError safety-net (if it somehow bypasses the validate middleware)
  if (error.name === 'ZodError') {
    const messages = (error.errors || []).map((e) => `${e.path.join('.') || 'input'}: ${e.message}`);
    error = new AppError(messages.join(' | '), 422);
  }
  if (error.name === 'MongooseError' || error.name === 'MongoServerSelectionError') {
    error = new AppError('Database is currently unavailable. Please try again later.', 503);
  }
  if (error.name === 'CastError') error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
  if (error.name === 'JsonWebTokenError') error = handleJWTError();
  if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();

  sendErrorProd(error, res);
};

module.exports = globalErrorHandler;
