// ─────────────────────────────────────────
//  SQLite User Model
// ─────────────────────────────────────────
import bcrypt from 'bcryptjs';
import { getDB } from '../config/db.js';

// Raw SQLite row shape
interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  created_at: string;
  updated_at: string;
}

// Public user document shape (password excluded by default)
export interface UserDoc {
  _id: string;
  name: string;
  email: string;
  role: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const _buildDoc = (row: UserRow | undefined, includePassword = false): UserDoc | null => {
  if (!row) return null;
  const doc: UserDoc = {
    _id:             String(row.id),
    name:            row.name,
    email:           row.email,
    role:            row.role,
    createdAt:       new Date(row.created_at),
    updatedAt:       new Date(row.updated_at),
    comparePassword: (candidate: string) => bcrypt.compare(candidate, row.password),
  };
  if (includePassword) doc.password = row.password;
  return doc;
};

// Chainable query – supports .select('+password')
export class UserQuery implements PromiseLike<UserDoc | null> {
  private _raw: UserRow | undefined;
  private _withPassword = false;

  constructor(raw: UserRow | undefined) {
    this._raw = raw;
  }

  select(fields: string): this {
    if (fields.includes('+password')) this._withPassword = true;
    return this;
  }

  then<TResult1 = UserDoc | null, TResult2 = never>(
    onfulfilled?: ((value: UserDoc | null) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(_buildDoc(this._raw, this._withPassword)).then(onfulfilled, onrejected);
  }
}

const ALLOWED_FIND_COLS: Record<string, string> = { email: 'email', id: 'id', _id: 'id' };

const User = {
  findOne(query: Record<string, string>): UserQuery {
    const db  = getDB();
    const key = Object.keys(query)[0];
    const col = ALLOWED_FIND_COLS[key] ?? 'email';
    const row = db.prepare(`SELECT * FROM users WHERE ${col} = ? LIMIT 1`).get(query[key]) as UserRow | undefined;
    return new UserQuery(row);
  },

  findById(id: string | number): Promise<UserDoc | null> {
    const db  = getDB();
    const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(String(id)) as UserRow | undefined;
    return Promise.resolve(_buildDoc(row, false));
  },

  async create({ name, email, password, role = 'user' }: {
    name: string; email: string; password: string; role?: string;
  }): Promise<UserDoc> {
    const db     = getDB();
    const hashed = await bcrypt.hash(password, 12);
    const result = db
      .prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')
      .run(name.trim(), email.toLowerCase().trim(), hashed, role);
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as UserRow;
    return _buildDoc(row, false) as UserDoc;
  },

  findByIdAndUpdate(
    id: string | number,
    updates: Partial<{ name: string; email: string }>,
  ): Promise<UserDoc | null> {
    const db      = getDB();
    const ALLOWED = ['name', 'email'] as const;
    const fields  = (Object.keys(updates) as string[]).filter(
      (k): k is typeof ALLOWED[number] => (ALLOWED as readonly string[]).includes(k),
    );

    if (fields.length === 0) {
      const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(String(id)) as UserRow | undefined;
      return Promise.resolve(_buildDoc(row, false));
    }

    const setClause = fields.map((f) => `${f} = ?`).join(', ');
    const values: string[] = fields.map((f) =>
      f === 'email'
        ? (updates[f] as string).toLowerCase().trim()
        : (updates[f] as string).trim(),
    );
    values.push(String(id));

    db.prepare(`UPDATE users SET ${setClause}, updated_at = datetime('now') WHERE id = ?`).run(...values);

    const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(String(id)) as UserRow | undefined;
    return Promise.resolve(_buildDoc(row, false));
  },

  updatePassword(id: string | number, hashedPassword: string): Promise<boolean> {
    const db = getDB();
    db.prepare(`UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(hashedPassword, String(id));
    return Promise.resolve(true);
  },
};

export default User;
