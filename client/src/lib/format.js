export function formatCurrency(value) {
  const n = Number(value) || 0;
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function formatCurrencyCompact(value) {
  const n = Number(value) || 0;
  return n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
}

export function formatMonth(ym) {
  if (!ym) return '';
  const [year, month] = ym.split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// A distinct, muted color palette for category charts (avoids default rainbow chart-library colors)
export const CATEGORY_COLORS = [
  '#2dd4bf', '#f5c065', '#ff6b5e', '#7c9cff', '#34d399',
  '#e879c8', '#60c9d6', '#c9a876', '#8a94ff', '#d4826b',
  '#5eead4', '#f0abfc', '#94a3b8', '#fbbf24', '#a3e635',
];
