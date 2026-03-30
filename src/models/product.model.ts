// ─────────────────────────────────────────
//  SQLite Product Model
// ─────────────────────────────────────────
import { getDB } from '../config/db.js';

interface ProductRow {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface ProductDoc {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FindAllResult {
  products: ProductDoc[];
  total: number;
  page: number;
  pages: number;
}

const _buildDoc = (row: ProductRow | undefined): ProductDoc | null => {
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
  create({ name, description = '', price, category = 'general', stock = 0, imageUrl = '' }: {
    name: string; description?: string; price: number; category?: string; stock?: number; imageUrl?: string;
  }): Promise<ProductDoc> {
    const db     = getDB();
    const result = db
      .prepare(`INSERT INTO products (name, description, price, category, stock, image_url)
                VALUES (?, ?, ?, ?, ?, ?)`)
      .run(name.trim(), description.trim(), price, category.trim(), stock, imageUrl.trim());
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid) as ProductRow;
    return Promise.resolve(_buildDoc(row) as ProductDoc);
  },

  findAll({ search = '', category = '', page = 1, limit = 10 } = {}): Promise<FindAllResult> {
    const db     = getDB();
    const offset = (page - 1) * limit;
    const params: (string | number)[] = [];
    const conditions: string[] = [];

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
                    .all(...params, limit, offset) as ProductRow[];
    const total = (db.prepare(`SELECT COUNT(*) as count FROM products ${where}`)
                    .get(...params) as { count: number }).count;

    return Promise.resolve({
      products: rows.map((r) => _buildDoc(r) as ProductDoc),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  },

  findById(id: string | number): Promise<ProductDoc | null> {
    const db  = getDB();
    const row = db.prepare('SELECT * FROM products WHERE id = ? LIMIT 1').get(String(id)) as ProductRow | undefined;
    return Promise.resolve(_buildDoc(row));
  },

  findByIdAndUpdate(id: string | number, updates: Record<string, unknown>): Promise<ProductDoc | null> {
    const db      = getDB();
    const ALLOWED = ['name', 'description', 'price', 'category', 'stock', 'image_url'];
    const KEY_MAP: Record<string, string> = { imageUrl: 'image_url' };
    const fields: string[] = [];
    const values: unknown[] = [];

    for (const [k, v] of Object.entries(updates)) {
      const col = KEY_MAP[k] ?? k;
      if (ALLOWED.includes(col)) {
        fields.push(`${col} = ?`);
        values.push(typeof v === 'string' ? v.trim() : v);
      }
    }

    if (fields.length === 0) return Product.findById(id);

    values.push(String(id));
    db.prepare(`UPDATE products SET ${fields.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
      .run(...(values as Parameters<typeof db.prepare>));

    const row = db.prepare('SELECT * FROM products WHERE id = ? LIMIT 1').get(String(id)) as ProductRow | undefined;
    return Promise.resolve(_buildDoc(row));
  },

  deleteById(id: string | number): Promise<boolean> {
    const db   = getDB();
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(String(id));
    return Promise.resolve(info.changes > 0);
  },
};

export default Product;
