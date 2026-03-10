const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/v1/users - Lấy tất cả Users (query username includes)
router.get('/', async (req, res) => {
  try {
    const query = { isDeleted: false };
    
    // Nếu có truyền username query thì tìm kiếm theo includes (chứa chuỗi)
    if (req.query.username) {
      query.username = { $regex: req.query.username, $options: 'i' }; // 'i' for case-insensitive
    }

    const users = await User.find(query).populate('role');
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/v1/users/:id - Lấy User theo ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, isDeleted: false }).populate('role');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/v1/users - Tạo User mới
router.post('/', async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json({ success: true, data: newUser });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/v1/users/:id - Cập nhật User
router.put('/:id', async (req, res) => {
  try {
    const updatedUser = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: updatedUser });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/v1/users/:id - Soft delete User
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, message: 'User soft deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/v1/users/enable - Bật user (status=true)
router.post('/enable', async (req, res) => {
  try {
    const { email, username } = req.body;
    
    if (!email || !username) {
      return res.status(400).json({ success: false, message: 'Email and username are required' });
    }

    const user = await User.findOneAndUpdate(
      { email, username, isDeleted: false },
      { status: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found or invalid credentials' });
    }

    res.status(200).json({ success: true, message: 'User enabled successfully', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/v1/users/disable - Tắt user (status=false)
router.post('/disable', async (req, res) => {
  try {
    const { email, username } = req.body;
    
    if (!email || !username) {
      return res.status(400).json({ success: false, message: 'Email and username are required' });
    }

    const user = await User.findOneAndUpdate(
      { email, username, isDeleted: false },
      { status: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found or invalid credentials' });
    }

    res.status(200).json({ success: true, message: 'User disabled successfully', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
