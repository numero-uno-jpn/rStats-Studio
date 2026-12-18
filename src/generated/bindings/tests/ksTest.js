// rStats.js ksTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'ksTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Kolmogorov–Smirnov test", ja: "Kolmogorov–Smirnov 検定" },
  terms: { en: ["Kolmogorov Smirnov", "distribution test", "two-sample test", "goodness of fit", "empirical distribution"], ja: ["Kolmogorov–Smirnov検定", "分布検定", "2標本検定", "適合度", "経験分布"] },
  overloads: [{ id: 'sig-02', formula: { path: 'formula', template: '{response} ~ {group}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '標本値' } }, group: { role: 'group', label: { en: 'Group', ja: '群' } } } }, example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'sex' }, levels: { sex: ['female', 'male'] } } }],
};
