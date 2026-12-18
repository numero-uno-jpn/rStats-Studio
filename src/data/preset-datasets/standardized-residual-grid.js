// A deterministic grid of standardised residual values for robust psi functions.
export default {
  id: 'standardized-residual-grid',
  name: { en: 'Standardised residual grid', ja: '標準化残差グリッド' },
  description: {
    en: 'A symmetric grid of representative standardised residual values for inspecting robust psi functions.',
    ja: 'ロバスト ψ 関数の形を調べるための、代表的な標準化残差の対称グリッド。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The values -9 through 9 were written as an evenly spaced deterministic grid. They are evaluation points, not observed residuals.',
  checked: '19 distinct finite numeric values, symmetric about zero, including the default transition and cutoff regions used by Huber, Hampel, and Tukey bisquare psi functions.',
  variables: [
    { name: 'u', type: 'number', role: 'continuous' },
  ],
  rows: [
    [-9], [-8], [-7], [-6], [-5], [-4], [-3], [-2], [-1],
    [0],
    [1], [2], [3], [4], [5], [6], [7], [8], [9],
  ],
};
