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

export async function fetchNetwork(userId) {
  return apiFetch(`/profile/${userId}/network`);
}

export async function toggleFollow(userId, targetUserId) {
  return apiFetch(`/profile/${userId}/follow`, {
    method: 'POST',
    body: JSON.stringify({ targetUserId }),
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

// ── Auth session helpers ──────────────────────────────────────────────────
const AUTH_TOKEN_KEY = 'typingbooster_auth_token';
const AUTH_USER_KEY = 'typingbooster_auth_user';

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
  if (user) {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    if (user.userId) localStorage.setItem('typingbooster_user_id', user.userId);
  }
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  // Reset to a fresh guest ID so the logged-out session doesn't expose the logged-in profile
  const guestId = 'user_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
  localStorage.setItem('typingbooster_user_id', guestId);
}

async function authRequest(path, body) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) {
      return { error: json?.error || `Request failed (${res.status})` };
    }
    if (json.token && json.user) {
      setAuthSession(json.token, json.user);
    }
    return { user: json.user, token: json.token };
  } catch {
    return { error: 'Cannot reach server. Make sure the backend is running on port 4000.' };
  }
}

export async function signupUser({ displayName, username, email, password }) {
  const guestUserId = localStorage.getItem('typingbooster_user_id');
  return authRequest('/auth/signup', { displayName, username, email, password, guestUserId });
}

export async function loginUser({ email, password }) {
  return authRequest('/auth/login', { email, password });
}

export async function fetchCurrentUser() {
  const token = getAuthToken();
  if (!token) return null;
  const data = await apiFetch('/auth/me', {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (data?.user) {
    setAuthSession(token, data.user);
    return data.user;
  }
  return null;
}
