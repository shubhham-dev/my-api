// ─────────────────────────────────────────
//  Custom Error Classes
// ─────────────────────────────────────────

/**
 * Base operational error.
 * `isOperational = true` lets the global handler distinguish
 * expected errors (validation, auth) from unexpected bugs.
 */
export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/** 400 – Bad Request */
export class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(message, 400);
  }
}

/** 401 – Unauthorised */
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorised – authentication required') {
    super(message, 401);
  }
}

/** 403 – Forbidden */
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden – you do not have permission') {
    super(message, 403);
  }
}

/** 404 – Not Found */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

/** 409 – Conflict */
export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}

/** 422 – Unprocessable Entity */
export class ValidationError extends AppError {
  constructor(message = 'Validation failed') {
    super(message, 422);
  }
}
