const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Ensure database directory exists
const dbDir = path.resolve(__dirname, '../database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'meeting.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Create Tables ────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    password   TEXT    NOT NULL,
    role       TEXT    NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'user')),
    department TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT    NOT NULL,
    capacity  INTEGER NOT NULL DEFAULT 1,
    location  TEXT,
    equipment TEXT,
    image     TEXT,
    status    TEXT    NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'maintenance', 'inactive'))
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    room_id     INTEGER NOT NULL,
    title       TEXT    NOT NULL,
    description TEXT,
    date        TEXT    NOT NULL,
    start_time  TEXT    NOT NULL,
    end_time    TEXT    NOT NULL,
    status      TEXT    NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'cancelled')),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
  );
`);

// ─── Seed Default Admin ───────────────────────────────────────────────────────
const bcrypt = require('bcryptjs');

const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@company.com');
if (!existingAdmin) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare(`
    INSERT INTO users (name, email, password, role, department)
    VALUES (?, ?, ?, ?, ?)
  `).run('System Admin', 'admin@company.com', hashedPassword, 'admin', 'IT');
  console.log('✅ Default admin created: admin@company.com / admin123');
}

// ─── Seed Sample Rooms ────────────────────────────────────────────────────────
const roomCount = db.prepare('SELECT COUNT(*) as count FROM rooms').get();
if (roomCount.count === 0) {
  const seedRooms = [
    {
      name: 'Board Room',
      capacity: 20,
      location: 'Floor 5, Block A',
      equipment: 'Projector, Whiteboard, Video Conferencing, Air Conditioning',
      image: null,
      status: 'available'
    },
    {
      name: 'Innovation Hub',
      capacity: 10,
      location: 'Floor 3, Block B',
      equipment: 'Smart TV, Whiteboard, Standing Desks',
      image: null,
      status: 'available'
    },
    {
      name: 'Focus Room 1',
      capacity: 4,
      location: 'Floor 2, Block A',
      equipment: 'TV Screen, Whiteboard',
      image: null,
      status: 'available'
    },
    {
      name: 'Executive Suite',
      capacity: 8,
      location: 'Floor 6, Block C',
      equipment: 'Projector, Video Conferencing, Premium Audio, Air Conditioning',
      image: null,
      status: 'available'
    },
    {
      name: 'Training Room',
      capacity: 30,
      location: 'Floor 1, Block B',
      equipment: 'Projector, 30 Workstations, Whiteboard',
      image: null,
      status: 'available'
    }
  ];

  const insertRoom = db.prepare(`
    INSERT INTO rooms (name, capacity, location, equipment, image, status)
    VALUES (@name, @capacity, @location, @equipment, @image, @status)
  `);

  for (const room of seedRooms) {
    insertRoom.run(room);
  }
  console.log('✅ Sample rooms seeded');
}

console.log(`📦 Database connected: ${dbPath}`);

module.exports = db;
