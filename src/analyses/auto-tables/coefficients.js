// The coefficients of a fitted model as one table: estimate, standard error, interval, statistic and p stand in several
// results of the engine (the fit, its summary, its intervals), in several forms. The numbers come from these results.
import { describeNames } from '../coefficient-names.js';
import { ratioOf } from '../glm/table.js';
import { ratioUnit } from '../table-shared.js';
import { percent } from './tests.js';

const isNumber = (value) => typeof value === 'number';
const listOf = (value) => (ArrayBuffer.isView(value) ? Array.from(value) : value);
const isWords = (value) => Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string');
/** A list of `size` numbers under the first of these names (a single number counts as a list of one). */
function numbers(source, keys, size) {
  for (const key of keys) {
    const value = isNumber(source?.[key]) ? [source[key]] : listOf(source?.[key]);
    if (Array.isArray(value) && value.length === size && value.every((item) => isNumber(item) || item === null)) return value;
  }
  return null;
}

const SIGNS = [[/^t( value)?$/i, 't'], [/^z( value)?$/i, 'z'], [/^wald$/i, 'χ²']];
const signOf = (name) => SIGNS.find(([pattern]) => pattern.test(name ?? ''))?.[1] ?? null;
const PERCENT = /^\s*([\d.]+)\s*%$/;
/** The level of an interval that is as wide as a normal quantile times the standard error; null for any other. A limit that is infinite (an estimate that diverged) says nothing of it. */
function waldLevel({ stdError, lower, upper, exponentiated }, pnorm) {
  const own = exponentiated ? Math.log : (value) => value;
  const widths = stdError.map((error, i) => (own(upper[i]) - own(lower[i])) / (2 * error)).filter(Number.isFinite);
  const levels = widths.map((width) => 2 * pnorm(width) - 1);
  const [level] = levels.map((value) => Math.round(value * 1000) / 1000);
  return level > 0 && level < 1 && levels.every((value) => Math.abs(value - level) < 1e-5) ? level : null;
}
/** The level of an interval from the shares its limits are named after ("2.5 %", "97.5 %"). */
const levelOf = (names) => { const [low, high] = (names ?? []).map((name) => Number(PERCENT.exec(name)?.[1])); return Number.isFinite(high - low) ? (high - low) / 100 : null; };

/** { rows, columns, values }: the matrix of a summary, or of intervals. */
function fromMatrix({ rows, columns, cols, values }) {
  const heads = columns ?? cols;
  if (!isWords(rows) || !isWords(heads) || values?.length !== rows.length) return null;
  const column = (pattern) => { const at = heads.findIndex((head) => pattern.test(head)); return at < 0 ? null : values.map((row) => row[at]); };
  if (heads.length === 2 && heads.every((head) => PERCENT.test(head))) return { names: rows, lower: column(/^/), upper: values.map((row) => row[1]), level: levelOf(heads) };
  const [estimate, stdError] = [column(/^(Estimate|Value)$/), column(/^(Std\. ?Error|Std\.Err|SE)$/)];
  if (!estimate || !stdError) return null;
  const head = heads.find((name) => signOf(name));
  return { names: rows, estimate, stdError, statistic: head ? column(new RegExp(`^${head}$`)) : null, sign: signOf(head), p: column(/^(Pr\(.*\)|p.value)$/), df: column(/^df$/i) };
}

