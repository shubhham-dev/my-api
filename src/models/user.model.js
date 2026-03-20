// ─────────────────────────────────────────
//  SQLite User Model
//  Drop-in replacement for the Mongoose model.
//  Mimics: findOne(), findById(), create()
//  and the comparePassword() instance method.
// ─────────────────────────────────────────
const bcrypt    = require('bcryptjs');
const { getDB } = require('../config/db');

// ── Build a safe doc from a raw SQLite row ──────────────────
// Maps snake_case DB columns → camelCase fields the controller expects
const _buildDoc = (row, includePassword = false) => {
  if (!row) return null;
  const doc = {
    _id:       String(row.id),
    name:      row.name,
    email:     row.email,
    role:      row.role,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
    // Instance method – same signature as Mongoose version
    comparePassword: (candidate) => bcrypt.compare(candidate, row.password),
  };
  if (includePassword) doc.password = row.password;
  return doc;
};

// ── Chainable query (supports .select('+password')) ─────────
class UserQuery {
  constructor(raw) {
    this._raw = raw;
    this._withPassword = false;
  }
  select(fields) {
    if (typeof fields === 'string' && fields.includes('+password')) {
      this._withPassword = true;
    }
    return this; // allow chaining
  }
  then(resolve, reject) {
    return Promise.resolve(_buildDoc(this._raw, this._withPassword)).then(resolve, reject);
  }
  catch(reject) {
    return Promise.resolve(_buildDoc(this._raw, this._withPassword)).catch(reject);
  }
}

// Allowed columns for findOne to prevent accidental misuse
const ALLOWED_FIND_COLS = { email: 'email', id: 'id', _id: 'id' };

// ── Public API (matches Mongoose model surface) ──────────────
const User = {
  /**
   * User.findOne({ email: '...' })
   * Returns a chainable query – supports .select('+password')
   */
  findOne(query) {
    const db  = getDB();
    const key = Object.keys(query)[0];
    const col = ALLOWED_FIND_COLS[key] || 'email'; // safe column whitelist
    const row = db.prepare(`SELECT * FROM users WHERE ${col} = ? LIMIT 1`).get(query[key]);
    return new UserQuery(row);
  },

  /**
   * User.findById(id)
   * Resolves with user doc (password excluded)
   */
  findById(id) {
    const db  = getDB();
    const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(String(id));
    return Promise.resolve(_buildDoc(row, false));
  },

  /**
   * User.create({ name, email, password, role })
   * Hashes password, inserts row, resolves with new doc
   */
  async create({ name, email, password, role = 'user' }) {
    const db     = getDB();
    const hashed = await bcrypt.hash(password, 12);
    const result = db
      .prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')
      .run(name.trim(), email.toLowerCase().trim(), hashed, role);
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    return _buildDoc(row, false);
  },

  /**
   * User.findByIdAndUpdate(id, { name?, email? })
   * Updates allowed fields and resolves with updated doc
   */
  findByIdAndUpdate(id, updates) {
    const db      = getDB();
    const ALLOWED = ['name', 'email'];
    const fields  = Object.keys(updates).filter((k) => ALLOWED.includes(k));
    if (fields.length === 0) {
      const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(String(id));
      return Promise.resolve(_buildDoc(row, false));
    }
    const setClause = fields.map((f) => `${f} = ?`).join(', ');
    const values    = fields.map((f) =>
      f === 'email' ? updates[f].toLowerCase().trim() : updates[f].trim()
    );
    values.push(String(id));
    db.prepare(`UPDATE users SET ${setClause}, updated_at = datetime('now') WHERE id = ?`)
      .run(...values);
    const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(String(id));
    return Promise.resolve(_buildDoc(row, false));
  },

  /**
   * User.updatePassword(id, hashedPassword)
   * Replaces stored hashed password
   */
  updatePassword(id, hashedPassword) {
    const db = getDB();
    db.prepare(`UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(hashedPassword, String(id));
    return Promise.resolve(true);
  },
};

module.exports = User;
