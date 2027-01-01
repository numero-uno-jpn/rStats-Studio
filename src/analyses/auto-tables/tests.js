// The result of a test as one line of a table: its numbers come from the result, the names of its statistics from the
// engine's own words. Comparisons of all pairs and tests of equivalence have lines of their own.
import { percent } from '../table-shared.js';
import { smallestUnit } from '../table-shared.js';
import { tipsOf, headOf } from './blocks.js';

const isNumber = (value) => typeof value === 'number';
const listOf = (value) => (Array.isArray(value) || ArrayBuffer.isView(value) ? Array.from(value) : isNumber(value) ? [value] : []);
const isGrid = (value) => Array.isArray(value) && Array.isArray(value[0]);

// Tests whose result does not say what its statistic and its parameter are: as in R's own output of them.
const NAMELESS = [
  [/^Augmented Dickey-Fuller/, 'Dickey–Fuller', 'lagOrder'], [/^Phillips-Perron/, 'Dickey–Fuller Z', 'truncationLag'], [/^KPSS/, 'KPSS', 'truncationLag'], [/^Phillips-Ouliaris/, 'PO', 'truncationLag'],
  [/^Box-|^Jarque|^Kendall's coefficient of concordance/, 'χ²', 'df'], [/^Runs Test/, 'z', 'df'],
];
const isF = ({ parameter, dfResidual }) => listOf(parameter).length === 2 || isNumber(dfResidual);

export { percent };
/** Limits as the decimals of an estimate need them: a quarter of their distance is about the standard error. */
const unitOf = (limits, estimates) => {
  const width = limits ? Math.abs(limits[1] - limits[0]) / 4 : NaN;
  return Number.isFinite(width) && width > 0 ? width : smallestUnit(estimates);
};

/** The name of a test; the title of the analysis, which is in every language, for one the engine has in English alone. */
function nameOf(method, { text, title, locale }) {
  const raw = method.replace(/\s+/g, ' ').trim();
  const name = text({ term: raw });
  return locale !== 'en' && name === raw ? title : name;
}

// A few tests give their numbers without a name: the title of the analysis says what they are.
const BY_FUNCTION = { kappa2: { estimate: 'κ', statistic: 'z' }, kappamFleiss: { estimate: 'κ', statistic: 'z' }, dmTest: { statistic: 'DM' }, checkresiduals: { statistic: 'χ²' } };
const isTest = (x, fn) => (typeof x?.method === 'string' || Object.hasOwn(BY_FUNCTION, fn)) && isNumber(x.pValue) && !isNumber(x.power)
  && (x.statistic === undefined || isNumber(x.statistic) || (Array.isArray(x.statistic) && Array.isArray(x.statisticName) && x.statistic.length === x.statisticName.length));

function testTable(x, blocks, ctx) {
  const { T, t, text, locale } = ctx;
  const own = typeof x.method === 'string' ? null : BY_FUNCTION[ctx.fn];
  const nameless = own?.statistic ? [null, own.statistic, 'df'] : NAMELESS.find(([pattern]) => pattern.test(x.method));
  const estimateBlock = blocks.find((block) => block.type === 'fields' && block.title?.msg === 'estimates');
  let estimates = listOf(x.estimate).map((value, i) => ({ value, label: headOf(text(estimateBlock?.rows[i]?.label ?? { label: 'estimate' }), ctx), tip: tipsOf([estimateBlock?.rows[i]?.label ?? 'estimate'])[0] }));
  if (/^Kendall's coefficient of concordance/.test(x.method) && isNumber(x.value)) estimates = [{ value: x.value, label: 'W' }];
  if (own?.estimate) estimates = [{ value: x.value, label: own.estimate }];
  // Equivalence of two means: the result says whether "different" was rejected, which reads as its opposite; said in words.
  const isTost = isNumber(x.epsilon) && / TOST$/.test(x.method);
  const level = isNumber(x.confLevel) ? (isTost ? 2 * x.confLevel - 1 : x.confLevel) : null;
  const ci = level === null ? T('confidenceInterval') : T('ci', { level: percent(level, locale) });
  const limits = listOf(x.confInt).length === 2 ? listOf(x.confInt) : null;
  const two = estimates.length === 2 && limits;
  const difference = two ? estimates[0].value - estimates[1].value : NaN;
  // The interval of a comparison of two groups is that of their difference, which lies within it.
  const inside = two && limits[0] <= difference && difference <= limits[1];
  const wide = estimates.length > 2;
  const unit = unitOf(limits, estimates.map(({ value }) => value));
  const columns = [];
  const row = { unit };
  const put = (key, label, type, value, tip) => { columns.push({ key, label, type, ...(tip ? { tip } : {}) }); row[key] = value; };
  if (!wide) estimates.forEach(({ value, label, tip }, i) => put(`estimate${i}`, label, 'estimate', value, tip));
  if (inside) put('difference', T('difference'), 'estimate', difference);
  const stdError = x.stdErr ?? x.stdError;
  if (isNumber(stdError)) put('stdError', t('stdError'), 'estimate', stdError);
  if (limits) put('interval', two && !inside ? `${ci} (${T('difference')})` : ci, 'interval', limits);
  listOf(x.statistic).forEach((value, i) => {
    const name = [x.statisticName].flat()[i];
    const known = name ?? (nameless ? nameless[1] : /Neural Network Test/.test(x.method) ? (isF(x) ? 'F' : 'χ²') : isF(x) ? 'F' : null);
    put(`statistic${i}`, known ? headOf(text({ term: known }), ctx) : t('statistic'), 'measure', value);
  });
  const parameters = isNumber(x.parameter) || listOf(x.parameter).length ? listOf(x.parameter) : [x.df, x.dfResidual].filter(isNumber);
  parameters.forEach((value, i) => {
    const name = [x.parameterName].flat()[i];
    const label = name && !/^(X-squared )?(num |denom )?df$/.test(name) ? text({ term: name }) : `${T(name ? 'df' : nameless?.[2] ?? 'df')}${parameters.length > 1 ? ` ${i + 1}` : ''}`;
    put(`df${i}`, label, /df$/.test(name ?? 'df') ? 'df' : 'measure', value);
  });
  put('p', t('p'), 'p', x.pValue);
  const made = [{ kind: 'test', title: own ? ctx.title : nameOf(x.method, ctx), columns, rows: [row], notes: [inside ? T('differenceIs', { a: estimates[0].label, b: estimates[1].label }) : '', isTost ? T(x.result === 'rejected' ? 'tostWithin' : 'tostOutside', { level: percent(level, locale), margin: new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }).format(x.epsilon) }) : ''].filter(Boolean) }];
  if (wide) made.push({ kind: 'estimates', title: T('estimatesOf'), columns: [{ key: 'name', label: '', type: 'text' }, { key: 'value', label: t('estimate'), type: 'estimate' }], rows: estimates.map(({ value, label }) => ({ name: label, value, unit })), notes: [] });
  const used = new Set([...(isTost ? ['result', 'epsilon'] : []), 'method', 'statistic', 'statisticName', 'pValue', 'stdErr', 'stdError', 'parameter', 'parameterName', ...(isNumber(x.parameter) || listOf(x.parameter).length ? [] : ['df', 'dfResidual']), ...(['W', 'κ'].includes(estimates[0]?.label) ? ['value'] : [])]);
  const isStatistic = (block) => block.type === 'line' && Array.isArray(block.text?.join) && block.text.join.some((part) => part?.join?.[0]?.label === 'pValue');
  return {
    tables: made,
    rest: withoutFields(blocks.filter((block) => block.type !== 'title' && !isStatistic(block) && block !== estimateBlock && !(block.type === 'fields' && block.title?.msg === 'confInt')), used),
  };
}

