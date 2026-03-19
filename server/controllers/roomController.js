const RoomModel = require('../models/roomModel');
const path = require('path');
const fs = require('fs');

const roomController = {
  // GET /api/rooms
  getAll(req, res) {
    try {
      const rooms = RoomModel.findAll();
      return res.json({ success: true, data: rooms });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch rooms.' });
    }
  },

  // GET /api/rooms/:id
  getById(req, res) {
    try {
      const room = RoomModel.findById(req.params.id);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Room not found.' });
      }
      return res.json({ success: true, data: room });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch room.' });
    }
  },

  // POST /api/rooms  (admin only)
  create(req, res) {
    try {
      const { name, capacity, location, equipment, status } = req.body;

      if (!name || !capacity) {
        return res.status(400).json({ success: false, message: 'กรุณากรอกชื่อห้องและความจุ' });
      }

      if (isNaN(capacity) || parseInt(capacity) < 1) {
        return res.status(400).json({ success: false, message: 'Capacity must be a positive number.' });
      }

      let imagePath = null;
      if (req.file) {
        imagePath = `/uploads/${req.file.filename}`;
      }

      const room = RoomModel.create({
        name,
        capacity: parseInt(capacity),
        location,
        equipment,
        image: imagePath,
        status: status || 'available'
      });

      return res.status(201).json({ success: true, message: 'สร้างห้องประชุมสำเร็จ', data: room });
    } catch (err) {
      console.error('Create room error:', err);
      return res.status(500).json({ success: false, message: 'Failed to create room.' });
    }
  },

  // PUT /api/rooms/:id  (admin only)
  update(req, res) {
    try {
      const { id } = req.params;
      const room = RoomModel.findById(id);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Room not found.' });
      }

      const { name, capacity, location, equipment, status } = req.body;

      let imagePath = room.image;
      if (req.file) {
        // Delete old image if exists
        if (room.image) {
          const oldPath = path.join(__dirname, '..', room.image);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        imagePath = `/uploads/${req.file.filename}`;
      }

      const updated = RoomModel.update(id, {
        name,
        capacity: capacity ? parseInt(capacity) : undefined,
        location,
        equipment,
        image: imagePath,
        status
      });

      return res.json({ success: true, message: 'อัปเดตห้องประชุมสำเร็จ', data: updated });
    } catch (err) {
      console.error('Update room error:', err);
      return res.status(500).json({ success: false, message: 'Failed to update room.' });
    }
  },

  // DELETE /api/rooms/:id  (admin only)
  delete(req, res) {
    try {
      const { id } = req.params;
      const room = RoomModel.findById(id);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Room not found.' });
      }

      // Delete associated image
      if (room.image) {
        const imgPath = path.join(__dirname, '..', room.image);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      }

      RoomModel.delete(id);
      return res.json({ success: true, message: 'ลบห้องประชุมสำเร็จ' });
    } catch (err) {
      console.error('Delete room error:', err);
      return res.status(500).json({ success: false, message: 'Failed to delete room.' });
    }
  },

  // GET /api/rooms/stats  (admin)
  getStats(req, res) {
    try {
      const stats = RoomModel.getStats();
      return res.json({ success: true, data: stats });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
    }
  }
};

module.exports = roomController;
