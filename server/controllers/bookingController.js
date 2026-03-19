const BookingModel = require('../models/bookingModel');
const RoomModel = require('../models/roomModel');

const bookingController = {
  // GET /api/bookings
  getAll(req, res) {
    try {
      let bookings;
      if (req.user.role === 'admin') {
        bookings = BookingModel.findAll();
      } else {
        bookings = BookingModel.findByUserId(req.user.id);
      }
      return res.json({ success: true, data: bookings });
    } catch (err) {
      console.error('Get bookings error:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch bookings.' });
    }
  },

  // GET /api/bookings/today  (admin)
  getToday(req, res) {
    try {
      const bookings = BookingModel.findTodayBookings();
      return res.json({ success: true, data: bookings });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch today\'s bookings.' });
    }
  },

  // GET /api/bookings/stats  (admin)
  getStats(req, res) {
    try {
      const stats = BookingModel.getStats();
      const monthly = BookingModel.getMonthlyStats();
      const roomStats = RoomModel.getStats();
      return res.json({
        success: true,
        data: { bookings: stats, rooms: roomStats, monthly }
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
    }
  },

  // GET /api/bookings/:id
  getById(req, res) {
    try {
      const booking = BookingModel.findById(req.params.id);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found.' });
      }
      if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      return res.json({ success: true, data: booking });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch booking.' });
    }
  },

  // POST /api/bookings
  create(req, res) {
    try {
      const { room_id, title, description, date, start_time, end_time } = req.body;

      // ── Validation ──────────────────────────────────────────────────────────
      if (!room_id || !title || !date || !start_time || !end_time) {
        return res.status(400).json({
          success: false,
          message: 'กรุณากรอกข้อมูลให้ครบ: ห้อง ชื่อ วันที่ เวลาเริ่ม และเวลาสิ้นสุด'
        });
      }

      // Time logic
      if (start_time >= end_time) {
        return res.status(400).json({
          success: false,
          message: 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่ม'
        });
      }

      // Date validation — no past bookings
      const today = new Date().toISOString().split('T')[0];
      if (date < today) {
        return res.status(400).json({ success: false, message: 'ไม่สามารถจองวันที่ผ่านมาแล้วได้' });
      }

      // Room exists?
      const room = RoomModel.findById(room_id);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Room not found.' });
      }
      if (room.status !== 'available') {
        return res.status(400).json({ success: false, message: 'ห้องนี้ไม่พร้อมสำหรับการจอง' });
      }

      // Conflict check
      const conflict = BookingModel.checkConflict(room_id, date, start_time, end_time);
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: 'ห้องนี้ถูกจองในช่วงเวลาดังกล่าวแล้ว กรุณาเลือกเวลาอื่น'
        });
      }

      const booking = BookingModel.create({
        user_id: req.user.id,
        room_id,
        title,
        description,
        date,
        start_time,
        end_time
      });

      return res.status(201).json({
        success: true,
        message: 'จองห้องประชุมสำเร็จ',
        data: booking
      });
    } catch (err) {
      console.error('Create booking error:', err);
      return res.status(500).json({ success: false, message: 'Failed to create booking.' });
    }
  },

  // DELETE /api/bookings/:id  (cancel)
  cancel(req, res) {
    try {
      const booking = BookingModel.findById(req.params.id);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found.' });
      }
      if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      if (booking.status === 'cancelled') {
        return res.status(400).json({ success: false, message: 'การจองนี้ถูกยกเลิกแล้ว' });
      }

      const updated = BookingModel.cancel(req.params.id);
      return res.json({ success: true, message: 'ยกเลิกการจองสำเร็จ', data: updated });
    } catch (err) {
      console.error('Cancel booking error:', err);
      return res.status(500).json({ success: false, message: 'Failed to cancel booking.' });
    }
  }
};

module.exports = bookingController;
