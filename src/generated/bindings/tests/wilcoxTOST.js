// rStats.js wilcoxTOST (rstats-ui metadata: tests-5.json).
export default {
  fn: 'wilcoxTOST', area: 'tests', category: 'compare',
  title: { en: "Two one-sided Wilcoxon tests for equivalence", ja: "Wilcoxon 検定による同等性の 2 つの片側検定" },
  terms: { en: ["Wilcoxon TOST", "equivalence test", "Mann Whitney", "Hodges Lehmann", "rank-based effect size"], ja: ["Wilcoxon TOST", "同等性検定", "Mann–Whitney", "Hodges–Lehmann", "順位ベース効果量"] },
  overloads: [{ id: 'sig-01', more: ['options.lowEqbound', 'options.highEqbound'], columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.eqb': 0.5, 'options.paired': true } }}],
};
