const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_ONLY = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/;

function parseDateOnly(value) {
  const dateText = value.slice(0, 10);
  if (value.length > 10 && !value.slice(10).startsWith('T')) return null;
  const match = DATE_ONLY.exec(dateText);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function parseTimeOnly(value) {
  const match = TIME_ONLY.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] || 0);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second, hasSeconds: Boolean(match[3]) };
}

/**
 * Format an rStats.js temporal value for display only.
 * The returned label is never written into the dataset or the worksheet data.
 */
export function formatTemporalValue(value, sourceType, locale = 'en') {
  if (typeof value !== 'string' || value === '') return value;
  try {
    if (sourceType === 'date') {
      const date = parseDateOnly(value);
      return date
        ? new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
        : value;
    }
    if (sourceType === 'datetime') {
      const date = new Date(value);
      // The readers write the clock time of the file with a "Z": it is shown as it is, not moved to the reader's time zone.
      const zone = /Z$/i.test(value) ? { timeZone: 'UTC' } : {};
      return Number.isNaN(date.getTime())
        ? value
        : new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', ...zone }).format(date);
    }
    if (sourceType === 'time') {
      const time = parseTimeOnly(value);
      if (!time) return value;
      const date = new Date(2000, 0, 1, time.hour, time.minute, time.second);
      return new Intl.DateTimeFormat(locale, {
        hour: 'numeric',
        minute: '2-digit',
        ...(time.hasSeconds ? { second: '2-digit' } : {}),
      }).format(date);
    }
  } catch {
    // Keep the source value visible if the locale or value cannot be formatted.
  }
  return value;
}
