// ─────────────────────────────────────────
//  Zod Validation Middleware
// ─────────────────────────────────────────
import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny } from 'zod';
import { AppError } from '../errors/AppError.js';

export const validate =
  (schema: ZodTypeAny) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const messages = result.error.issues.map((issue) => {
        const field = issue.path.length ? issue.path.join('.') : 'input';
        return `${field}: ${issue.message}`;
      });
      next(new AppError(messages.join(' | '), 422));
      return;
    }

    req.body = result.data;
    next();
  };
