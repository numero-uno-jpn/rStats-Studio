// rStats.js friedmanTest (rstats-ui metadata: tests.json).
export default {
  fn: 'friedmanTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Friedman test', ja: 'フリードマン検定' },
  terms: {
    en: ['Friedman', 'rank sum', 'blocked design', 'repeated measures', 'nonparametric'],
    ja: ['フリードマン検定', '順位和', 'ブロック計画', '反復測定', 'ノンパラメトリック'],
  },
  overloads: [
    { id: 'sig-01', label: { en: 'Blocks-by-treatments matrix', ja: 'ブロック×処置の行列' }, columns: { y: 'matrix' }, columnKinds: { y: { kind: 'conditions', min: 2 } }, example: { data: { dataset: 'paired-measurements' }, columns: { y: ['method_a', 'method_b'] } } },
    {
      id: 'sig-02',
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: '{response} ~ {group} | {block}',
        slots: {
          response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } },
          group: { role: 'group', label: { en: 'Treatment', ja: '処置の列' } },
          block: { label: { en: 'Block', ja: 'ブロックの列' } },
        },
      },
      example: { data: { dataset: 'matched-binary-tests' }, slots: { response: 'risk_score', group: 'case', block: 'matched_set' }, levels: { case: [0, 1] } },
    },
  ],
};
