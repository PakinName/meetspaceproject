const db = require('../db');

const UserModel = {
  findAll() {
    return db.prepare('SELECT id, name, email, role, department, created_at FROM users ORDER BY created_at DESC').all();
  },

  findById(id) {
    return db.prepare('SELECT id, name, email, role, department, created_at FROM users WHERE id = ?').get(id);
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  create({ name, email, password, role = 'user', department }) {
    const stmt = db.prepare(`
      INSERT INTO users (name, email, password, role, department)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(name, email, password, role, department || null);
    return this.findById(result.lastInsertRowid);
  },

  update(id, { name, email, department, role }) {
    const fields = [];
    const values = [];
    if (name !== undefined)       { fields.push('name = ?');       values.push(name); }
    if (email !== undefined)      { fields.push('email = ?');      values.push(email); }
    if (department !== undefined) { fields.push('department = ?'); values.push(department); }
    if (role !== undefined)       { fields.push('role = ?');       values.push(role); }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id);
  },

  delete(id) {
    return db.prepare('DELETE FROM users WHERE id = ?').run(id);
  }
};

module.exports = UserModel;
