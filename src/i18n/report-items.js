// The words of "Add to report" (Table 1 and the chart builder) and of what was added, in the report dialog and the report
// (docs/UI_SPECIFICATION.ja.md §103). [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const REPORT_ITEM_TEXTS = {
  add: ['Add to report', 'レポートに追加', '添加到报告', '보고서에 추가', 'Añadir al informe', 'Zum Bericht hinzufügen', 'Ajouter au rapport', 'Adicionar ao relatório'],
  added: [
    'Added to the report. It stays as it is now; arrange it under “{report}”.',
    'レポートに追加しました。今の内容のまま残ります。並べ替えやコメントは「{report}」でできます。',
    '已添加到报告，并按当前内容保留。可在“{report}”中排序和添加说明。',
    '보고서에 추가했습니다. 지금 내용 그대로 보존됩니다. 순서와 주석은 “{report}”에서 정할 수 있습니다.',
    'Añadido al informe. Se conserva tal como está ahora; puede ordenarlo y comentarlo en «{report}».',
    'Zum Bericht hinzugefügt. Der jetzige Stand bleibt erhalten; anordnen und kommentieren können Sie ihn unter „{report}“.',
    'Ajouté au rapport. Le contenu actuel est conservé ; vous pouvez l’ordonner et le commenter dans « {report} ».',
    'Adicionado ao relatório. O conteúdo atual é mantido; organize e comente em “{report}”.',
  ],
  tooLarge: [
    'This figure is too large for the report. Save it as an image instead.',
    'この図は大きすぎるため、レポートに入れられません。画像として保存してください。',
    '此图过大，无法放入报告。请将其另存为图像。',
    '이 그림은 너무 커서 보고서에 넣을 수 없습니다. 이미지로 저장하세요.',
    'Esta figura es demasiado grande para el informe. Guárdela como imagen.',
    'Diese Abbildung ist zu groß für den Bericht. Speichern Sie sie stattdessen als Bild.',
    'Cette figure est trop volumineuse pour le rapport. Enregistrez-la plutôt comme image.',
    'Esta figura é grande demais para o relatório. Salve-a como imagem.',
  ],
  tooMany: [
    'The report already has {n} tables and figures. Remove some before adding more.',
    '追加した表と図が {n} 個あり、これ以上は追加できません。いくつか取り除いてから追加してください。',
    '已添加 {n} 个表和图，无法继续添加。请先移除一些。',
    '추가한 표와 그림이 {n}개 있어 더 추가할 수 없습니다. 일부를 제거한 뒤 추가하세요.',
    'Ya hay {n} tablas y figuras añadidas. Quite alguna antes de añadir más.',
    'Es sind bereits {n} Tabellen und Abbildungen hinzugefügt. Entfernen Sie zuerst einige.',
    'Il y a déjà {n} tableaux et figures ajoutés. Retirez-en avant d’en ajouter d’autres.',
    'Já há {n} tabelas e figuras adicionadas. Remova algumas antes de adicionar mais.',
  ],
  failed: [
    'This could not be added to the report.', 'レポートに追加できませんでした。', '无法添加到报告。', '보고서에 추가하지 못했습니다.',
    'No se pudo añadir al informe.', 'Das konnte nicht zum Bericht hinzugefügt werden.', 'L’ajout au rapport a échoué.', 'Não foi possível adicionar ao relatório.',
  ],
  // In the dialog, below a table or figure from before the data changed.
  old: [
    'The data were changed after this was added. To show the present data, add it again from its own view.',
    'これを追加した後に、データが変わりました。今のデータで載せるには、元の画面でもう一度追加してください。',
    '添加之后数据已更改。若要显示当前数据，请在原界面重新添加。',
    '이것을 추가한 뒤 데이터가 바뀌었습니다. 현재 데이터로 실으려면 원래 화면에서 다시 추가하세요.',
    'Los datos cambiaron después de añadir esto. Para mostrar los datos actuales, añádalo de nuevo desde su propia vista.',
    'Die Daten wurden geändert, nachdem dies hinzugefügt wurde. Um die jetzigen Daten zu zeigen, fügen Sie es in seiner Ansicht erneut hinzu.',
    'Les données ont été modifiées après cet ajout. Pour présenter les données actuelles, ajoutez-le de nouveau depuis sa propre vue.',
    'Os dados mudaram depois que isto foi adicionado. Para mostrar os dados atuais, adicione-o novamente na visualização de origem.',
  ],
  remove: ['Remove this', '取り除く', '移除', '제거', 'Quitar', 'Entfernen', 'Retirer', 'Remover'],
  confirmRemove: [
    'Remove “{name}” from what was added to the report? It cannot be brought back. Reports saved with it keep it.',
    'レポートに追加した「{name}」を取り除きますか? 元には戻せません。保存済みのレポートに入っている分は残ります。',
    '要移除已添加到报告的“{name}”吗? 此操作无法撤销。已保存的报告中仍会保留。',
    '보고서에 추가한 “{name}”을(를) 제거할까요? 되돌릴 수 없습니다. 이미 저장한 보고서에는 남습니다.',
    '¿Quitar «{name}» de lo añadido al informe? No se puede deshacer. Los informes ya guardados lo conservan.',
    '„{name}“ aus den hinzugefügten Inhalten entfernen? Das lässt sich nicht rückgängig machen. Bereits gespeicherte Berichte behalten den Inhalt.',
    'Retirer « {name} » des éléments ajoutés au rapport ? Cette action est irréversible. Les rapports déjà enregistrés le conservent.',
    'Remover “{name}” do que foi adicionado ao relatório? Não é possível desfazer. Os relatórios já salvos o mantêm.',
  ],
  filter: [
    'Only the rows that meet this condition: {expression}', '次の条件に合う行だけを使っています: {expression}', '仅使用符合以下条件的行: {expression}', '다음 조건에 맞는 행만 사용했습니다: {expression}',
    'Solo las filas que cumplen esta condición: {expression}', 'Nur die Zeilen, die diese Bedingung erfüllen: {expression}', 'Seulement les lignes qui remplissent cette condition : {expression}', 'Somente as linhas que atendem a esta condição: {expression}',
  ],
};
/** (key, values) => text */
export const reportItemText = (locale) => (key, values = {}) => REPORT_ITEM_TEXTS[key][Math.max(0, LOCALES.indexOf(locale))]
  .replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
