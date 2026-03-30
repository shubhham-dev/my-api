// ─────────────────────────────────────────
//  Auth Service  — Business Logic Layer
//
//  SOLID principles applied:
//  S — Single responsibility: only auth business rules live here
//  O — Open/Closed: extend by adding methods, not editing existing ones
//  D — Dependency Inversion: controller depends on this abstraction,
//      not directly on User model or bcrypt
// ─────────────────────────────────────────
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import logger from '../utils/logger.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../errors/AppError.js';

export interface UserPayload {
  id: string;
  name: string;
  email: string;
  role: string;
}

const _signToken = (id: string): string =>
  jwt.sign({ id }, process.env.JWT_SECRET!, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'],
  });

const _userPayload = (user: { _id: string; name: string; email: string; role: string }): UserPayload => ({
  id:    user._id,
  name:  user.name,
  email: user.email,
  role:  user.role,
});

const AuthService = {
  async register({ name, email, password }: { name: string; email: string; password: string }): Promise<{ user: UserPayload; token: string }> {
    const existing = await User.findOne({ email });
    if (existing) throw new ConflictError('Email already registered');

    const user  = await User.create({ name, email, password });
    const token = _signToken(user._id);

    logger.info(`New user registered: ${email}`);
    return { user: _userPayload(user), token };
  },

  async login({ email, password }: { email: string; password: string }): Promise<{ user: UserPayload; token: string }> {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = _signToken(user._id);
    logger.info(`User logged in: ${email}`);
    return { user: _userPayload(user), token };
  },

  getProfile(authUser: { _id: string; name: string; email: string; role: string }): { user: UserPayload } {
    return { user: _userPayload(authUser) };
  },

  async updateProfile(
    authUserId: string,
    { name, email }: { name?: string; email?: string },
  ): Promise<{ user: UserPayload }> {
    if (email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id !== String(authUserId)) {
        throw new ConflictError('Email already in use by another account');
      }
    }

    const updates: Partial<{ name: string; email: string }> = {};
    if (name)  updates.name  = name;
    if (email) updates.email = email;

    const user = await User.findByIdAndUpdate(authUserId, updates);
    if (!user) throw new NotFoundError('User not found');

    logger.info(`Profile updated: ${user.email}`);
    return { user: _userPayload(user) };
  },

  async changePassword(
    authUser: { _id: string; email: string },
    { currentPassword, newPassword }: { currentPassword: string; newPassword: string },
  ): Promise<void> {
    const user = await User.findOne({ email: authUser.email }).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await User.updatePassword(authUser._id, hashed);
    logger.info(`Password changed: ${authUser.email}`);
  },
};

export default AuthService;
