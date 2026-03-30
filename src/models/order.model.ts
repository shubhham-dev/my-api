// ─────────────────────────────────────────
//  SQLite Order Model
// ─────────────────────────────────────────
import { getDB } from '../config/db.js';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

interface OrderRow {
  id: number;
  user_id: number;
  status: OrderStatus;
  total: number;
  address: string;
  created_at: string;
  updated_at: string;
}

interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number | null;
  quantity: number;
  price: number;
  name: string;
  created_at: string;
}

export interface OrderItemDoc {
  id: number;
  productId: string | null;
  quantity: number;
  price: number;
  name: string;
  subtotal: number;
}

export interface OrderDoc {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  address: string;
  items: OrderItemDoc[];
  itemCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const _buildItem = (row: OrderItemRow): OrderItemDoc => ({
  id:        row.id,
  productId: row.product_id !== null ? String(row.product_id) : null,
  quantity:  row.quantity,
  price:     row.price,
  name:      row.name,
  subtotal:  parseFloat((row.price * row.quantity).toFixed(2)),
});

const _buildOrder = (row: OrderRow, items: OrderItemDoc[]): OrderDoc => ({
  id:        String(row.id),
  userId:    String(row.user_id),
  status:    row.status,
  total:     row.total,
  address:   row.address,
  items,
  itemCount: items.length,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

const _fetchItems = (orderId: number): OrderItemDoc[] => {
  const db = getDB();
  return (db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(orderId) as OrderItemRow[])
    .map(_buildItem);
};

const Order = {
  create(
    userId: string | number,
    address: string,
    items: Array<{ productId: number; quantity: number; price: number; name: string }>,
    total: number,
  ): Promise<OrderDoc> {
    const db = getDB();

    const stmtOrder = db.prepare(
      'INSERT INTO orders (user_id, address, total) VALUES (?, ?, ?)',
    );
    const stmtItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, quantity, price, name) VALUES (?, ?, ?, ?, ?)',
    );
    const stmtStock = db.prepare(
      `UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?`,
    );
    const stmtCart = db.prepare('DELETE FROM cart_items WHERE user_id = ?');

    let orderId!: number;

    db.transaction(() => {
      const result = stmtOrder.run(userId, address, total);
      orderId = result.lastInsertRowid as number;
      for (const item of items) {
        stmtItem.run(orderId, item.productId, item.quantity, item.price, item.name);
        stmtStock.run(item.quantity, item.productId);
      }
      stmtCart.run(userId);
    })();

    return Order.findById(orderId) as Promise<OrderDoc>;
  },

  findAll(): Promise<OrderDoc[]> {
    const db   = getDB();
    const rows = db
      .prepare('SELECT * FROM orders ORDER BY created_at DESC')
      .all() as OrderRow[];
    return Promise.resolve(rows.map((r) => _buildOrder(r, _fetchItems(r.id))));
  },

  findAllByUser(userId: string | number): Promise<OrderDoc[]> {
    const db   = getDB();
    const rows = db
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId) as OrderRow[];
    return Promise.resolve(rows.map((r) => _buildOrder(r, _fetchItems(r.id))));
  },

  findById(id: string | number): Promise<OrderDoc | null> {
    const db  = getDB();
    const row = db
      .prepare('SELECT * FROM orders WHERE id = ? LIMIT 1')
      .get(id) as OrderRow | undefined;
    if (!row) return Promise.resolve(null);
    return Promise.resolve(_buildOrder(row, _fetchItems(row.id)));
  },

  updateStatus(id: string | number, status: OrderStatus): Promise<OrderDoc | null> {
    const db = getDB();
    const result = db
      .prepare(`UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(status, id);
    if (result.changes === 0) return Promise.resolve(null);
    return Order.findById(id);
  },
};

export default Order;
