// rStats.js tTOST (rstats-ui metadata: tests-4.json).
export default {
  fn: 'tTOST', area: 'tests', category: 'compare',
  title: { en: "Two one-sided tests for standardized mean equivalence", ja: "標準化平均の同等性に関する 2 つの片側検定" },
  terms: { en: ["TOST", "standardized mean difference", "equivalence", "minimal effect", "Hedges g"], ja: ["TOST", "標準化平均差", "同等性", "最小効果", "Hedgesのg"] },
  overloads: [{ id: 'sig-01', more: ['options.lowEqbound', 'options.highEqbound'], columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.eqb': 0.5, 'options.paired': true, 'options.eqboundType': 'SMD', 'options.rmCorrection': true } }}],
};
