// ─────────────────────────────────────────
//  Order Service  — Business Logic Layer
//
//  SOLID principles applied:
//  S — Only order business rules live here
//  O — Extend by adding methods, never editing callers
//  D — Controller depends on this abstraction,
//      not directly on Order, Cart, or Product models
// ─────────────────────────────────────────
import Order, { OrderDoc, OrderStatus } from '../models/order.model.js';
import Cart from '../models/cart.model.js';
import Product from '../models/product.model.js';
import logger from '../utils/logger.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../errors/AppError.js';

const CANCELLABLE: OrderStatus[] = ['pending', 'processing'];

const OrderService = {
  async createOrder(userId: string, { address }: { address: string }): Promise<OrderDoc> {
    const cart = await Cart.findByUser(userId);

    if (cart.items.length === 0) {
      throw new BadRequestError('Cart is empty. Add items before placing an order.');
    }

    // Validate stock for all items before making any changes
    for (const item of cart.items) {
      const product = await Product.findById(Number(item.productId));
      if (!product) throw new NotFoundError(`Product ${item.productId} no longer available`);
      if (item.quantity > product.stock) {
        throw new BadRequestError(
          `Insufficient stock for "${product.name}" (requested: ${item.quantity}, available: ${product.stock})`,
        );
      }
    }

    // Build snapshot items for the order
    const orderItems = await Promise.all(
      cart.items.map(async (item) => {
        const product = await Product.findById(Number(item.productId));
        return {
          productId: Number(item.productId),
          quantity:  item.quantity,
          price:     item.price,
          name:      item.name,
          // fallback – product guaranteed non-null after above validation loop
          stock:     product!.stock,
        };
      }),
    );

    // Order.create handles the atomic transaction:
    // insert order + items, decrement stock, clear cart
    const order = await Order.create(
      userId,
      address,
      orderItems.map(({ productId, quantity, price, name }) => ({ productId, quantity, price, name })),
      cart.totalAmount,
    );

    logger.info(`Order ${order.id} created for user ${userId} | total: ${order.total}`);
    return order;
  },

  async getOrders(userId: string, role: string): Promise<OrderDoc[]> {
    if (role === 'admin') return Order.findAll();
    return Order.findAllByUser(userId);
  },

  async getOrderById(orderId: string, userId: string, role: string): Promise<OrderDoc> {
    const order = await Order.findById(orderId);
    if (!order) throw new NotFoundError(`Order ${orderId} not found`);
    if (role !== 'admin' && order.userId !== userId) {
      throw new ForbiddenError('You do not have access to this order');
    }
    return order;
  },

  async updateStatus(orderId: string, status: OrderStatus): Promise<OrderDoc> {
    const existing = await Order.findById(orderId);
    if (!existing) throw new NotFoundError(`Order ${orderId} not found`);

    const updated = await Order.updateStatus(orderId, status);
    logger.info(`Order ${orderId} status → ${status}`);
    return updated!;
  },

  async cancelOrder(orderId: string, userId: string, role: string): Promise<OrderDoc> {
    const order = await Order.findById(orderId);
    if (!order) throw new NotFoundError(`Order ${orderId} not found`);
    if (role !== 'admin' && order.userId !== userId) {
      throw new ForbiddenError('You do not have access to this order');
    }
    if (!CANCELLABLE.includes(order.status)) {
      throw new BadRequestError(
        `Cannot cancel an order with status "${order.status}". Only pending or processing orders can be cancelled.`,
      );
    }

    const updated = await Order.updateStatus(orderId, 'cancelled');
    logger.info(`Order ${orderId} cancelled by user ${userId}`);
    return updated!;
  },
};

export default OrderService;
