// rStats.js hedgesG (rstats-ui metadata: tests-2.json).
export default {
  fn: 'hedgesG',
  area: 'tests',
  category: 'compare',
  title: { en: "Hedges' g effect size", ja: "Hedges の g 効果量" },
  terms: { en: ["Hedges g", "Cohen d", "effect size", "standardized mean difference", "small-sample correction"], ja: ["Hedgesのg", "Cohenのd", "効果量", "標準化平均差", "小標本補正"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'sample_a', y: 'sample_b' } } }],
};
