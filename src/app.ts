// ─────────────────────────────────────────
//  Express App
// ─────────────────────────────────────────
import express from 'express';
import cors from 'cors';
import logger from './utils/logger.js';
import setupSwagger from './config/swagger.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import globalErrorHandler from './middlewares/errorHandler.middleware.js';
import { NotFoundError } from './errors/AppError.js';

const app = express();

// ── Core middleware ────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:5173', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── HTTP request logging ────────────────────────────────────
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// ── Swagger Docs ───────────────────────────────────────────
setupSwagger(app);

// ── API Routes ─────────────────────────────────────────────
app.use('/api/v1/auth',     authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/cart',     cartRoutes);
app.use('/api/v1/orders',   orderRoutes);

// ── Health-check ───────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy' });
});

// ── 404 handler ────────────────────────────────────────────
app.use((req, _res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});

// ── Global Error Handler (must be last) ────────────────────
app.use(globalErrorHandler);

export default app;
