// rStats.js cronbachAlpha (rstats-ui metadata: tests-1.json).
export default {
  fn: 'cronbachAlpha',
  area: 'tests',
  category: 'describe',
  title: { en: "Cronbach's alpha", ja: 'クロンバックの α 係数' },
  terms: {
    en: ['internal consistency', 'scale reliability', 'item analysis', 'Guttman lambda', 'inter-item correlation'],
    ja: ['内的一貫性', '尺度の信頼性', '項目分析', 'グットマンのラムダ', '項目間相関'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'matrix' }, columnKinds: { x: { kind: 'items', min: 2, missing: 'leaveOut' } },
      example: { data: { sample: 'student-performance' }, columns: { x: ['G1', 'G2', 'G3'] } },
    },
  ],
};
