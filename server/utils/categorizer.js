const db = require('../db/database');

// Built-in keyword -> category map, used as a fallback for checking/savings
// transactions (which Chase doesn't categorize) and to backfill "Uncategorized" rows.
const DEFAULT_RULES = [
  { keywords: ['walmart', 'target', 'costco', 'kroger', 'safeway', 'whole foods', 'trader joe'], category: 'Groceries' },
  { keywords: ['starbucks', 'chipotle', 'mcdonald', 'doordash', 'grubhub', 'uber eats', 'restaurant', 'chick-fil-a', 'panera'], category: 'Dining' },
  { keywords: ['shell', 'exxon', 'chevron', 'bp ', 'gas station', 'circle k'], category: 'Gas' },
  { keywords: ['amazon', 'ebay', 'best buy', 'target.com'], category: 'Shopping' },
  { keywords: ['netflix', 'hulu', 'spotify', 'disney+', 'hbo', 'apple.com/bill', 'youtube premium'], category: 'Subscriptions' },
  { keywords: ['electric', 'water dept', 'utility', 'gas company', 'comcast', 'xfinity', 'internet', 'at&t', 'verizon', 't-mobile'], category: 'Utilities' },
  { keywords: ['rent', 'mortgage', 'property mgmt'], category: 'Housing' },
  { keywords: ['geico', 'progressive', 'state farm', 'allstate', 'insurance'], category: 'Insurance' },
  { keywords: ['cvs', 'walgreens', 'pharmacy', 'urgent care', 'medical', 'dental', 'clinic'], category: 'Health' },
  { keywords: ['payroll', 'direct dep', 'salary', 'employer'], category: 'Income' },
  { keywords: ['venmo', 'zelle', 'cash app', 'paypal transfer'], category: 'Transfers' },
  { keywords: ['gym', 'fitness', 'planet fitness', 'la fitness'], category: 'Fitness' },
  { keywords: ['airline', 'delta', 'united', 'southwest', 'hotel', 'airbnb', 'marriott'], category: 'Travel' },
];

function categorize(description) {
  const desc = (description || '').toLowerCase();

  // Check user-defined rules first (learned from manual overrides)
  const userRules = db.prepare('SELECT keyword, category FROM category_rules').all();
  for (const rule of userRules) {
    if (desc.includes(rule.keyword.toLowerCase())) return rule.category;
  }

  // Fall back to built-in keyword map
  for (const rule of DEFAULT_RULES) {
    if (rule.keywords.some((k) => desc.includes(k))) return rule.category;
  }

  return 'Uncategorized';
}

module.exports = { categorize, DEFAULT_RULES };
