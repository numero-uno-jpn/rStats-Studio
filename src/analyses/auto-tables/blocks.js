// Tables from the parts the engine puts a result into (toBlocks: titles, lines, fields, tables, lists). For whatever has no
// table of its own. The texts of a part are already in one language and its numbers are rounded; they are shown as they are.
import { percent } from '../table-shared.js';

export const MAX_ROWS = 200; // more stays in the detailed output
export const MAX_COLUMNS = 20;

const NUMERIC = /^(<\s?)?[-−]?\d+(\.\d+)?(e[+-]?\d+)?%?$/;
const LIMITS = /^[[(]?\s*-?\d[\d.e+-]*(;|,| to)\s+-?\d[\d.e+-]*\s*[\])]?$/;
const MISSING = new Set(['', '.', 'NA', 'NaN', '-', '—', 'NA (NA)']);
const missing = (text) => MISSING.has(String(text).trim());
const INFINITE = /^-?Inf$/;
export const looksNumeric = (text) => NUMERIC.test(text) || LIMITS.test(text) || INFINITE.test(text);

// The heads of R's tables, which the engine leaves as they are; `T` and `t` say them in words.
const HEADS = [
  [/^Pr\s?\(.*\)$|^p\.value$/, ({ t }) => t('p')], [/^Std\. ?Error$/, ({ t }) => t('stdError')], [/^Estimate$/, ({ t }) => t('estimate')], [/^Df$/, ({ T }) => T('df')],
  [/^([tzF]) value$/, (_, found) => found[1]], [/^(X-squared|X2|Chisq|.*chi-squared)$/i, () => 'χ²'], [/^X-squared df$/, ({ T }) => T('df')], [/^cor$/, () => 'r'], [/^\[?,?(\d+)\]$/, (_, found) => found[1]],
  [/^([\d.]+) ?%$/, (_, found) => `${found[1]}%`],
];
export function headOf(text, texts) {
  const label = String(text).trim();
  for (const [pattern, word] of HEADS) { const found = pattern.exec(label); if (found) return word(texts, found); }
  return label;
}
// The explanation of a heading (services/column-tips.js), from the word of the engine, which is the same in every language.
const TIPS = [
  [/^(pValues?|p|p\.value|pval|pAdj|PAdjusted|Pr\s?\(.*\))$/, 'pvalue'], [/^(SE|se|stdError|Std\. ?Error|seTE|se\(coef\))$/, 'stdError'], [/^([tzF] value|[tz]Value|zval|[tz]|F|[tzF]\.ratio|Chisq|chisq|X2|X-squared)$/, 'statistic'],
  [/^(estimate|Estimate|TE)$/, 'estimate'], [/^(df1?|(num )?Df|numDF)$/, 'df'], [/^(statistic|lrStatistic|Test statistic)$/, 'otherStatistic'], [/^(confInt|ci|CI_low|ci\.lb|lower\.CL|lower|lwr)$/, 'interval'], [/^(aic|AIC)$/, 'aic'], [/^I2$/, 'iSquared'], [/^tau2$/, 'tauSquared'], [/^smd$/, 'smd'],
  [/^(OR|odds ratio)$/i, 'oddsRatio'], [/^(RR|risk ratio|relative risk)$/i, 'riskRatio'], [/^(IRR|rate ratio)$/i, 'rateRatio'], [/^(HR|hazard ratio)$/i, 'hazardRatio'],
];
const PREDICTS = /^predict/i; // the limits of a prediction are not a confidence interval
export function tipsOf(columns, fn) {
  const names = columns.map((column) => String(column?.label ?? column?.term ?? (typeof column === 'string' ? column : '')).trim());
  // The two limits of an interval are named after their shares.
  if (names.length === 2 && names.every((name) => /^[\d.]+ ?%$/.test(name))) return ['interval', null];
  return names.map((name) => {
    const tip = TIPS.find(([pattern]) => pattern.test(name))?.[1] ?? null;
    return tip === 'interval' && PREDICTS.test(fn ?? '') ? null : tip;
  });
}
const isRounded = (value, words) => /^-?\d+(\.\d+)?(e[+-]?\d+)?$/.test(words) && Number(value.toPrecision(4)) === Number(words);
const isForecast = ({ columns }) => columns.some(({ msg }) => msg === 'forecastPoint');
const titleOf = (text) => String(text ?? '').trim().replace(/\s*[::]$/, '');

