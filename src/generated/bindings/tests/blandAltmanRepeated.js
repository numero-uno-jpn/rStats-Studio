// rStats.js blandAltmanRepeated (rstats-ui metadata: tests.json).
export default {
  fn: 'blandAltmanRepeated',
  area: 'tests',
  category: 'relationships',
  title: { en: 'Repeated-measures limits of agreement', ja: '反復測定の一致限界' },
  terms: {
    en: ['repeated measurements', 'Bland-Altman', 'limits of agreement', 'subject effects', 'measurement agreement'],
    ja: ['反復測定', 'Bland・Altman', '一致限界', '被験者効果', '測定の一致'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', y: 'values', subject: 'values', 'options.ySubject': 'values' },
      example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b', subject: 'subject_id' } },
    }
  ],
};
