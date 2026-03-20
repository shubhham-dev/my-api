// ─────────────────────────────────────────
//  DAY 2 — Application Entry Point
// ─────────────────────────────────────────
require('dotenv').config();
const app              = require('./src/app');
const { connectDB }    = require('./src/config/db');
const logger           = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

// SQLite is synchronous – connect before the server starts
connectDB();

app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
  logger.info(`Swagger Docs  → http://localhost:${PORT}/api-docs`);
});
