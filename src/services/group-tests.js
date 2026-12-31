// What the two forms for groups compute beyond the tests they share with others (docs/UI_SPECIFICATION.ja.md §86): which test
// the choices lead to, trends over ordered groups, comparisons with one control, and three or more measurements of the same
// subjects. The statistics are those of the engine.

/** The test the choices lead to. count: groups or measurements; by: 'mean' | 'rank'; ordered: the groups have an order. */
export function testOf({ paired = false, count, by, ordered = false, equal = false, twoGroupTest = 'brunner-munzel' }) {
  if (!(count >= 2)) return null;
  const mean = by === 'mean';
  if (count === 2) {
    if (paired) return mean ? 'paired-t' : 'signed-rank';
    return mean ? (equal ? 'student-t' : 'welch-t') : twoGroupTest === 'brunner-munzel' ? 'brunner-munzel' : 'mann-whitney';
  }
  if (ordered) return mean ? (paired ? 'repeated-trend' : 'linear-trend') : paired ? 'page' : 'jonckheere';
  if (paired) return mean ? 'repeated-anova' : 'friedman';
  return mean ? (equal ? 'anova' : 'welch-anova') : 'kruskal-wallis';
}

const flat = (samples) => samples.flat();
const labelsOf = (samples, levels) => samples.flatMap((values, i) => values.map(() => levels[i]));

/** The slope of the means over the numbers of the groups (1, 2, 3, …), as the trend of Table 1. */
export function linearTrend(samples, { confLevel = 0.95 }, tests) {
  const fit = tests.lm('value ~ group', { value: flat(samples), group: samples.flatMap((values, i) => values.map(() => i + 1)) });
  const { estimate, stdError, tValue, pValue } = fit.coefTable;
  const { lower: low, upper } = tests.confint(fit, { level: confLevel });
  return { engine: fit, slope: estimate[1], stdErr: stdError[1], statistic: tValue[1], df: fit.dfResidual, pValue: pValue[1], confInt: [low[1], upper[1]], confLevel };
}

export function jonckheere(samples, levels, tests) {
  const engine = tests.jonckheereTest(flat(samples), labelsOf(samples, levels), { levels });
  return { engine, statistic: engine.statistic, pValue: engine.pValue, warnings: engine.warnings ?? [] };
}

/**
 * The simultaneous intervals of Dunnett's comparisons, in the order of `order` after the control: from the same multivariate t
 * distribution as the p-values. With many groups they take seconds.
 */
export function dunnettIntervals(samples, levels, control, confLevel, tests, emm) {
  const order = [control, ...levels.filter((level) => level !== control)];
  const fit = tests.lm('y ~ g', { y: flat(samples), g: labelsOf(samples, levels) }, { levels: { g: order } });
  const { data } = emm.emmSummary(emm.contrast(emm.emmeans(fit, '~g'), 'trt.vs.ctrl', { adjust: 'mvt' }), { infer: [true, false], level: confLevel });
  return new Map(order.slice(1).map((group, i) => [group, [data['lower.CL'][i], data['upper.CL'][i]]]));
}

/** Each group against the control: [{ group1: control, group2, statistic, pValue }]. method: 'dunnett' | 'dunn' | 'steel'. */
export function againstControl(samples, levels, control, method, tests, { pAdjustMethod = 'holm' } = {}) {
  const order = [control, ...levels.filter((level) => level !== control)];
  const run = { dunnett: tests.dunnettTest, dunn: tests.kwManyOneDunnTest, steel: tests.manyOneUTest }[method];
  const result = run(flat(samples), labelsOf(samples, levels), { levels: { g: order }, ...(method === 'dunn' ? { pAdjustMethod } : {}) });
  return {
    engine: result,
    pairs: result.rowNames.map((group, i) => ({ group1: control, group2: group, statistic: result.statistic[i][0], pValue: result.pValue[i][0] })),
    pAdjustMethod: result.pAdjustMethod, warnings: result.warnings ?? [],
  };
}

