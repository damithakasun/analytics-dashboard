/**
 * Centralised error-handling middleware.
 *
 * Express recognises a 4-argument middleware as an error handler.
 * Must be registered AFTER all routes.
 */

// ── 404 – route not found ────────────────────────────────────────────────────
function notFound(req, res, _next) {
  res.status(404).json({
    error:   'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    path:    req.originalUrl,
  });
}

// ── General error handler ────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  const isDev = process.env.NODE_ENV !== 'production';

  // Log full error in development; short message in production
  if (isDev) {
    console.error('[ErrorHandler]', err);
  } else {
    console.error('[ErrorHandler]', err.message);
  }

  // MySQL-specific errors
  if (err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({
      error:   'Database Error',
      message: 'Required database table not found. Did you run the migrations?',
    });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(503).json({
      error:   'Service Unavailable',
      message: 'Cannot reach the database. Check DB_HOST / DB_PASSWORD in .env.',
    });
  }

  // Generic fallback
  const status  = err.status || err.statusCode || 500;
  const message = err.expose || isDev ? err.message : 'Internal Server Error';

  res.status(status).json({
    error:   status === 500 ? 'Internal Server Error' : err.name || 'Error',
    message,
    ...(isDev && { stack: err.stack }),
  });
}

module.exports = { notFound, errorHandler };
