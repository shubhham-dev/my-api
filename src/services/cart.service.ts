// ─────────────────────────────────────────
//  Cart Service  — Business Logic Layer
//
//  SOLID principles applied:
//  S — Only cart business rules live here
//  O — Extend by adding methods, never editing callers
//  D — Controller depends on this abstraction,
//      not directly on Cart or Product models
// ─────────────────────────────────────────
import Cart, { CartItemDoc } from '../models/cart.model.js';
import Product from '../models/product.model.js';
import logger from '../utils/logger.js';
import { NotFoundError, BadRequestError } from '../errors/AppError.js';

const CartService = {
  async addItem(
    userId: string,
    { productId, quantity }: { productId: number; quantity: number },
  ): Promise<{ item: CartItemDoc }> {
    const product = await Product.findById(productId);
    if (!product) throw new NotFoundError(`Product ${productId} not found`);

    if (quantity > product.stock) {
      throw new BadRequestError(
        `Only ${product.stock} unit(s) in stock for "${product.name}"`,
      );
    }

    const item = await Cart.addOrUpdate(userId, productId, quantity);
    logger.info(`Cart: user ${userId} added product ${productId} ×${quantity}`);
    return { item };
  },

  async getCart(userId: string): Promise<{ items: CartItemDoc[]; totalAmount: number; count: number }> {
    const { items, totalAmount } = await Cart.findByUser(userId);
    return { items, totalAmount, count: items.length };
  },

  async updateQuantity(
    userId: string,
    productId: string,
    { quantity }: { quantity: number },
  ): Promise<{ item: CartItemDoc }> {
    const product = await Product.findById(productId);
    if (!product) throw new NotFoundError(`Product ${productId} not found`);

    if (quantity > product.stock) {
      throw new BadRequestError(
        `Only ${product.stock} unit(s) in stock for "${product.name}"`,
      );
    }

    const item = await Cart.updateQuantity(userId, productId, quantity);
    if (!item) throw new NotFoundError(`Product ${productId} is not in your cart`);

    logger.info(`Cart: user ${userId} updated product ${productId} quantity → ${quantity}`);
    return { item };
  },

  async removeItem(userId: string, productId: string): Promise<void> {
    const removed = await Cart.removeItem(userId, productId);
    if (!removed) throw new NotFoundError(`Product ${productId} is not in your cart`);
    logger.info(`Cart: user ${userId} removed product ${productId}`);
  },

  async clearCart(userId: string): Promise<void> {
    await Cart.clearByUser(userId);
    logger.info(`Cart: user ${userId} cleared cart`);
  },
};

export default CartService;
