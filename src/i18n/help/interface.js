export const interfaceHelp = {
 en:{
  dataMenu:{label:'About the data menu',text:'Import data, export tables, edit rows or columns, inspect change history, and switch the data view. Project import/export and local save have separate storage behaviour.'},
  missingCodes:{label:'About missing-value codes',text:'Add values that should be treated as missing during analysis. The original cell values remain unchanged; only the analysis data treats these codes as missing.'},
  levelOrder:{label:'About category order',text:'Arrange category levels in the intended order. The first level is used as the reference level in analyses that need one.'},
  excludedColumns:{label:'About unused columns',text:'Mark columns that should be hidden from analysis variable lists. The data itself is not deleted, and you can make a column available again at any time.'},
  worksheetSearch:{label:'About worksheet search',text:'Search the worksheet to find matching cell values. Searching does not change the data or limit which rows are analysed.'},
  sampleData:{label:'About sample data',text:'Choose a dataset to inspect its description, source and licence before opening it. Sample files are retrieved when selected and become the current worksheet data.'},
  loadExample:{label:'About loading an example',text:'Load a prepared dataset and settings for this analysis. The current dataset and analysis settings are replaced, so save any work you need first.'},
  notebookFixed:{label:'About fixing a result',text:'Keep this result unchanged when the dataset changes. A fixed result will not be recalculated automatically.'},
  notebookRerun:{label:'About rerunning a result',text:'Run this analysis again with its saved settings and the current dataset.'},
  notebookCompare:{label:'About comparing results',text:'Compare this fixed result with a fresh run using the current analysis engine. Differences can reflect engine changes as well as data or settings.'},
  notebookDuplicate:{label:'About duplicating a result',text:'Create a separate Notebook card with the same analysis settings and result snapshot. You can then edit or rerun the copy independently.'},
  reportBuilder:{label:'About report creation',text:'Assemble selected Notebook results, notes and reproducibility details into a report. Review the preview before downloading the print-ready HTML.'},
  theme:{label:'About display themes',text:'Choose a light or dark appearance, or follow your operating system setting. This changes the display only, not the data or analysis results.'}
 },
 ja:{
  dataMenu:{label:'データメニューについて',text:'データの読み込み・書き出し、行や列の編集、変更履歴の確認、データ表示の切り替えを行います。プロジェクトの入出力とローカル保存は、それぞれ保存方法が異なります。'},
  missingCodes:{label:'欠損コードについて',text:'解析時に欠損値として扱う値を登録します。元のセルの値は変更されず、解析用データでのみ欠損として扱われます。'},
  levelOrder:{label:'水準の順序について',text:'カテゴリの水準を意図した順序に並べます。基準水準が必要な解析では、先頭の水準が基準になります。'},
  excludedColumns:{label:'使わない列について',text:'解析の変数候補に表示しない列を指定します。データ自体は削除されず、いつでも再び利用できるように戻せます。'},
  worksheetSearch:{label:'ワークシート検索について',text:'セルの値を検索して該当箇所を探します。検索してもデータは変更されず、解析対象の行も絞り込まれません。'},
  sampleData:{label:'サンプルデータについて',text:'データセットを選ぶと、読み込む前に説明、出典、ライセンスを確認できます。選択したときに取得され、現在のワークシートのデータになります。'},
  loadExample:{label:'例の読み込みについて',text:'この解析用に用意されたデータと設定を読み込みます。現在のデータと解析設定が置き換わるため、必要な作業は先に保存してください。'},
  notebookFixed:{label:'結果の固定について',text:'データが変更されても、この結果をそのまま保持します。固定した結果は自動では再計算されません。'},
  notebookRerun:{label:'結果の再実行について',text:'保存されている設定と現在のデータを使って、この解析をもう一度実行します。'},
  notebookCompare:{label:'結果の比較について',text:'固定した結果と、現在の解析エンジンで新たに実行した結果を比較します。差にはデータや設定だけでなく、エンジンの変更も影響します。'},
  notebookDuplicate:{label:'結果の複製について',text:'同じ解析設定と結果のスナップショットを持つ別のNotebookカードを作ります。複製したカードは個別に編集・再実行できます。'},
  reportBuilder:{label:'レポート作成について',text:'Notebookの解析結果、メモ、再現性情報を選んでレポートにまとめます。ダウンロード前にプレビューを確認してください。'},
  theme:{label:'表示テーマについて',text:'ライト・ダーク、またはOSの設定に合わせた表示を選べます。変更されるのは画面表示だけで、データや解析結果には影響しません。'}
 },
 zh:{
  dataMenu:{label:'关于数据菜单',text:'可导入或导出数据、编辑行列、查看更改历史并切换数据视图。项目文件和本地保存采用不同的保存方式。'},
  missingCodes:{label:'关于缺失值代码',text:'添加在分析中应视为缺失的值。原始单元格不会改变，只有分析数据会将这些代码视为缺失。'},
  levelOrder:{label:'关于类别顺序',text:'按需要排列类别水平。需要参考水平的分析会将第一个水平作为参考。'},
  excludedColumns:{label:'关于排除列',text:'将列从分析变量列表中隐藏。数据不会被删除，之后可随时重新启用。'},
  worksheetSearch:{label:'关于工作表搜索',text:'搜索单元格值以定位匹配内容。搜索不会修改数据，也不会筛选分析所用的行。'},
  sampleData:{label:'关于示例数据',text:'选择数据集后，可先查看说明、来源和许可再打开。数据在选择时获取，并替换当前工作表数据。'},
  loadExample:{label:'关于加载示例',text:'加载为此分析准备的数据和设置。当前数据和分析设置会被替换，请先保存需要保留的工作。'},
  notebookFixed:{label:'关于固定结果',text:'数据变化时保留此结果不变。固定的结果不会自动重新计算。'},
  notebookRerun:{label:'关于重新运行',text:'使用保存的设置和当前数据再次运行此分析。'},
  notebookCompare:{label:'关于结果比较',text:'将固定结果与当前分析引擎的新运行结果比较。差异可能来自引擎变化，也可能来自数据或设置。'},
  notebookDuplicate:{label:'关于复制结果',text:'创建具有相同分析设置和结果快照的独立笔记卡片。副本可单独编辑或重新运行。'},
  reportBuilder:{label:'关于创建报告',text:'将选定的笔记结果、备注和可复现性信息整理成报告。下载适合打印的 HTML 前请检查预览。'},
  theme:{label:'关于显示主题',text:'选择浅色、深色或跟随操作系统设置。此设置只改变显示，不影响数据或分析结果。'}
 },
 ko:{
  dataMenu:{label:'데이터 메뉴 안내',text:'데이터 가져오기·내보내기, 행과 열 편집, 변경 기록 확인 및 데이터 보기 전환을 수행합니다. 프로젝트 파일과 로컬 저장은 저장 방식이 서로 다릅니다.'},
  missingCodes:{label:'결측값 코드 안내',text:'분석에서 결측으로 처리할 값을 등록합니다. 원본 셀 값은 바뀌지 않으며 분석용 데이터에서만 결측으로 취급됩니다.'},
  levelOrder:{label:'범주 순서 안내',text:'범주 수준을 원하는 순서로 정렬합니다. 기준 수준이 필요한 분석에서는 첫 번째 수준이 기준이 됩니다.'},
  excludedColumns:{label:'제외 열 안내',text:'분석 변수 목록에서 숨길 열을 지정합니다. 데이터 자체는 삭제되지 않으며 언제든 다시 사용할 수 있습니다.'},
  worksheetSearch:{label:'워크시트 검색 안내',text:'셀 값을 검색해 일치하는 위치를 찾습니다. 검색은 데이터를 변경하거나 분석 행을 필터링하지 않습니다.'},
  sampleData:{label:'샘플 데이터 안내',text:'데이터셋을 선택하면 열기 전에 설명, 출처 및 라이선스를 확인할 수 있습니다. 선택 시 데이터를 가져와 현재 워크시트 데이터로 사용합니다.'},
  loadExample:{label:'예제 불러오기 안내',text:'이 분석을 위해 준비된 데이터와 설정을 불러옵니다. 현재 데이터와 분석 설정이 바뀌므로 필요한 작업을 먼저 저장하세요.'},
  notebookFixed:{label:'결과 고정 안내',text:'데이터가 바뀌어도 이 결과를 그대로 유지합니다. 고정된 결과는 자동으로 다시 계산되지 않습니다.'},
  notebookRerun:{label:'결과 재실행 안내',text:'저장된 설정과 현재 데이터를 사용해 이 분석을 다시 실행합니다.'},
  notebookCompare:{label:'결과 비교 안내',text:'고정된 결과와 현재 분석 엔진으로 새로 실행한 결과를 비교합니다. 차이는 엔진, 데이터 또는 설정 변경에서 생길 수 있습니다.'},
  notebookDuplicate:{label:'결과 복제 안내',text:'같은 분석 설정과 결과 스냅샷을 가진 별도의 노트북 카드를 만듭니다. 복제본은 독립적으로 편집하거나 다시 실행할 수 있습니다.'},
  reportBuilder:{label:'보고서 작성 안내',text:'선택한 노트북 결과, 메모 및 재현성 정보를 보고서로 구성합니다. 인쇄용 HTML을 다운로드하기 전에 미리보기를 확인하세요.'},
  theme:{label:'표시 테마 안내',text:'밝게, 어둡게 또는 운영체제 설정에 맞춘 표시를 선택합니다. 화면 표시만 바뀌며 데이터나 분석 결과에는 영향을 주지 않습니다.'}
 },
 es:{
  dataMenu:{label:'Acerca del menú de datos',text:'Permite importar y exportar datos, editar filas y columnas, consultar el historial y cambiar la vista. Los archivos de proyecto y el guardado local tienen comportamientos distintos.'},
  missingCodes:{label:'Acerca de los códigos ausentes',text:'Añada los valores que deben tratarse como ausentes en el análisis. Las celdas originales no cambian; solo se consideran ausentes en los datos de análisis.'},
  levelOrder:{label:'Acerca del orden de categorías',text:'Ordene los niveles según corresponda. En los análisis que requieren una referencia, se utiliza el primer nivel.'},
  excludedColumns:{label:'Acerca de las columnas excluidas',text:'Oculte columnas de las listas de variables de análisis. Los datos no se eliminan y puede volver a habilitar las columnas.'},
  worksheetSearch:{label:'Acerca de la búsqueda',text:'Busque valores de celdas para localizar coincidencias. La búsqueda no modifica los datos ni filtra las filas analizadas.'},
  sampleData:{label:'Acerca de los datos de ejemplo',text:'Seleccione un conjunto para consultar su descripción, fuente y licencia antes de abrirlo. Se obtiene al seleccionarlo y sustituye los datos actuales.'},
  loadExample:{label:'Acerca de cargar un ejemplo',text:'Carga datos y ajustes preparados para este análisis. Se sustituyen los datos y ajustes actuales; guarde antes lo que necesite conservar.'},
  notebookFixed:{label:'Acerca de fijar un resultado',text:'Conserva este resultado aunque cambien los datos. Un resultado fijado no se recalcula automáticamente.'},
  notebookRerun:{label:'Acerca de repetir un análisis',text:'Vuelve a ejecutar el análisis con sus ajustes guardados y los datos actuales.'},
  notebookCompare:{label:'Acerca de comparar resultados',text:'Compara el resultado fijado con una ejecución nueva del motor actual. Las diferencias pueden deberse al motor, los datos o los ajustes.'},
  notebookDuplicate:{label:'Acerca de duplicar un resultado',text:'Crea una tarjeta independiente con los mismos ajustes y la instantánea del resultado. Puede editarla o ejecutarla por separado.'},
  reportBuilder:{label:'Acerca de crear informes',text:'Reúne resultados del cuaderno, notas e información de reproducibilidad. Revise la vista previa antes de descargar el HTML listo para imprimir.'},
  theme:{label:'Acerca de los temas',text:'Elija un aspecto claro, oscuro o el del sistema operativo. Solo cambia la presentación, no los datos ni los resultados.'}
 },
 de:{
  dataMenu:{label:'Zum Datenmenü',text:'Daten importieren und exportieren, Zeilen und Spalten bearbeiten, Änderungsverlauf prüfen und Datenansicht wechseln. Projektdateien und lokale Speicherung funktionieren unterschiedlich.'},
  missingCodes:{label:'Zu Fehlwert-Codes',text:'Legen Sie Werte fest, die in Analysen als fehlend gelten sollen. Originalzellen bleiben unverändert; nur die Analysedaten behandeln diese Codes als fehlend.'},
  levelOrder:{label:'Zur Kategorienreihenfolge',text:'Ordnen Sie die Kategorien in der gewünschten Reihenfolge. Bei Analysen mit Referenzkategorie wird die erste Ausprägung verwendet.'},
  excludedColumns:{label:'Zu ausgeschlossenen Spalten',text:'Blenden Sie Spalten in den Variablenlisten der Analyse aus. Die Daten werden nicht gelöscht und können jederzeit wieder aktiviert werden.'},
  worksheetSearch:{label:'Zur Arbeitsblattsuche',text:'Suchen Sie Zellwerte, um Treffer zu finden. Die Suche ändert keine Daten und filtert keine Analysezeilen.'},
  sampleData:{label:'Zu Beispieldaten',text:'Wählen Sie einen Datensatz und prüfen Sie Beschreibung, Quelle und Lizenz vor dem Öffnen. Er wird bei Auswahl geladen und ersetzt die aktuellen Arbeitsblattdaten.'},
  loadExample:{label:'Zum Laden eines Beispiels',text:'Lädt vorbereitete Daten und Einstellungen für diese Analyse. Aktuelle Daten und Einstellungen werden ersetzt; sichern Sie benötigte Arbeit vorher.'},
  notebookFixed:{label:'Zum Fixieren eines Ergebnisses',text:'Behält dieses Ergebnis bei Datenänderungen unverändert bei. Fixierte Ergebnisse werden nicht automatisch neu berechnet.'},
  notebookRerun:{label:'Zum erneuten Ausführen',text:'Führt die Analyse mit den gespeicherten Einstellungen und den aktuellen Daten erneut aus.'},
  notebookCompare:{label:'Zum Ergebnisvergleich',text:'Vergleicht das fixierte Ergebnis mit einem neuen Lauf der aktuellen Analyse-Engine. Unterschiede können von Engine, Daten oder Einstellungen stammen.'},
  notebookDuplicate:{label:'Zum Duplizieren',text:'Erstellt eine eigene Notebook-Karte mit denselben Einstellungen und dem Ergebnissnapshot. Die Kopie lässt sich unabhängig bearbeiten und erneut ausführen.'},
  reportBuilder:{label:'Zur Berichtserstellung',text:'Stellt ausgewählte Notebook-Ergebnisse, Notizen und Reproduzierbarkeitsangaben zu einem Bericht zusammen. Prüfen Sie die Vorschau vor dem HTML-Download.'},
  theme:{label:'Zu Darstellungsthemen',text:'Wählen Sie hell, dunkel oder die Systemeinstellung. Dies ändert nur die Darstellung, nicht Daten oder Analyseergebnisse.'}
 },
 fr:{
  dataMenu:{label:'À propos du menu Données',text:'Importez ou exportez des données, modifiez lignes et colonnes, consultez l’historique et changez de vue. Les fichiers de projet et l’enregistrement local ont des comportements distincts.'},
  missingCodes:{label:'À propos des codes manquants',text:'Ajoutez les valeurs à traiter comme manquantes lors des analyses. Les cellules d’origine restent inchangées ; seuls les jeux de données d’analyse les considèrent comme manquantes.'},
  levelOrder:{label:'À propos de l’ordre des modalités',text:'Ordonnez les modalités comme prévu. Dans les analyses nécessitant une référence, la première modalité est utilisée.'},
  excludedColumns:{label:'À propos des colonnes exclues',text:'Masquez des colonnes dans les listes de variables d’analyse. Les données ne sont pas supprimées et les colonnes peuvent être réactivées.'},
  worksheetSearch:{label:'À propos de la recherche',text:'Recherchez des valeurs de cellule pour localiser les correspondances. La recherche ne modifie pas les données et ne filtre pas les lignes analysées.'},
  sampleData:{label:'À propos des données exemples',text:'Choisissez un jeu de données et consultez sa description, sa source et sa licence avant ouverture. Il est récupéré à la sélection et remplace les données actuelles.'},
  loadExample:{label:'À propos du chargement d’un exemple',text:'Charge les données et paramètres préparés pour cette analyse. Les données et paramètres actuels sont remplacés ; enregistrez d’abord ce que vous souhaitez garder.'},
  notebookFixed:{label:'À propos du gel d’un résultat',text:'Conserve ce résultat même si les données changent. Un résultat gelé n’est pas recalculé automatiquement.'},
  notebookRerun:{label:'À propos de la relance',text:'Relance cette analyse avec ses paramètres enregistrés et les données actuelles.'},
  notebookCompare:{label:'À propos de la comparaison',text:'Compare le résultat gelé à une nouvelle exécution du moteur actuel. Les différences peuvent venir du moteur, des données ou des paramètres.'},
  notebookDuplicate:{label:'À propos de la duplication',text:'Crée une carte indépendante avec les mêmes paramètres et l’instantané du résultat. La copie peut être modifiée ou relancée séparément.'},
  reportBuilder:{label:'À propos de la création de rapport',text:'Rassemble les résultats du carnet, les notes et les informations de reproductibilité. Vérifiez l’aperçu avant de télécharger le HTML imprimable.'},
  theme:{label:'À propos des thèmes',text:'Choisissez un affichage clair, sombre ou celui du système. Seule la présentation change, pas les données ni les résultats.'}
 },
 'pt-BR':{
  dataMenu:{label:'Sobre o menu de dados',text:'Importe e exporte dados, edite linhas e colunas, consulte o histórico e alterne a visualização. Arquivos de projeto e salvamento local têm comportamentos diferentes.'},
  missingCodes:{label:'Sobre códigos de ausência',text:'Adicione valores que devem ser tratados como ausentes nas análises. As células originais permanecem iguais; apenas os dados de análise tratam esses códigos como ausentes.'},
  levelOrder:{label:'Sobre a ordem das categorias',text:'Organize os níveis na ordem desejada. Nas análises que precisam de uma referência, o primeiro nível é usado como referência.'},
  excludedColumns:{label:'Sobre colunas excluídas',text:'Oculte colunas das listas de variáveis das análises. Os dados não são apagados e a coluna pode ser reativada a qualquer momento.'},
  worksheetSearch:{label:'Sobre a busca na planilha',text:'Pesquise valores de células para localizar correspondências. A busca não altera os dados nem filtra as linhas analisadas.'},
  sampleData:{label:'Sobre dados de exemplo',text:'Escolha um conjunto e consulte descrição, fonte e licença antes de abri-lo. O arquivo é obtido ao selecionar e substitui os dados atuais da planilha.'},
  loadExample:{label:'Sobre carregar um exemplo',text:'Carrega dados e configurações preparados para esta análise. Os dados e ajustes atuais serão substituídos; salve antes o que precisar manter.'},
  notebookFixed:{label:'Sobre fixar um resultado',text:'Mantém este resultado sem alterações quando os dados mudam. Resultados fixados não são recalculados automaticamente.'},
  notebookRerun:{label:'Sobre executar novamente',text:'Executa esta análise novamente com as configurações salvas e os dados atuais.'},
  notebookCompare:{label:'Sobre comparar resultados',text:'Compara o resultado fixado com uma nova execução do mecanismo atual. Diferenças podem vir do mecanismo, dos dados ou das configurações.'},
  notebookDuplicate:{label:'Sobre duplicar um resultado',text:'Cria um cartão independente com as mesmas configurações e o instantâneo do resultado. A cópia pode ser editada ou executada separadamente.'},
  reportBuilder:{label:'Sobre criar relatórios',text:'Reúne resultados do caderno, notas e informações de reprodutibilidade em um relatório. Confira a prévia antes de baixar o HTML pronto para impressão.'},
  theme:{label:'Sobre temas de exibição',text:'Escolha a aparência clara, escura ou a configuração do sistema operacional. Isso altera apenas a exibição, não os dados ou resultados.'}
 }
};

