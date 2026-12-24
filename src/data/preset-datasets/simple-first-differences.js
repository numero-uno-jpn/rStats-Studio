// Fixed first-difference sequence with a known initial level.
export default {
  id: 'simple-first-differences',
  name: {
    en: 'Simple first-difference sequence',
    ja: '単純な1階差分系列',
    zh: '简单的一阶差分',
    ko: '간단한 1차 차분',
    es: 'Primeras diferencias sencillas',
    de: 'Einfache erste Differenzen',
    fr: 'Premières différences simples',
    'pt-BR': 'Primeiras diferenças simples',
  },
  description: {
    en: 'Five first differences from a six-value level series, for demonstrating inverse differencing.',
    ja: '6個の水準系列から得た5個の1階差分。差分の逆変換の例。',
    zh: '由 6 个值的序列得到的 5 个一阶差分，用于演示如何还原差分。',
    ko: '값 6개의 수열에서 얻은 1차 차분 5개. 차분을 되돌리는 예.',
    es: 'Cinco primeras diferencias de una serie de seis valores, para mostrar cómo deshacer la diferenciación.',
    de: 'Fünf erste Differenzen einer Reihe von sechs Werten, um das Rückgängigmachen der Differenzenbildung zu zeigen.',
    fr: 'Cinq premières différences d’une série de six valeurs, pour montrer comment annuler la différenciation.',
    'pt-BR': 'Cinco primeiras diferenças de uma série de seis valores, para mostrar como desfazer a diferenciação.',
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