const isNumber = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
/** The subjects with a number in every column: { rows: [[…], …], left: how many were left out }. */
export function completeRows(columns) {
  const places = [...columns[0].keys()];
  const kept = places.filter((i) => columns.every((values) => isNumber(values[i])));
  return { rows: kept.map((i) => columns.map((values) => Number(values[i]))), left: places.length - kept.length };
}

const longOf = (rows, names) => ({
  subject: rows.flatMap((row, i) => row.map(() => `s${i + 1}`)),
  time: rows.flatMap((row) => row.map((_, j) => names[j])),
  value: rows.flat(),
});
const isConstant = (error) => /essentially constant/i.test(error.message);
/** Pairs of measurements by t-tests of their own: a pair whose difference is the same for everyone cannot be tested; the adjustment is for the others. */
function pairsByTTest(rows, names, places, tests, pAdjustMethod) {
  const column = (j) => rows.map((row) => row[j]);
  let constant;
  const results = places.map(([first, second]) => {
    try { return tests.tTest(column(second), column(first), { paired: true }); } catch (error) {
      if (!isConstant(error)) throw error;
      constant = error;
      return null;
    }
  });
  if (constant && !results.some(Boolean)) throw constant;
  const adjusted = tests.pAdjust(results.map((result) => result?.pValue ?? NaN), { method: pAdjustMethod });
  return {
    engine: results.filter(Boolean), pAdjustMethod, warnings: [...new Set(results.flatMap((result) => result?.warnings ?? []).map(String))],
    pairs: places.map(([first, second], i) => ({ group1: names[first], group2: names[second], statistic: results[i]?.statistic ?? null, pValue: results[i] ? adjusted[i] : null })),
  };
}
/** How many of the comparisons were tested: the adjustments are for these. */
export const testedPairs = (pairs) => pairs.filter(({ pValue }) => pValue !== null).length;

/** The interval of a mean of differences, for one of `count` comparisons (Bonferroni); null when the differences do not vary. */
function pairedInterval(second, first, confLevel, count, tests) {
  try {
    const { confInt } = tests.tTest(second, first, { paired: true, confLevel: 1 - (1 - confLevel) / count });
    return confInt.every(Number.isFinite) ? confInt : null;
  } catch { return null; }
}
/** The pairs of t-tests with their intervals: for all of them together unless the p-values are not adjusted either. */
export function withPairIntervals(pairs, rows, names, { confLevel, pAdjustMethod }, tests) {
  const column = (name) => rows.map((row) => row[names.indexOf(name)]);
  const count = pAdjustMethod === 'none' ? 1 : testedPairs(pairs);
  return pairs.map((pair) => ({ ...pair, confInt: pairedInterval(column(pair.group2), column(pair.group1), confLevel, count, tests) }));
}

const lower = (result) => result.rowNames.flatMap((group2, r) => result.colNames.flatMap((group1, c) => (c <= r
  ? [{ group1, group2, statistic: result.statistic?.[r]?.[c], pValue: result.pValue[r][c] }] : [])));

/** The analysis of variance of repeated measurements, corrected for sphericity (Greenhouse–Geisser), with Mauchly's test. */
export function repeatedAnova(rows, names, tests) {
  const fit = tests.aovEz(longOf(rows, names), { id: 'subject', dv: 'value', within: 'time' });
  const cell = (part, name) => { const at = part?.colNames.indexOf(name) ?? -1; return at < 0 ? undefined : part.table[0][at]; };
  const plain = tests.aovEz(longOf(rows, names), { id: 'subject', dv: 'value', within: 'time', correction: 'none' });
  return { fit, statistic: cell(fit.anova, 'F'), df: [cell(fit.anova, 'num Df'), cell(fit.anova, 'den Df')], pValue: cell(fit.anova, 'Pr(>F)'), ges: cell(fit.anova, 'ges'),
    plain: { df: [cell(plain.anova, 'num Df'), cell(plain.anova, 'den Df')], pValue: cell(plain.anova, 'Pr(>F)') },
    epsilon: fit.corrections?.table[0][0], mauchly: fit.sphericity ? { statistic: fit.sphericity.table[0][0], pValue: fit.sphericity.table[0][1] } : null, warnings: fit.warnings ?? [] };
}