/** The confidence level of the intervals in a table of a result: a meta-analysis has one for the heterogeneity and one for the pooled estimates. */
function levelOf(block, value) {
  const level = block.title?.msg === 'heterogeneity' ? value?.levelHetstat : value?.levelMa ?? value?.confLevel;
  return level > 0 && level < 1 ? level : null;
}

/** Whether these are only the numbers of the rows. */
const counted = (names) => names.every((name, i) => name === String(i + 1) || name === `[${i + 1},]`);

/**
 * A table from texts: { title, columns, names, cells } → one of services/result-table.js without an id.
 * `types`: the type of a column where it is known; `tips`: the explanation of its heading.
 */
export function textTable({ title, heads, names, cells, total = cells.length, types = [], tips = [], nameHead = '' }, { T }) {
  const width = heads.length;
  const shown = heads.slice(0, MAX_COLUMNS);
  const rows = cells.slice(0, MAX_ROWS);
  const isText = shown.map((_, j) => { const own = rows.map((row) => row[j]).filter((text) => typeof text !== 'number' && !missing(text)); return own.length > 0 && !own.every(looksNumeric); });
  const kept = shown.map((label, j) => ({ key: `c${j}`, label, type: types[j] ?? (isText[j] ? 'text' : 'number'), ...(tips[j] && (!isText[j] || tips[j] === 'interval') ? { tip: tips[j] } : {}) }));
  let columns = kept;
  const plainNumbers = names ? counted(names) : false;
  // A column of words that names every row does so better than a number.
  const naming = !names || plainNumbers ? kept.find((column, j) => isText[j] && new Set(rows.map((row) => row[j])).size === rows.length) : null;
  if (naming) columns = [naming, ...kept.filter((column) => column !== naming)];
  else if (names && !(plainNumbers && rows.length === 1)) columns = [{ key: 'name', label: plainNumbers ? '#' : nameHead, type: 'text' }, ...kept];
  return {
    title, columns,
    rows: rows.map((row, i) => ({ ...(names ? { name: plainNumbers ? String(i + 1) : names[i] } : {}), ...Object.fromEntries(kept.map(({ key, type }, j) => [key, type !== 'text' && missing(row[j]) ? (String(row[j]).trim() === '' ? '' : null) : row[j]])) })),
    notes: [total > rows.length ? T('moreRows', { shown: rows.length, n: total }) : '', width > MAX_COLUMNS ? T('moreColumns', { shown: MAX_COLUMNS, n: width }) : ''].filter(Boolean),
  };
}

/** One text column of names and one of values. */
export function valuesTable(title, rows, { T }) {
  const numeric = rows.every(({ value }) => typeof value === 'number' || looksNumeric(value) || missing(value));
  return {
    title,
    columns: [{ key: 'name', label: T('item'), type: 'text' }, { key: 'value', label: T('value'), type: numeric ? 'measure' : 'mixed' }],
    rows: rows.map(({ name, value }) => ({ name, value: typeof value === 'string' && value !== '' && missing(value) ? null : value })),
    notes: [],
  };
}

// Quantities of a fit that are read as numbers from the result: the engine writes them with four digits (AIC 1970).
const MEASURES = new Set(['aic', 'aicc', 'bic', 'AIC', 'AICc', 'BIC', 'logLik', 'loglik', 'logLikNull', 'loglikNull', 'nullLogLik', 'deviance', 'nullDeviance', 'twoLogLik', 'REMLcrit', 'edf', 'n', 'nobs', 'nObs', 'dfResidual', 'dfNull']);

