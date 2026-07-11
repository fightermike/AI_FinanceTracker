# AI Finance Tracker

A local-first personal finance dashboard: import your Chase transaction exports, get Power BI-style
spending dashboards, and ask Claude for AI-generated budgeting insights and trend analysis.

## Features

- **One-click import** of Chase credit card and checking/savings exports (`.xlsx`, `.xls`, `.csv`) —
  auto-detects the format, categorizes transactions, and skips duplicates on re-upload.
- **Dashboards**: income vs. expense trend, spending by category, category trend over time, top
  merchants, and KPI cards, all filterable by date range.
- **AI Insights**: sends an aggregated summary of your spending to Claude, which returns a plain-English
  overview, specific budgeting suggestions, and any notable anomalies.
- **Editable categorization**: reassign a transaction's category from the Transactions table and the
  app "learns" that merchant for future imports.
- **Runs entirely on your machine.** Data lives in a local SQLite file. The only outbound call is to
  the Anthropic API when you click "Generate Insights."

## Project structure

```
AI_FinanceTracker/
├── server/     Express API (SQLite storage, Chase file parsing, Claude API calls)
└── client/     React + Vite dashboard (Recharts, Tailwind CSS v4)
```

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and add your Anthropic API key (get one at https://console.anthropic.com):

```
ANTHROPIC_API_KEY=sk-ant-...
```

Then start the API:

```bash
npm start
```

The API runs at `http://localhost:4000`.

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies `/api` requests to the backend automatically.

## Importing your Chase data

1. Log into chase.com, open the account you want to export.
2. Click **Download account activity**.
3. Choose a date range and export as **Microsoft Excel** (or CSV/Spreadsheet).
4. Go to the **Import** page in the app and drop the file in — no manual editing needed.

The app handles both Chase's credit card export format (`Transaction Date, Post Date, Description,
Category, Type, Amount, Memo`) and its checking/savings format (`Details, Posting Date, Description,
Amount, Type, Balance, Check or Slip #`). Re-uploading a file (or an overlapping date range) will not
create duplicate transactions.

## Notes on categorization

Chase's credit card exports come pre-categorized. Checking/savings exports don't, so the app applies a
built-in keyword-based categorizer (groceries, dining, gas, utilities, subscriptions, etc.). You can
always override a category manually in the Transactions table — the app remembers your correction and
applies it automatically to future transactions from that merchant.

## Tech stack

- **Backend**: Node.js, Express, better-sqlite3, SheetJS (xlsx), Anthropic SDK
- **Frontend**: React, Vite, Tailwind CSS v4, Recharts, React Router

## Roadmap ideas

- Budgets & alerts (set a monthly limit per category, get flagged when you're close)
- Multi-account net worth tracking
- Receipt photo OCR for manual entries
- CSV export of the categorized dataset
