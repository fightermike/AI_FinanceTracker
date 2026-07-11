import { useEffect, useState, useCallback } from 'react';
import { Wallet, TrendingDown, TrendingUp, Receipt } from 'lucide-react';
import api from '../api/client';
import KpiCard from '../components/KpiCard';
import PulseStrip from '../components/PulseStrip';
import TrendChart from '../components/TrendChart';
import CategoryChart from '../components/CategoryChart';
import CategoryTrendChart from '../components/CategoryTrendChart';
import TopMerchants from '../components/TopMerchants';
import DateRangeFilter, { computeRange, PRESETS } from '../components/DateRangeFilter';

export default function Dashboard() {
  const [range, setRange] = useState({ ...computeRange(PRESETS[4]), label: 'All Time' });
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [categoryTrend, setCategoryTrend] = useState([]);
  const [topMerchants, setTopMerchants] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = { start: range.start || undefined, end: range.end || undefined };
    try {
      const [s, m, c, ct, tm] = await Promise.all([
        api.get('/dashboard/summary', { params }),
        api.get('/dashboard/monthly-trend', { params }),
        api.get('/dashboard/by-category', { params }),
        api.get('/dashboard/category-trend', { params }),
        api.get('/dashboard/top-merchants', { params: { ...params, limit: 8 } }),
      ]);
      setSummary(s.data);
      setMonthly(m.data);
      setByCategory(c.data);
      setCategoryTrend(ct.data);
      setTopMerchants(tm.data);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-semibold text-2xl">Dashboard</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            {summary?.transactionCount
              ? `${summary.transactionCount} transactions · ${summary.earliestDate} to ${summary.latestDate}`
              : 'Import a Chase export to get started'}
          </p>
        </div>
        <DateRangeFilter activeLabel={range.label} onChange={setRange} />
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-5 py-3 mb-6">
        <div className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted)] mb-1">Cash Flow Pulse</div>
        <PulseStrip monthly={monthly} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Total Income" value={summary?.totalIncome} tone="income" icon={TrendingUp} />
        <KpiCard label="Total Expenses" value={summary?.totalExpense} tone="expense" icon={TrendingDown} />
        <KpiCard
          label="Net"
          value={summary?.net}
          tone={summary?.net >= 0 ? 'income' : 'expense'}
          icon={Wallet}
        />
        <KpiCard
          label="Avg Transaction"
          value={summary?.transactionCount ? (summary.totalExpense / summary.transactionCount) : 0}
          icon={Receipt}
          sub="per expense"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <TrendChart data={monthly} />
        <CategoryChart data={byCategory} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <CategoryTrendChart rows={categoryTrend} />
        </div>
        <TopMerchants data={topMerchants} />
      </div>

      {!loading && summary && summary.transactionCount === 0 && (
        <div className="mt-8 text-center text-[var(--color-muted)] text-sm">
          No transactions yet. Head to <span className="text-[var(--color-teal)]">Import</span> to upload your Chase export.
        </div>
      )}
    </div>
  );
}
