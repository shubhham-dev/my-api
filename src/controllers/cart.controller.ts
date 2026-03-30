// Cart Controller — HTTP layer only
import { Request, Response, NextFunction } from 'express';
import CartService from '../services/cart.service.js';

export const addItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { item } = await CartService.addItem(req.user!._id, req.body);
    res.status(200).json({ success: true, message: 'Item added to cart', data: { item } });
  } catch (err) { next(err); }
};

export const getCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cart = await CartService.getCart(req.user!._id);
    res.status(200).json({ success: true, data: cart });
  } catch (err) { next(err); }
};

export const updateQuantity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { item } = await CartService.updateQuantity(req.user!._id, String(req.params.productId), req.body);
    res.status(200).json({ success: true, message: 'Cart updated', data: { item } });
  } catch (err) { next(err); }
};

export const removeItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await CartService.removeItem(req.user!._id, String(req.params.productId));
    res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (err) { next(err); }
};

export const clearCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await CartService.clearCart(req.user!._id);
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (err) { next(err); }
};
