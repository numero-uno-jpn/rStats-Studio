// Dates and times written as text, and the time between two of them (docs/UI_SPECIFICATION.ja.md §39).
const DAY = 86400000;
const ERAS = { 明治: 1867, 大正: 1911, 昭和: 1925, 平成: 1988, 令和: 2018, M: 1867, T: 1911, S: 1925, H: 1988, R: 2018 };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const TIME = /^(?:T|\s+)?(?:(午前|午後|AM|PM)\s*)?(\d{1,2})[:時](\d{1,2})(?:[:分](\d{1,2}(?:\.\d+)?)秒?|分)?\s*(AM|PM)?\s*(Z|[+-]\d{2}:?\d{2})?$/i;
const YEAR_LAST = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?!\d)/;

// How the dates of a column are written. 'auto' reads every way that leaves no doubt; the others say what a number means:
// the day or the month first, and a year of two digits (69 to 99 are 1969 to 1999, as in R and Day.js).
export const DATE_FORMATS = ['auto', 'dmy', 'mdy', 'ymd2', 'dmy2', 'mdy2'];
export const DATE_METHODS = ['1-2', '1-2+1', '2-1', '2-1+1', 'abs', 'abs+1'];
export const DATE_UNITS = ['years', 'months', 'weeks', 'days', 'hours', 'minutes', 'seconds'];

function dateParts(text, format) {
  if (format.endsWith('2')) {
    const short = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/.exec(text);
    if (short) {
      const [year, month, day] = { ymd2: [1, 2, 3], dmy2: [3, 2, 1], mdy2: [3, 1, 2] }[format].map((place) => Number(short[place]));
      return [short[0], year + (year > 68 ? 1900 : 2000), month, day];
    }
  }
  let match = /^(\d{4})(?:[-/.]|年\s*)(\d{1,2})(?:[-/.]|月\s*)(\d{1,2})日?(?!\d)/.exec(text) ?? /^(\d{4})(\d{2})(\d{2})(?!\d)/.exec(text);
  if (match) return [match[0], match[1], match[2], match[3]];
  match = /^(明治|大正|昭和|平成|令和|[MTSHR])\s*(\d{1,2}|元)(?:[-/.]|年\s*)(\d{1,2})(?:[-/.]|月\s*)(\d{1,2})日?(?!\d)/i.exec(text);
  if (match) return [match[0], (ERAS[match[1]] ?? ERAS[match[1].toUpperCase()]) + (match[2] === '元' ? 1 : Number(match[2])), match[3], match[4]];
  match = YEAR_LAST.exec(text);
  if (match) return format.startsWith('mdy') ? [match[0], match[3], match[1], match[2]] : [match[0], match[3], match[2], match[1]];
  match = /^(\d{1,2})[\s-]+([A-Za-z]{3})[a-z]*\.?,?[\s-]+(\d{4})(?!\d)/.exec(text);
  if (match) return [match[0], match[3], MONTHS.indexOf(match[2].toLowerCase()) + 1, match[1]];
  match = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})(?!\d)/.exec(text);
  return match ? [match[0], match[3], MONTHS.indexOf(match[1].toLowerCase()) + 1, match[2]] : null;
}

function timeOfDay(text) {
  const match = TIME.exec(text);
  if (!match || (match[1] && match[5])) return null; // "PM 12:30 AM": which one is meant cannot be known
  const half = (match[1] ?? match[5] ?? '').toUpperCase();
  let hour = Number(match[2]);
  const [minute, second] = [Number(match[3]), Number(match[4] ?? 0)];
  if (minute > 59 || second >= 60 || hour > (half ? 12 : 23)) return null;
  if (half) hour = (hour % 12) + (['午後', 'PM'].includes(half) ? 12 : 0);
  const zone = /^([+-])(\d{2}):?(\d{2})$/.exec(match[6] ?? '');
  // The clocks of the world are at most 14 hours from UTC.
  if (zone && (Number(zone[3]) > 59 || Number(zone[2]) * 60 + Number(zone[3]) > 14 * 60)) return null;
  const offset = zone ? (zone[1] === '-' ? -1 : 1) * (Number(zone[2]) * 60 + Number(zone[3])) : 0;
  return ((hour * 60 + minute - offset) * 60 + second) * 1000;
}

/**
 * A date, a date with a time, or a time alone: { ms, time } with `time` true for a time alone; null when it cannot be read.
 * format: DATE_FORMATS. A year of two digits is read only when the format says so: its century is a guess.
 */
export function readDate(value, format = 'auto') {
  if (value === null || value === undefined) return null;
  const text = String(value).normalize('NFKC').trim().replace(/\s*\([^)\d]*\)/, '');
  if (!text) return null;
  const parts = dateParts(text, format);
  if (!parts) {
    const ms = timeOfDay(text);
    return ms === null ? null : { ms, time: true };
  }
  const [year, month, day] = parts.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  const rest = text.slice(parts[0].length).trimEnd();
  const time = rest ? timeOfDay(rest) : 0;
  return time === null ? null : { ms: date.getTime() + time, time: false };
}

/** The same day and time `months` later; the last day of the month where that day does not exist, as 28 February after 29. */
function addMonths(ms, months) {
  const date = new Date(ms);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  if (date.getUTCFullYear() < 100) last.setUTCFullYear(date.getUTCFullYear());
  date.setUTCDate(Math.min(day, last.getUTCDate()));
  return date.getTime();
}

/** Complete months or years by the calendar, and the part of the next one that has passed. */
function calendarSteps(from, to, size) {
  if (to < from) return -calendarSteps(to, from, size);
  const [a, b] = [new Date(from), new Date(to)];
  let steps = Math.floor(((b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()) / size);
  if (addMonths(from, steps * size) > to) steps -= 1;
  const [start, end] = [addMonths(from, steps * size), addMonths(from, (steps + 1) * size)];
  return steps + (to - start) / (end - start);
}

/** The time from one moment to another, in a unit. Years and months follow the calendar (a complete year ends on the birthday). */
export function timeBetween(from, to, unit) {
  if (unit === 'years') return calendarSteps(from, to, 12);
  if (unit === 'months') return calendarSteps(from, to, 1);
  return (to - from) / { weeks: 7 * DAY, days: DAY, hours: DAY / 24, minutes: DAY / 1440, seconds: 1000 }[unit];
}

/** Whether most of the first values can be read as dates or times. */
export function looksLikeDates(values) {
  const some = [];
  for (const value of values) {
    if (value === null || value === undefined || value === '') continue;
    some.push(value);
    if (some.length === 50) break;
  }
  return some.length > 0 && some.filter((value) => ['dmy2', 'mdy2', 'ymd2'].some((format) => readDate(value, format))).length > some.length / 2;
}

/** For dates that end with the year: { order: 'dmy' | 'mdy' | null when the values do not tell }; null when there are none. */
export function dayMonthOrder(values) {
  let found = null;
  for (const value of values) {
    const match = YEAR_LAST.exec(String(value ?? '').normalize('NFKC').trim());
    if (!match) continue;
    found ??= { order: null };
    if (Number(match[1]) > 12) return { order: 'dmy' };
    if (Number(match[2]) > 12) return { order: 'mdy' };
  }
  return found;
}

/**
 * How to read the dates of a column in a chart: { format, assumed }. With 'auto' the other values of the column tell whether
 * the day or the month comes first; where they do not, the day does, and `assumed` is true.
 */
export function columnFormat(values, format) {
  const found = format === 'auto' ? dayMonthOrder(values) : null;
  return { format: found ? found.order ?? 'dmy' : format, assumed: Boolean(found && !found.order) };
}
