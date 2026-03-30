// ─────────────────────────────────────────
//  JWT Auth Middleware
// ─────────────────────────────────────────
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { UnauthorizedError, ForbiddenError } from '../errors/AppError.js';

export const protect = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new UnauthorizedError('No token provided'));
    }

    const token   = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new UnauthorizedError('User belonging to this token no longer exists'));
    }

    req.user = user;
    next();
  } catch (err) {
    if ((err as Error).name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Invalid token'));
    }
    if ((err as Error).name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token has expired, please log in again'));
    }
    next(err);
  }
};

export const restrictTo =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(`Role '${req.user?.role}' is not allowed to perform this action`),
      );
    }
    next();
  };
