import { useEffect, useState, useCallback } from 'react';
import { Search, Trash2 } from 'lucide-react';
import api from '../api/client';
import { formatCurrency, formatDate } from '../lib/format';

export default function Transactions() {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [txnRes, catRes] = await Promise.all([
        api.get('/transactions', { params: { search: search || undefined, category: category || undefined, type: type || undefined } }),
        api.get('/transactions/categories'),
      ]);
      setRows(txnRes.data);
      setCategories(catRes.data);
    } finally {
      setLoading(false);
    }
  }, [search, category, type]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search
    return () => clearTimeout(t);
  }, [load]);

  async function updateCategory(id, newCategory) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, category: newCategory } : r)));
    await api.patch(`/transactions/${id}`, { category: newCategory });
  }

  async function deleteRow(id) {
    setRows((rs) => rs.filter((r) => r.id !== id));
    await api.delete(`/transactions/${id}`);
  }

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <h1 className="font-display font-semibold text-2xl mb-6">Transactions</h1>

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search description..."
            className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg pl-9 pr-4 py-2 text-sm focus:border-[var(--color-teal)] transition-colors"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Income & Expense</option>
          <option value="expense">Expense only</option>
          <option value="income">Income only</option>
        </select>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wider text-[var(--color-muted)]">
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium">Account</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium text-right">Amount</th>
              <th className="px-4 py-3 font-medium w-10"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-2)]">
                <td className="px-4 py-2.5 text-[var(--color-muted)] whitespace-nowrap">{formatDate(r.transaction_date)}</td>
                <td className="px-4 py-2.5 max-w-[280px] truncate" title={r.description}>{r.description}</td>
                <td className="px-4 py-2.5 text-[var(--color-muted)] whitespace-nowrap">{r.account_name}</td>
                <td className="px-4 py-2.5">
                  <select
                    value={r.category}
                    onChange={(e) => updateCategory(r.id, e.target.value)}
                    className="bg-transparent border border-transparent hover:border-[var(--color-border)] rounded px-2 py-1 text-xs focus:border-[var(--color-teal)]"
                  >
                    {[...new Set([r.category, ...categories])].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </td>
                <td className={`px-4 py-2.5 text-right font-mono-num whitespace-nowrap ${r.type === 'expense' ? 'text-[var(--color-expense)]' : 'text-[var(--color-income)]'}`}>
                  {r.type === 'expense' ? '-' : '+'}{formatCurrency(r.amount)}
                </td>
                <td className="px-4 py-2.5">
                  <button onClick={() => deleteRow(r.id)} className="text-[var(--color-muted)] hover:text-[var(--color-expense)]">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-[var(--color-muted)]">No transactions match these filters.</div>
        )}
      </div>
    </div>
  );
}
