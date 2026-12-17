import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import profileRouter from './routes/profile.js';
import resultsRouter from './routes/results.js';
import authRouter from './routes/auth.js';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/typingbooster';

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
    if (/\.vercel\.app$/.test(origin) || /\.up\.railway\.app$/.test(origin)) return cb(null, true);
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) return cb(null, true);
    return cb(null, true);
  },
}));
app.use(express.json());

// ── Cached MongoDB connection (works for both local & Vercel serverless) ───
let connectPromise = null;
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    connectPromise = mongoose.connect(MONGO_URI).catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  await connectPromise;
}

app.use(async (req, res, next) => {
  if (req.path === '/' || req.path === '/api/health') return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// ── Routes ─────────────────────────────────────────────────────────────────
app.get('/', (_req, res) => res.json({ status: 'ok', message: 'TypingBooster API is running', health: '/api/health' }));
app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/results', resultsRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ── Local dev server (skipped on Vercel serverless) ────────────────────────
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log('✅ MongoDB Atlas connected successfully!');
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('❌ MongoDB connection failed:', err.message);
      process.exit(1);
    });
}

export default app;
