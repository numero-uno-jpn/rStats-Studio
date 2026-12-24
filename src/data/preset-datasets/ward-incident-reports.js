// Synthetic counts of incident reports by cause (Pareto chart).
export default {
  id: 'ward-incident-reports',
  name: {
    en: 'Incident reports by cause (synthetic)',
    ja: '原因別のインシデント報告 (合成データ)',
    zh: '按原因统计的不良事件报告（合成数据）',
    ko: '원인별 사고 보고(합성 데이터)',
    es: 'Informes de incidentes por causa (datos sintéticos)',
    de: 'Zwischenfallmeldungen nach Ursache (synthetisch)',
    fr: 'Déclarations d’incidents par cause (données synthétiques)',
    'pt-BR': 'Notificações de incidentes por causa (dados sintéticos)',
  },
  description: {
    en: 'The number of reports for each of eight causes in an invented hospital.',
    ja: '架空の病院の、8 つの原因ごとの報告件数。',
    zh: '某虚构医院按 8 种原因统计的报告数。',
    ko: '가상 병원의 여덟 가지 원인별 보고 건수.',
    es: 'Número de notificaciones de un hospital ficticio por cada una de ocho causas.',
    de: 'Zahl der Meldungen eines fiktiven Krankenhauses für acht Ursachen.',
    fr: 'Nombre de signalements d’un hôpital fictif pour chacune de huit causes.',
    'pt-BR': 'Número de notificações de um hospital fictício para cada uma de oito causas.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '8 causes, 370 reports; the four most frequent causes make up 84 % of the reports; no missing values.',
  variables: [
    { name: 'cause', type: 'text', role: 'nominal', label: 'Cause' },
    { name: 'reports', type: 'integer', role: 'continuous', label: 'Reports' },
  ],
  rows: [
    ['Patient fall', 58], ['Wrong dose', 124], ['Missed dose', 87], ['Tube pulled out', 41],
    ['Wrong patient', 12], ['Labelling error', 23], ['Equipment fault', 16], ['Other', 9],
  ],
};
