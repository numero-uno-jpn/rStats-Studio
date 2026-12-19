// rStats.js regrid (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'regrid',
  area: 'emmeans',
  category: 'models',
  title: { en: 'Re-express an estimated marginal means grid', ja: '推定周辺平均グリッドの尺度変換' },
  terms: {
    en: ['regrid', 'response scale', 'link scale', 'back transformation', 'delta method'],
    ja: ['再グリッド化', '応答尺度', 'リンク尺度', '逆変換', 'デルタ法'],
  },
  fits: true,
  overloads: [{ id: 'sig-01', models: { grid: ['refGrid', 'emmeans', 'emtrends', 'contrast', 'pairs', 'regrid'] } , example: {"data":{"sample":"palmer-penguins"},"models":{"grid":"emmeans"},"values":{"options.transform":"log"}}}],
};
