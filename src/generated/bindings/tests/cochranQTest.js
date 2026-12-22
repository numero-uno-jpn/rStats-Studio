// rStats.js cochranQTest (rstats-ui metadata: tests-1.json).
export default {
  fn: 'cochranQTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Cochran's Q test", ja: 'コクランの Q 検定' },
  terms: {
    en: ['Cochran Q', 'binary responses', 'complete block design', 'related proportions', 'repeated measures'],
    ja: ['コクランの Q 検定', '二値応答', '完全ブロック計画', '対応のある比率', '反復測定'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { y: 'matrix' }, columnKinds: { y: { kind: 'binaryConditions', min: 2 } },
      example: { data: { dataset: 'matched-binary-tests' }, columns: { y: ['response_a', 'response_b', 'response_c'] } },
    },
  ],
};