/** The blocks without the fields that are shown elsewhere. */
export function withoutFields(blocks, used) {
  return blocks.flatMap((block) => {
    if (block.type !== 'fields' || block.title || !block.rows.length) return [block];
    const rows = block.rows.filter(({ label }) => !used.has(label?.label));
    return rows.length ? [{ ...block, rows }] : [];
  });
}

const DISTRIBUTIONS = { q: 'q', t: 't', z: 'z', F: 'F' };
// Their p values come from a distribution for all the pairs together. The engine names no adjustment ("none"), for none was
// made afterwards: it does not mean that the number of comparisons was left out.
const SIMULTANEOUS = new Set(['gamesHowellTest', 'scheffeTest']);
/** Comparisons of all pairs of groups come as two triangles, of the statistics and of the p values. */
function pairTable(x, blocks, ctx) {
  const { T, t, text } = ctx;
  const cells = x.rowNames.flatMap((row, i) => x.colNames.map((column, j) => ({ name: `${row} / ${column}`, statistic: x.statistic?.[i]?.[j], p: x.pValue[i]?.[j] }))).filter(({ p }) => Number.isFinite(p));
  const simultaneous = SIMULTANEOUS.has(ctx.fn);
  const adjusted = simultaneous || (x.pAdjustMethod && x.pAdjustMethod !== 'none');
  const table = {
    kind: 'pairs', title: nameOf(x.method, ctx),
    columns: [{ key: 'name', label: T('pair'), type: 'text' }, ...(isGrid(x.statistic) ? [{ key: 'statistic', label: DISTRIBUTIONS[x.dist] ?? t('statistic'), type: 'measure' }] : []), { key: 'p', label: adjusted ? T('pAdjusted') : t('p'), type: 'p' }],
    rows: cells,
    notes: [simultaneous ? T('adjusted') : x.pAdjustMethod ? (adjusted ? T('pAdjustedBy', { method: text({ term: x.pAdjustMethod }) }) : T('notAdjusted')) : ''].filter(Boolean),
  };
  const rest = blocks.filter((block) => block.type !== 'title' && !(block.type === 'table' && ['statistic', 'pValue'].includes(block.title?.label)));
  return { tables: [table], rest: withoutFields(rest, new Set(['method', 'pAdjustMethod', ...(DISTRIBUTIONS[x.dist] ? ['dist'] : [])])) };
}

