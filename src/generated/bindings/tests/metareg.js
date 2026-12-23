// rStats.js metareg (rstats-ui metadata: tests-3.json).
export default {
  fn: 'metareg', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-regression (all options)", ja: "メタ回帰 (全オプション)" },
  terms: { en: ["meta-regression", "study moderators", "effect estimates", "meta-analysis", "moderator matrix"], ja: ["メタ回帰", "研究モデレーター", "効果量", "メタアナリシス", "モデレーター行列"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { m: ['metabin', 'metacont', 'metacor', 'metagen', 'metainc', 'metamean', 'metaprop', 'metarate'] }, columns: { mods: 'matrix' }, columnKinds: { mods: { kind: 'covariates' } }, example: { data: { builtin: 'meta-regression' }, models: { m: 'metagen' }, columns: { mods: ['Moderator'] } }}],
};
