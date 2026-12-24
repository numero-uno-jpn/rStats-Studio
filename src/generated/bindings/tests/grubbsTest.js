// rStats.js grubbsTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'grubbsTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Grubbs' test for one outlier", ja: "Grubbs の外れ値検定" },
  terms: { en: ["Grubbs test", "single outlier", "outlier detection", "normality", "extreme observation"], ja: ["Grubbs検定", "単一外れ値", "外れ値検出", "正規性", "極端な観測値"] },
  overloads: [{ id: 'sig-01', hidden: ['options.type'], // Types 11 and 20 are named but not calculated.
    columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
