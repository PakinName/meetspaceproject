const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const roomController = require('../controllers/roomController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// ─── Multer Setup ─────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `room-${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter(req, file, cb) {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files are allowed.'));
  }
});

// ─── Routes ───────────────────────────────────────────────────────────────────
router.get('/stats', authenticate, requireAdmin, roomController.getStats);
router.get('/',      authenticate, roomController.getAll);
router.get('/:id',   authenticate, roomController.getById);
router.post('/',     authenticate, requireAdmin, upload.single('image'), roomController.create);
router.put('/:id',   authenticate, requireAdmin, upload.single('image'), roomController.update);
router.delete('/:id',authenticate, requireAdmin, roomController.delete);

module.exports = router;
