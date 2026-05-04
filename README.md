# 📊 Analytics Dashboard

A production-ready full-stack analytics dashboard powered by **Node.js · Express · MySQL** on the backend and **React · Material UI · Recharts** on the frontend.

---

## ✨ Features

| Feature | Detail |
|---------|--------|
| **100,000 transactions** seeded via batched INSERT | ~3–4 s on average hardware |
| **Daily revenue chart** | Animated area chart — last 30 days |
| **Top 5 products** | Table with progress bars + medal badges |
| **In-memory cache** | `node-cache` — 5-minute TTL |
| **Sub-500 ms API** | Two parallel SQL queries + proper indexes |
| **CORS** | Configurable allowed origins via `.env` |
| **Error handling** | Central middleware + graceful DB-error messages |
| **Dark theme** | MUI dark palette, DM Serif Display headings |

---

## 🗂 Project Structure

```
analytics-dashboard/
├── backend/
│   ├── config/
│   │   ├── db.js              # mysql2 connection pool
│   │   └── cache.js           # node-cache + middleware
│   ├── middleware/
│   │   └── errorHandler.js    # 404 + global error handler
│   ├── routes/
│   │   └── analytics.js       # GET /api/analytics  GET /api/health
│   ├── scripts/
│   │   └── seed.js            # DDL + 100,000 rows in batches
│   ├── .env                   # your local config (not committed)
│   ├── .env.example
│   ├── database.sql           # Manual schema + EXPLAIN reference
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── RevenueChart.jsx   # Recharts AreaChart
    │   │   └── TopProducts.jsx    # Ranked product table
    │   ├── pages/
    │   │   └── Dashboard.jsx      # Main page
    │   ├── services/
    │   │   └── api.js             # Axios client + interceptors
    │   ├── App.jsx                # MUI ThemeProvider
    │   └── index.js
    ├── .env
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites

| Tool    | Version |
|---------|---------|
| Node.js | ≥ 18    |
| npm     | ≥ 9     |
| MySQL   | ≥ 8.0   |

---

### 1 – Clone the repository

```bash
git clone https://github.com/your-username/analytics-dashboard.git
cd analytics-dashboard
```

---

### 2 – Configure the backend

```bash
cd backend
copy .env.example .env
```

Open `backend/.env` and set your MySQL credentials:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=          # leave blank if no password
DB_NAME=analytics_db

CACHE_TTL=300
ALLOWED_ORIGINS=http://localhost:3001
```

---

### 3 – Install backend dependencies & seed the database

```bash
# Inside backend/
npm install
npm run seed
```

This will:
1. `CREATE DATABASE IF NOT EXISTS analytics_db`
2. Create `products` and `transactions` tables with indexes
3. Insert 50 products
4. Insert **100,000 transactions** in batches of 1,000 (~3–5 s)

---

### 4 – Start the backend

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

API is now available at **http://localhost:3000**

```
GET http://localhost:3000/api/health
GET http://localhost:3000/api/analytics
```

---

### 5 – Install & start the frontend

```bash
cd ../frontend
npm install
npm start
```

React app opens at **http://localhost:3001** 🎉

---

## 📡 API Reference

### `GET /api/analytics`

Returns pre-aggregated analytics data (cached 5 minutes).

**Response**

```json
{
  "dailyRevenue": [
    { "day": "2024-11-01", "revenue": 48723.50 },
    "..."
  ],
  "topProducts": [
    { "name": "Product A1 – Widget", "total_revenue": 312450.75 },
    "..."
  ],
  "meta": {
    "queryTimeMs": 42,
    "generatedAt": "2024-11-30T12:00:00.000Z"
  }
}
```

**Response headers**

| Header | Meaning |
|--------|---------|
| `X-Cache` | `HIT` or `MISS` |
| `X-Query-Time-Ms` | DB round-trip in milliseconds |

---

### `GET /api/health`

```json
{
  "status": "ok",
  "database": { "connected": true, "version": "8.0.31" },
  "cache": { "hits": 12, "misses": 3, "keys": 1 },
  "uptime": 120.4
}
```

---

## 🗄 Database Schema

```sql
products (
  id   SMALLINT UNSIGNED PK AUTO_INCREMENT,
  name VARCHAR(100)
)

transactions (
  id         INT UNSIGNED      PK AUTO_INCREMENT,
  product_id SMALLINT UNSIGNED FK → products.id  [INDEX],
  quantity   TINYINT UNSIGNED,
  price      DECIMAL(8,2),
  created_at DATETIME           [INDEX]
)
```

**Indexes**
- `idx_created_at` — powers the daily revenue range scan
- `idx_product_id` — powers the JOIN in the top-products query

---

## ⚡ Performance

| Concern | Solution |
|---------|---------|
| No loops in backend | Pure SQL `GROUP BY` + `SUM()` aggregation |
| Parallel queries | `Promise.all([dailyRevenue, topProducts])` |
| Index usage | Verified with `EXPLAIN` in `database.sql` |
| Response caching | `node-cache` with configurable TTL |
| Connection pooling | `mysql2` pool with 20 connections |

---

## 🛠 Scripts

| Command | Location | Description |
|---------|----------|-------------|
| `npm run dev` | backend | Start with nodemon (auto-restart) |
| `npm start` | backend | Start production server |
| `npm run seed` | backend | Create schema + insert 100k rows |
| `npm start` | frontend | Start React dev server on :3001 |
| `npm run build` | frontend | Production build |

---

## 🔧 Troubleshooting

**`ECONNREFUSED` on backend start**
→ MySQL isn't running, or `DB_HOST`/`DB_PORT` in `.env` is wrong.

**`ER_ACCESS_DENIED_ERROR`**
→ Check `DB_USER` and `DB_PASSWORD` in `.env`.

**Frontend shows "Failed to load analytics"**
→ Make sure the backend is running on port 3000 and `ALLOWED_ORIGINS` includes `http://localhost:3001`.

**Seed script hangs or fails**
→ Ensure the MySQL user has `CREATE`, `INSERT` privileges on `analytics_db`.

**Windows: `PORT` not recognized**
→ The `npm start` script uses `set PORT=3001 &&` syntax for Windows compatibility — this is already configured.

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend runtime | Node.js ≥ 18 |
| Backend framework | Express 4 |
| Database | MySQL 8 via `mysql2` |
| Caching | `node-cache` |
| Frontend framework | React 18 |
| UI library | Material UI v6 |
| Charts | Recharts |
| HTTP client | Axios |
