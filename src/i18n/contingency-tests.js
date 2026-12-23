// The names of the tests of a contingency table: in the form, the results and the tables. Those of Table 1 come from there.
// [en, ja, zh, ko, es, de, fr, pt-BR]
import { contingencyMessages } from './contingency.js';
import { tableOneLabel } from './table-one.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const OF_MESSAGES = { auto: 'contingencyAuto', 'stuart-maxwell': 'contingencyStuartMaxwell', accuracy: 'contingencyAccuracy' };
export const PAIRED_TEST_NAMES = {
  mcnemar: ['McNemar’s test (two answers of the same people)', 'McNemar 検定 (同じ人の 2 回の回答)', 'McNemar 检验 (同一人的两次回答)', 'McNemar 검정 (같은 사람의 두 번 응답)', 'Prueba de McNemar (dos respuestas de las mismas personas)', 'McNemar-Test (zwei Antworten derselben Personen)', 'Test de McNemar (deux réponses des mêmes personnes)', 'Teste de McNemar (duas respostas das mesmas pessoas)'],
  kappa: ['Cohen’s kappa (agreement of two raters)', 'Cohen の κ (2 人の評価の一致)', 'Cohen κ 系数 (两位评价者的一致性)', 'Cohen의 κ (두 평가자의 일치)', 'Kappa de Cohen (acuerdo de dos evaluadores)', 'Cohens Kappa (Übereinstimmung zweier Beurteiler)', 'Kappa de Cohen (accord de deux évaluateurs)', 'Kappa de Cohen (concordância de dois avaliadores)'],
  'kappa-equal': ['Weighted kappa (linear weights)', '重み付き κ (1 次の重み)', '加权 κ (线性权重)', '가중 κ (선형 가중치)', 'Kappa ponderado (pesos lineales)', 'Gewichtetes Kappa (lineare Gewichte)', 'Kappa pondéré (poids linéaires)', 'Kappa ponderado (pesos lineares)'],
  'kappa-squared': ['Weighted kappa (squared weights)', '重み付き κ (2 乗の重み)', '加权 κ (平方权重)', '가중 κ (제곱 가중치)', 'Kappa ponderado (pesos cuadráticos)', 'Gewichtetes Kappa (quadratische Gewichte)', 'Kappa pondéré (poids quadratiques)', 'Kappa ponderado (pesos quadráticos)'],
};

export function contingencyTestName(locale, test) {
  if (OF_MESSAGES[test]) return (contingencyMessages[locale] ?? contingencyMessages.en)[OF_MESSAGES[test]];
  if (PAIRED_TEST_NAMES[test]) return PAIRED_TEST_NAMES[test][Math.max(0, LOCALES.indexOf(locale))];
  return tableOneLabel(locale)(`tableOneTest.${test}`);
}
