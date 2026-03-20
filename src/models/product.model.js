// ─────────────────────────────────────────
//  SQLite Product Model
//  Operations: create, findAll, findById,
//              findByIdAndUpdate, deleteById
// ─────────────────────────────────────────
const { getDB } = require('../config/db');

// Maps a raw SQLite row → clean JS object
const _buildDoc = (row) => {
  if (!row) return null;
  return {
    id:          String(row.id),
    name:        row.name,
    description: row.description,
    price:       row.price,
    category:    row.category,
    stock:       row.stock,
    imageUrl:    row.image_url,
    createdAt:   new Date(row.created_at),
    updatedAt:   new Date(row.updated_at),
  };
};

const Product = {
  /**
   * Create a new product
   */
  create({ name, description = '', price, category = 'general', stock = 0, imageUrl = '' }) {
    const db     = getDB();
    const result = db
      .prepare(`INSERT INTO products (name, description, price, category, stock, image_url)
                VALUES (?, ?, ?, ?, ?, ?)`)
      .run(name.trim(), description.trim(), price, category.trim(), stock, imageUrl.trim());
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    return Promise.resolve(_buildDoc(row));
  },

  /**
   * Get all products with optional search + pagination
   * @param {object} opts - { search, category, page, limit }
   */
  findAll({ search = '', category = '', page = 1, limit = 10 } = {}) {
    const db     = getDB();
    const offset = (page - 1) * limit;
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push(`(name LIKE ? OR description LIKE ?)`);
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      conditions.push(`category = ?`);
      params.push(category);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const rows  = db.prepare(`SELECT * FROM products ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
                    .all(...params, limit, offset);
    const total = db.prepare(`SELECT COUNT(*) as count FROM products ${where}`)
                    .get(...params).count;

    return Promise.resolve({
      products: rows.map(_buildDoc),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  },

  /**
   * Get one product by ID
   */
  findById(id) {
    const db  = getDB();
    const row = db.prepare('SELECT * FROM products WHERE id = ? LIMIT 1').get(String(id));
    return Promise.resolve(_buildDoc(row));
  },

  /**
   * Update a product by ID — only provided fields are changed
   */
  findByIdAndUpdate(id, updates) {
    const db      = getDB();
    const ALLOWED = ['name', 'description', 'price', 'category', 'stock', 'image_url'];

    // Map camelCase keys from request body → snake_case DB columns
    const KEY_MAP = { imageUrl: 'image_url' };
    const fields  = [];
    const values  = [];

    for (const [k, v] of Object.entries(updates)) {
      const col = KEY_MAP[k] || k;
      if (ALLOWED.includes(col)) {
        fields.push(`${col} = ?`);
        values.push(typeof v === 'string' ? v.trim() : v);
      }
    }

    if (fields.length === 0) return Product.findById(id);

    values.push(String(id));
    db.prepare(`UPDATE products SET ${fields.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
      .run(...values);

    const row = db.prepare('SELECT * FROM products WHERE id = ? LIMIT 1').get(String(id));
    return Promise.resolve(_buildDoc(row));
  },

  /**
   * Delete a product by ID — returns true if deleted, false if not found
   */
  deleteById(id) {
    const db   = getDB();
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(String(id));
    return Promise.resolve(info.changes > 0);
  },
};

module.exports = Product;