const EXPONENTIATED = ['uftime', 'coxZphData', 'sctest']; // the engine gives the limits of these fits on the scale of the ratio
/** The coefficients a result holds; null when it has none. `scale`: whose coefficients (the ratio they are the logarithm of). */
function pieceOf(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const matrix = fromMatrix(x) ?? (x.coefficients && !Array.isArray(x.coefficients) ? fromMatrix(x.coefficients) : null);
  if (matrix) return matrix;
  // A summary that is a list of coefficients.
  const list = Array.isArray(x.coefficients) && x.coefficients.every((item) => item && typeof item.name === 'string' && isNumber(item.estimate) && isNumber(item.stdError ?? item.se)) ? x.coefficients : [];
  if (list.length && new Set(list.map(({ name }) => name)).size === list.length) {
    const column = (...keys) => { const key = keys.find((name) => isNumber(list[0][name])); return key ? list.map((item) => item[key]) : null; };
    return { names: list.map(({ name }) => name), estimate: column('estimate'), stdError: column('stdError', 'se'), statistic: column('zValue', 'z', 'tValue', 't', 'statistic'), sign: ['zValue', 'z'].some((key) => key in list[0]) ? 'z' : ['tValue', 't'].some((key) => key in list[0]) ? 't' : null, p: column('pValue', 'p') };
  }
  if (Array.isArray(x.varCoef) && isWords(x.coefNames) && x.coef?.length === x.coefNames.length) {
    // The variances are those of the estimated coefficients only: a fixed one has none.
    let at = -1;
    const free = x.coefNames.map((_, i) => (x.mask?.[i] === false ? null : (at += 1)));
    return { names: x.coefNames, estimate: x.coef, stdError: free.map((place) => (place === null ? null : Math.sqrt(x.varCoef[place]?.[place] ?? NaN))) };
  }
  const beta = x.beta?.rows ? { names: [x.beta.rowNames].flat(), estimate: x.beta.rows.map(([value]) => value) } : null;
  let names = beta?.names ?? [x.tableRowNames, x.names, x.coefNames, x.fixefNames].find(isWords);
  const table = x.coefTable ?? x;
  // A linear model names its coefficients that cannot be estimated, but gives no errors for them.
  if (x.coefTable && x.coefNames && Array.isArray(x.coefficients)) names = names.filter((_, i) => Number.isFinite(x.coefficients[i]));
  const count = names?.length ?? (Array.isArray(x.coefficients) || isNumber(x.beta) ? [x.coefficients ?? x.beta].flat().length : 0);
  if (!count) return null;
  const estimate = beta?.estimate ?? numbers(table, ['estimate', 'value', 'coefficients', 'beta'], count);
  const stdError = numbers(table, ['stdError', 'se'], count);
  const limits = (keys) => numbers(x, keys, count);
  const [lower, upper] = [limits(['lower', 'ci.lb']), limits(['upper', 'ci.ub'])];
  const level = isNumber(x.level) ? (x.level > 1 ? x.level / 100 : x.level) : x.confLevel ?? levelOf(x.colNames);
  if (!estimate) return names && lower && upper ? { names, lower, upper, level } : null;
  if (!stdError) return null;
  const key = ['tValue', 'zValue', 'statistic', 't', 'z', 'zval'].find((name) => numbers(table, [name], count));
  if (!key) return null;
  const residuals = numbers(x, ['ddf'], count)?.every(Number.isFinite) ? numbers(x, ['ddf'], count) : null;
  const sign = signOf(x.statisticName) ?? { tValue: 't', t: 't', zValue: 'z', z: 'z', zval: (x.test ?? 'z') === 'z' && !residuals ? 'z' : 't' }[key] ?? null;
  return {
    names: names ?? Array.from({ length: count }, (_, i) => String(i + 1)), unnamed: !names, estimate, stdError, statistic: numbers(table, [key], count), sign,
    p: numbers(table, ['pValue', 'pval', 'p'], count), df: residuals ?? (Array.isArray(x.df) ? numbers(x, ['df'], count) : null), lower, upper, level, exponentiated: EXPONENTIATED.some((name) => name in x),
  };
}

