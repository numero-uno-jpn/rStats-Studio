// rStats.js tmerge (rstats-ui metadata: tests-4.json).
export default {
  fn: 'tmerge',
  area: 'tests',
  category: 'survival',
  title: { en: "Build start-stop survival data with time-dependent covariates", ja: "時間依存共変量を含む開始・終了生存データの作成" },
  terms: { en: ["tmerge", "counting process", "time-dependent covariates", "start stop", "survival data"], ja: ["tmerge", "計数過程", "時間依存共変量", "開始・終了", "生存データ"] },
  overloads: [{ id: 'sig-01', columns: { 'options.id': 'name', 'options.tstart': 'name', 'options.tstop': 'name' }, hidden: ['options.ops'] }],
};
