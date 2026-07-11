import { useState } from 'react';
import { Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import api from '../api/client';
import DateRangeFilter, { computeRange, PRESETS } from '../components/DateRangeFilter';

export default function Insights() {
  const [range, setRange] = useState({ ...computeRange(PRESETS[2]), label: 'Last 6 Months' });
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cached, setCached] = useState(false);

  async function generate(forceRefresh = false) {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/insights/generate', {
        start: range.start || undefined,
        end: range.end || undefined,
        forceRefresh,
      });
      setContent(res.data.content);
      setCached(res.data.cached);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate insights.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-display font-semibold text-2xl flex items-center gap-2">
          <Sparkles className="text-[var(--color-gold)]" size={22} /> AI Insights
        </h1>
      </div>
      <p className="text-sm text-[var(--color-muted)] mb-6">
        Claude analyzes your spending patterns for the selected period and surfaces budgeting suggestions and trends.
      </p>

      <div className="flex items-center justify-between mb-5">
        <DateRangeFilter activeLabel={range.label} onChange={setRange} />
        <button
          onClick={() => generate(true)}
          disabled={loading}
          className="flex items-center gap-2 bg-[var(--color-teal-dim)] text-[var(--color-teal)] px-4 py-2 rounded-lg text-sm font-medium hover:brightness-110 disabled:opacity-50 transition-all"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {content ? 'Regenerate' : 'Generate Insights'}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-[#3a1f1f] text-[var(--color-expense)] rounded-lg px-4 py-3 text-sm mb-5">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div>
            {error}
            {error.includes('ANTHROPIC_API_KEY') && (
              <div className="mt-1 text-xs opacity-80">
                Add your key to <code className="font-mono-num">server/.env</code> and restart the backend.
              </div>
            )}
          </div>
        </div>
      )}

      {loading && !content && (
        <div className="text-sm text-[var(--color-muted)]">Analyzing your transactions...</div>
      )}

      {content ? (
        <div className="bg-[var(--color-surface)] border-l-2 border-[var(--color-gold)] border-t border-r border-b border-[var(--color-border)] rounded-xl p-6 prose-invert">
          <div className="markdown-body text-sm leading-relaxed [&_h1]:font-display [&_h2]:font-display [&_h1]:text-lg [&_h2]:text-base [&_h1]:mb-3 [&_h2]:mt-5 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-1.5 [&_p]:mb-3 [&_strong]:text-[var(--color-teal)]">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
          {cached && <div className="text-xs text-[var(--color-muted)] mt-4">Showing cached result from earlier today. Click Regenerate for a fresh analysis.</div>}
        </div>
      ) : (
        !loading && !error && (
          <div className="text-center text-sm text-[var(--color-muted)] py-16 border border-dashed border-[var(--color-border)] rounded-xl">
            Click "Generate Insights" to get AI-powered budgeting suggestions for this period.
          </div>
        )
      )}
    </div>
  );
}
