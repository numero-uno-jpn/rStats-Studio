// Fields of the generated forms that have another name than rstats-ui's, because its name leads to a wrong result
// (docs/UI_SPECIFICATION.ja.md §61). In the order of OPTION_LOCALES.
//
// Non-inferiority of hazards: the calculation shows that group 2 minus group 1 is above the limit. A lower hazard is better,
// so the test group has to be group 1; rstats-ui calls group 1 the control.
import words from './field-words.js';

const FIELD_NAMES = {
  'binomDiffCI.options.sides': ['Sides of the interval', '区間の側', '区间的方向', '구간의 방향', 'Lados del intervalo', 'Seiten des Intervalls', 'Côtés de l’intervalle', 'Lados do intervalo'],
  'twoSampleSurvivalNis.lam1': ['Hazard rate of the test group (group 1)', '試験群 (群 1) のハザード率', '试验组（第 1 组）的风险率', '시험군(군 1)의 위험률', 'Tasa de riesgo del grupo de prueba (grupo 1)', 'Hazardrate der Prüfgruppe (Gruppe 1)', 'Taux de risque du groupe test (groupe 1)', 'Taxa de risco do grupo de teste (grupo 1)'],
  'twoSampleSurvivalNis.lam2': ['Hazard rate of the control group (group 2)', '対照群 (群 2) のハザード率', '对照组（第 2 组）的风险率', '대조군(군 2)의 위험률', 'Tasa de riesgo del grupo de control (grupo 2)', 'Hazardrate der Kontrollgruppe (Gruppe 2)', 'Taux de risque du groupe témoin (groupe 2)', 'Taxa de risco do grupo de controle (grupo 2)'],
  'twoSampleSurvivalNis.margin': ['Margin for control − test', '限界の差 (対照群 − 試験群)', '界值（对照组 − 试验组）', '한계 차이(대조군 − 시험군)', 'Margen de control − prueba', 'Grenze für Kontrolle − Prüfgruppe', 'Marge pour témoin − test', 'Margem de controle − teste'],
  'coxNis.loghr': ['Log hazard ratio (control ÷ test)', '対数ハザード比 (対照群 ÷ 試験群)', '对数风险比（对照组 ÷ 试验组）', '로그 위험비(대조군 ÷ 시험군)', 'Logaritmo de la razón de riesgos instantáneos (control ÷ prueba)', 'Log-Hazard-Ratio (Kontrolle ÷ Prüfgruppe)', 'Log du rapport de risques instantanés (témoin ÷ test)', 'Logaritmo da razão de riscos instantâneos (controle ÷ teste)'],
  'coxNis.p1': ['Share of the test group', '試験群の割合', '试验组的比例', '시험군의 비율', 'Proporción del grupo de prueba', 'Anteil der Prüfgruppe', 'Part du groupe test', 'Proporção do grupo de teste'],
  'coxNis.delta': ['Margin for the log hazard ratio', '対数ハザード比の限界', '对数风险比的界值', '로그 위험비의 한계', 'Margen del logaritmo de la razón de riesgos instantáneos', 'Grenze für das Log-Hazard-Ratio', 'Marge du log du rapport de risques instantanés', 'Margem do logaritmo da razão de riscos instantâneos'],
};
// The same setting of the meta-analyses, which rstats-ui names differently from one to the next.
const META_NAMES = {
  methodTau: ['Method for the between-study variance (τ²)', '研究間分散 (τ²) の計算方法', '研究间方差 (τ²) 的计算方法', '연구 간 분산(τ²)의 계산 방법', 'Método de la varianza entre estudios (τ²)', 'Methode für die Zwischenstudienvarianz (τ²)', 'Méthode de la variance inter-études (τ²)', 'Método da variância entre estudos (τ²)'],
  methodTauCi: ['Method for the interval of the between-study variance (τ²)', '研究間分散 (τ²) の信頼区間の計算方法', '研究间方差 (τ²) 置信区间的计算方法', '연구 간 분산(τ²) 신뢰구간의 계산 방법', 'Método del intervalo de la varianza entre estudios (τ²)', 'Methode für das Intervall der Zwischenstudienvarianz (τ²)', 'Méthode de l’intervalle de la variance inter-études (τ²)', 'Método do intervalo da variância entre estudos (τ²)'],
  methodRandomCi: ['Method for the random-effects interval', 'ランダム効果の信頼区間の計算方法', '随机效应置信区间的计算方法', '랜덤효과 신뢰구간의 계산 방법', 'Método del intervalo de efectos aleatorios', 'Methode für das Intervall der zufälligen Effekte', 'Méthode de l’intervalle à effets aléatoires', 'Método do intervalo de efeitos aleatórios'],
  levelHetstat: ['Confidence level of the heterogeneity measures', '異質性の指標の信頼水準', '异质性指标的置信水平', '이질성 지표의 신뢰수준', 'Nivel de confianza de las medidas de heterogeneidad', 'Konfidenzniveau der Heterogenitätsmaße', 'Niveau de confiance des mesures d’hétérogénéité', 'Nível de confiança das medidas de heterogeneidade'],
};
// Those that only need words.
const WORDS = new Map(words.flatMap(([fields, ...names]) => fields.split(' ').map((field) => [field, names])));
// Chinese has the code of rstats-ui, whose translator asks.
const LOCALES = ['en', 'ja', 'zh-Hans', 'ko', 'es', 'de', 'fr', 'pt-BR'];

/** The name of a field in a language, or undefined when it is that of rstats-ui. */
export const fieldNameOf = (fn, path, locale) => (FIELD_NAMES[`${fn}.${path}`] ?? META_NAMES[path.replace('options.', '')] ?? WORDS.get(`${fn}.${path}`))?.[Math.max(0, LOCALES.indexOf(locale === 'zh' ? 'zh-Hans' : locale))];
export const RENAMED_FIELDS = FIELD_NAMES;
