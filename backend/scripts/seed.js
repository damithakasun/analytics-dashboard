/**
 * seed.js – Create schema and populate 100 000 transactions.
 *
 * Run with:  npm run seed
 *
 * Strategy for speed:
 *  • Temporarily disable FK checks and unique-key maintenance
 *  • Insert in batches of 1 000 rows using multi-row INSERT syntax
 *  • Build value strings in JS (zero ORM overhead)
 *  • Re-enable checks after bulk load
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

// ── Config ───────────────────────────────────────────────────────────────────
const DB_CONFIG = {
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3306', 10),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'analytics_db',
  multipleStatements: true,
};

const NUM_PRODUCTS    = 50;
const NUM_TRANSACTIONS = 100_000;
const BATCH_SIZE       = 1_000;
const SIX_MONTHS_MS    = 6 * 30 * 24 * 60 * 60 * 1000;

// ── Helpers ──────────────────────────────────────────────────────────────────
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function randDate() {
  const now  = Date.now();
  const past = now - SIX_MONTHS_MS;
  const ts   = past + Math.random() * (now - past);
  return new Date(ts).toISOString().slice(0, 19).replace('T', ' ');
}

// ── DDL ──────────────────────────────────────────────────────────────────────
const DDL = `
  CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\`
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

  USE \`${DB_CONFIG.database}\`;

  CREATE TABLE IF NOT EXISTS products (
    id   SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100)      NOT NULL,
    PRIMARY KEY (id)
  ) ENGINE=InnoDB;

  CREATE TABLE IF NOT EXISTS transactions (
    id         INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    product_id SMALLINT UNSIGNED NOT NULL,
    quantity   TINYINT UNSIGNED NOT NULL,
    price      DECIMAL(8,2)     NOT NULL,
    created_at DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_created_at (created_at),
    INDEX idx_product_id (product_id),
    CONSTRAINT fk_product
      FOREIGN KEY (product_id) REFERENCES products (id)
      ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB;
`;

// ── Main ─────────────────────────────────────────────────────────────────────
async function seed() {
  // Connect without selecting a database first so we can CREATE DATABASE
  const conn = await mysql.createConnection({
    ...DB_CONFIG,
    database: undefined,
  });

  console.log('⟳  Running DDL …');
  await conn.query(DDL);
  console.log('✔  Schema ready.');

  // ── Products ──────────────────────────────────────────────────────────────
  await conn.query('USE `' + DB_CONFIG.database + '`');

  const [[{ productCount }]] = await conn.query(
    'SELECT COUNT(*) AS productCount FROM products'
  );

  if (productCount === 0) {
    const productRows = Array.from({ length: NUM_PRODUCTS }, (_, i) => [
      i + 1,
      `Product ${String.fromCharCode(65 + Math.floor(i / 26))}${(i % 26) + 1} – ${['Widget','Gadget','Gizmo','Doohickey','Thingamajig'][i % 5]}`,
    ]);

    await conn.query(
      'INSERT INTO products (id, name) VALUES ?',
      [productRows]
    );
    console.log(`✔  Inserted ${NUM_PRODUCTS} products.`);
  } else {
    console.log(`⟳  Products already exist (${productCount}), skipping.`);
  }

  // ── Transactions ──────────────────────────────────────────────────────────
  const [[{ txCount }]] = await conn.query(
    'SELECT COUNT(*) AS txCount FROM transactions'
  );

  if (txCount >= NUM_TRANSACTIONS) {
    console.log(`⟳  Transactions already seeded (${txCount}), skipping.`);
    await conn.end();
    console.log('\n✅  Seed complete (nothing to do).');
    return;
  }

  // Speed-up: disable FK checks during bulk insert
  await conn.query('SET foreign_key_checks = 0');
  await conn.query('SET unique_checks = 0');
  await conn.query('SET sql_log_bin = 0');

  const total  = NUM_TRANSACTIONS - txCount;
  const batches = Math.ceil(total / BATCH_SIZE);

  console.log(`⟳  Inserting ${total.toLocaleString()} transactions in ${batches} batches …`);

  let inserted = 0;
  const t0 = Date.now();

  for (let b = 0; b < batches; b++) {
    const size = Math.min(BATCH_SIZE, total - inserted);
    const rows = Array.from({ length: size }, () => [
      randInt(1, NUM_PRODUCTS),
      randInt(1, 5),
      randFloat(0.5, 100),
      randDate(),
    ]);

    await conn.query(
      'INSERT INTO transactions (product_id, quantity, price, created_at) VALUES ?',
      [rows]
    );

    inserted += size;
    const pct = Math.round((inserted / total) * 100);
    process.stdout.write(`\r  Progress: ${pct}%  (${inserted.toLocaleString()} / ${total.toLocaleString()})`);
  }

  // Restore
  await conn.query('SET foreign_key_checks = 1');
  await conn.query('SET unique_checks = 1');

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  process.stdout.write('\n');
  console.log(`✔  ${inserted.toLocaleString()} transactions inserted in ${elapsed}s.`);

  await conn.end();
  console.log('\n✅  Seed complete.');
}

seed().catch((err) => {
  console.error('\n❌  Seed failed:', err.message);
  process.exit(1);
});
