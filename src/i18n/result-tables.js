// The words of the result tables (src/analyses/<id>/table.js), in the language of the result.
// [en, ja, zh, ko, es, de, fr, pt-BR]
export const RESULT_TABLE_LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const RESULT_TABLE_TEXTS = {
  output: ['rStats.js output', 'rStats.js の出力', 'rStats.js 输出', 'rStats.js 출력', 'Salida de rStats.js', 'Ausgabe von rStats.js', 'Sortie de rStats.js', 'Saída do rStats.js'],
  ci: ['{level}% CI', '{level}% 信頼区間', '{level}% 置信区间', '{level}% 신뢰구간', 'IC del {level} %', '{level}-%-KI', 'IC à {level} %', 'IC de {level}%'],
  df: ['df', '自由度', '自由度', '자유도', 'gl', 'df', 'ddl', 'gl'],
  meanDifference: ['Mean difference', '平均の差', '均值差', '평균 차이', 'Diferencia de medias', 'Mittelwertdifferenz', 'Différence des moyennes', 'Diferença de médias'],
  meanOfDifferences: ['Mean of the differences', '差の平均', '差值的均值', '차이의 평균', 'Media de las diferencias', 'Mittelwert der Differenzen', 'Moyenne des différences', 'Média das diferenças'],
  variable: ['Variable', '変数', '变量', '변수', 'Variable', 'Variable', 'Variable', 'Variável'],
  summary: ['{name}: summary', '{name}: 要約', '{name}: 摘要', '{name}: 요약', '{name}: resumen', '{name}: Übersicht', '{name} : résumé', '{name}: resumo'],
  comparison: ['{name}: comparison of the means', '{name}: 平均の比較', '{name}: 均值比较', '{name}: 평균 비교', '{name}: comparación de medias', '{name}: Mittelwertvergleich', '{name} : comparaison des moyennes', '{name}: comparação de médias'],
  oneSample: ['{name}: comparison with {value}', '{name}: {value} との比較', '{name}: 与 {value} 的比较', '{name}: {value}과(와)의 비교', '{name}: comparación con {value}', '{name}: Vergleich mit {value}', '{name} : comparaison avec {value}', '{name}: comparação com {value}'],
  'test.student-t': ['Student’s t-test (equal variances)', 'Student の t 検定 (等分散)', 'Student t 检验 (方差齐性)', 'Student t 검정 (등분산)', 'Prueba t de Student (varianzas iguales)', 'Student-t-Test (gleiche Varianzen)', 'Test t de Student (variances égales)', 'Teste t de Student (variâncias iguais)'],
  'test.welch-t': ['Welch’s t-test', 'Welch の t 検定', 'Welch t 检验', 'Welch t 검정', 'Prueba t de Welch', 'Welch-t-Test', 'Test t de Welch', 'Teste t de Welch'],
  'test.one-sample-t': ['One-sample t-test', '1 標本 t 検定', '单样本 t 检验', '일표본 t 검정', 'Prueba t para una muestra', 'Einstichproben-t-Test', 'Test t à un échantillon', 'Teste t para uma amostra'],
  'test.paired-t': ['Paired t-test', '対応のある t 検定', '配对 t 检验', '대응표본 t 검정', 'Prueba t para muestras apareadas', 'Gepaarter t-Test', 'Test t apparié', 'Teste t pareado'],
  'side.two.sided': ['two-sided', '両側', '双侧', '양측', 'bilateral', 'zweiseitig', 'bilatéral', 'bilateral'],
  'side.less': ['one-sided (less than {value})', '片側 ({value} より小さい)', '单侧 (小于 {value})', '단측 ({value}보다 작음)', 'unilateral (menor que {value})', 'einseitig (kleiner als {value})', 'unilatéral (inférieur à {value})', 'unilateral (menor que {value})'],
  'side.greater': ['one-sided (greater than {value})', '片側 ({value} より大きい)', '单侧 (大于 {value})', '단측 ({value}보다 큼)', 'unilateral (mayor que {value})', 'einseitig (größer als {value})', 'unilatéral (supérieur à {value})', 'unilateral (maior que {value})'],
  nullDifference: ['Difference under the null hypothesis: {value}', '帰無仮説での差: {value}', '原假设下的差值: {value}', '귀무가설에서의 차이: {value}', 'Diferencia bajo la hipótesis nula: {value}', 'Differenz unter der Nullhypothese: {value}', 'Différence sous l’hypothèse nulle : {value}', 'Diferença sob a hipótese nula: {value}'],
  rowsLeftOut: ['Rows left out: {n}', '除いた行: {n}', '排除的行: {n}', '제외된 행: {n}', 'Filas excluidas: {n}', 'Ausgeschlossene Zeilen: {n}', 'Lignes exclues : {n}', 'Linhas excluídas: {n}'],
  pairsLeftOut: ['Pairs left out: {n}', '除いたペア: {n}', '排除的配对: {n}', '제외된 쌍: {n}', 'Pares excluidos: {n}', 'Ausgeschlossene Paare: {n}', 'Paires exclues : {n}', 'Pares excluídos: {n}'],
  leftOutWhy: ['{missing} missing, {invalid} not a number', '欠測 {missing}、数値でない {invalid}', '缺失 {missing}，非数值 {invalid}', '결측 {missing}, 숫자가 아님 {invalid}', '{missing} ausentes, {invalid} no numéricos', '{missing} fehlend, {invalid} keine Zahl', '{missing} manquantes, {invalid} non numériques', '{missing} ausentes, {invalid} não numéricos'],
  groupMissing: ['{n} without a group', '群が欠測 {n}', '缺少分组 {n}', '집단 결측 {n}', '{n} sin grupo', '{n} ohne Gruppe', '{n} sans groupe', '{n} sem grupo'],
};

/** Several remarks in one line. */
export const joinRemarks = (locale, texts) => texts.join({ ja: '、', zh: '，' }[locale] ?? ', ');

/** (key, params) => the text in one language. */
export function resultTableText(locale) {
  const at = Math.max(0, RESULT_TABLE_LOCALES.indexOf(locale));
  return (key, params = {}) => String(RESULT_TABLE_TEXTS[key]?.[at] ?? key).replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}
