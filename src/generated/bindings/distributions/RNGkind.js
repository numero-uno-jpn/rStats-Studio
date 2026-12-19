// rStats.js RNGkind (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'RNGkind', area: 'distributions', category: 'describe',
  title: { en: "Random number generator configuration", ja: "乱数生成器の種類設定" },
  terms: { en: ["random number generator","RNG kind","sampling algorithm","reproducibility"], ja: ["乱数生成器","RNGの種類","サンプリングアルゴリズム","再現性"] },
  overloads: [{ id: 'sig-01', example: { values: { 'options.kind': "L'Ecuyer-CMRG", 'options.sampleKind': 'Rejection' } } }],
};
