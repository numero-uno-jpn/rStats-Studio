// What a result can give back to the data as new columns, one value for each row it used (docs/UI_SPECIFICATION.ja.md §54).
//
//   OUTPUTS[result.kind](result, options) → { sources: [ids of the columns read], outputs: [{ id, name, type, role, chosen, values, … }] }
//
// `values` are those of the calculated result, in the order of the rows used. The rows themselves are found from the data
// kept with the card, so that nothing about them has to come back from the calculation.
import { classifyCard, contentKey } from '../services/analysis-signature.js';
import { isLive, isResultColumn } from '../services/transforms/derived-columns.js';
import { completeRows } from './row-numbers.js';

/** Below this p value the tested value is marked as an outlier. */
export const OUTLIER_LEVEL = 0.05;

const nominal = { type: 'integer', role: 'nominal' };
const clusters = (id, name) => (result, options) => ({
  sources: options.multivariateVariables,
  outputs: [{ id, name, what: 'cluster', chosen: true, ...nominal, values: result.clusterLabels }],
});
const OUTPUTS = {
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

/** The columns a card offers: { sources, rowCount, outputs: [{ …, values: Map(row id → value) }] }; null when it has none. */
export function resultColumns(record) {
  const make = OUTPUTS[record?.result?.kind];
  if (!make || !record.options || record.draft) return null;
  const { sources, outputs } = make(record.result, record.options);
  const used = outputs.length && Array.isArray(sources) ? completeRows(record, sources) : null;
  if (!used) return null;
  const made = outputs.map((output) => {
    const values = typeof output.values === 'function' ? output.values(used.rows, used.names) : output.values;
    return { ...output, count: values?.length, values: new Map(used.rows.map((row, index) => [row.__rowId, values?.[index] ?? null])) };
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
