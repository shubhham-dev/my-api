// ─────────────────────────────────────────
//  Product Service  — Business Logic Layer
//
//  SOLID principles applied:
//  S — Single responsibility: only product business rules here
//  O — Open/Closed: add new operations as new methods
//  D — Dependency Inversion: controller depends on this service,
//      not directly on Product model
// ─────────────────────────────────────────
import Product, { ProductDoc, FindAllResult } from '../models/product.model.js';
import logger from '../utils/logger.js';
import { NotFoundError } from '../errors/AppError.js';

const ProductService = {
  async create(data: {
    name: string; description?: string; price: number;
    category?: string; stock?: number; imageUrl?: string;
  }): Promise<ProductDoc> {
    const product = await Product.create(data);
    logger.info(`Product created: "${product.name}" (id=${product.id})`);
    return product;
  },

  async getAll({ search = '', category = '', page = 1, limit = 10 } = {}): Promise<FindAllResult> {
    return Product.findAll({
      search,
      category,
      page:  Math.max(1,   parseInt(String(page))  || 1),
      limit: Math.min(100, parseInt(String(limit)) || 10),
    });
  },

  async getById(id: string): Promise<ProductDoc> {
    const product = await Product.findById(id);
    if (!product) throw new NotFoundError('Product not found');
    return product;
  },

  async update(id: string, updates: Record<string, unknown>): Promise<ProductDoc> {
    const existing = await Product.findById(id);
    if (!existing) throw new NotFoundError('Product not found');

    const mapped: Record<string, unknown> = { ...updates };
    if (mapped.imageUrl !== undefined) {
      mapped.image_url = mapped.imageUrl;
      delete mapped.imageUrl;
    }

    const product = await Product.findByIdAndUpdate(id, mapped);
    logger.info(`Product updated: id=${id}`);
    return product as ProductDoc;
  },

  async delete(id: string): Promise<void> {
    const deleted = await Product.deleteById(id);
    if (!deleted) throw new NotFoundError('Product not found');
    logger.info(`Product deleted: id=${id}`);
  },
};

export default ProductService;
