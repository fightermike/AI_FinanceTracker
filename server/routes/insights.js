const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const db = require('../db/database');

const router = express.Router();

function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

function buildSummary(start, end) {
  let clause = '1=1';
  const params = {};
  if (start) { clause += ' AND transaction_date >= @start'; params.start = start; }
  if (end) { clause += ' AND transaction_date <= @end'; params.end = end; }

  const totals = db.prepare(`
    SELECT
      SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS totalExpense,
      SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS totalIncome,
      COUNT(*) AS txnCount
    FROM transactions WHERE ${clause}
  `).get(params);

  const byCategory = db.prepare(`
    SELECT category, SUM(amount) AS total, COUNT(*) AS count
    FROM transactions WHERE type='expense' AND ${clause}
    GROUP BY category ORDER BY total DESC LIMIT 15
  `).all(params);

  const monthly = db.prepare(`
    SELECT strftime('%Y-%m', transaction_date) AS month,
      SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS expense,
      SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS income
    FROM transactions WHERE ${clause}
    GROUP BY month ORDER BY month ASC
  `).all(params);

  const topMerchants = db.prepare(`
    SELECT description, SUM(amount) AS total, COUNT(*) AS count
    FROM transactions WHERE type='expense' AND ${clause}
    GROUP BY description ORDER BY total DESC LIMIT 10
  `).all(params);

  return { totals, byCategory, monthly, topMerchants };
}

// POST /api/insights/generate  { start, end, forceRefresh }
router.post('/generate', async (req, res) => {
  const client = getClient();
  if (!client) {
    return res.status(400).json({
      error: 'No ANTHROPIC_API_KEY set. Add it to server/.env to enable AI insights.',
    });
  }

  const { start, end, forceRefresh } = req.body;
  const scope = `${start || 'all'}_${end || 'all'}`;

  if (!forceRefresh) {
    const cached = db.prepare(
      'SELECT * FROM ai_insights WHERE scope = ? ORDER BY generated_at DESC LIMIT 1'
    ).get(scope);
    // Reuse cache if generated in the last 6 hours
    if (cached && Date.now() - new Date(cached.generated_at + 'Z').getTime() < 6 * 60 * 60 * 1000) {
      return res.json({ content: cached.content, cached: true });
    }
  }

  const summary = buildSummary(start, end);

  if (!summary.totals.txnCount) {
    return res.status(400).json({ error: 'No transactions found for this period. Upload some data first.' });
  }

  const prompt = `You are a personal finance analyst. Based on the JSON spending summary below (already aggregated, no raw personal identifiers), give the user:
1. A short overview of their financial trend this period (2-3 sentences)
2. 3-5 specific, actionable budgeting suggestions, referencing actual category/merchant names and dollar amounts from the data
3. Any notable anomalies or trends worth flagging (e.g. a category growing fast month over month, or an unusually large recurring charge)

Keep it concise, practical, and encouraging in tone. Format with short markdown headers and bullet points.

DATA:
${JSON.stringify(summary, null, 2)}`;

  try {
    const message = await client.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-sonnet-5',
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = message.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    db.prepare('INSERT INTO ai_insights (scope, content) VALUES (?, ?)').run(scope, content);

    res.json({ content, cached: false });
  } catch (err) {
    console.error('Claude API error:', err);
    res.status(500).json({ error: 'Failed to generate insights', details: err.message });
  }
});

module.exports = router;
