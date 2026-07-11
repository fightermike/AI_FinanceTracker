import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatMonth, formatCurrency, CATEGORY_COLORS } from '../lib/format';

// Pivot rows shaped like {month, category, total} into {month, catA: n, catB: n, ...}
function pivot(rows) {
  const months = {};
  const categories = new Set();
  for (const r of rows) {
    categories.add(r.category);
    months[r.month] = months[r.month] || { month: r.month };
    months[r.month][r.category] = r.total;
  }
  return { pivoted: Object.values(months), categories: Array.from(categories) };
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const sorted = [...payload].filter((p) => p.value).sort((a, b) => b.value - a.value);
  return (
    <div className="bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-xs max-w-[220px]">
      <div className="text-[var(--color-muted)] mb-1">{formatMonth(label)}</div>
      {sorted.slice(0, 6).map((p) => (
        <div key={p.dataKey} className="flex justify-between gap-3 font-mono-num" style={{ color: p.color }}>
          <span>{p.dataKey}</span><span>{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function CategoryTrendChart({ rows }) {
  const { pivoted, categories } = pivot(rows);
  const topCategories = categories
    .map((c) => ({ c, total: rows.filter((r) => r.category === c).reduce((s, r) => s + r.total, 0) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
    .map((x) => x.c);

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="font-display font-semibold text-sm mb-4">Category Trend Over Time</h3>
      {pivoted.length === 0 ? (
        <div className="h-[280px] flex items-center justify-center text-sm text-[var(--color-muted)]">
          No data yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={pivoted}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="month" tickFormatter={formatMonth} stroke="var(--color-muted)" fontSize={11} />
            <YAxis stroke="var(--color-muted)" fontSize={11} tickFormatter={(v) => `$${v}`} />
            <Tooltip content={<CustomTooltip />} />
            {topCategories.map((cat, i) => (
              <Area
                key={cat}
                type="monotone"
                dataKey={cat}
                stackId="1"
                stroke={CATEGORY_COLORS[i % CATEGORY_COLORS.length]}
                fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]}
                fillOpacity={0.5}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
