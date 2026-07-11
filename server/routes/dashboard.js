const express = require('express');
const db = require('../db/database');

const router = express.Router();

function dateFilter(start, end) {
  let clause = '1=1';
  const params = {};
  if (start) { clause += ' AND transaction_date >= @start'; params.start = start; }
  if (end) { clause += ' AND transaction_date <= @end'; params.end = end; }
  return { clause, params };
}

// GET /api/dashboard/summary?start=&end=
// KPI cards: total income, total expense, net, transaction count
router.get('/summary', (req, res) => {
  const { clause, params } = dateFilter(req.query.start, req.query.end);

  const row = db.prepare(`
    SELECT
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS totalExpense,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS totalIncome,
      COUNT(*) AS txnCount,
      MIN(transaction_date) AS earliestDate,
      MAX(transaction_date) AS latestDate
    FROM transactions WHERE ${clause}
  `).get(params);

  res.json({
    totalIncome: row.totalIncome || 0,
    totalExpense: row.totalExpense || 0,
    net: (row.totalIncome || 0) - (row.totalExpense || 0),
    transactionCount: row.txnCount || 0,
    earliestDate: row.earliestDate,
    latestDate: row.latestDate,
  });
});

// GET /api/dashboard/monthly-trend - income vs expense per month, for a line/bar chart
router.get('/monthly-trend', (req, res) => {
  const { clause, params } = dateFilter(req.query.start, req.query.end);

  const rows = db.prepare(`
    SELECT
      strftime('%Y-%m', transaction_date) AS month,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income
    FROM transactions WHERE ${clause}
    GROUP BY month
    ORDER BY month ASC
  `).all(params);

  res.json(rows);
});

// GET /api/dashboard/by-category - spending breakdown, for a pie/bar chart
router.get('/by-category', (req, res) => {
  const { clause, params } = dateFilter(req.query.start, req.query.end);

  const rows = db.prepare(`
    SELECT category, SUM(amount) AS total, COUNT(*) AS count
    FROM transactions
    WHERE type = 'expense' AND ${clause}
    GROUP BY category
    ORDER BY total DESC
  `).all(params);

  res.json(rows);
});

// GET /api/dashboard/top-merchants
router.get('/top-merchants', (req, res) => {
  const { clause, params } = dateFilter(req.query.start, req.query.end);
  const limit = Number(req.query.limit) || 10;

  const rows = db.prepare(`
    SELECT description, SUM(amount) AS total, COUNT(*) AS count
    FROM transactions
    WHERE type = 'expense' AND ${clause}
    GROUP BY description
    ORDER BY total DESC
    LIMIT ${limit}
  `).all(params);

  res.json(rows);
});

// GET /api/dashboard/category-trend - stacked area data: category totals per month
router.get('/category-trend', (req, res) => {
  const { clause, params } = dateFilter(req.query.start, req.query.end);

  const rows = db.prepare(`
    SELECT
      strftime('%Y-%m', transaction_date) AS month,
      category,
      SUM(amount) AS total
    FROM transactions
    WHERE type = 'expense' AND ${clause}
    GROUP BY month, category
    ORDER BY month ASC
  `).all(params);

  res.json(rows);
});

module.exports = router;