/** Two one-sided tests: which of the bounds is not excluded is lost in the larger of the two p values. */
function equivalenceTables(x, ctx) {
  const { T, t, text, locale } = ctx;
  const lines = [['none', x.tTest ?? x.test], ['lower', x.lower], ['upper', x.upper]];
  const isT = Boolean(x.tTest);
  const test = {
    kind: 'test', title: T('tost', { method: text({ term: x.method }) }),
    columns: [
      { key: 'name', label: '', type: 'text' }, { key: 'statistic', label: isT ? 't' : text({ term: x.statisticName ?? 'statistic' }), type: 'measure' },
      ...(isT ? [{ key: 'stdError', label: t('stdError'), type: 'estimate' }, { key: 'df', label: T('df'), type: 'df' }] : []), { key: 'p', label: t('p'), type: 'p' },
    ],
    rows: lines.map(([key, line]) => ({ name: T(`tost.${key}`), statistic: line.t ?? line.statistic, stdError: line.se, unit: line.se, df: line.df, p: line.pValue })),
    notes: [],
  };
  const effects = ['raw', 'log', 'ratio', 'smd', 'location', 'ses'].filter((key) => isNumber(x[key]?.estimate));
  return [test, {
    kind: 'estimates', title: T('estimatesOf'),
    columns: [{ key: 'name', label: '', type: 'text' }, { key: 'estimate', label: t('estimate'), type: 'estimate' }, ...(effects.some((key) => isNumber(x[key].se)) ? [{ key: 'stdError', label: t('stdError'), type: 'estimate' }] : []), { key: 'interval', label: T('ci', { level: percent(x.confLevel, locale) }), type: 'interval' }],
    rows: effects.map((key) => ({ name: x[key].label ? text({ term: x[key].label }) : text({ label: key }), estimate: x[key].estimate, stdError: x[key].se ?? '', interval: x[key].confInt, unit: x[key].se ?? unitOf(x[key].confInt, [x[key].estimate]) })),
    notes: [],
  }];
}
const EQUIVALENCE = new Set(['tTest', 'test', 'lower', 'upper', 'raw', 'log', 'ratio', 'smd', 'location', 'ses']);

/** The tables of a test and what is left of its blocks; null for a result that is none. */
export function testTables(x, blocks, ctx) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  if (typeof x.method === 'string' && isNumber(x.pValue) && x.lower && isNumber(x.lower.pValue) && isNumber(x.upper?.pValue) && (x.tTest ?? x.test)) {
    const tables = equivalenceTables(x, ctx);
    tables[0].notes.push(ctx.T('tostNote', { p: ctx.format.p(x.pValue) }));
    // The parts of the tests follow their names, without names of their own.
    const rest = [];
    for (const block of blocks) {
      if (block.type === 'title' || (block.type === 'line' && block.text?.join)) continue;
      if (block.type !== 'line' && EQUIVALENCE.has(block.title?.label)) continue;
      rest.push(block);
    }
    return { tables, rest: withoutFields(rest, new Set(['method', 'pValue', 'statisticName'])) };
  }
  if (typeof x.method === 'string' && isGrid(x.pValue) && Array.isArray(x.rowNames) && Array.isArray(x.colNames)) return pairTable(x, blocks, ctx);
  return isTest(x, ctx.fn) ? testTable(x, blocks, ctx) : null;
}