Object.assign(interfaceHelp.en, {
 dataImport:{label:'About importing data',text:'Choose a data file and review its detected format and columns before applying it. Importing replaces the current worksheet dataset.'},
 dataExport:{label:'About data export',text:'Download the worksheet as a delimited text file for use in other tools. Check the selected delimiter and whether row names should be included.'},
 dataEdit:{label:'About worksheet editing',text:'Add a row or column to extend the current dataset. Changes are recorded in the data history and can be undone.'},
 dataHistory:{label:'About change history',text:'Review edits made to the dataset and inspect their effects. Use undo or redo to move between recorded states.'},
 dataView:{label:'About data views',text:'Switch between the worksheet, a data overview and chart creation. Changing the view does not change the underlying data.'}
});
Object.assign(interfaceHelp.ja, {
 dataImport:{label:'データの読み込みについて',text:'データファイルを選び、反映する前に形式や列の内容を確認します。読み込むと現在のワークシートのデータが置き換わります。'},
 dataExport:{label:'データの書き出しについて',text:'ワークシートを区切りテキスト形式でダウンロードし、ほかのソフトで利用できます。区切り文字と行名を含めるかどうかを確認してください。'},
 dataEdit:{label:'ワークシートの編集について',text:'現在のデータに行または列を追加します。変更はデータの履歴に記録され、元に戻すことができます。'},
 dataHistory:{label:'変更履歴について',text:'データに加えた編集とその影響を確認できます。記録された状態の間を元に戻す・やり直すで移動できます。'},
 dataView:{label:'データ表示について',text:'ワークシート、データ概要、グラフ作成を切り替えます。表示を切り替えても元のデータは変更されません。'}
});
Object.assign(interfaceHelp.zh, {
 dataImport:{label:'关于导入数据',text:'选择数据文件，并在应用前检查识别出的格式和列。导入会替换当前工作表数据。'},
 dataExport:{label:'关于数据导出',text:'将工作表下载为分隔文本文件，以便在其他工具中使用。请确认分隔符以及是否包含行名。'},
 dataEdit:{label:'关于工作表编辑',text:'向当前数据添加行或列。更改会记录在数据历史中，并且可以撤销。'},
 dataHistory:{label:'关于更改历史',text:'查看对数据所做的编辑及其影响。可通过撤销和重做在已记录的状态之间切换。'},
 dataView:{label:'关于数据视图',text:'在工作表、数据概览和图表创建之间切换。切换视图不会更改底层数据。'}
});
Object.assign(interfaceHelp.ko, {
 dataImport:{label:'데이터 가져오기 안내',text:'데이터 파일을 선택하고 적용하기 전에 인식된 형식과 열을 확인합니다. 가져오면 현재 워크시트 데이터가 대체됩니다.'},
 dataExport:{label:'데이터 내보내기 안내',text:'워크시트를 구분 텍스트 파일로 내려받아 다른 도구에서 사용할 수 있습니다. 구분 기호와 행 이름 포함 여부를 확인하세요.'},
 dataEdit:{label:'워크시트 편집 안내',text:'현재 데이터에 행이나 열을 추가합니다. 변경 사항은 데이터 기록에 저장되며 실행 취소할 수 있습니다.'},
 dataHistory:{label:'변경 기록 안내',text:'데이터 편집 내용과 그 영향을 확인합니다. 기록된 상태 사이를 실행 취소 및 다시 실행으로 이동할 수 있습니다.'},
 dataView:{label:'데이터 보기 안내',text:'워크시트, 데이터 개요 및 차트 만들기 화면을 전환합니다. 보기 전환은 원본 데이터를 변경하지 않습니다.'}
});
Object.assign(interfaceHelp.es, {
 dataImport:{label:'Acerca de importar datos',text:'Elija un archivo y revise el formato y las columnas detectados antes de aplicarlo. La importación sustituye los datos actuales de la hoja.'},
 dataExport:{label:'Acerca de exportar datos',text:'Descargue la hoja como texto delimitado para utilizarla en otras herramientas. Compruebe el delimitador y si desea incluir los nombres de fila.'},
 dataEdit:{label:'Acerca de editar la hoja',text:'Añada una fila o columna al conjunto actual. Los cambios quedan registrados y se pueden deshacer.'},
 dataHistory:{label:'Acerca del historial',text:'Revise las modificaciones de los datos y sus efectos. Use deshacer y rehacer para recorrer los estados registrados.'},
 dataView:{label:'Acerca de las vistas de datos',text:'Cambie entre la hoja, el resumen de datos y la creación de gráficos. Cambiar la vista no modifica los datos.'}
});
Object.assign(interfaceHelp.de, {
 dataImport:{label:'Zum Datenimport',text:'Wählen Sie eine Datei und prüfen Sie das erkannte Format und die Spalten vor dem Übernehmen. Der Import ersetzt die aktuellen Arbeitsblattdaten.'},
 dataExport:{label:'Zum Datenexport',text:'Laden Sie das Arbeitsblatt als Trenntextdatei für andere Werkzeuge herunter. Prüfen Sie Trennzeichen und Einbeziehung der Zeilennamen.'},
 dataEdit:{label:'Zur Arbeitsblattbearbeitung',text:'Fügen Sie dem aktuellen Datensatz eine Zeile oder Spalte hinzu. Änderungen werden protokolliert und können rückgängig gemacht werden.'},
 dataHistory:{label:'Zum Änderungsverlauf',text:'Prüfen Sie Datenänderungen und ihre Auswirkungen. Mit Rückgängig und Wiederholen wechseln Sie zwischen gespeicherten Zuständen.'},
 dataView:{label:'Zu Datenansichten',text:'Wechseln Sie zwischen Arbeitsblatt, Datenübersicht und Diagrammerstellung. Der Ansichtswechsel ändert die Daten nicht.'}
});
Object.assign(interfaceHelp.fr, {
 dataImport:{label:'À propos de l’importation',text:'Choisissez un fichier et vérifiez le format et les colonnes détectés avant de l’appliquer. L’importation remplace les données actuelles de la feuille.'},
 dataExport:{label:'À propos de l’exportation',text:'Téléchargez la feuille au format texte délimité pour l’utiliser dans d’autres outils. Vérifiez le séparateur et l’inclusion des noms de lignes.'},
 dataEdit:{label:'À propos de la modification',text:'Ajoutez une ligne ou une colonne au jeu de données actuel. Les modifications sont historisées et peuvent être annulées.'},
 dataHistory:{label:'À propos de l’historique',text:'Consultez les modifications des données et leurs effets. Utilisez annuler et rétablir pour parcourir les états enregistrés.'},
 dataView:{label:'À propos des vues de données',text:'Passez de la feuille à l’aperçu des données ou à la création de graphiques. Le changement de vue ne modifie pas les données.'}
});
Object.assign(interfaceHelp['pt-BR'], {
 dataImport:{label:'Sobre importar dados',text:'Escolha um arquivo e confira o formato e as colunas identificados antes de aplicar. A importação substitui os dados atuais da planilha.'},
 dataExport:{label:'Sobre exportar dados',text:'Baixe a planilha como arquivo de texto delimitado para usar em outras ferramentas. Confira o delimitador e se os nomes das linhas devem ser incluídos.'},
 dataEdit:{label:'Sobre editar a planilha',text:'Adicione uma linha ou coluna ao conjunto de dados atual. As alterações ficam no histórico e podem ser desfeitas.'},
 dataHistory:{label:'Sobre o histórico de alterações',text:'Revise as edições feitas nos dados e seus efeitos. Use desfazer e refazer para percorrer os estados registrados.'},
 dataView:{label:'Sobre visualizações de dados',text:'Alterne entre a planilha, a visão geral dos dados e a criação de gráficos. A troca de visualização não altera os dados.'}
});

export const getInterfaceHelp = (locale, key) => interfaceHelp[locale]?.[key] || interfaceHelp.en[key] || null;
