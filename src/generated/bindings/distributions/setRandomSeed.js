// rStats.js setRandomSeed (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'setRandomSeed', area: 'distributions', category: 'describe',
  title: { en: "Restore a random generator state", ja: "乱数生成器の状態を復元" },
  terms: { en: ["random number generator","RNG state","random seed","reproducibility"], ja: ["乱数生成器","RNG状態","乱数シード","再現性"] },
  overloads: [{ id: 'sig-01', example: { values: { state: [10407, 1806547166, -983674937, 643431772, 1162448557, -959247990, -133913213] } } }],
};
