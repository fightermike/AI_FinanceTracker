const PRESETS = [
  { label: 'This Month', months: 0 },
  { label: 'Last 3 Months', months: 3 },
  { label: 'Last 6 Months', months: 6 },
  { label: 'YTD', ytd: true },
  { label: 'All Time', all: true },
];

function computeRange(preset) {
  const now = new Date();
  const end = now.toISOString().slice(0, 10);

  if (preset.all) return { start: '', end: '' };
  if (preset.ytd) return { start: `${now.getFullYear()}-01-01`, end };

  const start = new Date(now.getFullYear(), now.getMonth() - preset.months, 1);
  return { start: start.toISOString().slice(0, 10), end };
}

export default function DateRangeFilter({ activeLabel, onChange }) {
  return (
    <div className="flex gap-1.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-1">
      {PRESETS.map((preset) => (
        <button
          key={preset.label}
          onClick={() => onChange({ ...computeRange(preset), label: preset.label })}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            activeLabel === preset.label
              ? 'bg-[var(--color-teal-dim)] text-[var(--color-teal)]'
              : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}

export { computeRange, PRESETS };
