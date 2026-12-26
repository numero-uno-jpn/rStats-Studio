// Fields of the generated forms that have another name than rstats-ui's, because its name leads to a wrong result
// (docs/UI_SPECIFICATION.ja.md §61). In the order of OPTION_LOCALES.
//
// Non-inferiority of hazards: the calculation shows that group 2 minus group 1 is above the limit. A lower hazard is better,
// so the test group has to be group 1; rstats-ui calls group 1 the control.
import words from './field-words.js';

const FIELD_NAMES = {
  'twoSampleSurvivalNis.lam1': ['Hazard rate of the test group (group 1)', '試験群 (群 1) のハザード率', '试验组（第 1 组）的风险率', '시험군(군 1)의 위험률', 'Tasa de riesgo del grupo de prueba (grupo 1)', 'Hazardrate der Prüfgruppe (Gruppe 1)', 'Taux de risque du groupe test (groupe 1)', 'Taxa de risco do grupo de teste (grupo 1)'],
  'twoSampleSurvivalNis.lam2': ['Hazard rate of the control group (group 2)', '対照群 (群 2) のハザード率', '对照组（第 2 组）的风险率', '대조군(군 2)의 위험률', 'Tasa de riesgo del grupo de control (grupo 2)', 'Hazardrate der Kontrollgruppe (Gruppe 2)', 'Taux de risque du groupe témoin (groupe 2)', 'Taxa de risco do grupo de controle (grupo 2)'],
  'twoSampleSurvivalNis.margin': ['Margin for control − test', '限界の差 (対照群 − 試験群)', '界值（对照组 − 试验组）', '한계 차이(대조군 − 시험군)', 'Margen de control − prueba', 'Grenze für Kontrolle − Prüfgruppe', 'Marge pour témoin − test', 'Margem de controle − teste'],
  'coxNis.loghr': ['Log hazard ratio (control ÷ test)', '対数ハザード比 (対照群 ÷ 試験群)', '对数风险比（对照组 ÷ 试验组）', '로그 위험비(대조군 ÷ 시험군)', 'Logaritmo de la razón de riesgos (control ÷ prueba)', 'Log-Hazard-Ratio (Kontrolle ÷ Prüfgruppe)', 'Log du rapport de risques (témoin ÷ test)', 'Logaritmo da razão de riscos (controle ÷ teste)'],
  'coxNis.p1': ['Share of the test group', '試験群の割合', '试验组的比例', '시험군의 비율', 'Proporción del grupo de prueba', 'Anteil der Prüfgruppe', 'Part du groupe test', 'Proporção do grupo de teste'],
  'coxNis.delta': ['Margin for the log hazard ratio', '対数ハザード比の限界', '对数风险比的界值', '로그 위험비의 한계', 'Margen del logaritmo de la razón de riesgos', 'Grenze für das Log-Hazard-Ratio', 'Marge du log du rapport de risques', 'Margem do logaritmo da razão de riscos'],
};
// Those that only need words: in English and Japanese so far.
const WORDS = new Map(words.flatMap(([en, ja, fields]) => fields.split(' ').map((field) => [field, { en, ja }])));
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

/** The name of a field in a language, or undefined when it is that of rstats-ui. */
export const fieldNameOf = (fn, path, locale) => FIELD_NAMES[`${fn}.${path}`]?.[Math.max(0, LOCALES.indexOf(locale))] ?? WORDS.get(`${fn}.${path}`)?.[locale];
export const RENAMED_FIELDS = FIELD_NAMES;
