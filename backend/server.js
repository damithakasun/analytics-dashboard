require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const { testConnection } = require('./config/db');
const analyticsRouter    = require('./routes/analytics');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app  = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// ── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3001')
  .split(',')
  .map((s) => s.trim());

app.use(cors({
  origin: (origin, cb) => {
    // Allow server-to-server or same-origin requests (no Origin header)
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return cb(null, true);
    }
    cb(new Error(`CORS: origin '${origin}' not allowed`));
  },
  methods:          ['GET', 'HEAD', 'OPTIONS'],
  allowedHeaders:   ['Content-Type', 'Authorization'],
  exposedHeaders:   ['X-Cache', 'X-Query-Time-Ms'],
  credentials:      true,
  optionsSuccessStatus: 204,
}));

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Request logger (dev) ──────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api', analyticsRouter);

// ── 404 / Error handlers ──────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  try {
    const version = await testConnection();
    console.log(`✔  MySQL connected  (${version})`);
  } catch (err) {
    console.error('✗  MySQL connection failed:', err.message);
    console.error('   Make sure DB is running and .env is configured.');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀  API server listening on http://localhost:${PORT}`);
    console.log(`    GET http://localhost:${PORT}/api/analytics`);
    console.log(`    GET http://localhost:${PORT}/api/health`);
  });
}

start();

module.exports = app; // export for testing
