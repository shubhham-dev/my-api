// Product Controller  HTTP layer only
//
// SOLID  Single Responsibility:
//   Controller only reads req and sends res.
//   ALL business logic lives in ProductService.

const ProductService = require('../services/product.service');

// POST /api/v1/products
const createProduct = async (req, res, next) => {
  try {
    const product = await ProductService.create(req.body);
    res.status(201).json({ success: true, message: 'Product created', data: { product } });
  } catch (err) { next(err); }
};

// GET /api/v1/products
const getAllProducts = async (req, res, next) => {
  try {
    const result = await ProductService.getAll(req.query);
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};

// GET /api/v1/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await ProductService.getById(req.params.id);
    res.status(200).json({ success: true, data: { product } });
  } catch (err) { next(err); }
};

// PUT /api/v1/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await ProductService.update(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Product updated', data: { product } });
  } catch (err) { next(err); }
};

// DELETE /api/v1/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    await ProductService.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (err) { next(err); }
};

module.exports = { createProduct, getAllProducts, getProductById, updateProduct, deleteProduct };
