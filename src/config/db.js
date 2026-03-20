// ─────────────────────────────────────────
//  SQLite Connection  (better-sqlite3)
//  DB file → data/ecommerce.db
// ─────────────────────────────────────────
const Database = require('better-sqlite3');
const path     = require('path');
const logger   = require('../utils/logger');

const DB_PATH = path.join(__dirname, '../../data/ecommerce.db');

let _db = null;

// Called once at startup – synchronous, creates file + tables if needed
const connectDB = () => {
  _db = new Database(DB_PATH);

  // Enable WAL mode for better concurrent read performance
  _db.pragma('journal_mode = WAL');

  // Create users table if it doesn't already exist
  _db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    NOT NULL UNIQUE,
      password   TEXT    NOT NULL,
      role       TEXT    NOT NULL DEFAULT 'user',
      created_at TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Create products table if it doesn't already exist
  _db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      description TEXT    NOT NULL DEFAULT '',
      price       REAL    NOT NULL,
      category    TEXT    NOT NULL DEFAULT 'general',
      stock       INTEGER NOT NULL DEFAULT 0,
      image_url   TEXT    NOT NULL DEFAULT '',
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  logger.info(`SQLite connected → ${DB_PATH}`);
};

// Returns the open DB instance (used by models)
const getDB = () => {
  if (!_db) throw new Error('Database not initialised. Call connectDB() first.');
  return _db;
};

module.exports = { connectDB, getDB };
