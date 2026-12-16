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

// ── GET /api/profile/:userId/network ───────────────────────────────────────
router.get('/:userId/network', async (req, res) => {
  try {
    const { userId } = req.params;
    const me = await User.findOne({ userId }).lean();
    if (!me) return res.status(404).json({ error: 'User not found' });

    const followingIds = me.followingIds || [];
    const followerIds = me.followerIds || [];

    const [following, followers, suggestions] = await Promise.all([
      User.find({ userId: { $in: followingIds } })
        .select('userId displayName username avatarColor followers following')
        .lean(),
      User.find({ userId: { $in: followerIds } })
        .select('userId displayName username avatarColor followers following')
        .lean(),
      User.find({ userId: { $ne: userId, $nin: followingIds } })
        .select('userId displayName username avatarColor followers following')
        .sort({ updatedAt: -1 })
        .limit(20)
        .lean(),
    ]);

    res.json({ following, followers, suggestions, followingIds });
  } catch (err) {
    console.error('GET /profile/network error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/profile/:userId/follow ───────────────────────────────────────
router.post('/:userId/follow', async (req, res) => {
  try {
    const { userId } = req.params;
    const { targetUserId } = req.body;
    if (!targetUserId || targetUserId === userId) {
      return res.status(400).json({ error: 'Invalid targetUserId' });
    }

    const [me, target] = await Promise.all([
      User.findOne({ userId }),
      User.findOne({ userId: targetUserId }),
    ]);
    if (!me || !target) {
      return res.status(404).json({ error: 'User not found' });
    }

    const alreadyFollowing = (me.followingIds || []).includes(targetUserId);

    if (alreadyFollowing) {
      me.followingIds = me.followingIds.filter(id => id !== targetUserId);
      target.followerIds = (target.followerIds || []).filter(id => id !== userId);
    } else {
      me.followingIds = [...new Set([...(me.followingIds || []), targetUserId])];
      target.followerIds = [...new Set([...(target.followerIds || []), userId])];
    }

    me.following = me.followingIds.length;
    target.followers = target.followerIds.length;

    await Promise.all([me.save(), target.save()]);

    res.json({
      isFollowing: !alreadyFollowing,
      following: me.following,
      followingIds: me.followingIds,
      targetFollowers: target.followers,
    });
  } catch (err) {
    console.error('POST /profile/follow error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
