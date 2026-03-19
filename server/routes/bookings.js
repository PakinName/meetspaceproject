const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/stats', authenticate, requireAdmin, bookingController.getStats);
router.get('/today', authenticate, requireAdmin, bookingController.getToday);
router.get('/',      authenticate, bookingController.getAll);
router.get('/:id',   authenticate, bookingController.getById);
router.post('/',     authenticate, bookingController.create);
router.delete('/:id',authenticate, bookingController.cancel);

module.exports = router;