/**
 * The tables of one part of a result. `value`: the result the blocks were made from; `text`: a text of a block in words;
 * `title`: for a table that has none.
 */
export function blockTables(blocks, value, ctx) {
  const { T, text, title: ownTitle, rename = (name) => name } = ctx;
  const [tables, first, waiting] = [[], [], []];
  let [title, heading, rows] = ['', '', []];
  const add = (table) => { tables.push(table); table.notes.unshift(...waiting.splice(0)); };
  /** Fields with the same labels one after the other (three tests of a model) are the rows of one table. */
  const titled = (blockTitle, given) => {
    const last = tables.at(-1);
    const labels = given.map(({ name }) => name);
    if (last?.fields && !last.notes.length && last.fields[0].labels.join('\n') === labels.join('\n')) {
      last.fields.push({ title: blockTitle, labels, given });
      const { fields } = last;
      Object.assign(last, textTable({ title: ownTitle, heads: labels, names: fields.map((field) => field.title), cells: fields.map((field) => field.given.map(({ value: cell }) => cell)), tips: tipsOf(given.map(({ source }) => source), ctx.fn) }, ctx), { fields });
    } else { add(valuesTable(blockTitle, given, ctx)); tables.at(-1).fields = [{ title: blockTitle, labels, given }]; }
  };
  const flush = () => { if (rows.length) add(valuesTable(title || (tables.length || ctx.accompanied ? T('otherValues') : ownTitle), rows.splice(0), ctx)); title = ''; };
  const remark = (line) => { if (line) (tables.at(-1)?.notes ?? waiting).push(line); };
  for (const block of blocks) {
    if (block.developer) continue;
    if (block.type === 'title') { flush(); heading = titleOf(text(block.text)); } else if (block.type === 'line') {
      flush();
      const line = text(block.text).trim();
      if (block.text?.msg === 'usageLine') first.push(line); else remark(line);
    } else if (block.type === 'fields') {
      if (block.title || !block.rows.length) { flush(); title = titleOf(text(block.title ?? '')); }
      if (!block.rows.length) { heading = title; title = ''; continue; }
      for (const { label, value: given } of block.rows) {
        const key = block.title ? null : label?.label;
        const source = block.source ?? value;
        const words = text(given);
        // The number itself where the engine shows it only rounded (not as a percentage, or on another scale).
        const own = typeof source?.[key] === 'number' && (MEASURES.has(key) || isRounded(source[key], words));
        rows.push({ name: text(label), value: own ? source[key] : words, source: label });
      }
      if (block.title) { titled(title, rows.splice(0)); title = ''; }
    } else if (block.type === 'table') {
      flush();
      const level = levelOf(block, block.source ?? value) ?? ctx.level;
      let heads = block.columns.map((column) => (level && column?.label === 'confInt' ? T('ci', { level: percent(level, ctx.locale) }) : headOf(rename(text(column)), ctx)));
      let tips = tipsOf(block.columns, ctx.fn);
      let names = block.rowNames?.map((name) => rename(text(name)));
      let cells = block.cells.map((row) => row.map((cell) => text(cell)));
      // Many columns and few rows (a curve at every time): the other way round.
      if (names && heads.length > MAX_COLUMNS && names.length < MAX_COLUMNS) [heads, names, cells, tips] = [names, heads, heads.map((_, j) => cells.map((row) => row[j])), []];
      const table = textTable({ title: titleOf(text(block.title ?? '')) || heading || (isForecast(block) ? T('forecastsOf') : ownTitle), heads, names, cells, tips }, ctx);
      // Nothing could be calculated.
      if (table.rows.some((row) => table.columns.some(({ key, type }) => type !== 'text' && row[key] !== null && row[key] !== '')) || table.columns.every(({ type }) => type === 'text')) add(table);
      heading = '';
    } else if (block.type === 'list') {
      flush();
      const warns = block.title?.label === 'warnings';
      first.push(...block.items.map((item) => (warns ? `⚠ ${item}` : item)));
    } else if (block.text?.msg === 'moreRows' && tables.length) {
      const { length } = tables.at(-1).rows;
      remark(T('moreRows', { shown: length, n: length + Number(block.text.params.n) }));
    } else remark(text(block.text).trim());
  }
  flush();
  return { tables: tables.map(({ fields, ...table }) => table), notes: [...waiting, ...first] };
}

