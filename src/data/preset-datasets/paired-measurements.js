// Synthetic paired measurements for Bland–Altman and paired-sample examples.
export default {
  id: 'paired-measurements',
  name: { en: 'Paired method measurements', ja: '対応のある測定法の測定値' },
  description: {
    en: 'Two measurement methods applied to the same subjects on two occasions; each row is one paired occasion.',
    ja: '同じ対象を 2 回測定し、各回に 2 つの測定法を適用した合成データ。各行は対応する 1 回の測定。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All 20 rows were written by hand: 10 subjects, two occasions each; method_b is close to method_a with small positive and negative differences.',
  checked: '20 rows, 10 subjects with exactly two rows each. Both measurement columns range from 8.9 to 15.7; all values are finite. The paired differences range from -0.2 to 0.4, giving a small average bias while retaining within-subject replication for repeated-measures agreement.',
  variables: [
    { name: 'subject_id', type: 'text', role: 'nominal' },
    { name: 'method_a', type: 'number', role: 'continuous' },
    { name: 'method_b', type: 'number', role: 'continuous' },
  ],
  rows: [
    ['S01', 10.2, 10.5], ['S01', 10.8, 11.0],
    ['S02', 12.1, 12.0], ['S02', 12.4, 12.7],
    ['S03', 9.8, 10.1], ['S03', 10.1, 10.4],
    ['S04', 14.0, 13.8], ['S04', 14.5, 14.4],
    ['S05', 11.2, 11.0], ['S05', 11.6, 11.8],
    ['S06', 15.1, 15.4], ['S06', 15.5, 15.7],
    ['S07', 8.9, 9.1], ['S07', 9.3, 9.4],
    ['S08', 13.2, 13.0], ['S08', 13.6, 13.9],
    ['S09', 10.7, 10.8], ['S09', 11.1, 11.4],
    ['S10', 12.8, 12.6], ['S10', 13.0, 13.1],
  ],
};
