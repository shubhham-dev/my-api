// ─────────────────────────────────────────
//  Product Service  — Business Logic Layer
//
//  SOLID principles applied:
//  S — Single responsibility: only product business rules here
//  O — Open/Closed: add new operations as new methods
//  D — Dependency Inversion: controller depends on this service,
//      not directly on Product model
// ─────────────────────────────────────────
const Product = require('../models/product.model');
const logger  = require('../utils/logger');
const { NotFoundError } = require('../errors/AppError');

const ProductService = {
  /**
   * Create a new product.
   * @returns {object} created product
   */
  async create(data) {
    const product = await Product.create(data);
    logger.info(`Product created: "${product.name}" (id=${product.id})`);
    return product;
  },

  /**
   * Get all products with optional search / filter / pagination.
   * @param {{ search, category, page, limit }} opts
   * @returns {{ products, total, page, pages }}
   */
  async getAll({ search = '', category = '', page = 1, limit = 10 } = {}) {
    return Product.findAll({
      search,
      category,
      page:  Math.max(1, parseInt(page)  || 1),
      limit: Math.min(100, parseInt(limit) || 10),
    });
  },

  /**
   * Get a single product by ID.
   * @throws {NotFoundError} if the product does not exist
   */
  async getById(id) {
    const product = await Product.findById(id);
    if (!product) throw new NotFoundError('Product not found');
    return product;
  },

  /**
   * Update a product by ID.
   * @throws {NotFoundError} if the product does not exist
   */
  async update(id, updates) {
    // Verify the product exists before attempting update
    const existing = await Product.findById(id);
    if (!existing) throw new NotFoundError('Product not found');

    // Map camelCase imageUrl → snake_case column expected by the model
    const mapped = { ...updates };
    if (mapped.imageUrl !== undefined) {
      mapped.image_url = mapped.imageUrl;
      delete mapped.imageUrl;
    }

    const product = await Product.findByIdAndUpdate(id, mapped);
    logger.info(`Product updated: id=${id}`);
    return product;
  },

  /**
   * Delete a product by ID.
   * @throws {NotFoundError} if the product does not exist
   */
  async delete(id) {
    const deleted = await Product.deleteById(id);
    if (!deleted) throw new NotFoundError('Product not found');
    logger.info(`Product deleted: id=${id}`);
  },
};

module.exports = ProductService;
