const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3306', 10),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'analytics_db',

  // Pool settings tuned for analytics workload
  connectionLimit:    20,
  queueLimit:         0,
  waitForConnections: true,
  idleTimeout:        60000,
  enableKeepAlive:    true,
  keepAliveInitialDelay: 0,

  // Use BigInt as strings to avoid precision loss
  supportBigNumbers:     true,
  bigNumberStrings:      false,
  dateStrings:           false,
  timezone:              '+00:00',
});

/**
 * Execute a single query using a pooled connection.
 * Always returns [rows, fields].
 */
async function query(sql, params = []) {
  const [rows, fields] = await pool.execute(sql, params);
  return [rows, fields];
}

/**
 * Verify the pool can reach the database and return the version string.
 */
async function testConnection() {
  const [[{ version }]] = await pool.execute('SELECT VERSION() AS version');
  return version;
}

module.exports = { pool, query, testConnection };
