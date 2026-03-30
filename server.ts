// ─────────────────────────────────────────
//  Application Entry Point
// ─────────────────────────────────────────
import 'dotenv/config';
import app from './src/app';
import { connectDB } from './src/config/db';
import logger from './src/utils/logger';

const PORT = process.env.PORT || 3000;

// SQLite is synchronous – connect before the server starts
connectDB();

app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
  logger.info(`Swagger Docs  → http://localhost:${PORT}/api-docs`);
});
