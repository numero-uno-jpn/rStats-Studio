// The figure editor (components/FigureEditor.vue). A trial version: English and Japanese; the other languages get the English.
export const FIGURE_EDITOR_WORDS = {
  open: ['Edit figure', '図を編集'],
  title: ['Edit the figure', '図の編集'],
  tools: ['Tools', '道具'],
  select: ['Select', '選ぶ'],
  text: ['Text', '文字'],
  line: ['Line', '線'],
  arrow: ['Arrow', '矢印'],
  box: ['Box', '四角'],
  bracket: ['Significance bracket', '有意差の括弧'],
  undo: ['Undo', '元に戻す'],
  redo: ['Redo', 'やり直す'],
  showHidden: ['Show hidden parts ({n})', '隠したものを戻す ({n})'],
  canvas: ['Figure being edited. The arrow keys move the chosen part.', '編集中の図。選んだものは矢印キーで動かせます'],
  part: ['Part to edit', '編集するもの'],
  nothing: ['Nothing chosen', '選んでいません'],
  several: ['{n} parts chosen', '{n} 個を選択中'],
  howSelect: ['Click a part of the figure. Hold Shift to choose several and line them up.', '図の中の文字や線をクリックして選びます。Shift を押しながらクリックすると、複数を選んで位置をそろえられます。'],
  howText: ['Click where the text should start.', '文字を置く所をクリックしてください。'],
  howDraw: ['Drag from one end to the other.', '端から端までドラッグしてください。'],
  content: ['Text', '文字'],
  mark: ['Mark', '記号'],
  size: ['Text size (px)', '文字の大きさ (px)'],
  bold: ['Bold', '太字'],
  italic: ['Italic', '斜体'],
  colour: ['Colour', '色'],
  lineWidth: ['Line width (px)', '線の太さ (px)'],
  wholeAxis: ['Change all the labels of this axis', 'この軸の目盛りの文字をまとめて変える'],
  hide: ['Hide', '隠す'],
  hideLayer: ['Hide this whole layer', 'この種類をまとめて隠す'],
  remove: ['Delete', '削除'],
  dataStays: ['Marks that show the data cannot be moved or resized, so that the figure agrees with the data.', 'データを表す点や線は、図がデータと食い違わないように、動かしたり大きさを変えたりできません。'],
  numbersStay: ['The numbers of an axis cannot be rewritten or moved, so that the scale stays true.', '軸の目盛りの数は、目盛りが正しく読めるように、書き換えや移動ができません。'],
  align: ['Line up', '位置をそろえる'],
  left: ['Left', '左'], centre: ['Centre', '左右の中央'], right: ['Right', '右'],
  top: ['Top', '上'], middle: ['Middle', '上下の中央'], bottom: ['Bottom', '下'],
  newText: ['Text', '文字'],
  notKept: ['The edited figure is not kept in the app: save it here. The figure of the analysis stays as it was.', '編集した図はアプリに残りません。ここで保存してください。分析の結果の図は、元のままです。'],
  leaveTitle: ['Close without saving the edits?', '編集を保存せずに閉じますか？'],
  leaveMessage: ['The edits to this figure will be lost.', 'この図の編集は失われます。'],
  leave: ['Close', '閉じる'],
  stay: ['Keep editing', '編集を続ける'],
};
const LAYERS = {
  dot: ['Points', '点'], circle: ['Points', '点'], line: ['Line', '線'], link: ['Lines', '線'], rule: ['Straight lines', '直線'], tick: ['Short lines', '短い線'],
  bar: ['Bars', '棒'], rect: ['Rectangles', '長方形'], cell: ['Cells', 'マス'], area: ['Band', '帯'], 'linear-regression': ['Regression line', '回帰直線'],
  frame: ['Axis line', '軸の線'], grid: ['Grid', '格子線'], 'axis tick': ['Axis ticks', '軸の目盛り'], legend: ['Legend', '凡例'], arrow: ['Arrows', '矢印'],
};

export function figureEditorWords(locale) {
  const at = String(locale).startsWith('ja') ? 1 : 0;
  const word = (key, values = {}) => FIGURE_EDITOR_WORDS[key][at].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  /** The name of a layer of marks from Plot's label for it ("dot", "x-axis tick", "y-grid"). */
  word.layer = (name) => (LAYERS[name] ?? LAYERS[/-axis tick/.test(name) ? 'axis tick' : /grid/.test(name) ? 'grid' : name.split('-')[0]] ?? ['Shape', '図形'])[at];
  return word;
}
