// rStats.js escalc (rstats-ui metadata: tests-1.json).
export default {
  fn: 'escalc',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: 'Study-level effect sizes', ja: '研究単位の効果量' },
  terms: {
    en: ['effect size', 'sampling variance', 'meta-analysis', 'risk ratio', 'mean difference', 'correlation'],
    ja: ['効果量', '標本分散', 'メタ解析', 'リスク比', '平均差', '相関'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-01',
      example: { data: { builtin: 'meta-binary' }, values: { measure: 'OR' }, columns: { 'options.ai': 'Treatment events', 'options.bi': 'Treatment non-events', 'options.ci': 'Control events', 'options.di': 'Control non-events' } },
      columns: {
        'options.ai': 'values', 'options.bi': 'values', 'options.ci': 'values', 'options.di': 'values',
        'options.m1i': 'values', 'options.sd1i': 'values', 'options.n1i': 'values',
        'options.m2i': 'values', 'options.sd2i': 'values', 'options.n2i': 'values',
        'options.ri': 'values', 'options.ni': 'values',
        'options.x1i': 'values', 'options.t1i': 'values', 'options.x2i': 'values', 'options.t2i': 'values',
        'options.xi': 'values', 'options.mi': 'values', 'options.ti': 'values',
      },
    },
  ],
};
