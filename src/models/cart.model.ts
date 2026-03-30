// ─────────────────────────────────────────
//  SQLite Cart Model
// ─────────────────────────────────────────
import { getDB } from '../config/db.js';

interface CartRow {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  created_at: string;
  updated_at: string;
  // joined from products
  name: string;
  price: number;
  category: string;
  image_url: string;
}

export interface CartItemDoc {
  id: number;
  productId: string;
  quantity: number;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  subtotal: number;
  addedAt: Date;
  updatedAt: Date;
}

export interface CartResult {
  items: CartItemDoc[];
  totalAmount: number;
}

const _buildItem = (row: CartRow): CartItemDoc => ({
  id:        row.id,
  productId: String(row.product_id),
  quantity:  row.quantity,
  name:      row.name,
  price:     row.price,
  category:  row.category,
  imageUrl:  row.image_url,
  subtotal:  parseFloat((row.price * row.quantity).toFixed(2)),
  addedAt:   new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

const Cart = {
  addOrUpdate(userId: string | number, productId: string | number, quantity: number): Promise<CartItemDoc> {
    const db = getDB();
    db.prepare(`
      INSERT INTO cart_items (user_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, product_id)
      DO UPDATE SET quantity   = quantity + excluded.quantity,
                    updated_at = datetime('now')
    `).run(userId, productId, quantity);

    const row = db.prepare(`
      SELECT ci.*, p.name, p.price, p.category, p.image_url
      FROM   cart_items ci
      JOIN   products   p  ON p.id = ci.product_id
      WHERE  ci.user_id = ? AND ci.product_id = ?
    `).get(userId, productId) as CartRow;

    return Promise.resolve(_buildItem(row));
  },

  findByUser(userId: string | number): Promise<CartResult> {
    const db   = getDB();
    const rows = db.prepare(`
      SELECT ci.*, p.name, p.price, p.category, p.image_url
      FROM   cart_items ci
      JOIN   products   p  ON p.id = ci.product_id
      WHERE  ci.user_id = ?
      ORDER  BY ci.id ASC
    `).all(userId) as CartRow[];

    const items       = rows.map(_buildItem);
    const totalAmount = parseFloat(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));

    return Promise.resolve({ items, totalAmount });
  },

  updateQuantity(userId: string | number, productId: string | number, quantity: number): Promise<CartItemDoc | null> {
    const db     = getDB();
    const result = db.prepare(`
      UPDATE cart_items
      SET    quantity = ?, updated_at = datetime('now')
      WHERE  user_id = ? AND product_id = ?
    `).run(quantity, userId, productId);

    if (result.changes === 0) return Promise.resolve(null);

    const row = db.prepare(`
      SELECT ci.*, p.name, p.price, p.category, p.image_url
      FROM   cart_items ci
      JOIN   products   p  ON p.id = ci.product_id
      WHERE  ci.user_id = ? AND ci.product_id = ?
    `).get(userId, productId) as CartRow;

    return Promise.resolve(_buildItem(row));
  },

  removeItem(userId: string | number, productId: string | number): Promise<boolean> {
    const db     = getDB();
    const result = db
      .prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?')
      .run(userId, productId);
    return Promise.resolve(result.changes > 0);
  },

  clearByUser(userId: string | number): Promise<void> {
    const db = getDB();
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
    return Promise.resolve();
  },
};

export default Cart;