const single = (value) => value === null || ['number', 'string', 'boolean'].includes(typeof value);
const listOf = (value) => (ArrayBuffer.isView(value) ? Array.from(value) : value);
const isList = (value) => Array.isArray(value) && value.length > 0 && value.every(single);
const isGrid = (value) => Array.isArray(value) && value.length > 0 && value.every((row) => isList(listOf(row)) && listOf(row).length === listOf(value[0]).length);
const said = (value, { text }) => (typeof value === 'boolean' ? text({ msg: value ? 'yes' : 'no' }) : value ?? '');

/** The lists of a result that belong to the same rows, as columns: for a result the engine only names the parts of. */
export function listTable(value, ctx) {
  const parts = Object.entries(value).filter(([key]) => !['warnings', 'messages', 'notes', 'dataUsage'].includes(key) && !key.startsWith('_')).map(([key, item]) => [key, !Array.isArray(item) && Array.isArray(item?.values) && item.cols ? item : listOf(item)]);
  const size = (item) => (isList(item) || isGrid(item) ? item.length : !Array.isArray(item) && isGrid(item?.values) ? item.values.length : 0);
  const sizes = parts.map(([, item]) => size(item)).filter(Boolean);
  if (!sizes.length) return null;
  const count = Math.max(...sizes);
  const heads = [];
  const columns = [];
  for (const [key, item] of parts) {
    if (size(item) !== count) continue;
    const head = ctx.text({ label: key });
    if (isList(item)) { heads.push(head); columns.push(item); continue; }
    const grid = Array.isArray(item) ? item : item.values;
    const width = listOf(grid[0]).length;
    const names = item.cols ?? [value.names, value.columnNames, value.levels].find((list) => Array.isArray(list) && list.length === width);
    for (let j = 0; j < width; j += 1) { heads.push(names ? `${head}: ${ctx.rename?.(names[j]) ?? names[j]}` : `${head} ${j + 1}`); columns.push(grid.map((row) => listOf(row)[j])); }
  }
  if (!heads.length) return null;
  const cells = Array.from({ length: Math.min(count, MAX_ROWS) }, (_, i) => columns.map((column) => { const cell = said(column[i], ctx); return typeof cell === 'number' && Number.isNaN(cell) ? 'NaN' : cell; }));
  return textTable({ title: ctx.title, heads, names: cells.map((_, i) => String(i + 1)), cells, total: count }, ctx);
}

/** A value that is no object: a number, or a list of them. `inputs`: what each was calculated from. */
export function plainTable(value, ctx) {
  const { T, title, inputs } = ctx;
  if (single(value)) return value === null ? null : { title, columns: [{ key: 'value', label: T('value'), type: typeof value === 'number' ? 'number' : 'text' }], rows: [{ value: said(value, ctx) }], notes: [] };
  const list = listOf(value);
  if (isGrid(list)) {
    const rows = list.slice(0, MAX_ROWS).map((row) => listOf(row).map((item) => (Number.isNaN(item) ? 'NaN' : said(item, ctx))));
    return textTable({ title, heads: rows[0].map((_, j) => String(j + 1)), names: rows.map((_, i) => String(i + 1)), cells: rows, total: list.length }, ctx);
  }
  if (!isList(list)) return null;
  const words = list.some((item) => typeof item === 'string');
  const beside = inputs?.length === list.length;
  const cells = list.slice(0, MAX_ROWS).map((item, i) => [...(beside ? [inputs[i]] : []), said(item, ctx)]);
  return textTable({ title, heads: [...(beside ? [T('input')] : []), T('value')], names: cells.map((_, i) => String(i + 1)), cells, total: list.length, types: [...(beside ? ['number'] : []), words ? 'text' : 'number'] }, ctx);
}
