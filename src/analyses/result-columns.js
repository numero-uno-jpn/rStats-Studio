// What a result can give back to the data as new columns, one value for each row it used (docs/UI_SPECIFICATION.ja.md §54).
//
//   OUTPUTS[result.kind](result, options, record) → { sources: [ids of the columns read], outputs: [{ id, name, type, role, chosen, values, … }], places }
//
// `places`: where the rows used stand among those given to the analysis; without it they are the rows with a number in all sources.
// `elsewhere`: the value of an output in the rows that were not used (without it they stay empty).
// `values` are those of the calculated result, in the order of the rows used. The rows themselves are found from the data
// kept with the card, so that nothing about them has to come back from the calculation.
import { classifyCard, contentKey } from '../services/analysis-signature.js';
import { isLive, isResultColumn } from '../services/transforms/derived-columns.js';
import { rowsOf } from './figures-shared.js';
import { matchedSets } from './propensity/sets.js';
import { completeRows } from './row-numbers.js';

/** Below this p value the tested value is marked as an outlier. */
export const OUTLIER_LEVEL = 0.05;

const nominal = { type: 'integer', role: 'nominal' };
const amount = { type: 'number', role: 'continuous' };
const clusters = (id, name) => (result, options) => ({
  sources: options.multivariateVariables,
  outputs: [{ id, name, what: 'cluster', chosen: true, ...nominal, values: result.clusterLabels }],
});
/** The score, and who was matched with whom or the weight of each person. */
function propensity({ design }, options) {
  const score = (name) => (design.scores?.length ? [{ id: 'ps', name, what: 'ps', chosen: true, ...amount, values: design.scores }] : []);
  const base = { sources: [options.psTreatmentVariable, ...options.psCovariates], places: design.places, total: design.total };
  if (design.method !== 'match') return { ...base, outputs: [...score('ps_iptw'), { id: 'weight', name: 'weight_iptw', what: 'weight', chosen: true, ...amount, values: design.weights }] };
  // The sets are numbered from 1, in the order of the pairs.
  const numbers = new Map();
  const sets = matchedSets(design);
  for (const treated of design.pairs.treated) if (!numbers.has(sets[treated])) numbers.set(sets[treated], numbers.size + 1);
  return {
    ...base,
    outputs: [
      ...score('ps_psm'),
      ...(design.logits ? [{ id: 'logit', name: 'logit_ps_psm', what: 'logit', chosen: false, ...amount, values: design.logits }] : []),
      { id: 'matched', name: 'matched_psm', what: 'matched', chosen: true, ...nominal, values: design.weights.map((weight) => Number(weight > 0)), elsewhere: 0 },
      { id: 'pair', name: 'pair_psm', what: 'pair', chosen: true, ...nominal, values: sets.map((set) => numbers.get(set) ?? null) },
      // Empty rather than 0 without a partner: a weight of 0 stops a weighted Cox regression.
      { id: 'weight', name: 'weight_psm', what: 'matchWeight', chosen: true, ...amount, values: design.weights.map((weight) => weight || null) },
    ],
  };
}
const finite = (value) => (Number.isFinite(value) ? value : null);
const numbers = (values) => Array.from(values ?? [], finite);
/** A value for each row of a fitted model; those the model does not have (see analyses/row-values.js) are not offered. */
function modelOutputs(suffix, items) {
  return items.filter(([, , values]) => values).map(([id, what, values, chosen = false]) => ({ id, name: `${id}_${suffix}`, what, chosen, ...amount, values }));
}
const model = (list) => (result, options, record) => ({
  sources: result.rows ? record.dependencies?.columnIds : null, places: result.rows?.places, total: result.rows?.total,
  outputs: result.rows ? list(result, result.rows.values) : [],
});
const regression = model(({ values: fit }, { standardized, leverage, cooks }) => modelOutputs('lm', [
  ['fitted', 'fitted', numbers(fit.fittedValues), true], ['resid', 'residual', numbers(fit.residuals), true],
  ['rstandard', 'standardized', standardized], ['leverage', 'leverage', leverage], ['cooks', 'cooks', cooks],
]));
const glm = model(({ fit }, { deviance, pearson, leverage, cooks }) => modelOutputs('glm', [
  ['fitted', fit.family === 'binomial' || fit.family === 'quasibinomial' ? 'probability' : 'fitted', numbers(fit.fittedValues), true],
  ['resid', 'devianceResidual', deviance, true], ['pearson', 'pearson', pearson], ['leverage', 'leverage', leverage], ['cooks', 'cooks', cooks],
]));
const coxph = model(({ values: fit }, { martingale, deviance }) => modelOutputs('coxph', [
  ['lp', 'linearPredictor', numbers(fit.linearPredictors), true], ['martingale', 'martingale', martingale], ['deviance', 'devianceResidual', deviance],
]));
/** The group the discriminant analysis puts each row in, with its probabilities and scores. */
function lda({ fit, prediction }, options) {
  const omitted = new Set(fit.naAction?.omitted ?? []);
  const total = prediction.class.length + omitted.size;
  const inNumbers = prediction.class.every((value) => value === null || (value !== '' && Number.isInteger(Number(value))));
  const table = ({ cols, values }, describe) => (cols ?? []).map((col, k) => ({ chosen: false, ...amount, ...describe(col, k), values: values.map((row) => finite(row[k])) }));
  return {
    sources: [options.multivariateLdaGrouping, ...options.multivariateLdaPredictors], total,
    places: Array.from({ length: total }, (_, index) => index).filter((index) => !omitted.has(index)),
    outputs: [
      { id: 'class', name: 'class_lda', what: 'class', chosen: true, type: inNumbers ? 'integer' : 'text', role: 'nominal', values: inNumbers ? prediction.class.map((value) => (value === null ? null : Number(value))) : prediction.class },
      ...table(prediction.posterior, (group) => ({ id: 'prob:' + group, name: `prob_${group}_lda`, what: 'groupProbability', number: group })),
      ...table(prediction.x, (_, k) => ({ id: `ld${k + 1}`, name: `LD${k + 1}_lda`, what: 'discriminant', number: k + 1 })),
    ],
  };
}
function decomposition({ values: parts, places, total, method }, options) {
  // A seasonal part is not there for a series without seasons.
  const items = [['trend', true], ['seasonal', false], ['remainder', true]].filter(([part]) => parts[part]?.length && !Array.isArray(parts[part][0]));
  return {
    sources: places ? [options.decompValueVariable, options.decompOrderVariable].filter(Boolean) : null, places, total,
    outputs: items.map(([part, chosen]) => ({ id: part, name: `${part}_${method}`, what: part, chosen, ...amount, values: numbers(parts[part]) })),
  };
}
const OUTPUTS = {
  regression,
  glm,
  coxph,
  decomposition,
  'multivariate-lda': lda,
  'multivariate-cancor': ({ canonical: { places, sets, total } }, options) => ({
    sources: [...options.multivariateCanonicalFirst, ...options.multivariateCanonicalSecond], places, total,
    outputs: sets.flatMap(({ scores }, side) => scores[0].map((_, k) => ({
      id: `${'uv'[side]}${k + 1}`, name: `${'UV'[side]}${k + 1}_cancor`, what: side ? 'canonicalSecond' : 'canonicalFirst', number: k + 1, chosen: k === 0, ...amount, values: scores.map((line) => finite(line[k])),
    }))),
  }),
  'multivariate-mca': ({ mca: { kept, places, scores, total } }, options) => ({
    sources: [...options.multivariateMcaVariables, ...options.multivariateMcaSupplementary], places, total,
    outputs: scores.some((line) => line.some(Number.isFinite)) ? Array.from({ length: kept }, (_, k) => ({ id: `dim${k + 1}`, name: `Dim${k + 1}_mca`, what: 'dimension', number: k + 1, chosen: k < 2, ...amount, values: scores.map((line) => finite(line[k])) })) : [],
  }),
  'multivariate-mds': (result, options) => ({
    sources: options.multivariateVariables,
    outputs: (result.fit.points.values[0] ?? []).map((_, k) => ({
      id: `dim${k + 1}`, name: `MDS${k + 1}`, what: 'dimension', number: k + 1, chosen: k < 2, ...amount, values: result.fit.points.values.map((row) => finite(row[k])),
    })),
  }),
  propensity,
  'multivariate-kmeans': clusters('kmeans', 'cluster_kmeans'),
  'multivariate-cluster': clusters('hclust', 'cluster_hclust'),
  'multivariate-pca': (result, options) => ({
    sources: options.multivariateVariables,
    outputs: (result.fit.x[0] ?? []).map((_, k) => ({
      id: `pc${k + 1}`, name: `PC${k + 1}_pca`, what: 'component', number: k + 1, chosen: k < 2, type: 'number', role: 'continuous', values: result.fit.x.map((scores) => scores[k]),
    })),
  }),
  descriptives: ({ outlierTest: test }, options) => ({
    sources: [options.analysisVariable],
    outputs: test?.available ? [{
      id: 'grubbs', name: 'outlier_grubbs', what: 'outlier', chosen: true, ...nominal, found: test.result.pValue < OUTLIER_LEVEL,
      // Rows with the same value cannot be told apart: all of them are marked.
      values: (rows, [name]) => rows.map((row) => (test.result.pValue < OUTLIER_LEVEL && Number(row[name]) === test.testedValue ? 1 : 0)),
    }] : [],
  }),
};

