import express from 'express';
import TestResult from '../models/TestResult.js';
import User from '../models/User.js';

const router = express.Router();

// ── POST /api/results  — save a completed test ─────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { userId, wpm, grossWpm, accuracy, errorCount, consistency, duration, difficulty, language } = req.body;
    if (!userId || wpm == null || accuracy == null || !duration) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await TestResult.create({ userId, wpm, grossWpm, accuracy, errorCount, consistency, duration, difficulty, language });

    // Check & award badges
    const newBadges = await awardBadges(userId, wpm, accuracy);

    res.status(201).json({ result, newBadges });
  } catch (err) {
    console.error('POST /results error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/results/:userId  — full history ───────────────────────────────
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const results = await TestResult.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/results/:userId/stats  — aggregated stats ────────────────────
router.get('/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const [agg] = await TestResult.aggregate([
      { $match: { userId } },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                avgWpm: { $avg: '$wpm' },
                bestWpm: { $max: '$wpm' },
                bestAcc: { $max: '$accuracy' },
              },
            },
          ],
          byDiff: [
            { $group: { _id: '$difficulty', count: { $sum: 1 } } },
          ],
          byMode: [
            {
              $group: {
                _id: {
                  language: '$language',
                  difficulty: '$difficulty',
                  duration: '$duration',
                },
                bestWpm: { $max: '$wpm' },
              },
            },
          ],
          daily: [
            {
              $group: {
                _id: {
                  $ifNull: [
                    '$localDate',
                    { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                  ],
                },
                tests: { $sum: 1 },
                totalWpm: { $sum: '$wpm' },
                bestWpm: { $max: '$wpm' },
              },
            },
          ],
        },
      },
    ]);

    const summary = agg?.summary?.[0];
    if (!summary) return res.json(emptyStats());

    const byDiff = { easy: 0, medium: 0, hard: 0, expert: 0 };
    for (const d of agg.byDiff) {
      if (d._id && d._id in byDiff) byDiff[d._id] = d.count;
    }

    const bestByMode = {};
    for (const m of agg.byMode || []) {
      const lang = m._id?.language || 'en';
      const diff = m._id?.difficulty || 'medium';
      const dur = m._id?.duration;
      if (dur != null) {
        bestByMode[`${lang}_${diff}_${dur}`] = m.bestWpm || 0;
      }
    }

    const dailyActivity = {};
    for (const day of agg.daily) {
      if (day._id) {
        dailyActivity[day._id] = {
          tests: day.tests,
          totalWpm: day.totalWpm,
          bestWpm: day.bestWpm,
        };
      }
    }

    // Streak calculation
    const { currentStreak, longestStreak, totalThisYear } = calcStreaks(dailyActivity);

    res.json({
      total: summary.total,
      byDiff,
      bestByMode,
      avgWpm: Math.round(summary.avgWpm || 0),
      bestWpm: summary.bestWpm || 0,
      bestAcc: summary.bestAcc || 0,
      dailyActivity,
      currentStreak,
      longestStreak,
      totalThisYear,
    });
  } catch (err) {
    console.error('GET /results/stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Helpers ────────────────────────────────────────────────────────────────
function emptyStats() {
  return {
    total: 0, byDiff: { easy: 0, medium: 0, hard: 0, expert: 0 }, bestByMode: {},
    avgWpm: 0, bestWpm: 0, bestAcc: 0, dailyActivity: {},
    currentStreak: 0, longestStreak: 0, totalThisYear: 0
  };
}

function calcStreaks(dailyActivity) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const yearAgo = new Date(today); yearAgo.setFullYear(yearAgo.getFullYear() - 1);

  let totalThisYear = 0;
  Object.entries(dailyActivity).forEach(([date, d]) => {
    if (new Date(date) >= yearAgo) totalThisYear += d.tests;
  });

  let currentStreak = 0, longestStreak = 0, run = 0;
  for (let i = 0; i < 366; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (dailyActivity[key]?.tests > 0) {
      run++;
      if (i === 0 || currentStreak > 0) currentStreak = run;
    } else {
      if (i === 0) currentStreak = 0;
      if (run > longestStreak) longestStreak = run;
      run = 0;
    }
  }
  if (run > longestStreak) longestStreak = run;
  return { currentStreak, longestStreak, totalThisYear };
}

// Badge definitions
const BADGE_DEFS = [
  { id: 'first_test', name: 'First Step', description: 'Complete your first typing test', icon: '🎯', check: ({ total }) => total >= 1 },
  { id: 'wpm_40', name: '40 WPM', description: 'Reach 40 WPM in any test', icon: '⚡', check: ({ bestWpm }) => bestWpm >= 40 },
  { id: 'wpm_50', name: '50 WPM', description: 'Reach 50 WPM in any test', icon: '🔥', check: ({ bestWpm }) => bestWpm >= 50 },
  { id: 'wpm_60', name: '60 WPM', description: 'Reach 60 WPM in any test', icon: '🚀', check: ({ bestWpm }) => bestWpm >= 60 },
  { id: 'wpm_80', name: '80 WPM', description: 'Reach 80 WPM in any test', icon: '💨', check: ({ bestWpm }) => bestWpm >= 80 },
  { id: 'wpm_100', name: '100 WPM', description: 'Reach 100 WPM in any test', icon: '💎', check: ({ bestWpm }) => bestWpm >= 100 },
  { id: 'typing_master', name: 'Typing Master', description: 'Reach 120+ WPM with 95%+ accuracy', icon: '👑', check: ({ masterCount }) => masterCount >= 1 },
  { id: 'acc_98', name: '98% Accuracy', description: 'Finish a test with 98%+ accuracy', icon: '🏹', check: ({ bestAcc }) => bestAcc >= 98 },
  { id: 'acc_100', name: '100% Accuracy', description: 'Finish a test with 100% accuracy', icon: '💯', check: ({ bestAcc }) => bestAcc >= 100 },
  { id: 'expert_master', name: 'Expert Master', description: 'Complete an Expert difficulty test', icon: '🛡️', check: ({ expertCount }) => expertCount >= 1 },
  { id: 'hindi_master', name: 'Hindi Master', description: 'Complete a typing test in Hindi', icon: '🇮🇳', check: ({ hindiCount }) => hindiCount >= 1 },
  { id: 'tests_50', name: '50 Tests Master', description: 'Complete 50 typing tests', icon: '🏆', check: ({ total }) => total >= 50 },
];

async function awardBadges(userId, latestWpm, accuracy) {
  try {
    let user = await User.findOne({ userId });
    if (!user) {
      user = await User.create({ userId });
    }
    const [stats] = await TestResult.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          bestWpm: { $max: '$wpm' },
          bestAcc: { $max: '$accuracy' },
          masterCount: {
            $sum: {
              $cond: [
                { $and: [{ $gte: ['$wpm', 120] }, { $gte: ['$accuracy', 95] }] },
                1,
                0,
              ],
            },
          },
          expertCount: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'expert'] }, 1, 0] },
          },
          hindiCount: {
            $sum: { $cond: [{ $eq: ['$language', 'hi'] }, 1, 0] },
          },
        },
      },
    ]);

    const ctx = {
      total: stats?.total || 1,
      bestWpm: Math.max(stats?.bestWpm || 0, latestWpm || 0),
      bestAcc: Math.max(stats?.bestAcc || 0, accuracy || 0),
      masterCount: (stats?.masterCount || 0) + (latestWpm >= 120 && accuracy >= 95 ? 1 : 0),
      expertCount: stats?.expertCount || 0,
      hindiCount: stats?.hindiCount || 0,
    };

    const existing = new Set(user.badges.map(b => b.id));
    const newBadges = [];
    for (const def of BADGE_DEFS) {
      if (!existing.has(def.id) && def.check(ctx)) {
        newBadges.push({ id: def.id, name: def.name, description: def.description, icon: def.icon });
      }
    }
    if (newBadges.length) {
      user.badges.push(...newBadges);
      await user.save();
    }
    return newBadges;
  } catch {
    return [];
  }
}

export default router;
