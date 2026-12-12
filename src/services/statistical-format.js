export function formatPValue(value, locale = 'en') {
  if (!Number.isFinite(value) || value < 0 || value > 1) return '—';
  const formatter = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  if (value < 0.001) return '<' + formatter.format(0.001);
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 4 }).format(value);
}
