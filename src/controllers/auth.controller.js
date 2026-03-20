// Auth Controller  HTTP layer only
//
// SOLID  Single Responsibility:
//   Controller only reads req and sends res.
//   ALL business logic lives in AuthService.

const AuthService = require('../services/auth.service');

// POST /api/v1/auth/register
const register = async (req, res, next) => {
  try {
    const { user, token } = await AuthService.register(req.body);
    res.status(201).json({ success: true, message: 'User registered successfully', token, data: { user } });
  } catch (err) { next(err); }
};

// POST /api/v1/auth/login
const login = async (req, res, next) => {
  try {
    const { user, token } = await AuthService.login(req.body);
    res.status(200).json({ success: true, message: 'Login successful', token, data: { user } });
  } catch (err) { next(err); }
};

// GET /api/v1/auth/me
const getMe = async (req, res, next) => {
  try {
    const { user } = AuthService.getProfile(req.user);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) { next(err); }
};

// PUT /api/v1/auth/me
const updateProfile = async (req, res, next) => {
  try {
    const { user } = await AuthService.updateProfile(req.user._id, req.body);
    res.status(200).json({ success: true, message: 'Profile updated successfully', data: { user } });
  } catch (err) { next(err); }
};

// PUT /api/v1/auth/me/change-password
const changePassword = async (req, res, next) => {
  try {
    await AuthService.changePassword(req.user, req.body);
    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (err) { next(err); }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
