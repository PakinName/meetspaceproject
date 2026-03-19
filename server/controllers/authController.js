const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');

const authController = {
  // POST /api/auth/register
  async register(req, res) {
    try {
      const { name, email, password, department } = req.body;

      // Validate required fields
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'กรุณากรอกชื่อ อีเมล และรหัสผ่าน'
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
        });
      }

      // Check for duplicate email
      const existing = UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'อีเมลนี้มีผู้ใช้งานแล้ว'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = UserModel.create({
        name,
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: 'user',
        department: department || null
      });

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return res.status(201).json({
        success: true,
        message: 'สมัครสมาชิกสำเร็จ',
        data: { user, token }
      });
    } catch (err) {
      console.error('Register error:', err);
      return res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
  },

  // POST /api/auth/login
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'กรุณากรอกอีเมลและรหัสผ่าน'
        });
      }

      // Find user
      const user = UserModel.findByEmail(email.toLowerCase().trim());
      if (!user) {
        return res.status(401).json({ success: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
      }

      // Verify password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
      }

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      const { password: _, ...userWithoutPassword } = user;

      return res.json({
        success: true,
        message: 'เข้าสู่ระบบสำเร็จ',
        data: { user: userWithoutPassword, token }
      });
    } catch (err) {
      console.error('Login error:', err);
      return res.status(500).json({ success: false, message: 'Server error during login.' });
    }
  }
};

module.exports = authController;
