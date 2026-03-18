// ─────────────────────────────────────────
//  DAY 3 — Custom Error Classes
// ─────────────────────────────────────────

/**
 * Base operational error.
 * `isOperational = true` lets the global handler distinguish
 * expected errors (validation, auth) from unexpected bugs.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true;

    // Keeps the stack trace clean (Node ≥ v8)
    Error.captureStackTrace(this, this.constructor);
  }
}

/** 400 – Bad Request */
class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(message, 400);
  }
}

/** 401 – Unauthorised */
class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorised – authentication required') {
    super(message, 401);
  }
}

/** 403 – Forbidden */
class ForbiddenError extends AppError {
  constructor(message = 'Forbidden – you do not have permission') {
    super(message, 403);
  }
}

/** 404 – Not Found */
class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

/** 409 – Conflict */
class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}

/** 422 – Unprocessable Entity */
class ValidationError extends AppError {
  constructor(message = 'Validation failed') {
    super(message, 422);
  }
}

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
};
