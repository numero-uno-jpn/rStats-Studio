// rStats.js clogit (rstats-ui metadata: tests-1.json).
export default {
  fn: 'clogit',
  area: 'tests',
  category: 'models',
  title: { en: 'Conditional logistic regression', ja: '条件付きロジスティック回帰' },
  terms: {
    en: ['conditional logistic regression', 'matched case-control', 'matched sets', 'stratified likelihood', 'odds ratio'],
    ja: ['条件付きロジスティック回帰', 'マッチドケースコントロール', '対応のある症例対照', '層別尤度', 'オッズ比'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-01',
      columns: { y: 'values', x: 'matrix', strata: 'values' }, columnKinds: { x: { kind: 'covariates' } },
      example: { data: { dataset: 'matched-binary-tests' }, columns: { y: 'case', x: ['risk_score'], strata: 'matched_set' } },
    },
  ],
};
