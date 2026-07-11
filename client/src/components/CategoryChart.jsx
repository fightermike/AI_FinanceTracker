import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency, CATEGORY_COLORS } from '../lib/format';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-xs">
      <div>{p.name}</div>
      <div className="font-mono-num" style={{ color: p.payload.fill }}>{formatCurrency(p.value)}</div>
    </div>
  );
}

export default function CategoryChart({ data }) {
  const chartData = data.slice(0, 10);

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="font-display font-semibold text-sm mb-4">Spending by Category</h3>
      {chartData.length === 0 ? (
        <div className="h-[260px] flex items-center justify-center text-sm text-[var(--color-muted)]">
          No expense data yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="total"
              nameKey="category"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={2}
            >
              {chartData.map((entry, i) => (
                <Cell key={entry.category} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} stroke="var(--color-surface)" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              wrapperStyle={{ fontSize: 11, color: 'var(--color-muted)' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
