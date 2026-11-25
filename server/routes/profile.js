import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// ── GET /api/profile/:userId ───────────────────────────────────────────────
router.get('/:userId', async (req, res) => {
  try {
    let user = await User.findOne({ userId: req.params.userId }).lean();
    if (!user) {
      // Auto-create profile on first visit
      user = await User.create({ userId: req.params.userId });
      user = user.toObject();
    }
    res.json(user);
  } catch (err) {
    console.error('GET /profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── PUT /api/profile/:userId ───────────────────────────────────────────────
router.put('/:userId', async (req, res) => {
  try {
    const { displayName, username, avatarColor } = req.body;
    const user = await User.findOneAndUpdate(
      { userId: req.params.userId },
      { $set: { displayName, username, avatarColor, updatedAt: new Date() } },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    res.json(user);
  } catch (err) {
    console.error('PUT /profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
