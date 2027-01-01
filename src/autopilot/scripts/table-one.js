export default {
  id: 'table-one',
  title: { ja: 'Table 1 (患者背景の表) を作る', en: 'Make a Table 1' },
  steps: [
    { do: 'view', id: 'table-one', say: { ja: '論文の Table 1 を作ります。', en: 'Let us make the Table 1 of a paper.' } },
    { do: 'column', id: 'table-one-grouping', value: 'group', say: { ja: '群の列を選びます。', en: 'Choose the column with the groups.' } },
    { do: 'click', at: '.table-one-builder [data-action="add-all"]', say: { ja: '表に載せる列を、まとめて加えます。', en: 'Add all columns at once.' } },
    { do: 'scroll', at: '.table-one-table', say: { ja: '平均や人数は、列の種類に合わせて自動で入ります。', en: 'Means and counts follow the kind of each column.' }, shot: 'table' },
    { do: 'click', at: '.table-one-builder .add-to-report', say: { ja: '出来た表は、レポートに加えられます。', en: 'The table can go into the report.' }, shot: 'added' },
  ],
};
