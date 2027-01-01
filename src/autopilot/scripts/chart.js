export default {
  id: 'chart',
  title: { ja: 'グラフを作って整える', en: 'Make a chart and refine it' },
  steps: [
    { do: 'view', id: 'chart', say: { ja: '「グラフ」を開きます。', en: 'Open "Chart".' } },
    { do: 'chart', id: 'scatter', say: { ja: '散布図を選びます。', en: 'Choose the scatter plot.' } },
    { do: 'column', id: 'chart-x', value: 'age', say: { ja: '横軸と縦軸の列を選びます。', en: 'Choose the columns of the two axes.' } },
    { do: 'column', id: 'chart-y', value: 'score' },
    { do: 'column', id: 'chart-group', value: 'group', say: { ja: '群ごとに色を分けます。', en: 'Give each group its colour.' }, shot: 'chart' },
    { do: 'type', at: '#chart-option-title', text: { ja: '年齢と得点', en: 'Score by age' }, say: { ja: '図に題名を付けます。', en: 'Give the figure a title.' } },
    { do: 'scroll', at: '.chart-plot svg[role="img"]', shot: 'titled' },
    { do: 'click', at: '.chart-builder .add-to-report', say: { ja: '出来た図を、レポートに加えます。', en: 'Add the figure to the report.' }, shot: 'added' },
  ],
};
