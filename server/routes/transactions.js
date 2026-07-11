const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/transactions?start=2026-01-01&end=2026-06-30&category=Groceries&type=expense&search=amazon
router.get('/', (req, res) => {
  const { start, end, category, type, search, account, limit = 500, offset = 0 } = req.query;

  let query = 'SELECT * FROM transactions WHERE 1=1';
  const params = {};

  if (start) { query += ' AND transaction_date >= @start'; params.start = start; }
  if (end) { query += ' AND transaction_date <= @end'; params.end = end; }
  if (category) { query += ' AND category = @category'; params.category = category; }
  if (type) { query += ' AND type = @type'; params.type = type; }
  if (account) { query += ' AND account_name = @account'; params.account = account; }
  if (search) { query += ' AND description LIKE @search'; params.search = `%${search}%`; }

  query += ' ORDER BY transaction_date DESC LIMIT @limit OFFSET @offset';
  params.limit = Number(limit);
  params.offset = Number(offset);

  const rows = db.prepare(query).all(params);
  res.json(rows);
});

// GET /api/transactions/categories - distinct list for filter dropdowns
router.get('/categories', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT category FROM transactions ORDER BY category').all();
  res.json(rows.map((r) => r.category));
});

// GET /api/transactions/accounts
router.get('/accounts', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT account_name FROM transactions ORDER BY account_name').all();
  res.json(rows.map((r) => r.account_name));
});

// PATCH /api/transactions/:id - update category (also saves a rule so future imports learn from it)
router.patch('/:id', (req, res) => {
  const { category } = req.body;
  if (!category) return res.status(400).json({ error: 'category is required' });

  const txn = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
  if (!txn) return res.status(404).json({ error: 'Transaction not found' });

  db.prepare('UPDATE transactions SET category = ? WHERE id = ?').run(category, req.params.id);

  // Learn a simple rule from the first significant word in the description so
  // future imports of similar merchants get auto-categorized the same way.
  const keyword = txn.description.split(' ').slice(0, 2).join(' ').toLowerCase();
  if (keyword.length > 2) {
    db.prepare(`
      INSERT INTO category_rules (keyword, category) VALUES (?, ?)
      ON CONFLICT(keyword) DO UPDATE SET category = excluded.category
    `).run(keyword, category);
  }

  res.json({ success: true });
});

// DELETE /api/transactions/:id
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
