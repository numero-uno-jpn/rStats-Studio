// The words drawn in the figures of the results (charts/), in the order of the languages below.
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const WORDS = {
  effectRatio: ['Effect (ratio)', '効果量 (比)', '效应量 (比值)', '효과 추정치 (비)', 'Efecto (razón)', 'Effekt (Verhältnis)', 'Effet (rapport)', 'Efeito (razão)'],
  weight: ['Weight', '重み', '权重', '가중치', 'Peso', 'Gewicht', 'Poids', 'Peso'],
  cumulativePeriodogram: ['Cumulative periodogram', '累積ピリオドグラム', '累积周期图', '누적 주기도', 'Periodograma acumulado', 'Kumulatives Periodogramm', 'Périodogramme cumulé', 'Periodograma cumulativo'],
  dimension: ['Dimension', '次元', '维度', '차원', 'Dimensión', 'Dimension', 'Dimension', 'Dimensão'],
  showP: ['Show the p-value', 'p 値を図に出す', '在图中显示 p 值', '그림에 p 값 표시', 'Mostrar el valor p', 'p-Wert anzeigen', 'Afficher la valeur p', 'Mostrar o valor p'],
};
/** figureWords(locale)(key) */
export const figureWords = (locale) => (key) => WORDS[key][Math.max(0, LOCALES.indexOf(locale))];
