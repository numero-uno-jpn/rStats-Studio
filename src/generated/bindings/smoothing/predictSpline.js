// rStats.js predictSpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'predictSpline',
  area: 'smoothing',
  category: 'smoothing',
  title: { en: "Evaluate a spline object at new values", ja: "スプラインオブジェクトの新しい値での評価" },
  terms: { en: ["spline evaluation", "prediction", "derivative", "periodic spline", "natural spline"], ja: ["スプライン評価", "予測", "導関数", "周期スプライン", "自然スプライン"] },
  overloads: [{ id: 'sig-01', models: { s: ['interpSpline', 'periodicSpline', 'backSpline', 'polySpline'] }, columns: { x: 'values' } }],
};
