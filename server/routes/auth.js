import express from 'express';
import crypto from 'crypto';
import { promisify } from 'node:util';
import User from '../models/User.js';

const router = express.Router();
const scryptAsync = promisify(crypto.scrypt);

const TOKEN_SECRET = process.env.JWT_SECRET || 'typingbooster_dev_secret_change_me';

// ── Password hashing (async scrypt) ────────────────────────────────────────
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const derived = await scryptAsync(password, salt, 64);
  const hashBuf = Buffer.from(hash, 'hex');
  if (derived.length !== hashBuf.length) return false;
  return crypto.timingSafeEqual(derived, hashBuf);
}

// ── Lightweight HMAC-SHA256 token ──────────────────────────────────────────
function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.passwordHash;
  return obj;
}

// ── POST /api/auth/signup ──────────────────────────────────────────────────
router.post('/signup', async (req, res) => {
  try {
    const { displayName, username, email, password, guestUserId } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: cleanEmail }).lean();
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await hashPassword(password);
    let user = null;

    // Upgrade guest profile if it exists and has no email yet
    if (guestUserId) {
      const guest = await User.findOne({ userId: guestUserId, email: { $exists: false } });
      if (guest) {
        guest.email = cleanEmail;
        guest.passwordHash = passwordHash;
        guest.displayName = displayName.trim().slice(0, 32);
        if (username) guest.username = username.trim().slice(0, 24);
        user = await guest.save();
      }
    }

    if (!user) {
      const userId = 'user_' + crypto.randomBytes(6).toString('hex');
      user = await User.create({
        userId,
        email: cleanEmail,
        passwordHash,
        displayName: displayName.trim().slice(0, 32),
        username: (username || '').trim().slice(0, 24),
      });
    }

    const token = signToken({ userId: user.userId, email: user.email });
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('POST /auth/signup error:', err);
    res.status(500).json({ error: 'Server error during signup.' });
  }
});

// ── POST /api/auth/login ───────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({ userId: user.userId, email: user.email });
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('POST /auth/login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const payload = verifyToken(token);
    if (!payload?.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await User.findOne({ userId: payload.userId }).lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('GET /auth/me error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
