// The words drawn in the figures of the results (charts/), in the order of the languages below.
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const WORDS = {
  effectRatio: ['Effect (ratio)', '効果量 (比)', '效应量 (比值)', '효과 추정치 (비)', 'Efecto (razón)', 'Effekt (Verhältnis)', 'Effet (rapport)', 'Efeito (razão)'],
  weight: ['Weight', '重み', '权重', '가중치', 'Peso', 'Gewicht', 'Poids', 'Peso'],
  cumulativePeriodogram: ['Cumulative periodogram', '累積ピリオドグラム', '累积周期图', '누적 주기도', 'Periodograma acumulado', 'Kumulatives Periodogramm', 'Périodogramme cumulé', 'Periodograma cumulativo'],
  dimension: ['Dimension', '次元', '维度', '차원', 'Dimensión', 'Dimension', 'Dimension', 'Dimensão'],
  settings: ['Settings', '設定', '设置', '설정', 'Ajustes', 'Einstellungen', 'Réglages', 'Configurações'],
  resize: ['Size of the figure', '図の大きさ', '图的大小', '그림 크기', 'Tamaño de la figura', 'Größe der Abbildung', 'Taille de la figure', 'Tamanho da figura'],
  resizeHint: ['Drag to resize; double-click for the original size', 'ドラッグで大きさを変更、ダブルクリックで元の大きさ', '拖动可调整大小，双击恢复原大小', '끌어서 크기 조절, 두 번 클릭하면 원래 크기', 'Arrastre para cambiar el tamaño; doble clic para el tamaño original', 'Ziehen ändert die Größe; Doppelklick stellt die ursprüngliche Größe her', 'Glisser pour redimensionner ; double-clic pour la taille d’origine', 'Arraste para redimensionar; clique duplo para o tamanho original'],
  showP: ['Show the p-value', 'p 値を図に出す', '在图中显示 p 值', '그림에 p 값 표시', 'Mostrar el valor p', 'p-Wert anzeigen', 'Afficher la valeur p', 'Mostrar o valor p'],
};
/** figureWords(locale)(key) */
export const figureWords = (locale) => (key) => WORDS[key][Math.max(0, LOCALES.indexOf(locale))];
