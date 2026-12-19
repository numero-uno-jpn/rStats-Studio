// Fixed first-difference sequence with a known initial level.
export default {
  id: 'simple-first-differences',
  name: { en: 'Simple first-difference sequence', ja: '単純な1階差分系列' },
  description: {
    en: 'Five first differences from a six-value level series, for demonstrating inverse differencing.',
    ja: '6個の水準系列から得た5個の1階差分。差分の逆変換の例。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The source level series is [10, 12, 11, 14, 14, 12]. Its consecutive first differences [2, -1, 3, 0, -2] are stored literally; no runtime differencing is performed.',
  checked: '5 finite differences; the initial level is 10. Cumulative addition reconstructs [10, 12, 11, 14, 14, 12] exactly. No missing values.',
  variables: [
    { name: 'step', type: 'integer', role: 'continuous' },
    { name: 'difference', type: 'number', role: 'continuous' },
  ],
  rows: [
    [1, 2],
    [2, -1],
    [3, 3],
    [4, 0],
    [5, -2],
  ],
};
