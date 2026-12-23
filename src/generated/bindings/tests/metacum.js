// rStats.js metacum (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metacum', area: 'tests', category: 'meta-analysis',
  title: { en: "Cumulative meta-analysis (all options)", ja: "累積メタアナリシス (全オプション)" },
  terms: { en: ["cumulative meta-analysis", "study accumulation", "pooled effect", "common effect", "random effects"], ja: ["累積メタアナリシス", "研究の累積", "統合効果", "共通効果", "変量効果"] },
  overloads: [{ id: 'sig-01', models: { m: ['metabin', 'metacont', 'metacor', 'metagen', 'metainc', 'metamean', 'metaprop', 'metarate'] }, example: { data: { builtin: 'meta-binary' }, models: { m: 'metabin' } }}],
};
