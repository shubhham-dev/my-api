// ─────────────────────────────────────────
//  Global Error Handler Middleware
// ─────────────────────────────────────────
import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.js';
import { AppError } from '../errors/AppError.js';

// Convenience type for errors that may carry extra Mongoose / SQLite properties
type AnyError = Error & Record<string, any>;

const handleCastErrorDB = (err: AnyError): AppError =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err: AnyError): AppError => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return new AppError(
    `Duplicate value for field '${field}': "${value}". Please use another value.`,
    409,
  );
};

const handleValidationErrorDB = (err: AnyError): AppError => {
  const messages = Object.values(err.errors as Record<string, { message: string }>).map(
    (e) => e.message,
  );
  return new AppError(`Validation failed: ${messages.join('. ')}`, 422);
};

const handleJWTError = (): AppError =>
  new AppError('Invalid token. Please log in again.', 401);

const handleJWTExpiredError = (): AppError =>
  new AppError('Your token has expired. Please log in again.', 401);

const sendErrorDev = (err: AnyError, res: Response): void => {
  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err: AnyError, res: Response): void => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
    });
    return;
  }
  logger.error('UNEXPECTED ERROR', err);
  res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong. Please try again later.',
  });
};

const globalErrorHandler = (
  err: AnyError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  err.statusCode = err.statusCode || 500;
  err.status     = err.status || 'error';

  logger.error(`${err.statusCode} – ${err.message}  [${req.method} ${req.originalUrl}]`);

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
    return;
  }

  // Production: normalise known library errors into AppErrors
  let error: AnyError = Object.assign(Object.create(Object.getPrototypeOf(err)), err);

  if (error.name === 'ZodError') {
    const messages = (error.errors || []).map(
      (e: { path: (string | number)[]; message: string }) =>
        `${e.path.join('.') || 'input'}: ${e.message}`,
    );
    error = new AppError(messages.join(' | '), 422) as AnyError;
  }
  if (error.name === 'MongooseError' || error.name === 'MongoServerSelectionError') {
    error = new AppError('Database is currently unavailable. Please try again later.', 503) as AnyError;
  }
  if (error.name === 'CastError')      error = handleCastErrorDB(error) as AnyError;
  if (error.code === 11000)            error = handleDuplicateFieldsDB(error) as AnyError;
  if (error.name === 'ValidationError') error = handleValidationErrorDB(error) as AnyError;
  if (error.name === 'JsonWebTokenError') error = handleJWTError() as AnyError;
  if (error.name === 'TokenExpiredError') error = handleJWTExpiredError() as AnyError;

  sendErrorProd(error, res);
};

export default globalErrorHandler;
