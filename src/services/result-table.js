// The result tables of an analysis (src/analyses/<id>/table.js) as text. A table keeps its values as numbers:
//   { id, title, columns: [{ key, label, type }], rows: [{ [key]: value, unit?, strong? }], notes: [text] }
// A column with a scale of its own names the field of the row that holds its unit: { key, label, type, unit: 'ratioUnit' }.
// Column types: text, integer, estimate (as many decimals as the row's `unit` asks for, usually its standard error),
// interval ([low, high], as the estimate), share ([count, percentage]), statistic, df, ratio (R²) and p. How each is written is decided only here.
// Tables made of any result (analyses/auto-tables/) have three more: measure (a statistic of any size), number (a value as the
// engine rounds it, which comes as text or as a number) and mixed (such numbers and words in one column).

import { limitsOf } from './limits.js';

const DASH = '—';
const SIGNIFICANT = 3;
const MAX_DECIMALS = 6;
const MAX_DIGITS = 1e15;
const FREE_DIGITS = 5;
const WRITTEN = /^(<\s?)?[-−]?\d+(\.\d+)?(e[+-]?\d+)?%?$/;
const WRITTEN_LIMITS = /^([[(]?)\s*(-?\d[\d.e+-]*)(?:;|,| to)\s+(-?\d[\d.e+-]*)\s*([\])]?)$/;

/** Decimals that show `unit` with three significant digits; null when the value is better written with an exponent. */
export function decimalsFor(unit) {
  const size = Math.abs(unit);
  if (!Number.isFinite(size) || size === 0) return 2;
  const decimals = Math.max(0, SIGNIFICANT - 1 - Math.floor(Math.log10(size)));
  return decimals > MAX_DECIMALS || size >= MAX_DIGITS ? null : decimals;
}

export function createResultFormatter(locale = 'en', { minus = '−' } = {}) {
  const cache = new Map();
  const fixed = (value, decimals) => {
    if (!cache.has(decimals)) cache.set(decimals, new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }));
    const text = cache.get(decimals).format(value);
    // "-0.00" is a zero.
    return /[1-9]/.test(text) ? text : cache.get(decimals).format(0);
  };
  const point = new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === 'decimal').value;
  const signed = (text) => text.replaceAll('-', minus);
  // `digits`: those of a number with an exponent.
  const number = (value, decimals, digits = SIGNIFICANT - 1) => {
    if (value === Infinity) return '∞';
    if (value === -Infinity) return signed('-∞');
    if (typeof value !== 'number' || Number.isNaN(value)) return DASH;
    if (value === 0 && decimals === null) return fixed(0, 0);
    return signed(decimals === null || Math.abs(value) >= MAX_DIGITS ? value.toExponential(digits).replace('.', point).replace('e+', 'e') : fixed(value, decimals));
  };
  const p = (value) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return DASH;
    return value < 0.001 ? '< ' + fixed(0.001, 3) : fixed(value, 3);
  };
  // An estimate next to its unit. A unit that is only a rounding error (a perfect fit) says nothing about the decimals.
  function estimate(values, unit) {
    const largest = Math.max(0, limitsOf(values.filter(Number.isFinite).map(Math.abs))[1]);
    const step = unit > largest * 1e-9 ? unit : largest;
    const decimals = decimalsFor(step);
    return values.map((value) => number(value, decimals, decimals === null && value ? Math.min(8, Math.max(SIGNIFICANT - 1, Math.floor(Math.log10(Math.abs(value))) - Math.floor(Math.log10(step)) + SIGNIFICANT - 1)) : undefined));
  }
  // A number the engine has written, with the signs of the language.
  function written(text) {
    if (/^-?Inf$/.test(text)) return signed(text.replace('Inf', '∞'));
    const plain = (part) => signed(part.replace('.', point).replace('e+', 'e'));
    if (WRITTEN.test(text)) return plain(text).replace(/^<\s?/, '< ');
    const parts = text.split(', ');
    if (parts.length > 1 && parts.every((part) => WRITTEN.test(part) || /^(NaN|NA|-?Inf)$/.test(part))) return parts.map((part) => (/^Na?N?A?$/.test(part) ? DASH : plain(part.replace('Inf', '∞')))).join(point === ',' ? '; ' : ', ');
    const spread = /^(\S+)( \(SE = )(\S+)\)$/.exec(text);
    if (spread) return `${plain(spread[1])}${spread[2]}${plain(spread[3])})`;
    const limits = WRITTEN_LIMITS.exec(text);
    return limits ? `${limits[1]}${plain(limits[2])}${point === ',' ? '; ' : ', '}${plain(limits[3])}${limits[4]}` : text;
  }
  /** Any number with some significant digits; a whole number as it is. */
  function free(value) {
    if (!Number.isFinite(value)) return number(value, 0);
    const size = Math.abs(value);
    if (Number.isInteger(value) && size < MAX_DIGITS) return number(value, 0);
    if (size < 1e-4 || size >= MAX_DIGITS) return number(value, null, FREE_DIGITS - 1);
    return signed(new Intl.NumberFormat(locale, { maximumSignificantDigits: Math.max(FREE_DIGITS, Math.floor(Math.log10(size)) + 2), useGrouping: false }).format(value));
  }
  function measure(value) {
    if (!Number.isFinite(value) || Number.isInteger(value)) return number(value, 0);
    return number(value, Math.abs(value) < 1 ? decimalsFor(value) : 2);
  }
  function cell(value, type, unit) {
    if (['number', 'mixed', 'measure'].includes(type)) {
      if (typeof value === 'string') return written(value);
      return typeof value === 'number' ? (type === 'measure' ? measure : free)(value) : DASH;
    }
    if (type === 'text' || typeof value === 'string') return String(value ?? '');
    if (type === 'integer') return number(value, 0);
    if (type === 'interval') {
      if (!Array.isArray(value) || value.every((limit) => typeof limit !== 'number' || Number.isNaN(limit))) return DASH;
      // A comma would be read as a decimal point where that is one.
      return `[${estimate(value, unit).join(point === ',' ? '; ' : ', ')}]`;
    }
    if (type === 'share') return Array.isArray(value) ? `${number(value[0], 0)} (${number(value[1], 1)})` : DASH;
    if (type === 'statistic') return number(value, 2);
    if (type === 'df') return number(value, Number.isInteger(value) ? 0 : 1);
    if (type === 'ratio') return number(value, 3);
    if (type === 'p') return p(value);
    return typeof value === 'number' ? estimate([value], unit ?? value)[0] : DASH;
  }
  return { number, p, cell, point, locale };
}

