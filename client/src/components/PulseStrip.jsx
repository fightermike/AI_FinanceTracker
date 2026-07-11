import { formatMonth, formatCurrency } from '../lib/format';

// Renders monthly net (income - expense) as a sharp, EKG-like line.
// This is the dashboard's signature visual: a "financial pulse."
export default function PulseStrip({ monthly }) {
  if (!monthly || monthly.length === 0) {
    return (
      <div className="h-16 flex items-center px-5 text-sm text-[var(--color-muted)]">
        Import transactions to see your cash flow pulse.
      </div>
    );
  }

  const nets = monthly.map((m) => (m.income || 0) - (m.expense || 0));
  const max = Math.max(...nets.map(Math.abs), 1);
  const width = 1000;
  const height = 70;
  const padY = 12;
  const step = monthly.length > 1 ? width / (monthly.length - 1) : width;

  const points = nets.map((n, i) => {
    const x = i * step;
    const y = height / 2 - (n / max) * (height / 2 - padY);
    return [x, y];
  });

  const pathD = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="relative w-full h-20 select-none">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
        <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 4" />
        <path d={pathD} fill="none" stroke="var(--color-teal)" strokeWidth="2" />
        {points.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="4"
            fill={nets[i] >= 0 ? 'var(--color-income)' : 'var(--color-expense)'}
            stroke="var(--color-base)"
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <div className="flex justify-between mt-1 px-1">
        {monthly.map((m, i) => (
          <div key={m.month} className="text-[10px] text-[var(--color-muted)] font-mono-num" title={formatCurrency(nets[i])}>
            {formatMonth(m.month)}
          </div>
        ))}
      </div>
    </div>
  );
}
