// Dates and times of an Excel sheet. Excel keeps both as a number of days; the format of the cell says how it is shown.
import { attribute, openSheet } from './xlsx-merged.js';

const DAY = 86400000;
// A length of time longer than this is taken for a date (3660 days: 1910 in the usual date system).
const LONGEST = 3660 * DAY;
const TIME_FORMATS = new Set([18, 19, 20, 21, 32, 33, 45, 46, 47]);
const DATE_FORMATS = new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 34, 35, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58]);

/** What a number format shows: 'time' (hours, minutes or seconds without a day or a year), 'date', or null for other numbers. */
export function numberFormatKind(id, code) {
  if (code === undefined) return TIME_FORMATS.has(id) ? 'time' : DATE_FORMATS.has(id) ? 'date' : null;
  if (/^general$/i.test(code.trim())) return null;
  // Without the literal text; [h] is hours beyond 24, other brackets are colours, conditions and languages.
  const letters = code.replace(/"[^"]*"|[\\_*]./g, '').split(';')[0].replace(/\[(h+|m+|s+)\]/gi, '$1').replace(/\[[^\]]*\]/g, '').replace(/e[+-]/gi, '');
  if (/[ydge]/i.test(letters)) return 'date';
  if (/[hs]/i.test(letters)) return 'time';
  return /m/i.test(letters) ? 'date' : null;
}

const columnNumber = (ref) => [...ref.replace(/[^A-Za-z]/g, '').toUpperCase()].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0);

/**
 * How the dates of a sheet are written: { date1904, hasDates, times } with `times` the places (from 0) of the columns that
 * hold cells shown as times. The columns are counted from the first that is used, as the reader does. Null when it cannot be read.
 */
export async function excelDateLayout(buffer, sheetName, { range, skip = 0 } = {}) {
  try {
    const sheet = await openSheet(buffer, sheetName);
    if (!sheet) return null;
    const styles = await sheet.styles();
    const codes = new Map([...styles.matchAll(/<(?:\w+:)?numFmt\s[^>]*>/g)].map(([tag]) => [Number(attribute(tag, 'numFmtId')), attribute(tag, 'formatCode') ?? '']));
    const formats = /<(?:\w+:)?cellXfs[\s>][\s\S]*?<\/(?:\w+:)?cellXfs>/.exec(styles)?.[0] ?? '';
    const kinds = [...formats.matchAll(/<(?:\w+:)?xf\s[^>]*>/g)].map(([tag]) => { const id = Number(attribute(tag, 'numFmtId')); return numberFormatKind(id, codes.get(id)); });
    const times = new Set();
    let first = Infinity;
    let hasDates = false;
    // Cells with something in them: neither closed at once nor empty.
    for (const [tag] of sheet.xml.matchAll(/<(?:\w+:)?c\s[^>]*[^/>]>(?!<\/)/g)) {
      const ref = attribute(tag, 'r');
      if (!ref) return null;
      if (Number(/\d+/.exec(ref)?.[0]) <= skip) continue;
      const column = columnNumber(ref);
      first = Math.min(first, column);
      const type = attribute(tag, 't');
      const kind = type === null || type === 'n' ? kinds[Number(attribute(tag, 's') ?? 0)] : null;
      if (kind || type === 'd') hasDates = true;
      if (kind === 'time') times.add(column);
    }
    const from = /(?:^|!)\$?([A-Za-z]+)\$?\d+/.exec(range ?? '')?.[1];
    if (from) first = columnNumber(from);
    const settings = /<(?:\w+:)?workbookPr\s[^>]*>/.exec(sheet.workbook)?.[0] ?? '';
    return { date1904: ['1', 'true'].includes(attribute(settings, 'date1904')), hasDates, times: new Set([...times].map((column) => column - first)) };
  } catch { return null; }
}

/** The time since the start of the first day of the workbook's calendar, in ms. `value`: ISO text, or seconds since 1970. */
function sinceStart(value, date1904) {
  const ms = (typeof value === 'number' ? value * 1000 : Date.parse(value)) - (date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 31));
  // The calendar from 1900 counts a 29 February 1900 that never was.
  return !date1904 && ms >= 60 * DAY ? ms + DAY : ms;
}

/** "09:30:00"; the hours go on beyond 24 ("26:15:00"). */
function clock(ms) {
  const whole = Math.round(ms);
  const two = (value) => String(value).padStart(2, '0');
  const rest = whole % 1000;
  const seconds = Math.floor(whole / 1000);
  return `${two(Math.floor(seconds / 3600))}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}${rest ? `.${String(rest).padStart(3, '0')}` : ''}`;
}

const present = (value) => value !== null && value !== undefined;
const partOfDay = (ms) => ms > 0 && ms < DAY;
/** Whether these are times: none is a date of our days, and a cell is shown as a time or is a part of a day. */
const areTimes = (lengths, shownAsTime) => lengths.length > 0 && lengths.every((ms) => ms >= 0 && ms < LONGEST) && (shownAsTime || lengths.some(partOfDay));

/** Date columns that hold times: as times, or as seconds where dates are read as numbers. */
export function timesOfDay(result, layout) {
  const data = { ...result.data };
  const columns = result.columns.map((column, index) => {
    if (column.type !== 'date') return column;
    const values = data[column.name] ?? [];
    const lengths = values.map((value) => (present(value) ? sinceStart(value, layout?.date1904) : null));
    if (!areTimes(lengths.filter(present), layout?.times.has(index) ?? false)) return column;
    data[column.name] = lengths.map((ms, row) => (!present(ms) ? null : typeof values[row] === 'number' ? Math.round(ms) / 1000 : clock(ms)));
    return { ...column, sourceType: 'time' };
  });
  return { ...result, columns, data };
}

/**
 * Text columns with dates among the text: the dates as dates, the rest as it was read.
 * `iso` and `numbers` hold every cell as it is, with the dates in these two forms.
 */
export function mixedExcelDates(result, iso, numbers, layout) {
  const data = { ...result.data };
  result.columns.forEach(({ name, type }, index) => {
    if (type !== 'text') return;
    const dates = data[name].map((_, row) => (typeof iso[name]?.[row] === 'string' && typeof numbers[name]?.[row] === 'number' ? iso[name][row] : null));
    const found = dates.filter(present);
    if (!found.length) return;
    const lengthOf = (value) => sinceStart(value, layout?.date1904);
    const times = areTimes(found.map(lengthOf), layout?.times.has(index) ?? false);
    const daysOnly = found.every((value) => /T00:00:00(\.0+)?Z?$/.test(value));
    data[name] = data[name].map((value, row) => {
      const date = dates[row];
      if (date === null) return value;
      if (times || partOfDay(lengthOf(date))) return clock(lengthOf(date));
      return daysOnly ? date.slice(0, 10) : date;
    });
  });
  return { ...result, data };
}
