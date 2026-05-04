const NodeCache = require('node-cache');
require('dotenv').config();

const TTL = parseInt(process.env.CACHE_TTL || '300', 10); // seconds (default 5 min)

const cache = new NodeCache({
  stdTTL:      TTL,
  checkperiod: Math.ceil(TTL * 0.2),  // GC every 20% of TTL
  useClones:   false,                  // skip deep-clone for speed
});

/**
 * Middleware factory – caches the JSON response for a given route key.
 * Key may be a static string or a function: (req) => string.
 *
 * Usage:
 *   router.get('/api/analytics', cacheMiddleware('analytics'), handler);
 */
function cacheMiddleware(keyOrFn, ttl) {
  return (req, res, next) => {
    const key = typeof keyOrFn === 'function' ? keyOrFn(req) : keyOrFn;
    const cached = cache.get(key);
    if (cached !== undefined) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cached);
    }

    // Patch res.json so we can intercept and store the response
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) {
        cache.set(key, body, ttl || TTL);
      }
      res.setHeader('X-Cache', 'MISS');
      return originalJson(body);
    };

    next();
  };
}

/**
 * Manually invalidate one or all cache entries.
 */
function invalidate(key) {
  if (key) {
    cache.del(key);
  } else {
    cache.flushAll();
  }
}

/**
 * Return raw cache stats for a /health or admin endpoint.
 */
function stats() {
  return cache.getStats();
}

module.exports = { cacheMiddleware, invalidate, stats };
