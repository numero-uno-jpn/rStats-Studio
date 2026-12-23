// Synthetic numbers of patients between the places of a hospital, always onwards (Sankey diagram).
export default {
  id: 'patient-pathways',
  name: {
    en: 'Patient pathways through a hospital (synthetic)',
    ja: '来院から退院までの経路 (合成データ)',
    zh: '患者从就诊到出院的路径（合成数据）',
    ko: '내원부터 퇴원까지의 경로(합성 데이터)',
    es: 'Recorrido de los pacientes en un hospital (datos sintéticos)',
    de: 'Patientenwege durch ein Krankenhaus (synthetisch)',
    fr: 'Parcours des patients à l’hôpital (données synthétiques)',
    'pt-BR': 'Percurso dos pacientes no hospital (dados sintéticos)',
  },
  description: {
    en: 'The number of patients who go from one place to the next in an invented hospital, from arrival to the outcome.',
    ja: '架空の病院で、来院から転帰まで、ある場所から次の場所へ移った患者数。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '760 patients arrive and 760 reach an outcome (home 665, rehabilitation 71, died 24); as many leave each place as enter it; no path leads back.',
  variables: [
    { name: 'from', type: 'text', role: 'nominal', label: 'From' },
    { name: 'to', type: 'text', role: 'nominal', label: 'To' },
    { name: 'patients', type: 'integer', role: 'continuous', label: 'Patients' },
  ],
  rows: [
    ['Ambulance', 'Emergency room', 180], ['Walk-in', 'Emergency room', 240], ['Walk-in', 'Outpatient clinic', 130], ['Referral', 'Outpatient clinic', 210],
    ['Emergency room', 'General ward', 210], ['Emergency room', 'Home', 210], ['Outpatient clinic', 'General ward', 90], ['Outpatient clinic', 'Home', 250],
    ['General ward', 'Home', 205], ['General ward', 'Rehabilitation', 71], ['General ward', 'Died', 24],
  ],
};
