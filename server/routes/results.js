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
    await awardBadges(userId, wpm, accuracy);

    res.status(201).json(result);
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
    const results = await TestResult.find({ userId }).lean();

    if (!results.length) return res.json(emptyStats());

    const byDiff = { easy: 0, medium: 0, hard: 0, expert: 0 };
    let totalWpm = 0, bestWpm = 0, bestAcc = 0;

    results.forEach(r => {
      byDiff[r.difficulty] = (byDiff[r.difficulty] || 0) + 1;
      totalWpm += r.wpm;
      if (r.wpm > bestWpm) bestWpm = r.wpm;
      if (r.accuracy > bestAcc) bestAcc = r.accuracy;
    });

    // Daily activity map
    const dailyActivity = {};
    results.forEach(r => {
      const day = new Date(r.createdAt).toISOString().slice(0, 10);
      if (!dailyActivity[day]) dailyActivity[day] = { tests: 0, totalWpm: 0, bestWpm: 0 };
      dailyActivity[day].tests++;
      dailyActivity[day].totalWpm += r.wpm;
      if (r.wpm > dailyActivity[day].bestWpm) dailyActivity[day].bestWpm = r.wpm;
    });

    // Streak calculation
    const { currentStreak, longestStreak, totalThisYear } = calcStreaks(dailyActivity);

    res.json({
      total: results.length,
      byDiff,
      avgWpm: Math.round(totalWpm / results.length),
      bestWpm,
      bestAcc,
      dailyActivity,
      currentStreak,
      longestStreak,
      totalThisYear,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Helpers ────────────────────────────────────────────────────────────────
function emptyStats() {
  return {
    total: 0, byDiff: { easy: 0, medium: 0, hard: 0, expert: 0 },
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
  { id: 'first_test', name: 'First Keystroke', description: 'Completed your first test', icon: '🎯', check: (total, best) => total >= 1 },
  { id: 'speed_30', name: '30 WPM Club', description: 'Reached 30 WPM', icon: '⚡', check: (total, best) => best >= 30 },
  { id: 'speed_60', name: '60 WPM Club', description: 'Reached 60 WPM', icon: '🚀', check: (total, best) => best >= 60 },
  { id: 'speed_100', name: 'Century Typist', description: 'Reached 100 WPM', icon: '💎', check: (total, best) => best >= 100 },
  { id: 'speed_150', name: 'Speed Demon', description: 'Reached 150 WPM', icon: '🔥', check: (total, best) => best >= 150 },
  { id: 'tests_10', name: 'Getting Warmed Up', description: 'Completed 10 tests', icon: '🌱', check: (total) => total >= 10 },
  { id: 'tests_50', name: 'Dedicated Typist', description: 'Completed 50 tests', icon: '⭐', check: (total) => total >= 50 },
  { id: 'tests_100', name: 'Century Club', description: 'Completed 100 tests', icon: '🏆', check: (total) => total >= 100 },
];

async function awardBadges(userId, latestWpm, accuracy) {
  try {
    let user = await User.findOne({ userId });
    if (!user) {
      user = await User.create({ userId });
    }
    const total = await TestResult.countDocuments({ userId });
    const best = (await TestResult.findOne({ userId }).sort({ wpm: -1 }).lean())?.wpm || latestWpm;
    const existing = new Set(user.badges.map(b => b.id));
    const newBadges = [];
    for (const def of BADGE_DEFS) {
      if (!existing.has(def.id) && def.check(total, best)) {
        newBadges.push({ id: def.id, name: def.name, description: def.description, icon: def.icon });
      }
    }
    if (newBadges.length) {
      user.badges.push(...newBadges);
      await user.save();
    }
  } catch {}
}

export default router;
