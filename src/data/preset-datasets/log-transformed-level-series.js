// Literal natural-log values of a small positive level series.
export default {
  id: 'log-transformed-level-series',
  name: {
    en: 'Log-transformed positive level series',
    ja: '正値系列の対数変換値',
    zh: '取对数后的正值序列',
    ko: '로그 변환한 양의 값',
    es: 'Serie positiva transformada con logaritmos',
    de: 'Logarithmierte positive Reihe',
    fr: 'Série positive transformée en logarithmes',
    'pt-BR': 'Série positiva transformada em logaritmos',
  },
  description: {
    en: 'Six natural-log transformed values with a known original scale, for inverse Box–Cox demonstration.',
    ja: '元の水準が既知の6個の自然対数変換値。Box–Cox 逆変換の例。',
    zh: '6 个取自然对数的值，用于演示如何还原到原来的尺度。',
    ko: '자연로그로 변환한 값 6개. 원래 척도로 되돌리는 예.',
    es: 'Seis valores en logaritmo natural, para mostrar cómo volver a la escala original.',
    de: 'Sechs natürlich logarithmierte Werte, um die Rückkehr zur ursprünglichen Skala zu zeigen.',
    fr: 'Six valeurs en logarithme naturel, pour montrer le retour à l’échelle d’origine.',
    'pt-BR': 'Seis valores em logaritmo natural, para mostrar como voltar à escala original.',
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
