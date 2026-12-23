// Synthetic results of twelve clinics, one row per clinic (dumbbell and bubble charts).
export default {
  id: 'clinic-control-rates',
  name: {
    en: 'Blood pressure control in 12 clinics (synthetic)',
    ja: '12 施設の血圧管理 (合成データ)',
    zh: '12 家诊所的血压控制（合成数据）',
    ko: '12개 의원의 혈압 관리(합성 데이터)',
    es: 'Control de la presión arterial en 12 centros (datos sintéticos)',
    de: 'Blutdruckkontrolle in 12 Praxen (synthetisch)',
    fr: 'Contrôle de la tension dans 12 centres (données synthétiques)',
    'pt-BR': 'Controle da pressão arterial em 12 clínicas (dados sintéticos)',
  },
  description: {
    en: 'Twelve invented clinics: region, mean age, number of patients, and the percentage of patients with controlled blood pressure before and after a programme.',
    ja: '架空の 12 施設。地域、平均年齢、患者数、取り組みの前と後に血圧が目標に届いていた患者の割合 (%)。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '12 clinics, 4 in each of 3 regions; percentages between 33 and 63; 10 clinics improve and 2 get worse; no missing values.',
  variables: [
    { name: 'clinic', type: 'text', role: 'nominal', label: 'Clinic' },
    { name: 'region', type: 'factor', role: 'nominal', label: 'Region', levels: ['East', 'West', 'South'] },
    { name: 'mean_age', type: 'integer', role: 'continuous', label: 'Mean age (years)' },
    { name: 'patients', type: 'integer', role: 'continuous', label: 'Patients' },
    { name: 'controlled_before', type: 'integer', role: 'continuous', label: 'Controlled before (%)' },
    { name: 'controlled_after', type: 'integer', role: 'continuous', label: 'Controlled after (%)' },
  ],
  rows: [
    ['Aoba', 'East', 58, 210, 41, 55], ['Birch', 'East', 63, 480, 38, 57],
    ['Cedar', 'East', 69, 820, 46, 52], ['Dove', 'East', 55, 150, 52, 60],
    ['Elm', 'West', 72, 640, 35, 44], ['Fern', 'West', 66, 390, 44, 41],
    ['Grove', 'West', 61, 260, 33, 56], ['Hill', 'West', 75, 910, 40, 43],
    ['Ivy', 'South', 52, 120, 55, 58], ['Juniper', 'South', 59, 340, 47, 63],
    ['Kestrel', 'South', 64, 570, 42, 50], ['Lake', 'South', 70, 450, 50, 47],
  ],
};
