// rStats.js bootTTOST (rstats-ui metadata: tests.json).
export default {
  fn: 'bootTTOST',
  area: 'tests',
  category: 'compare',
  title: { en: 'Bootstrap t-test of equivalence', ja: 'ブートストラップ t 同等性検定' },
  terms: {
    en: ['bootstrap', 'TOST', 'equivalence test', 'minimal effect test', 'mean difference'],
    ja: ['ブートストラップ', 'TOST', '同等性検定', '最小効果検定', '平均差'],
  },
  overloads: [
    {
      id: 'sig-01', more: ['options.lowEqbound', 'options.highEqbound'],
      columns: { x: 'values', y: 'values' },
      example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.eqb': 1, 'options.paired': true, 'options.R': 499 } },
    }
  ],
};
