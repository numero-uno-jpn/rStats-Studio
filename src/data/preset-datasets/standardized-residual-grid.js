// A deterministic grid of standardised residual values for robust psi functions.
export default {
  id: 'standardized-residual-grid',
  name: {
    en: 'Standardised residual grid',
    ja: '標準化残差グリッド',
    zh: '标准化残差的网格',
    ko: '표준화 잔차의 격자',
    es: 'Rejilla de residuos estandarizados',
    de: 'Raster standardisierter Residuen',
    fr: 'Grille de résidus standardisés',
    'pt-BR': 'Grade de resíduos padronizados',
  },
  description: {
    en: 'A symmetric grid of representative standardised residual values for inspecting robust psi functions.',
    ja: 'ロバスト ψ 関数の形を調べるための、代表的な標準化残差の対称グリッド。',
    zh: '正负对称排列的 19 个残差值，用于查看稳健方法如何对待较大的残差。',
    ko: '양수와 음수로 대칭인 잔차 값 19개. 로버스트 방법이 큰 잔차를 어떻게 다루는지 보는 예.',
    es: '19 residuos simétricos en torno a cero, para ver cómo tratan los métodos robustos los residuos grandes.',
    de: '19 um null symmetrische Residuen, um zu sehen, wie robuste Verfahren große Residuen behandeln.',
    fr: '19 résidus symétriques autour de zéro, pour voir comment les méthodes robustes traitent les grands résidus.',
    'pt-BR': '19 resíduos simétricos em torno de zero, para ver como os métodos robustos tratam os resíduos grandes.',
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
