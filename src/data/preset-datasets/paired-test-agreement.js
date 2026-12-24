// A small table made for the examples of rStats Studio (docs/presets/PRESETS_BRIEF.md): data only.
export default {
  id: 'paired-test-agreement',
  name: {
    en: 'Paired test results (2 × 2 counts)',
    ja: '対応のある検査結果 (2 × 2 の度数)',
    zh: '治疗前后的检查结果（2 × 2 人数）',
    ko: '치료 전후의 검사 결과 (2 × 2 인원수)',
    es: 'Resultados antes y después (recuentos 2 × 2)',
    de: 'Testergebnisse vorher und nachher (2 × 2-Anzahlen)',
    fr: 'Résultats avant et après (effectifs 2 × 2)',
    'pt-BR': 'Resultados antes e depois (contagens 2 × 2)',
  },
  description: {
    en: '100 patients tested before and after a treatment. Each row is the result before; the columns count the results after.',
    ja: '治療の前後で 100 人を検査した結果。行が治療前の結果、列が治療後の結果の人数。',
    zh: '治疗前后对 100 人进行检查。行为治疗前的结果，列为治疗后各结果的人数。',
    ko: '치료 전후에 100명을 검사한 결과. 행은 치료 전 결과, 열은 치료 후 결과의 인원수.',
    es: '100 pacientes examinados antes y después de un tratamiento. Cada fila es el resultado previo; las columnas cuentan los posteriores.',
    de: '100 Patienten, vor und nach einer Behandlung getestet. Jede Zeile ist das Ergebnis vorher; die Spalten zählen die Ergebnisse nachher.',
    fr: '100 patients testés avant et après un traitement. Chaque ligne est le résultat avant ; les colonnes comptent les résultats après.',
    'pt-BR': '100 pacientes testados antes e depois de um tratamento. Cada linha é o resultado anterior; as colunas contam os resultados posteriores.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand: 30 positive both times, 12 positive only before, 5 positive only after, 53 negative both times.',
  checked: 'The counts add up to 100. McNemar test on [[30, 12], [5, 53]]: the discordant pairs are 12 and 5, so the change is in the expected direction but small.',
  variables: [
    { name: 'before', type: 'text', role: 'nominal' },
    { name: 'after_positive', type: 'integer', role: 'continuous' },
    { name: 'after_negative', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['positive', 30, 12],
    ['negative', 5, 53],
  ],
};
