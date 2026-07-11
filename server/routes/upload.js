const express = require('express');
const multer = require('multer');
const db = require('../db/database');
const { parseFile } = require('../utils/chaseParser');
const { categorize } = require('../utils/categorizer');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const insertStmt = db.prepare(`
  INSERT OR IGNORE INTO transactions
    (transaction_date, post_date, description, category, type, amount, memo, account_name, source_file, import_batch, dedupe_hash)
  VALUES
    (@transaction_date, @post_date, @description, @category, @type, @amount, @memo, @account_name, @source_file, @import_batch, @dedupe_hash)
`);

router.post('/', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Attach your Chase export as "file".' });
    }

    const accountName = req.body.accountName || 'Chase Account';
    const { transactions, format, rowCount } = parseFile(req.file.buffer, req.file.originalname, accountName);

    if (transactions.length === 0) {
      return res.status(400).json({
        error: 'Could not find any valid transactions in this file. Make sure it\'s an unmodified Chase export.',
      });
    }

    const importBatch = new Date().toISOString();
    let inserted = 0;
    let skippedDupes = 0;

    const insertMany = db.transaction((txns) => {
      for (const txn of txns) {
        // Backfill category for checking/savings rows, or anything Chase left "Uncategorized"
        if (!txn.category || txn.category === 'Uncategorized') {
          txn.category = categorize(txn.description);
        }
        txn.import_batch = importBatch;
        const info = insertStmt.run(txn);
        if (info.changes > 0) inserted++;
        else skippedDupes++;
      }
    });

    insertMany(transactions);

    res.json({
      success: true,
      format,
      rowsInFile: rowCount,
      inserted,
      skippedDuplicates: skippedDupes,
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to process file', details: err.message });
  }
});

module.exports = router;
