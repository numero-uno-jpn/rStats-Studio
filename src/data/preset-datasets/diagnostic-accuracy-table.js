// A small synthetic 2 × 2 table for diagnostic-test accuracy examples.
export default {
  id: 'diagnostic-accuracy-table',
  name: {
    en: 'Diagnostic test accuracy (2 × 2)',
    ja: '診断検査の精度 (2 × 2)',
    zh: '诊断检查的准确度（2 × 2）',
    ko: '진단 검사의 정확도 (2 × 2)',
    es: 'Exactitud de una prueba diagnóstica (2 × 2)',
    de: 'Genauigkeit eines diagnostischen Tests (2 × 2)',
    fr: 'Exactitude d’un test diagnostique (2 × 2)',
    'pt-BR': 'Acurácia de um teste diagnóstico (2 × 2)',
  },
  description: {
    en: 'A synthetic index-test result cross-tabulated against a reference disease status. Rows are test-positive and test-negative; columns are disease present and absent by the reference.',
    ja: '基準となる疾患状態と指標検査結果の合成クロス集計。行は検査陽性・検査陰性、列は基準での疾患あり・なし。',
    zh: '虚构的人数。行为检查阳性和阴性，列为实际患病和未患病。',
    ko: '가상의 인원수. 행은 검사 양성과 음성, 열은 실제 질병의 유무.',
    es: 'Recuentos ficticios. Filas: prueba positiva y negativa; columnas: con y sin la enfermedad.',
    de: 'Fiktive Anzahlen. Zeilen: Test positiv und negativ; Spalten: krank und nicht krank.',
    fr: 'Effectifs fictifs. Lignes : test positif et négatif ; colonnes : malade et non malade.',
    'pt-BR': 'Contagens fictícias. Linhas: teste positivo e negativo; colunas: com e sem a doença.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand: 50 reference-positive cases (45 true positives, 5 false negatives) and 50 reference-negative cases (10 false positives, 40 true negatives).',
  checked: 'The table has 2 rows and 2 count columns. Row totals are 55 and 45; column totals are 50 and 50; all cells are non-negative integers. Sensitivity is 45/50 = 0.90 and specificity is 40/50 = 0.80.',
  variables: [
    { name: 'test_result', type: 'text', role: 'nominal', levels: ['positive', 'negative'] },
    { name: 'disease_present', type: 'integer', role: 'continuous' },
    { name: 'disease_absent', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['positive', 45, 10],
    ['negative', 5, 40],
  ],
};
