import { formatCurrency } from '../lib/format';

export default function TopMerchants({ data }) {
  const max = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="font-display font-semibold text-sm mb-4">Top Merchants</h3>
      {data.length === 0 ? (
        <div className="h-[200px] flex items-center justify-center text-sm text-[var(--color-muted)]">
          No data yet.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((m) => (
            <div key={m.description}>
              <div className="flex justify-between text-xs mb-1">
                <span className="truncate max-w-[70%]" title={m.description}>{m.description}</span>
                <span className="font-mono-num text-[var(--color-muted)]">{formatCurrency(m.total)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--color-surface-2)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--color-teal)]"
                  style={{ width: `${(m.total / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
