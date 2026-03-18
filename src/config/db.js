// ─────────────────────────────────────────
//  DAY 2 — MongoDB Connection
// ─────────────────────────────────────────
const mongoose = require('mongoose');
const logger = require('../utils/logger'); // Day 3

const connectDB = async () => {
  // Disable buffering so operations fail fast when DB is down
  mongoose.set('bufferCommands', false);

  const conn = await mongoose.connect(process.env.MONGO_URI);
  logger.info(`MongoDB Connected: ${conn.connection.host}`);
};

module.exports = connectDB;
