const db = require('../db');

const RoomModel = {
  findAll() {
    return db.prepare('SELECT * FROM rooms ORDER BY name ASC').all();
  },

  findById(id) {
    return db.prepare('SELECT * FROM rooms WHERE id = ?').get(id);
  },

  findAvailable() {
    return db.prepare("SELECT * FROM rooms WHERE status = 'available' ORDER BY name ASC").all();
  },

  create({ name, capacity, location, equipment, image, status = 'available' }) {
    const stmt = db.prepare(`
      INSERT INTO rooms (name, capacity, location, equipment, image, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(name, capacity, location || null, equipment || null, image || null, status);
    return this.findById(result.lastInsertRowid);
  },

  update(id, { name, capacity, location, equipment, image, status }) {
    const fields = [];
    const values = [];
    if (name !== undefined)      { fields.push('name = ?');      values.push(name); }
    if (capacity !== undefined)  { fields.push('capacity = ?');  values.push(capacity); }
    if (location !== undefined)  { fields.push('location = ?');  values.push(location); }
    if (equipment !== undefined) { fields.push('equipment = ?'); values.push(equipment); }
    if (image !== undefined)     { fields.push('image = ?');     values.push(image); }
    if (status !== undefined)    { fields.push('status = ?');    values.push(status); }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.prepare(`UPDATE rooms SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id);
  },

  delete(id) {
    return db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
  },

  getStats() {
    return db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive
      FROM rooms
    `).get();
  }
};

module.exports = RoomModel;
