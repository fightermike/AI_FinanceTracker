import { NavLink } from 'react-router-dom';
import { LayoutGrid, Receipt, UploadCloud, Sparkles, Activity } from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/transactions', label: 'Transactions', icon: Receipt },
  { to: '/upload', label: 'Import', icon: UploadCloud },
  { to: '/insights', label: 'AI Insights', icon: Sparkles },
];

export default function Sidebar() {
  return (
    <aside className="w-60 shrink-0 h-full border-r border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col">
      <div className="px-5 py-6 flex items-center gap-2">
        <Activity className="text-[var(--color-teal)]" size={22} strokeWidth={2.5} />
        <span className="font-display font-semibold text-lg tracking-tight">Ledger<span className="text-[var(--color-teal)]">AI</span></span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--color-teal-dim)] text-[var(--color-teal)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]'
              }`
            }
          >
            <Icon size={18} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 text-xs text-[var(--color-muted)] border-t border-[var(--color-border)]">
        Runs 100% locally.<br />Your data never leaves this machine (except to Claude for AI insights).
      </div>
    </aside>
  );
}