/** The pairs of measurements. method: 't' and 'signed-rank' (each pair by itself, adjusted), 'conover', 'nemenyi'. */
export function repeatedPairs(rows, names, method, tests, { pAdjustMethod = 'holm' } = {}) {
  const columns = names.map((_, j) => rows.map((row) => row[j]));
  const [x, g] = [columns.flat(), columns.flatMap((values, j) => values.map(() => names[j]))];
  const options = { paired: true, pAdjustMethod, levels: { g: names } };
  if (method === 't') {
    const places = names.flatMap((_, second) => names.slice(0, second).map((__, first) => [first, second]));
    try {
      const result = tests.pairwiseTTest(x, g, options);
      return { engine: result, pairs: lower(result), pAdjustMethod: result.pAdjustMethod ?? null, warnings: result.warnings ?? [] };
    } catch (error) {
      // One pair that cannot be tested stops the test of all of them at once.
      if (!isConstant(error)) throw error;
      return pairsByTTest(rows, names, places, tests, pAdjustMethod);
    }
  }
  const result = method === 'signed-rank' ? tests.pairwiseWilcoxTest(x, g, options)
    : method === 'conover' ? tests.frdAllPairsConoverTest(rows, { pAdjustMethod }) : tests.frdAllPairsNemenyiTest(rows);
  // Of a matrix the engine names the columns by their numbers.
  const named = ['conover', 'nemenyi'].includes(method) ? { ...result, rowNames: names.slice(1), colNames: names.slice(0, -1) } : result;
  return { engine: result, pairs: lower(named), pAdjustMethod: result.pAdjustMethod ?? null, warnings: result.warnings ?? [] };
}

/**
 * Each measurement against one of them (its place in `names`), the pairs of measurements taken one by one:
 * [{ group1: the reference, group2, statistic, pValue }], the p-values adjusted for these comparisons only.
 */
export function againstMeasurement(rows, names, reference, method, tests, { pAdjustMethod = 'holm' } = {}) {
  const column = (j) => rows.map((row) => row[j]);
  const others = names.map((_, j) => j).filter((j) => j !== reference);
  if (method === 't') return pairsByTTest(rows, names, others.map((j) => [reference, j]), tests, pAdjustMethod);
  const engine = others.map((j) => tests.wilcoxTest(column(j), column(reference), { paired: true }));
  const adjusted = tests.pAdjust(engine.map(({ pValue }) => pValue), { method: pAdjustMethod });
  return {
    engine, pAdjustMethod, warnings: [...new Set(engine.flatMap(({ warnings }) => warnings ?? []).map(String))],
    pairs: others.map((j, i) => ({ group1: names[reference], group2: names[j], pValue: adjusted[i] })),
  };
}

/** Each subject's own slope over the numbers of the measurements (1, 2, 3, …), and the t-test of their mean against 0. */
export function repeatedTrend(rows, { confLevel = 0.95 }, tests) {
  const middle = (rows[0].length + 1) / 2;
  const size = rows[0].reduce((sum, _, j) => sum + (j + 1 - middle) ** 2, 0);
  const slopes = rows.map((row) => row.reduce((sum, value, j) => sum + (j + 1 - middle) * value, 0) / size);
  const test = tests.tTest(slopes, { mu: 0, confLevel });
  return { engine: test, slope: [test.estimate].flat()[0], statistic: test.statistic, df: [test.parameter].flat()[0], pValue: test.pValue, confInt: test.confInt, confLevel };
}
