const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'finance.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

// Transactions table
db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_date TEXT NOT NULL,
    post_date TEXT,
    description TEXT NOT NULL,
    category TEXT,
    type TEXT,               -- 'debit' or 'credit' (money out vs money in)
    amount REAL NOT NULL,     -- always stored as positive number
    memo TEXT,
    account_name TEXT,        -- e.g. "Chase Checking", "Chase Sapphire"
    source_file TEXT,
    import_batch TEXT,
    dedupe_hash TEXT UNIQUE,  -- prevents importing the same transaction twice
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_txn_date ON transactions(transaction_date);
  CREATE INDEX IF NOT EXISTS idx_txn_category ON transactions(category);
  CREATE INDEX IF NOT EXISTS idx_txn_type ON transactions(type);
`);

// Category rules table - lets the app "learn" categorization overrides
db.exec(`
  CREATE TABLE IF NOT EXISTS category_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// AI insights cache - avoid re-calling the API unnecessarily
db.exec(`
  CREATE TABLE IF NOT EXISTS ai_insights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scope TEXT NOT NULL,     -- e.g. "2026-06" or "all-time"
    content TEXT NOT NULL,
    generated_at TEXT DEFAULT (datetime('now'))
  );
`);

module.exports = db;