/**
 * The table as text in the form that Table 1's copying, saving and image take (services/table-one-format.js,
 * services/table-one-image.js). `pads` holds the digits a number lacks behind its decimal point compared with the longest
 * of its column: the screen and the image leave that much room, so that the decimal points stand below each other.
 */
export function resultMatrix(table, locale, { minus = '−' } = {}) {
  const format = createResultFormatter(locale, { minus });
  const { columns, rows } = table;
  const body = rows.map((row) => columns.map(({ key, type, unit = 'unit' }) => format.cell(row[key], type, row[unit])));
  const tail = (text) => { const at = text.lastIndexOf(format.point); return at < 0 ? '' : text.slice(at); };
  const pads = body.map(() => columns.map(() => ''));
  columns.forEach(({ type }, column) => {
    if (['text', 'interval', 'share', 'p', 'integer', 'mixed'].includes(type)) return;
    const plain = body.map((cells) => (/^[−-]?\d+(\D\d+)?$/.test(cells[column]) ? tail(cells[column]) : null));
    const longest = Math.max(0, limitsOf(plain.map((text) => text?.length ?? 0))[1]);
    plain.forEach((text, row) => { if (text !== null && text.length < longest) pads[row][column] = (text ? '' : format.point) + '0'.repeat(longest - (text.length || 1)); });
  });
  const notes = table.notes.filter(Boolean);
  return {
    header: columns.map((column) => column.label), body, notes, pads,
    columnKeys: columns.map((column) => column.key), strong: rows.map((row) => Boolean(row.strong)),
  };
}

/** The matrix with what buildTableOneSvg reads about the marks of Table 1: there are none here. */
export const imageMatrix = (matrix) => ({ ...matrix, marked: { raised: false, column: -1, cells: [], notes: matrix.notes.map((text) => ({ mark: '', text })) } });
