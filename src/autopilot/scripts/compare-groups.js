export default {
  id: 'compare-groups',
  title: { ja: '2 つの群を比べて、レポートにする', en: 'Compare two groups and make a report' },
  steps: [
    { do: 'say', say: { ja: '2 つの治療群で、得点の平均を比べます。', en: 'Let us compare the mean score of two treatment groups.' }, shot: 'start' },
    { do: 'analysis', id: 'groups', say: { ja: '「分析」を開き、群の比較を選びます。', en: 'Open "Analysis" and choose the comparison of groups.' } },
    { do: 'column', id: 'outcome-variable', value: 'score', say: { ja: '比べる値の列を選びます。', en: 'Choose the column with the values.' } },
    { do: 'column', id: 'group-variable', value: 'group', say: { ja: '群の列を選びます。', en: 'Choose the column with the groups.' } },
    { do: 'mark', at: '#outcome-variable', mark: true, say: { ja: 'この 2 つを選べば、計算できます。', en: 'These two are all it needs.' } },
    { do: 'mark', at: '#group-variable', mark: true, shot: 'settings' },
    { do: 'unmark' },
    { do: 'run', say: { ja: '計算します。', en: 'Calculate.' } },
    { do: 'scroll', at: '.results-card', say: { ja: '結果の表が出ます。結果は、右の「解析の記録」に残ります。', en: 'The result appears, and the record on the right keeps it.' }, shot: 'result' },
    { do: 'click', at: '.notebook-report-button', say: { ja: '「レポート作成」を開きます。', en: 'Open the report.' } },
    { do: 'type', at: '.report-title-field input', text: { ja: '治療群の比較', en: 'Trial report' }, say: { ja: '題名を付けます。', en: 'Give it a title.' }, shot: 'report' },
    { do: 'wait', ms: 1, say: { ja: '右側に出来上がりが見えます。', en: 'The finished report is shown on the right.' } },
    { do: 'click', at: '.report-builder-header .icon-button' },
  ],
};
