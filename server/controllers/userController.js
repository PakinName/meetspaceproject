const UserModel = require('../models/userModel');

const userController = {
  // GET /api/users  (admin only)
  getAll(req, res) {
    try {
      const users = UserModel.findAll();
      return res.json({ success: true, data: users });
    } catch (err) {
      console.error('Get users error:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch users.' });
    }
  },

  // GET /api/users/:id
  getById(req, res) {
    try {
      const user = UserModel.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }
      // Non-admins can only view their own profile
      if (req.user.role !== 'admin' && req.user.id !== user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      return res.json({ success: true, data: user });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch user.' });
    }
  },

  // PUT /api/users/:id
  update(req, res) {
    try {
      const { id } = req.params;
      const user = UserModel.findById(id);

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }
      // Non-admins can only update their own profile
      if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }

      const { name, email, department, role } = req.body;
      // Only admins can change roles
      const updatedRole = req.user.role === 'admin' ? role : undefined;

      const updated = UserModel.update(id, { name, email, department, role: updatedRole });
      return res.json({ success: true, message: 'User updated.', data: updated });
    } catch (err) {
      console.error('Update user error:', err);
      return res.status(500).json({ success: false, message: 'Failed to update user.' });
    }
  }
};

module.exports = userController;
