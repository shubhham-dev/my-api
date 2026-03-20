// ─────────────────────────────────────────
//  Zod Validation Middleware
//  Usage: validate(schema)
//  Validates req.body against a Zod schema.
//  On failure → 422 with human-readable errors.
//  On success → req.body is replaced with the
//               parsed (coerced + stripped) data.
// ─────────────────────────────────────────
const { AppError } = require('../errors/AppError');

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    // Format each Zod issue into "field: message"
    const messages = result.error.errors.map((issue) => {
      const field = issue.path.length ? issue.path.join('.') : 'input';
      return `${field}: ${issue.message}`;
    });
    return next(new AppError(messages.join(' | '), 422));
  }

  // Replace body with coerced / default-filled data from Zod
  req.body = result.data;
  next();
};

module.exports = { validate };
