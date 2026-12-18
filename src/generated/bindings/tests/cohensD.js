// rStats.js cohensD (rstats-ui metadata: tests.json).
export default {
  fn: 'cohensD',
  area: 'tests',
  category: 'compare',
  title: { en: "Cohen's d", ja: 'Cohen の d' },
  terms: {
    en: ["Cohen's d", 'standardized mean difference', 'effect size', 'paired samples', 'Hedges correction'],
    ja: ['Cohenのd', '標準化平均差', '効果量', '対応のある標本', 'Hedges補正'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', y: 'values' },
      example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.paired': true } },
    }
  ],
};