/** The rows at these places of those given to the analysis; null when they cannot be told. */
function rowsAt(record, places, total) {
  const given = rowsOf(record);
  return given?.length === total ? { rows: places.map((at) => given[at]) } : null;
}

/** The columns a card offers: { sources, rowCount, outputs: [{ …, values: Map(row id → value) }] }; null when it has none. */
export function resultColumns(record) {
  const make = OUTPUTS[record?.result?.kind];
  if (!make || !record.options || record.draft) return null;
  const { sources, outputs, places, total } = make(record.result, record.options, record);
  const used = outputs.length && Array.isArray(sources) ? (places ? rowsAt(record, places, total) : completeRows(record, sources)) : null;
  if (!used) return null;
  const made = outputs.map((output) => {
    const values = typeof output.values === 'function' ? output.values(used.rows, used.names) : output.values;
    const others = output.elsewhere === undefined ? [] : record.inputSnapshot.dataset.rows.map((row) => [row.__rowId, output.elsewhere]);
    return { ...output, count: values?.length, values: new Map([...others, ...used.rows.map((row, index) => [row.__rowId, values?.[index] ?? null])]) };
  });
  // Another number of rows than of values: they could stand beside the wrong rows.
  if (made.some(({ count }) => count !== used.rows.length)) return null;
  return { sources, rowCount: used.rows.length, outputs: made };
}

