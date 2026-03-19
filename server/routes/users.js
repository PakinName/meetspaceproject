const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/',     authenticate, requireAdmin, userController.getAll);
router.get('/:id',  authenticate, userController.getById);
router.put('/:id',  authenticate, userController.update);

module.exports = router;
