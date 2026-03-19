const db = require('../db');

const BookingModel = {
  findAll() {
    return db.prepare(`
      SELECT b.*, u.name as user_name, u.email as user_email, u.department,
             r.name as room_name, r.location as room_location, r.capacity
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY b.date DESC, b.start_time ASC
    `).all();
  },

  findById(id) {
    return db.prepare(`
      SELECT b.*, u.name as user_name, u.email as user_email,
             r.name as room_name, r.location as room_location, r.capacity
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.id = ?
    `).get(id);
  },

  findByUserId(userId) {
    return db.prepare(`
      SELECT b.*, r.name as room_name, r.location as room_location, r.capacity, r.equipment
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      WHERE b.user_id = ?
      ORDER BY b.date DESC, b.start_time ASC
    `).all(userId);
  },

  findTodayBookings() {
    const today = new Date().toISOString().split('T')[0];
    return db.prepare(`
      SELECT b.*, u.name as user_name, r.name as room_name, r.location as room_location
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.date = ? AND b.status = 'confirmed'
      ORDER BY b.start_time ASC
    `).all(today);
  },

  checkConflict(roomId, date, startTime, endTime, excludeId = null) {
    let query = `
      SELECT id FROM bookings
      WHERE room_id = ?
        AND date = ?
        AND status = 'confirmed'
        AND start_time < ?
        AND end_time > ?
    `;
    const params = [roomId, date, endTime, startTime];
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    return db.prepare(query).get(...params);
  },

  create({ user_id, room_id, title, description, date, start_time, end_time }) {
    const stmt = db.prepare(`
      INSERT INTO bookings (user_id, room_id, title, description, date, start_time, end_time, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')
    `);
    const result = stmt.run(user_id, room_id, title, description || null, date, start_time, end_time);
    return this.findById(result.lastInsertRowid);
  },

  cancel(id) {
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    return this.findById(id);
  },

  delete(id) {
    return db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
  },

  getStats() {
    const today = new Date().toISOString().split('T')[0];
    return db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
        SUM(CASE WHEN date = ? AND status = 'confirmed' THEN 1 ELSE 0 END) as today
      FROM bookings
    `).get(today);
  },

  getMonthlyStats() {
    return db.prepare(`
      SELECT strftime('%Y-%m', date) as month, COUNT(*) as count
      FROM bookings
      WHERE status = 'confirmed'
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month DESC
      LIMIT 6
    `).all();
  }
};

module.exports = BookingModel;
