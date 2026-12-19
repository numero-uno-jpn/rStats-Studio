// rStats.js metainf (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metainf', area: 'tests', category: 'meta-analysis',
  title: { en: "Leave-one-out meta-analysis", ja: "1 研究除外メタアナリシス" },
  terms: { en: ["leave one out", "influence analysis", "meta-analysis", "study influence", "pooled effect"], ja: ["1研究除外", "影響分析", "メタアナリシス", "研究の影響", "統合効果"] },
  overloads: [{ id: 'sig-01', models: { m: ['metabin', 'metacont', 'metacor', 'metagen', 'metainc', 'metamean', 'metaprop', 'metarate'] }, example: { data: { builtin: 'meta-binary' }, models: { m: 'metabin' } }}],
};
