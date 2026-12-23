// Synthetic numbers of transfers between wards, in both directions (chord diagram).
export default {
  id: 'ward-transfers',
  name: {
    en: 'Transfers between wards (synthetic)',
    ja: '病棟間の転棟 (合成データ)',
    zh: '病房之间的转科（合成数据）',
    ko: '병동 간 전동(합성 데이터)',
    es: 'Traslados entre servicios (datos sintéticos)',
    de: 'Verlegungen zwischen Stationen (synthetisch)',
    fr: 'Transferts entre services (données synthétiques)',
    'pt-BR': 'Transferências entre enfermarias (dados sintéticos)',
  },
  description: {
    en: 'The number of patients moved from one ward to another in an invented hospital.',
    ja: '架空の病院で、ある病棟から別の病棟へ移った患者数。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '5 wards, all 20 ordered pairs, 574 transfers; no transfer within a ward; no missing values.',
  variables: [
    { name: 'from', type: 'text', role: 'nominal', label: 'From' },
    { name: 'to', type: 'text', role: 'nominal', label: 'To' },
    { name: 'transfers', type: 'integer', role: 'continuous', label: 'Transfers' },
  ],
  rows: [
    ['Medicine', 'Surgery', 24], ['Medicine', 'Intensive care', 38], ['Medicine', 'Cardiology', 45], ['Medicine', 'Rehabilitation', 52],
    ['Surgery', 'Medicine', 18], ['Surgery', 'Intensive care', 41], ['Surgery', 'Cardiology', 12], ['Surgery', 'Rehabilitation', 66],
    ['Intensive care', 'Medicine', 57], ['Intensive care', 'Surgery', 49], ['Intensive care', 'Cardiology', 33], ['Intensive care', 'Rehabilitation', 8],
    ['Cardiology', 'Medicine', 36], ['Cardiology', 'Surgery', 15], ['Cardiology', 'Intensive care', 27], ['Cardiology', 'Rehabilitation', 21],
    ['Rehabilitation', 'Medicine', 14], ['Rehabilitation', 'Surgery', 9], ['Rehabilitation', 'Intensive care', 3], ['Rehabilitation', 'Cardiology', 6],
  ],
};
