// Order Controller — HTTP layer only
import { Request, Response, NextFunction } from 'express';
import OrderService from '../services/order.service.js';
import { OrderStatus } from '../models/order.model.js';

export const createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await OrderService.createOrder(req.user!._id, req.body);
    res.status(201).json({ success: true, message: 'Order placed successfully', data: { order } });
  } catch (err) { next(err); }
};

export const getOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orders = await OrderService.getOrders(req.user!._id, req.user!.role);
    res.status(200).json({ success: true, results: orders.length, data: { orders } });
  } catch (err) { next(err); }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await OrderService.getOrderById(String(req.params.id), req.user!._id, req.user!.role);
    res.status(200).json({ success: true, data: { order } });
  } catch (err) { next(err); }
};

export const updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await OrderService.updateStatus(String(req.params.id), req.body.status as OrderStatus);
    res.status(200).json({ success: true, message: 'Order status updated', data: { order } });
  } catch (err) { next(err); }
};

export const cancelOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await OrderService.cancelOrder(String(req.params.id), req.user!._id, req.user!.role);
    res.status(200).json({ success: true, message: 'Order cancelled', data: { order } });
  } catch (err) { next(err); }
};
