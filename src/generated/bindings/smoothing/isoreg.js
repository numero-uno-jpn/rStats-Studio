// rStats.js isoreg (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'isoreg',
  area: 'smoothing',
  category: 'models',
  title: { en: "Isotonic regression", ja: "アイソトニック回帰" },
  terms: { en: ["isotonic regression", "monotone regression", "pool adjacent violators", "PAVA", "order restriction"], ja: ["アイソトニック回帰", "単調回帰", "隣接違反プール法", "PAVA", "順序制約"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'dose-response' }, columns: { x: 'dose', y: 'response' } } }],
};
