const express = require('express');
const { query } = require('../config/db');
const { cacheMiddleware } = require('../config/cache');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// SQL Queries
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Daily revenue for the last 30 calendar days.
 *
 * Uses the index on `created_at`.  DATE() is applied only on the filtered
 * rows (after range predicate) so the index is still effective.
 */
const DAILY_REVENUE_SQL = `
  SELECT
    DATE(created_at)         AS day,
    ROUND(SUM(quantity * price), 2) AS revenue
  FROM transactions
  WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
  GROUP BY DATE(created_at)
  ORDER BY day ASC
`;

/**
 * Top 5 products by total revenue, all time.
 *
 * Uses the index on `product_id` and the products PK.
 * The JOIN is on an indexed column so it runs as a nested-loop index join.
 */
const TOP_PRODUCTS_SQL = `
  SELECT
    p.name,
    ROUND(SUM(t.quantity * t.price), 2) AS total_revenue
  FROM transactions t
  INNER JOIN products p ON p.id = t.product_id
  GROUP BY t.product_id, p.name
  ORDER BY total_revenue DESC
  LIMIT 5
`;

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/analytics
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  '/analytics',
  cacheMiddleware('analytics'),
  async (_req, res, next) => {
    try {
      const t0 = Date.now();

      // Run both queries in parallel – they touch the same table but different
      // indexes, so there is no lock contention on a read-only workload.
      const [[dailyRevenue], [topProducts]] = await Promise.all([
        query(DAILY_REVENUE_SQL),
        query(TOP_PRODUCTS_SQL),
      ]);

      const elapsed = Date.now() - t0;

      // Normalise date to a plain YYYY-MM-DD string regardless of TZ
      const formattedDailyRevenue = dailyRevenue.map((row) => ({
        day: row.day instanceof Date
          ? row.day.toISOString().slice(0, 10)
          : String(row.day),
        revenue: Number(row.revenue),
      }));

      const formattedTopProducts = topProducts.map((row) => ({
        name:          row.name,
        total_revenue: Number(row.total_revenue),
      }));

      res.setHeader('X-Query-Time-Ms', elapsed);

      res.json({
        dailyRevenue: formattedDailyRevenue,
        topProducts:  formattedTopProducts,
        meta: {
          queryTimeMs: elapsed,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/health
// ─────────────────────────────────────────────────────────────────────────────
router.get('/health', async (_req, res, next) => {
  try {
    const { testConnection } = require('../config/db');
    const { stats } = require('../config/cache');
    const version = await testConnection();
    res.json({
      status:   'ok',
      database: { connected: true, version },
      cache:    stats(),
      uptime:   process.uptime(),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
