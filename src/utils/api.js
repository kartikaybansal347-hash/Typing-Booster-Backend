// API client for the TypingBooster backend
const BASE = 'http://localhost:4000/api';

// ── userId: persistent anonymous ID stored in localStorage ────────────────
export function getOrCreateUserId() {
  let id = localStorage.getItem('typingbooster_user_id');
  if (!id) {
    id = 'user_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
    localStorage.setItem('typingbooster_user_id', id);
  }
  return id;
}

// ── Generic fetch wrapper ─────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API]', path, err.message);
    return null;
  }
}

// ── Profile ───────────────────────────────────────────────────────────────
export async function fetchProfile(userId) {
  return apiFetch(`/profile/${userId}`);
}

export async function updateProfile(userId, data) {
  return apiFetch(`/profile/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

let pendingSavePromise = null;

// ── Results ───────────────────────────────────────────────────────────────
export async function saveResult(data) {
  const userId = getOrCreateUserId();
  const promise = apiFetch('/results', {
    method: 'POST',
    body: JSON.stringify({ userId, ...data }),
  }).finally(() => {
    if (pendingSavePromise === promise) pendingSavePromise = null;
  });
  pendingSavePromise = promise;
  return promise;
}

export async function fetchResults(userId, limit = 50) {
  if (pendingSavePromise) await pendingSavePromise;
  return apiFetch(`/results/${userId}?limit=${limit}`);
}

export async function fetchStats(userId) {
  if (pendingSavePromise) await pendingSavePromise;
  return apiFetch(`/results/${userId}/stats`);
}

export async function checkHealth() {
  return apiFetch('/health');
}
