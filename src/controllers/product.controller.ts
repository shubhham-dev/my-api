// Product Controller — HTTP layer only
import { Request, Response, NextFunction } from 'express';
import ProductService from '../services/product.service.js';

export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await ProductService.create(req.body);
    res.status(201).json({ success: true, message: 'Product created', data: { product } });
  } catch (err) { next(err); }
};

export const getAllProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await ProductService.getAll(req.query as Record<string, string>);
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await ProductService.getById(String(req.params.id));
    res.status(200).json({ success: true, data: { product } });
  } catch (err) { next(err); }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await ProductService.update(String(req.params.id), req.body);
    res.status(200).json({ success: true, message: 'Product updated', data: { product } });
  } catch (err) { next(err); }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await ProductService.delete(String(req.params.id));
    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (err) { next(err); }
};
