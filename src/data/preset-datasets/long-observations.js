// Synthetic long-format repeated measurements for pivot_wider examples.
export default {
  id: 'long-observations',
  name: { en: 'Long-format paired measurements', ja: '縦長形式の対応測定' },
  description: {
    en: 'Two conditions measured on each of eight subjects, stored as one row per subject-condition pair.',
    ja: '8 人の各対象者を 2 条件で測定し、対象者・条件の組ごとに 1 行で記録したデータ。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All values were written by hand as a small example of paired repeated measurements; no real participants or measurements are represented.',
  checked: '8 subjects, exactly two condition rows per subject (A and B), 16 rows total; values are finite and no key combination is duplicated.',
  variables: [
    { name: 'subject_id', type: 'text', role: 'nominal' },
    { name: 'condition', type: 'text', role: 'nominal', levels: ['A', 'B'] },
    { name: 'value', type: 'number', role: 'continuous' },
  ],
  rows: [
    ['S01', 'A', 12.1], ['S01', 'B', 13.0],
    ['S02', 'A', 11.4], ['S02', 'B', 12.2],
    ['S03', 'A', 13.2], ['S03', 'B', 13.8],
    ['S04', 'A', 10.8], ['S04', 'B', 11.6],
    ['S05', 'A', 14.0], ['S05', 'B', 14.7],
    ['S06', 'A', 12.8], ['S06', 'B', 13.5],
    ['S07', 'A', 11.7], ['S07', 'B', 12.4],
    ['S08', 'A', 13.5], ['S08', 'B', 14.1],
  ],
};
