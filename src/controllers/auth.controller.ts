// Auth Controller — HTTP layer only
import { Request, Response, NextFunction } from 'express';
import AuthService from '../services/auth.service.js';

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user, token } = await AuthService.register(req.body);
    res.status(201).json({ success: true, message: 'User registered successfully', token, data: { user } });
  } catch (err) { next(err); }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user, token } = await AuthService.login(req.body);
    res.status(200).json({ success: true, message: 'Login successful', token, data: { user } });
  } catch (err) { next(err); }
};

export const getMe = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { user } = AuthService.getProfile(req.user!);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) { next(err); }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user } = await AuthService.updateProfile(req.user!._id, req.body);
    res.status(200).json({ success: true, message: 'Profile updated successfully', data: { user } });
  } catch (err) { next(err); }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await AuthService.changePassword(req.user!, req.body);
    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (err) { next(err); }
};
