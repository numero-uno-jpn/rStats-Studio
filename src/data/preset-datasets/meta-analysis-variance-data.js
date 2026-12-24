// Two correlated study-level effects with a known sampling covariance matrix.
export default {
  id: 'meta-analysis-variance-data',
  name: {
    en: 'Meta-analysis estimates and sampling variances',
    ja: 'メタ分析の効果量と標本分散',
    zh: '荟萃分析的效应量及其方差',
    ko: '메타분석의 효과크기와 분산',
    es: 'Efectos de un metaanálisis y sus varianzas',
    de: 'Effekte einer Metaanalyse und ihre Varianzen',
    fr: 'Effets d’une méta-analyse et leurs variances',
    'pt-BR': 'Efeitos de uma metanálise e suas variâncias',
  },
  description: {
    en: 'Two synthetic effect estimates with sampling variances and a positive-definite 2 × 2 sampling covariance matrix.',
    ja: '標本分散と正定値の 2 × 2 標本共分散行列を持つ、合成した 2 つの効果量。',
    zh: '两个虚构的效应量，以及它们的抽样方差和 2 × 2 协方差矩阵。',
    ko: '가상의 효과크기 2개와 그 표본분산, 2 × 2 공분산 행렬.',
    es: 'Dos efectos ficticios con sus varianzas muestrales y su matriz de covarianzas 2 × 2.',
    de: 'Zwei fiktive Effekte mit Stichprobenvarianzen und ihrer 2 × 2-Kovarianzmatrix.',
    fr: 'Deux effets fictifs avec leurs variances d’échantillonnage et leur matrice de covariance 2 × 2.',
    'pt-BR': 'Dois efeitos fictícios com suas variâncias amostrais e a matriz de covariância 2 × 2.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand: yi values 0.20 and 0.50; diagonal sampling variances 0.04 and 0.05; covariance 0.01.',
  checked: 'Two finite effect estimates and positive variances. The covariance matrix [[0.04, 0.01], [0.01, 0.05]] is symmetric and positive definite (determinant 0.0019). The separate vi column matches its diagonal.',
  variables: [
    { name: 'study_id', type: 'text', role: 'nominal' },
    { name: 'yi', type: 'number', role: 'continuous' },
    { name: 'vi', type: 'number', role: 'continuous' },
    { name: 'v_col1', type: 'number', role: 'continuous' },
    { name: 'v_col2', type: 'number', role: 'continuous' },
  ],
  rows: [
    ['Study A', 0.20, 0.04, 0.04, 0.01],
    ['Study B', 0.50, 0.05, 0.01, 0.05],
  ],
};
