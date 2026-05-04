-- =============================================================================
-- analytics_db – Schema Setup
-- Run this manually OR let  npm run seed  handle it automatically.
-- =============================================================================

-- 1. Create database
CREATE DATABASE IF NOT EXISTS analytics_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE analytics_db;

-- =============================================================================
-- 2. products table
-- =============================================================================
CREATE TABLE IF NOT EXISTS products (
  id   SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100)      NOT NULL,
  PRIMARY KEY (id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 3. transactions table
-- =============================================================================
CREATE TABLE IF NOT EXISTS transactions (
  id         INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  product_id SMALLINT UNSIGNED NOT NULL,
  quantity   TINYINT UNSIGNED  NOT NULL,
  price      DECIMAL(8, 2)     NOT NULL,
  created_at DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),

  -- Index for daily revenue query (range scan on created_at)
  INDEX idx_created_at (created_at),

  -- Index for top-products JOIN + aggregation
  INDEX idx_product_id (product_id),

  CONSTRAINT fk_product
    FOREIGN KEY (product_id)
    REFERENCES products (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 4. Verify
-- =============================================================================
SHOW TABLES;
SHOW INDEX FROM transactions;

-- =============================================================================
-- 5. Query explanations (run after seeding to verify index usage)
-- =============================================================================

-- Daily revenue – should show "range" on idx_created_at
EXPLAIN
  SELECT DATE(created_at) AS day, ROUND(SUM(quantity * price), 2) AS revenue
  FROM transactions
  WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
  GROUP BY DATE(created_at)
  ORDER BY day ASC;

-- Top 5 products – should show "ref" on idx_product_id and products PK
EXPLAIN
  SELECT p.name, ROUND(SUM(t.quantity * t.price), 2) AS total_revenue
  FROM transactions t
  INNER JOIN products p ON p.id = t.product_id
  GROUP BY t.product_id, p.name
  ORDER BY total_revenue DESC
  LIMIT 5;
