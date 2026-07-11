import { formatCurrency } from '../lib/format';

export default function KpiCard({ label, value, tone = 'default', icon: Icon, sub }) {
  const toneColor = {
    income: 'var(--color-income)',
    expense: 'var(--color-expense)',
    default: 'var(--color-text)',
    gold: 'var(--color-gold)',
  }[tone];

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">{label}</span>
        {Icon && <Icon size={16} className="text-[var(--color-muted)]" />}
      </div>
      <div className="font-mono-num text-2xl font-semibold" style={{ color: toneColor }}>
        {formatCurrency(value)}
      </div>
      {sub && <div className="text-xs text-[var(--color-muted)]">{sub}</div>}
    </div>
  );
}
