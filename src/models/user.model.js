// ─────────────────────────────────────────
//  IN-MEMORY User Store
//  Drop-in replacement for the Mongoose model.
//  Mimics: findOne(), findById(), create()
//  and the comparePassword() instance method.
// ─────────────────────────────────────────
const bcrypt = require('bcryptjs');

// Raw storage – plain objects with hashed passwords
const _users = [];
let _nextId = 1;

// ── Build a "document" object (password hidden by default) ──
const _buildDoc = (raw, includePassword = false) => {
  if (!raw) return null;
  const doc = {
    _id:       raw._id,
    name:      raw.name,
    email:     raw.email,
    role:      raw.role,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    // Instance method – mirrors userSchema.methods.comparePassword
    comparePassword: (candidate) => bcrypt.compare(candidate, raw.password),
  };
  if (includePassword) doc.password = raw.password;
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

// ── Public API (matches Mongoose model surface) ──────────────
const User = {
  /**
   * User.findOne({ email: '...' })
   * Returns a chainable query – supports .select('+password')
   */
  findOne(query) {
    const raw = _users.find((u) =>
      Object.keys(query).every((k) => u[k] === query[k])
    );
    return new UserQuery(raw);
  },

  /**
   * User.findById(id)
   * Resolves with user doc (password excluded)
   */
  findById(id) {
    const raw = _users.find((u) => u._id === String(id));
    return Promise.resolve(_buildDoc(raw, false));
  },

  /**
   * User.create({ name, email, password, role })
   * Hashes password, stores, and resolves with new doc
   */
  async create({ name, email, password, role = 'user' }) {
    const hashed = await bcrypt.hash(password, 12);
    const raw = {
      _id:       String(_nextId++),
      name:      name.trim(),
      email:     email.toLowerCase().trim(),
      password:  hashed,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    _users.push(raw);
    return _buildDoc(raw, false);
  },
};

module.exports = User;
