const XLSX = require('xlsx');
const crypto = require('crypto');

/**
 * Chase exports come in a couple of different shapes depending on the account:
 *
 * CREDIT CARD export columns:
 *   Transaction Date, Post Date, Description, Category, Type, Amount, Memo
 *   -> Amount is negative for purchases, positive for payments/refunds
 *   -> Type is one of: Sale, Payment, Return, Adjustment, Fee
 *
 * CHECKING / SAVINGS export columns:
 *   Details, Posting Date, Description, Amount, Type, Balance, Check or Slip #
 *   -> Details is DEBIT or CREDIT
 *   -> Amount is negative for money out, positive for money in
 *
 * This parser auto-detects which format it's looking at based on headers,
 * and normalizes both into the same internal shape.
 */

function normalizeHeader(h) {
  return String(h || '').trim().toLowerCase();
}

function parseFile(buffer, filename, accountName) {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });

  if (rows.length === 0) {
    return { transactions: [], format: 'unknown', rowCount: 0 };
  }

  const headers = Object.keys(rows[0]).map(normalizeHeader);
  const isCreditCard = headers.includes('transaction date') && headers.includes('post date');
  const isChecking = headers.includes('details') && headers.includes('posting date');

  let transactions = [];

  if (isCreditCard) {
    transactions = rows.map((row) => normalizeCreditCardRow(row, accountName, filename));
  } else if (isChecking) {
    transactions = rows.map((row) => normalizeCheckingRow(row, accountName, filename));
  } else {
    // Fallback: try best-effort generic mapping
    transactions = rows.map((row) => normalizeGenericRow(row, accountName, filename));
  }

  transactions = transactions.filter((t) => t && t.description && !isNaN(t.amount));

  return {
    transactions,
    format: isCreditCard ? 'credit_card' : isChecking ? 'checking' : 'generic',
    rowCount: rows.length,
  };
}

function getField(row, keys) {
  for (const key of Object.keys(row)) {
    if (keys.includes(normalizeHeader(key))) return row[key];
  }
  return '';
}

function toDateString(val) {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  const d = new Date(val);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return String(val);
}

function normalizeCreditCardRow(row, accountName, filename) {
  const txnDate = toDateString(getField(row, ['transaction date']));
  const postDate = toDateString(getField(row, ['post date']));
  const description = String(getField(row, ['description'])).trim();
  const category = String(getField(row, ['category'])).trim() || 'Uncategorized';
  const chaseType = String(getField(row, ['type'])).trim();
  const rawAmount = parseFloat(getField(row, ['amount']));

  // Negative amount = money spent (expense). Positive = payment/refund (income-like).
  const type = rawAmount < 0 ? 'expense' : 'income';

  return {
    transaction_date: txnDate,
    post_date: postDate,
    description,
    category,
    type,
    amount: Math.abs(rawAmount),
    memo: String(getField(row, ['memo'])).trim(),
    account_name: accountName || 'Chase Credit Card',
    source_file: filename,
    chase_type: chaseType,
    dedupe_hash: makeHash(txnDate, description, rawAmount, accountName),
  };
}

function normalizeCheckingRow(row, accountName, filename) {
  const postDate = toDateString(getField(row, ['posting date']));
  const description = String(getField(row, ['description'])).trim();
  const details = String(getField(row, ['details'])).trim().toUpperCase();
  const rawAmount = parseFloat(getField(row, ['amount']));

  const type = details === 'DEBIT' || rawAmount < 0 ? 'expense' : 'income';

  return {
    transaction_date: postDate,
    post_date: postDate,
    description,
    category: 'Uncategorized',
    type,
    amount: Math.abs(rawAmount),
    memo: String(getField(row, ['check or slip #'])).trim(),
    account_name: accountName || 'Chase Checking',
    source_file: filename,
    chase_type: details,
    dedupe_hash: makeHash(postDate, description, rawAmount, accountName),
  };
}

function normalizeGenericRow(row, accountName, filename) {
  const dateVal = getField(row, ['date', 'transaction date', 'posting date', 'post date']);
  const description = String(getField(row, ['description', 'memo', 'details'])).trim();
  const rawAmount = parseFloat(getField(row, ['amount']));
  const txnDate = toDateString(dateVal);

  return {
    transaction_date: txnDate,
    post_date: txnDate,
    description,
    category: 'Uncategorized',
    type: rawAmount < 0 ? 'expense' : 'income',
    amount: Math.abs(rawAmount),
    memo: '',
    account_name: accountName || 'Chase Account',
    source_file: filename,
    chase_type: '',
    dedupe_hash: makeHash(txnDate, description, rawAmount, accountName),
  };
}

function makeHash(date, description, amount, accountName) {
  const raw = `${date}|${description}|${amount}|${accountName || ''}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

module.exports = { parseFile };
