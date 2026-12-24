// rStats.js rmaGlmm (rstats-ui metadata: tests-3.json).
export default {
  fn: 'rmaGlmm', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis by generalized linear mixed models", ja: "一般化線形混合モデルによるメタアナリシス" },
  terms: { en: ["metafor", "GLMM", "meta-analysis", "binary outcomes", "proportions", "incidence rates"], ja: ["metafor", "GLMM", "メタアナリシス", "二値アウトカム", "比率", "発生率"] },
  fits: true,
  overloads: [{ id: 'sig-01', more: ['options.n1i', 'options.n2i', 'options.ni'], columns: { 'options.ai': 'values', 'options.bi': 'values', 'options.ci': 'values', 'options.di': 'values', 'options.n1i': 'values', 'options.n2i': 'values', 'options.x1i': 'values', 'options.t1i': 'values', 'options.x2i': 'values', 'options.t2i': 'values', 'options.xi': 'values', 'options.mi': 'values', 'options.ni': 'values', 'options.ti': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { 'options.ai': 'Treatment events', 'options.bi': 'Treatment non-events', 'options.ci': 'Control events', 'options.di': 'Control non-events' }, values: { 'options.measure': 'OR' } }}],
};