/** A short text of the values of an output with their rows, whatever the order of the rows. */
export const outputKey = ({ values }) => contentKey([...values].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/**
 * How a column made from a result stands to it now: 'same', 'differs', 'old' (the card itself waits to be calculated again)
 * or 'gone' (no such card or no such value in it any more). `output` is there for the first two.
 */
export function resultColumnState(variable, dataset, records) {
  const { recordId, output: id, key } = variable.derivedFrom.analysis;
  const record = records.find((item) => item.id === recordId);
  if (!record) return { state: 'gone', record: null };
  if (classifyCard(record, dataset, records).state !== 'latest') return { state: 'old', record };
  const output = resultColumns(record)?.outputs.find((item) => item.id === id);
  if (!output) return { state: 'gone', record };
  return { state: outputKey(output) === key ? 'same' : 'differs', record, output };
}

/** Whether the card reads the column, directly or through columns made from it: its values would then be made from themselves. */
export function readsColumn(record, columnId, variables, records) {
  const seen = new Set();
  const visit = (ids) => ids.some((id) => {
    if (id === columnId) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    const variable = variables.find((item) => item.id === id);
    if (isLive(variable)) return visit(variable.derivedFrom.sources);
    if (!isResultColumn(variable)) return false;
    return visit(records.find((item) => item.id === variable.derivedFrom.analysis.recordId)?.dependencies?.columnIds ?? []);
  });
  return visit(record.dependencies?.columnIds ?? []);
}
