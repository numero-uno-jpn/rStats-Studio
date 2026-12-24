// Synthetic severity of symptoms at three visits, one row per course (alluvial diagram).
export default {
  id: 'symptom-severity-visits',
  name: {
    en: 'Severity of symptoms at three visits (synthetic)',
    ja: '3 回の受診での症状の重さ (合成データ)',
    zh: '三次就诊时的症状严重程度（合成数据）',
    ko: '세 번의 방문에서 본 증상 정도(합성 데이터)',
    es: 'Gravedad de los síntomas en tres visitas (datos sintéticos)',
    de: 'Schwere der Symptome bei drei Besuchen (synthetisch)',
    fr: 'Gravité des symptômes à trois visites (données synthétiques)',
    'pt-BR': 'Gravidade dos sintomas em três consultas (dados sintéticos)',
  },
  description: {
    en: 'The severity at the start, after 3 months and after 6 months, with the number of invented patients who had each course.',
    ja: '開始時、3 か月後、6 か月後の重さの組み合わせと、その経過をたどった架空の患者数。',
    zh: '开始时、3 个月后和 6 个月后严重程度的各种组合，以及对应的虚构患者人数。',
    ko: '시작 때, 3개월 뒤, 6개월 뒤의 정도 조합과, 그 경과를 거친 가상 환자 수.',
    es: 'Combinaciones de gravedad al inicio, a los 3 y a los 6 meses, con el número de pacientes ficticios de cada una.',
    de: 'Kombinationen des Schweregrads zu Beginn, nach 3 und nach 6 Monaten, mit der Zahl fiktiver Patienten je Verlauf.',
    fr: 'Combinaisons de gravité au départ, à 3 et à 6 mois, avec le nombre de patients fictifs pour chacune.',
    'pt-BR': 'Combinações de gravidade no início, aos 3 e aos 6 meses, com o número de pacientes fictícios de cada uma.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '16 different courses, 184 patients; the levels are ordered None, Mild, Moderate, Severe; no missing values.',
  variables: [
    { name: 'start', type: 'factor', role: 'ordinal', label: 'Start', levels: ['None', 'Mild', 'Moderate', 'Severe'] },
    { name: 'month_3', type: 'factor', role: 'ordinal', label: '3 months', levels: ['None', 'Mild', 'Moderate', 'Severe'] },
    { name: 'month_6', type: 'factor', role: 'ordinal', label: '6 months', levels: ['None', 'Mild', 'Moderate', 'Severe'] },
    { name: 'patients', type: 'integer', role: 'continuous', label: 'Patients' },
  ],
  rows: [
    ['Mild', 'None', 'None', 22], ['Mild', 'None', 'Mild', 5], ['Mild', 'Mild', 'None', 9], ['Mild', 'Mild', 'Mild', 8],
    ['Mild', 'Moderate', 'Moderate', 4], ['Moderate', 'None', 'None', 14], ['Moderate', 'Mild', 'None', 17], ['Moderate', 'Mild', 'Mild', 21],
    ['Moderate', 'Moderate', 'Mild', 12], ['Moderate', 'Moderate', 'Moderate', 11], ['Moderate', 'Severe', 'Severe', 5], ['Severe', 'Mild', 'Mild', 9],
    ['Severe', 'Moderate', 'Mild', 12], ['Severe', 'Moderate', 'Moderate', 14], ['Severe', 'Severe', 'Moderate', 8], ['Severe', 'Severe', 'Severe', 13],
  ],
};
