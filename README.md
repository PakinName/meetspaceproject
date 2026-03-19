# 🏢 Meeting Room Booking System

A full-stack web application built with **Vue.js 3** + **Node.js/Express** + **SQLite**.

---

## 📁 Project Structure

```
meeting-room-booking/
├── server/                    ← Express REST API
│   ├── app.js                 ← Entry point
│   ├── db.js                  ← SQLite schema + seed data
│   ├── .env                   ← Environment variables
│   ├── routes/                ← auth, users, rooms, bookings
│   ├── controllers/           ← Business logic
│   ├── models/                ← Database queries
│   ├── middleware/            ← JWT auth middleware
│   └── uploads/               ← Room images (auto-created)
│
├── client/                    ← Vue.js 3 SPA
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── api.js             ← Axios instance
│       ├── style.css          ← Global CSS
│       ├── router/            ← Vue Router
│       ├── components/        ← Navbar, RoomCard, BookingForm, TopHeader
│       └── views/             ← Login, Register, Dashboard, Rooms, etc.
│
└── database/
    └── meeting.db             ← SQLite file (auto-created on first run)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ and **npm** v9+

---

### Step 1 — Install Backend Dependencies

```bash
cd meeting-room-booking/server
npm install
```

### Step 2 — Install Frontend Dependencies

```bash
cd meeting-room-booking/client
npm install
```

---

### Step 3 — Start the Backend (with nodemon)

```bash
cd meeting-room-booking/server
npm run dev
```

✅ Server starts at: **http://localhost:3000**

On first run, it will automatically:
- Create the `database/meeting.db` SQLite file
- Create `users`, `rooms`, and `bookings` tables
- Seed a default **admin account** and **5 sample rooms**

---

### Step 4 — Start the Frontend

Open a **new terminal**:

```bash
cd meeting-room-booking/client
npm run dev
```

✅ Frontend starts at: **http://localhost:5173**

---

## 🔑 Default Login Credentials

| Role  | Email                 | Password   |
|-------|-----------------------|------------|
| Admin | admin@company.com     | admin123   |

> Register new users from the **Register** page.

---

## 🗄️ Database Schema

```sql
-- Users
CREATE TABLE users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,          -- bcrypt hashed
  role       TEXT    DEFAULT 'user',    -- 'admin' | 'user'
  department TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Rooms
CREATE TABLE rooms (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT    NOT NULL,
  capacity  INTEGER NOT NULL DEFAULT 1,
  location  TEXT,
  equipment TEXT,
  image     TEXT,                       -- file path
  status    TEXT    DEFAULT 'available' -- 'available' | 'maintenance' | 'inactive'
);

-- Bookings
CREATE TABLE bookings (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  room_id     INTEGER NOT NULL REFERENCES rooms(id),
  title       TEXT    NOT NULL,
  description TEXT,
  date        TEXT    NOT NULL,         -- YYYY-MM-DD
  start_time  TEXT    NOT NULL,         -- HH:MM
  end_time    TEXT    NOT NULL,         -- HH:MM
  status      TEXT    DEFAULT 'confirmed', -- 'confirmed' | 'cancelled'
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint             | Description      | Auth |
|--------|----------------------|------------------|------|
| POST   | /api/auth/register   | Register user    | ❌   |
| POST   | /api/auth/login      | Login            | ❌   |

### Rooms
| Method | Endpoint             | Description      | Auth  |
|--------|----------------------|------------------|-------|
| GET    | /api/rooms           | Get all rooms    | ✅    |
| GET    | /api/rooms/:id       | Get room by ID   | ✅    |
| POST   | /api/rooms           | Create room      | Admin |
| PUT    | /api/rooms/:id       | Update room      | Admin |
| DELETE | /api/rooms/:id       | Delete room      | Admin |

### Bookings
| Method | Endpoint              | Description         | Auth  |
|--------|-----------------------|---------------------|-------|
| GET    | /api/bookings         | Get bookings        | ✅    |
| POST   | /api/bookings         | Create booking      | ✅    |
| DELETE | /api/bookings/:id     | Cancel booking      | ✅    |
| GET    | /api/bookings/today   | Today's bookings    | Admin |
| GET    | /api/bookings/stats   | Booking statistics  | Admin |

### Users
| Method | Endpoint        | Description     | Auth  |
|--------|-----------------|-----------------|-------|
| GET    | /api/users      | List all users  | Admin |
| GET    | /api/users/:id  | Get user        | ✅    |
| PUT    | /api/users/:id  | Update user     | ✅    |

---

## 📡 Example API Responses

### POST /api/auth/login
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": 1,
      "name": "System Admin",
      "email": "admin@company.com",
      "role": "admin",
      "department": "IT"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
}
```

### GET /api/rooms
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Board Room",
      "capacity": 20,
      "location": "Floor 5, Block A",
      "equipment": "Projector, Whiteboard, Video Conferencing",
      "image": null,
      "status": "available"
    }
  ]
}
```

### POST /api/bookings
```json
{
  "success": true,
  "message": "Room booked successfully.",
  "data": {
    "id": 1,
    "user_id": 2,
    "room_id": 1,
    "title": "Q4 Planning Session",
    "description": "Quarterly review with all department heads",
    "date": "2024-12-20",
    "start_time": "09:00",
    "end_time": "11:00",
    "status": "confirmed",
    "room_name": "Board Room",
    "room_location": "Floor 5, Block A"
  }
}
```

### Conflict Error
```json
{
  "success": false,
  "message": "The room is already booked for this time slot. Please choose a different time."
}
```

---

## ✨ Features

### Users
- 🔐 Register & login with JWT
- 🚪 Browse all meeting rooms with filters (status, capacity, search)
- 📅 Book rooms with conflict detection
- 📋 View booking history with cancel option
- 📊 Personal dashboard with today's schedule

### Admins
- ⚙️ Full admin panel with 3 tabs: Rooms / Bookings / Users
- ➕ Add, edit, delete meeting rooms with image upload
- 📋 View and cancel all bookings
- 📊 System-wide statistics
- 👥 View all registered users

---

## 🛠️ Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | Vue.js 3, Vue Router    |
| HTTP Client| Axios                   |
| Build Tool | Vite                    |
| Backend    | Node.js + Express.js    |
| Database   | SQLite (better-sqlite3) |
| Auth       | JWT + bcryptjs          |
| Upload     | Multer                  |
| Dev Server | Nodemon                 |

---

## 🔧 Environment Variables (server/.env)

```
PORT=3000
JWT_SECRET=meeting_room_super_secret_key_2024
JWT_EXPIRES_IN=7d
DB_PATH=../database/meeting.db
UPLOAD_PATH=./uploads
```
