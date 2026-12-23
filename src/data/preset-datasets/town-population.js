// Synthetic population of a town by age group and sex (population pyramid).
export default {
  id: 'town-population',
  name: {
    en: 'Population of a town (synthetic)',
    ja: 'ある町の人口 (合成データ)',
    zh: '某城镇的人口（合成数据）',
    ko: '한 마을의 인구(합성 데이터)',
    es: 'Población de una ciudad (datos sintéticos)',
    de: 'Bevölkerung einer Stadt (synthetisch)',
    fr: 'Population d’une ville (données synthétiques)',
    'pt-BR': 'População de uma cidade (dados sintéticos)',
  },
  description: {
    en: 'An invented town: the number of people in each five-year age group and sex. The age is the first year of the group (65 means 65–69).',
    ja: '架空の町。5 歳ごとの年齢層と性別の人数。年齢は各層の初めの年 (65 は 65〜69 歳)。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '19 age groups × 2 sexes = 38 rows; 9220 people in all; no missing values.',
  variables: [
    { name: 'age', type: 'integer', role: 'continuous', label: 'Age (years)' },
    { name: 'sex', type: 'factor', role: 'nominal', label: 'Sex', levels: ['Female', 'Male'] },
    { name: 'people', type: 'integer', role: 'continuous', label: 'People' },
  ],
  rows: [
    [0, 'Female', 172], [0, 'Male', 181], [5, 'Female', 188], [5, 'Male', 197],
    [10, 'Female', 201], [10, 'Male', 212], [15, 'Female', 214], [15, 'Male', 223],
    [20, 'Female', 226], [20, 'Male', 235], [25, 'Female', 219], [25, 'Male', 231],
    [30, 'Female', 238], [30, 'Male', 249], [35, 'Female', 262], [35, 'Male', 270],
    [40, 'Female', 291], [40, 'Male', 298], [45, 'Female', 334], [45, 'Male', 338],
    [50, 'Female', 352], [50, 'Male', 349], [55, 'Female', 318], [55, 'Male', 309],
    [60, 'Female', 305], [60, 'Male', 290], [65, 'Female', 341], [65, 'Male', 316],
    [70, 'Female', 372], [70, 'Male', 328], [75, 'Female', 296], [75, 'Male', 238],
    [80, 'Female', 214], [80, 'Male', 146], [85, 'Female', 128], [85, 'Male', 68],
    [90, 'Female', 52], [90, 'Male', 19],
  ],
};
