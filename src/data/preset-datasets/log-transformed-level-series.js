// Literal natural-log values of a small positive level series.
export default {
  id: 'log-transformed-level-series',
  name: { en: 'Log-transformed positive level series', ja: '正値系列の対数変換値' },
  description: {
    en: 'Six natural-log transformed values with a known original scale, for inverse Box–Cox demonstration.',
    ja: '元の水準が既知の6個の自然対数変換値。Box–Cox 逆変換の例。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The original positive levels are [10, 12, 11, 14, 14, 12]. Their natural logarithms are rounded to nine decimal places and stored literally.',
  checked: '6 finite transformed values with no missing values. Applying the inverse Box–Cox transform with lambda=0 (exponential) reconstructs the original levels [10, 12, 11, 14, 14, 12] to within 1e-8.',
  variables: [
    { name: 'step', type: 'integer', role: 'continuous' },
    { name: 'log_value', type: 'number', role: 'continuous' },
  ],
  rows: [
    [1, 2.302585093],
    [2, 2.484906650],
    [3, 2.397895273],
    [4, 2.639057330],
    [5, 2.639057330],
    [6, 2.484906650],
  ],
};
