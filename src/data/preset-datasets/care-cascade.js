// Synthetic numbers of people left at each step of diabetes care (funnel chart).
export default {
  id: 'care-cascade',
  name: {
    en: 'Steps of diabetes care (synthetic)',
    ja: '糖尿病の診断から治療目標まで (合成データ)',
    zh: '糖尿病诊疗的各阶段（合成数据）',
    ko: '당뇨병 진료 단계(합성 데이터)',
    es: 'Etapas de la atención de la diabetes (datos sintéticos)',
    de: 'Schritte der Diabetesversorgung (synthetisch)',
    fr: 'Étapes de la prise en charge du diabète (données synthétiques)',
    'pt-BR': 'Etapas do cuidado do diabetes (dados sintéticos)',
  },
  description: {
    en: 'How many of 1,000 invented people with diabetes are left at each step, from having the disease to reaching the treatment target.',
    ja: '架空の糖尿病の人 1,000 人のうち、診断から治療目標の達成まで、各段階に残る人数。',
    zh: '1,000 名虚构糖尿病患者，从诊断到治疗达标，各阶段剩余的人数。',
    ko: '가상의 당뇨병 환자 1,000명 가운데 진단부터 치료 목표 달성까지 단계마다 남는 사람 수.',
    es: 'De 1000 personas ficticias con diabetes, cuántas quedan en cada paso, del diagnóstico al objetivo del tratamiento.',
    de: 'Von 1.000 fiktiven Menschen mit Diabetes: wie viele auf jedem Schritt von der Diagnose bis zum Behandlungsziel bleiben.',
    fr: 'Sur 1 000 personnes diabétiques fictives, combien restent à chaque étape, du diagnostic à l’objectif du traitement.',
    'pt-BR': 'De 1.000 pessoas fictícias com diabetes, quantas restam em cada etapa, do diagnóstico à meta do tratamento.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand; no real people, places or records are represented.',
  checked: '5 steps in order, each with fewer people than the one before (1000 to 290); no missing values.',
  variables: [
    { name: 'step', type: 'text', role: 'nominal', label: 'Step' },
    { name: 'people', type: 'integer', role: 'continuous', label: 'People' },
  ],
  rows: [
    ['Have diabetes', 1000], ['Diagnosed', 780], ['In regular care', 610], ['On medication', 520],
    ['Reached the target', 290],
  ],
};
