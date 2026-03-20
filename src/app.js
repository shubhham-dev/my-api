// ─────────────────────────────────────────
//  DAY 2 — Express App
//  DAY 3 — Logger, Error Handler, Swagger
// ─────────────────────────────────────────
const express = require('express');
const app = express();

// ── Core middleware ────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── DAY 3 – HTTP request logging (morgan-style via Winston) ─
const logger = require('./utils/logger');
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// ── DAY 3 – Swagger Docs ───────────────────────────────────
const setupSwagger = require('./config/swagger');
setupSwagger(app);

// ── DAY 2 – API Routes ─────────────────────────────────────
const authRoutes    = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
app.use('/api/v1/auth',     authRoutes);
app.use('/api/v1/products', productRoutes);

// ── Health-check ───────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy' });
});

// ── 404 handler for unknown routes ────────────────────────
const { NotFoundError } = require('./errors/AppError');
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});

// ── DAY 3 – Global Error Handler (must be last) ────────────
const globalErrorHandler = require('./middlewares/errorHandler.middleware');
app.use(globalErrorHandler);

module.exports = app;