const MEASURES = { OR: 'oddsRatio', PETO: 'oddsRatio', RR: 'riskRatio', IRR: 'rateRatio' };
/** What the exponential of a coefficient of these results is (a key of i18n/result-tables.js); null when it is no ratio. */
function scaleOf(parts, fn) {
  for (const x of parts) {
    if (!x || typeof x !== 'object') continue;
    if (fn === 'clogit') return 'oddsRatio';
    if ('uftime' in x) return 'subHazardRatio';
    if ('coxZphData' in x || 'integrated' in x) return 'psHazardRatio';
    if (x.zeta && x.model?.method) return x.model.method === 'logistic' ? 'oddsRatio' : null;
    if (x.alpha && x.threshold) return x.link === 'logit' ? 'oddsRatio' : null;
    if (typeof x.measure === 'string' && (x.beta !== undefined)) return MEASURES[x.measure] ?? null;
    if (x.abilityDesign || x.tableRowNames || x.meanNames) return null;
    if (typeof x.family === 'string' && typeof x.link === 'string') {
      const offset = listOf(x.offset ?? x.model?.offset);
      return ratioOf({ family: x.family, link: x.link, y: x.y ?? x.model?.y }, /offset\(/.test(x.formula ?? x.model?.formula ?? '') || (Array.isArray(offset) && offset.some((value) => value)) ? 'offset' : '');
    }
  }
  return null;
}

const LINEAR = new Set(['lm', 'aov', 'rlm', 'rlmSummary', 'lmer', 'lmerSummary']);
/** What a coefficient is, for its explanation (services/column-tips.js); undefined: only an estimate. */
function meaningOf(parts, fn, scale) {
  if (scale) return 'logCoefficient';
  return LINEAR.has(fn) || parts.some((x) => typeof x?.family === 'string' && x.link === 'identity') ? 'coefficient' : undefined;
}

const same = (a, b) => a.length === b.length && a.every((name, i) => name === b[i]);
/** One set of coefficients per set of names: what a later result adds (degrees of freedom, p values, limits) goes to the same rows. */
function merged(pieces) {
  const found = [];
  for (const piece of pieces.filter(({ estimate }) => estimate)) {
    const first = found.find(({ names }) => same(names, piece.names));
    if (!first) { found.push({ ...piece }); continue; }
    // Standard errors, statistics and p values belong together: from the result that has all of them.
    if (piece.p && !first.p) Object.assign(first, { stdError: piece.stdError, statistic: piece.statistic, sign: piece.sign, p: piece.p, df: piece.df });
    for (const key of ['lower', 'upper', 'level', 'df', 'statistic', 'sign']) first[key] ??= piece[key];
  }
  for (const { names, lower, upper, level } of pieces.filter((piece) => !piece.estimate)) {
    const places = new Map(names.map((name, i) => [name, i]));
    for (const piece of found) {
      if (piece.lower || !piece.names.some((name) => places.has(name))) continue;
      const at = (list) => piece.names.map((name) => list[places.get(name)] ?? null);
      Object.assign(piece, { lower: at(lower), upper: at(upper), level });
    }
  }
  return found;
}

const isThreshold = (names) => names.length > 0 && names.every((name) => /.\|./.test(name));

/** The table of one set of coefficients. */
function coefficientTable(piece, { title, scale, described, firstHead, tip }, { T, t, locale, pnorm }) {
  const { names, estimate, stdError, statistic, sign, p, df, lower, upper, level, exponentiated } = piece;
  const [exp, whole] = [(value) => (isNumber(value) ? Math.exp(value) : value), lower && upper];
  const rows = names.map((name, i) => {
    const row = { name: described[i].name, estimate: estimate[i], stdError: stdError[i], unit: stdError[i] || undefined, statistic: statistic?.[i], df: df?.[i], p: p?.[i] };
    const ratio = scale && described[i].compares;
    if (whole && !(exponentiated && !ratio)) row.limits = exponentiated ? undefined : [lower[i], upper[i]];
    if (ratio) Object.assign(row, { ratio: Math.exp(estimate[i]), ratioUnit: ratioUnit(Math.exp(estimate[i]), stdError[i]), ...(whole ? { ratioLimits: exponentiated ? [lower[i], upper[i]] : [exp(lower[i]), exp(upper[i])] } : {}) });
    else if (scale) row.ratio = '';
    if (scale && !ratio) row.ratioLimits = '';
    return row;
  });
  const known = level ?? (whole ? waldLevel(piece, pnorm) : null);
  const ci = known ? T('ci', { level: percent(known, locale) }) : T('confidenceInterval');
  return {
    kind: 'coefficients', title,
    columns: [
      { key: 'name', label: firstHead ?? T('term'), type: 'text' }, { key: 'estimate', label: t('estimate'), type: 'estimate', ...(tip ? { tip } : {}) }, { key: 'stdError', label: t('stdError'), type: 'estimate' },
      ...(scale ? [{ key: 'ratio', label: T(scale), type: 'estimate', unit: 'ratioUnit' }] : []),
      ...(whole ? [scale ? { key: 'ratioLimits', label: ci, type: 'interval', unit: 'ratioUnit' } : { key: 'limits', label: ci, type: 'interval' }] : []),
      ...(statistic ? [{ key: 'statistic', label: sign ?? t('statistic'), type: 'statistic' }] : []),
      ...(df ? [{ key: 'df', label: T('df'), type: 'df' }] : []),
      ...(p ? [{ key: 'p', label: t('p'), type: 'p' }] : []),
    ],
    rows, notes: [],
  };
}

const KNOWN = new Set(['estimate', 'coefficients', 'coef', 'exp(coef)', 'expCoef', 'se(coef)', 'se', 'stdError', 'z', 't', 'p', 'tValue', 'zValue', 'pValue', 'zval', 'pval', 'ci.lb', 'ci.ub', 'lower', 'upper', 'df', 'statistic', 'value', 'beta', 'score', 'Estimate', 'Value', 'Std. Error', 'Std.Err', 'Wald', 't value', 'z value', 'p value']);
const wordOf = (text) => (typeof text === 'string' ? text : text?.label ?? text?.term ?? text?.msg ?? '');
const isKnown = (text) => { const word = wordOf(text); return KNOWN.has(word) || PERCENT.test(word) || /^Pr\(/.test(word); };

/** Whether a table of the engine only repeats the coefficients shown. */
function repeats(block, names) {
  if (block.type === 'fields' && block.title && block.rows.length) return block.title.label === 'coefficients' || block.rows.every(({ label }) => names.has(wordOf(label)));
  if (block.type !== 'table') return false;
  const listed = !block.rowNames && wordOf(block.columns[0]) === 'name';
  const rows = (listed ? block.cells.map(([name]) => name) : block.rowNames ?? []).map(wordOf);
  if (same(rows, ['coef', 's.e.'])) return true;
  if (!block.columns.slice(listed ? 1 : 0).every(isKnown)) return false;
  // Limits of something else (the variance of a random effect) stay when they could be calculated.
  return rows.every((name, i) => names.has(name) || block.cells[i].every((cell) => ['NaN', 'NA'].includes(wordOf(cell)))) && rows.length > 0;
}

/** A model of several categories against the first one: coefficients in matrices, a row for each category. */
function categoryTables(parts, ctx) {
  const summary = parts.find((x) => x?.oddsRatios && x.columnNames && x.levels);
  if (!summary) return null;
  const limits = parts.find((x) => x?.columnNames && Array.isArray(x.lower?.[0]) && Array.isArray(x.upper?.[0]));
  const described = describeNames(summary.columnNames, ctx.factors(parts) ?? {}, ctx.columns, ctx.T);
  const [first, ...others] = summary.levels;
  const tables = others.map((level, i) => coefficientTable({
    names: summary.columnNames, estimate: summary.coefficients[i], stdError: summary.se[i], statistic: summary.zValue[i], sign: 'z', p: summary.pValue[i], lower: limits?.lower[i], upper: limits?.upper[i], level: limits?.level,
  }, { title: `${ctx.T('coefficientsOf', { name: String(level) })} (${ctx.T('reference', { level: first })})`, scale: 'oddsRatio', described, tip: 'logCoefficient' }, ctx));
  const drawn = new Set(['coefficients', 'se', 'zValue', 'pValue', 'oddsRatios', ...(limits ? ['lower', 'upper'] : [])]);
  return { tables, covers: (block) => block.type === 'table' && drawn.has(block.title?.label), described: new Map(summary.columnNames.map((name, i) => [name, described[i].name])) };
}

/** Names and references of all coefficients, from the results that know their terms and categories. */
const factorsOf = (parts) => {
  for (const x of parts) {
    const xlevels = x?.formulaInfo?.xlevels ?? x?.model?.factorLevels;
    if (xlevels) return { fit: x, xlevels, contrasts: x.fitOptions?.contrasts ?? x.model?.contrasts ?? {} };
  }
  return null;
};
/**
 * The categories of a fit that does not keep them (mixed models), from the columns: { [name]: [the one without a coefficient, …] }.
 * Only where every category but one has a coefficient: that one is the reference.
 */
function factorsFrom(names, columns, valuesOf) {
  const words = new Set(names.flatMap((name) => name.split(':')));
  return Object.fromEntries([...columns].flatMap(([name, variable]) => {
    if (words.has(name) || ![...words].some((word) => word.startsWith(name))) return [];
    const levels = valuesOf(variable);
    const left = levels.filter((level) => !words.has(name + level));
    return left.length === 1 && levels.length > 1 ? [[name, [left[0], ...levels.filter((level) => level !== left[0])]]] : [];
  }));
}

/**
 * The coefficients of a model among the parts of a result: { tables, covers(block), described }; null when there are none.
 * `ctx.pnorm`: the engine's normal distribution, for the ordinal model whose summary has no p values.
 */
export function modelTables(parts, ctx) {
  const { T, title: ownTitle, columns, fn } = ctx;
  const several = categoryTables(parts, { ...ctx, factors: factorsOf });
  if (several) return several;
  const pieces = parts.flatMap((x) => {
    // A model of the mean and of the precision.
    if (x?.mean?.estimate && x.precision?.estimate) return [pieceOf(x.mean), { ...pieceOf(x.precision), section: 'precision' }];
    return [pieceOf(x)];
  }).filter(Boolean);
  const found = merged(pieces);
  if (!found.length) return null;
  const scale = scaleOf(parts, fn);
  const factors = factorsOf(parts) ?? { xlevels: ctx.valuesOf ? factorsFrom(found.flatMap(({ names }) => names), columns, ctx.valuesOf) : {} };
  // A meta-analysis without moderators: its only coefficient is the pooled effect, not a value at zero.
  const pooled = parts.some((x) => x?.beta !== undefined) && found.every(({ names }) => names.length === 1);
  const polr = parts.some((x) => x?.zeta && x.model?.method);
  const [described, tables] = [new Map(), []];
  for (const piece of found) {
    const words = describeNames(piece.names, factors, columns, T).map((item, i) => (pooled ? { name: T('pooledEffect'), compares: true } : piece.names[i] === '' ? { name: T('moderator'), compares: true } : item));
    piece.names.forEach((name, i) => described.set(name, words[i].name));
    // R gives no p values for this model; the z test is the usual one, and the intervals rest on the same distribution.
    const isPolr = polr && !piece.p && piece.statistic;
    if (isPolr) Object.assign(piece, { sign: 'z', p: piece.statistic.map((value) => (Number.isFinite(value) ? 2 * ctx.pnorm(-Math.abs(value)) : null)) });
    const pick = (keep) => {
      const at = piece.names.map((_, i) => i).filter(keep);
      const take = (list) => (list ? at.map((i) => list[i]) : list);
      return [{ ...piece, names: take(piece.names), ...Object.fromEntries(['estimate', 'stdError', 'statistic', 'p', 'df', 'lower', 'upper'].map((key) => [key, take(piece[key])])) }, take(words)];
    };
    const cut = (i) => isThreshold([piece.names[i]]);
    const [slopes, slopeWords] = pick((i) => !cut(i));
    const [thresholds, thresholdWords] = pick(cut);
    const name = piece.section ? ctx.text({ label: piece.section }) : ownTitle;
    if (slopes.names.length) {
      const table = coefficientTable(slopes, { title: T('coefficientsOf', { name }), scale: piece.section ? null : scale, described: slopeWords, tip: pooled || piece.section ? undefined : meaningOf(parts, fn, scale) }, ctx);
      if (scale === 'oddsRatio' && thresholds.names.length) table.notes.push(T('higherCategory'));
      if (isPolr && slopes.lower) table.notes.push(T(`ciBy.${ctx.ciBy ?? 'Wald'}`));
      if (isPolr) table.notes.push(T('pFromZ'));
      tables.push(table);
    }
    if (thresholds.names.length) {
      if (thresholds.lower?.every((value) => value === null)) thresholds.lower = null;
      tables.push(coefficientTable(thresholds, { title: T('thresholds'), scale: null, described: thresholdWords, firstHead: T('threshold') }, ctx));
    }
  }
  const names = new Set(pieces.flatMap((piece) => piece.names));
  return {
    tables, described,
    covers: (block) => repeats(block, names),
  };
}
