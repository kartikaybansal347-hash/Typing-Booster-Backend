/**
 * Utility functions for WPM, Accuracy, and LocalStorage management
 */

// 5 characters = 1 word standard convention
export const CHARS_PER_WORD = 5;

/**
 * Calculate Gross WPM: (all keystrokes / 5) / (minutes)
 */
export function calculateGrossWPM(totalTypedChars, elapsedSeconds) {
  if (elapsedSeconds <= 0 || totalTypedChars <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  const words = totalTypedChars / CHARS_PER_WORD;
  return Math.max(0, Math.round(words / minutes));
}

/**
 * Calculate Net WPM: (correct characters / 5) / (minutes)
 */
export function calculateNetWPM(correctChars, elapsedSeconds) {
  if (elapsedSeconds <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  const words = correctChars / CHARS_PER_WORD;
  return Math.max(0, Math.round(words / minutes));
}

/**
 * Calculate Accuracy %: (correctChars / totalTypedChars) * 100
 */
export function calculateAccuracy(correctChars, totalTypedChars) {
  if (totalTypedChars <= 0) return 100;
  const acc = (correctChars / totalTypedChars) * 100;
  return Math.min(100, Math.max(0, Math.round(acc * 10) / 10));
}

/**
 * Calculate typing consistency percentage based on WPM history standard deviation
 */
export function calculateConsistency(wpmHistory) {
  if (!wpmHistory || wpmHistory.length < 2) return 100;
  const valid = wpmHistory.filter(w => typeof w === 'number' && !isNaN(w));
  if (valid.length < 2) return 100;

  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  if (mean === 0) return 100;

  const variance = valid.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / valid.length;
  const stdDev = Math.sqrt(variance);

  // Coefficient of variation: lower is more consistent
  const cv = (stdDev / mean) * 100;
  const consistency = Math.max(0, Math.min(100, Math.round(100 - cv)));
  return consistency;
}

const PB_STORAGE_PREFIX = "typeflow_pb_";
const TESTS_COUNT_KEY = "typeflow_total_tests";

export function getPersonalBest(duration, difficulty = 'medium', language = 'en') {
  try {
    // 1. Check language + difficulty + duration
    const langKey = `${PB_STORAGE_PREFIX}${language}_${difficulty}_${duration}`;
    const langSaved = localStorage.getItem(langKey);
    if (langSaved) return parseInt(langSaved, 10);

    // 2. Check difficulty + duration
    const diffKey = `${PB_STORAGE_PREFIX}${difficulty}_${duration}`;
    const diffSaved = localStorage.getItem(diffKey);
    if (diffSaved) return parseInt(diffSaved, 10);

    // 3. Fallback to legacy duration-only key
    const legacySaved = localStorage.getItem(`${PB_STORAGE_PREFIX}${duration}`);
    return legacySaved ? parseInt(legacySaved, 10) : 0;
  } catch (err) {
    console.warn("Could not access localStorage:", err);
    return 0;
  }
}

export function savePersonalBest(duration, wpm, difficulty = 'medium', language = 'en') {
  try {
    const langKey = `${PB_STORAGE_PREFIX}${language}_${difficulty}_${duration}`;
    const diffKey = `${PB_STORAGE_PREFIX}${difficulty}_${duration}`;
    const legacyKey = `${PB_STORAGE_PREFIX}${duration}`;

    const currentPB = getPersonalBest(duration, difficulty, language);
    const legacyPB = parseInt(localStorage.getItem(legacyKey) || '0', 10);

    // Increment completed test count
    const totalTests = parseInt(localStorage.getItem(TESTS_COUNT_KEY) || '0', 10) + 1;
    localStorage.setItem(TESTS_COUNT_KEY, totalTests.toString());

    if (wpm > legacyPB) {
      localStorage.setItem(legacyKey, wpm.toString());
    }

    if (wpm > (parseInt(localStorage.getItem(diffKey) || '0', 10))) {
      localStorage.setItem(diffKey, wpm.toString());
    }

    if (wpm > currentPB) {
      localStorage.setItem(langKey, wpm.toString());
      return { isNewBest: true, previousBest: currentPB, newBest: wpm };
    }
    return { isNewBest: false, previousBest: currentPB, newBest: currentPB };
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
    return { isNewBest: false, previousBest: 0, newBest: wpm };
  }
}

export function getTotalTestsCompleted() {
  try {
    return parseInt(localStorage.getItem(TESTS_COUNT_KEY) || '0', 10);
  } catch {
    return 0;
  }
}

export function clearUserLocalStats() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PB_STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(TESTS_COUNT_KEY);
    localStorage.removeItem('typingbooster_daily_activity');
  } catch {}
}

export function getOverallBestWpm(language = 'en') {
  try {
    let maxWpm = 0;
    const durations = [15, 30, 60, 120];
    const difficulties = ['easy', 'medium', 'hard', 'expert'];

    durations.forEach(d => {
      const leg = parseInt(localStorage.getItem(`${PB_STORAGE_PREFIX}${d}`) || '0', 10);
      if (leg > maxWpm) maxWpm = leg;
      difficulties.forEach(diff => {
        const valDiff = parseInt(localStorage.getItem(`${PB_STORAGE_PREFIX}${diff}_${d}`) || '0', 10);
        if (valDiff > maxWpm) maxWpm = valDiff;
        const valLang = parseInt(localStorage.getItem(`${PB_STORAGE_PREFIX}${language}_${diff}_${d}`) || '0', 10);
        if (valLang > maxWpm) maxWpm = valLang;
      });
    });
    return maxWpm;
  } catch {
    return 0;
  }
}


// ─── Daily Activity Tracking ─────────────────────────────────────────────────
const DAILY_ACTIVITY_KEY = 'typingbooster_daily_activity';

export function toLocalDateKey(date = new Date()) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function recordDailyActivity(wpm) {
  try {
    const today = toLocalDateKey(new Date());
    const data = JSON.parse(localStorage.getItem(DAILY_ACTIVITY_KEY) || '{}');
    if (!data[today]) data[today] = { tests: 0, totalWpm: 0, bestWpm: 0 };
    data[today].tests += 1;
    data[today].totalWpm += wpm;
    if (wpm > data[today].bestWpm) data[today].bestWpm = wpm;
    localStorage.setItem(DAILY_ACTIVITY_KEY, JSON.stringify(data));
  } catch { }
}

export function getDailyActivity() {
  try {
    return JSON.parse(localStorage.getItem(DAILY_ACTIVITY_KEY) || '{}');
  } catch { return {}; }
}

export function getActivityStreaks(data) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yearAgo = new Date(today);
  yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  const yearAgoKey = toLocalDateKey(yearAgo);

  let totalThisYear = 0;
  Object.entries(data).forEach(([date, d]) => {
    if (date >= yearAgoKey) totalThisYear += d.tests;
  });

  let currentStreak = 0, longestStreak = 0, run = 0;
  for (let i = 0; i < 366; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toLocalDateKey(d);
    if (data[key]?.tests > 0) {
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
