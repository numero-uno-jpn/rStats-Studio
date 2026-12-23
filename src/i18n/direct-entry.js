// The words of the direct input: a table of counts typed or pasted (docs/UI_SPECIFICATION.ja.md §37).
// [en, ja, zh, ko, es, de, fr, pt-BR]
export const DIRECT_LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const DIRECT_TEXTS = {
  tabs: ['Where the numbers come from', '数値の入れ方', '数值的来源', '숫자를 넣는 방법', 'Origen de los números', 'Herkunft der Zahlen', 'Origine des nombres', 'Origem dos números'],
  tabData: ['Data', 'データ', '数据', '데이터', 'Datos', 'Daten', 'Données', 'Dados'],
  tabDirect: ['Direct input', '直接入力', '直接输入', '직접 입력', 'Entrada directa', 'Direkteingabe', 'Saisie directe', 'Entrada direta'],
  title: ['Table of counts', '件数の表', '计数表', '개수 표', 'Tabla de recuentos', 'Tabelle mit Anzahlen', 'Tableau d’effectifs', 'Tabela de contagens'],
  intro: ['Type the counts of a finished table, or paste a table copied from a web page or a spreadsheet. The result follows every change.', '集計済みの表の件数を打ち込むか、Web ページや表計算ソフトからコピーした表を貼り付けてください。直すたびに結果が変わります。', '输入已汇总表格的计数，或粘贴从网页或电子表格复制的表格。每次修改后结果都会更新。', '집계된 표의 개수를 입력하거나 웹 페이지 또는 스프레드시트에서 복사한 표를 붙여 넣으세요. 고칠 때마다 결과가 바뀝니다.', 'Escriba los recuentos de una tabla ya hecha o pegue una tabla copiada de una página web o de una hoja de cálculo. El resultado sigue cada cambio.', 'Geben Sie die Anzahlen einer fertigen Tabelle ein oder fügen Sie eine aus einer Webseite oder Tabellenkalkulation kopierte Tabelle ein. Das Ergebnis folgt jeder Änderung.', 'Saisissez les effectifs d’un tableau déjà fait ou collez un tableau copié d’une page web ou d’un tableur. Le résultat suit chaque modification.', 'Digite as contagens de uma tabela pronta ou cole uma tabela copiada de uma página da web ou planilha. O resultado acompanha cada alteração.'],
  kind: ['Kind of table', '表の種類', '表格类型', '표의 종류', 'Tipo de tabla', 'Art der Tabelle', 'Type de tableau', 'Tipo de tabela'],
  'kind.cross': ['Contingency table', '分割表', '列联表', '분할표', 'Tabla de contingencia', 'Kontingenztafel', 'Tableau de contingence', 'Tabela de contingência'],
  'kind.paired': ['Two answers of the same people', '同じ人の 2 回の回答', '同一人的两次回答', '같은 사람의 두 번 응답', 'Dos respuestas de las mismas personas', 'Zwei Antworten derselben Personen', 'Deux réponses des mêmes personnes', 'Duas respostas das mesmas pessoas'],
  'kind.agreement': ['Agreement of two raters', '2 人の評価の一致', '两位评价者的一致性', '두 평가자의 일치', 'Acuerdo de dos evaluadores', 'Übereinstimmung zweier Beurteiler', 'Accord de deux évaluateurs', 'Concordância de dois avaliadores'],
  'kind.accuracy': ['Accuracy of a diagnostic test', '検査の精度', '诊断检查的准确性', '검사의 정확도', 'Exactitud de una prueba diagnóstica', 'Güte eines diagnostischen Tests', 'Performance d’un test diagnostique', 'Acurácia de um teste diagnóstico'],
  'kind.cross.note': ['Any number of rows and columns: does the share of each outcome differ between the groups?', '行と列の数は自由です。結果の割合が群によって違うかを調べます。', '行数和列数不限: 各结果的比例在组间是否不同？', '행과 열의 수는 자유입니다. 결과의 비율이 군마다 다른지 알아봅니다.', 'Cualquier número de filas y columnas: ¿difiere la proporción de cada resultado entre los grupos?', 'Beliebig viele Zeilen und Spalten: Unterscheiden sich die Anteile der Ergebnisse zwischen den Gruppen?', 'Nombre quelconque de lignes et de colonnes : la part de chaque résultat diffère-t-elle entre les groupes ?', 'Qualquer número de linhas e colunas: a proporção de cada desfecho difere entre os grupos?'],
  'kind.paired.note': ['Square: the same categories in the rows (first answer) and the columns (second answer).', '正方の表です。行 (1 回目) と列 (2 回目) の分類は同じです。', '方形表: 行 (第一次) 与列 (第二次) 的类别相同。', '정사각형 표입니다. 행(첫 번째)과 열(두 번째)의 범주가 같습니다.', 'Cuadrada: las mismas categorías en las filas (primera respuesta) y en las columnas (segunda respuesta).', 'Quadratisch: dieselben Kategorien in den Zeilen (erste Antwort) und Spalten (zweite Antwort).', 'Carré : les mêmes catégories en lignes (première réponse) et en colonnes (seconde réponse).', 'Quadrada: as mesmas categorias nas linhas (primeira resposta) e nas colunas (segunda resposta).'],
  'kind.agreement.note': ['Square: the same categories in the rows (rater 1) and the columns (rater 2). For weighted kappa put them in order.', '正方の表です。行 (評価者 1) と列 (評価者 2) の分類は同じです。重み付き κ では、分類を順序どおりに並べてください。', '方形表: 行 (评价者 1) 与列 (评价者 2) 的类别相同。加权 κ 需按顺序排列类别。', '정사각형 표입니다. 행(평가자 1)과 열(평가자 2)의 범주가 같습니다. 가중 κ에서는 범주를 순서대로 놓으세요.', 'Cuadrada: las mismas categorías en las filas (evaluador 1) y en las columnas (evaluador 2). Para el kappa ponderado, póngalas en orden.', 'Quadratisch: dieselben Kategorien in den Zeilen (Beurteiler 1) und Spalten (Beurteiler 2). Für das gewichtete Kappa der Reihe nach anordnen.', 'Carré : les mêmes catégories en lignes (évaluateur 1) et en colonnes (évaluateur 2). Pour le kappa pondéré, mettez-les dans l’ordre.', 'Quadrada: as mesmas categorias nas linhas (avaliador 1) e nas colunas (avaliador 2). Para o kappa ponderado, coloque-as em ordem.'],
  'kind.accuracy.note': ['2 × 2 only: the test result in the rows (positive first), the disease in the columns (present first).', '2 × 2 だけです。行は検査の結果 (陽性が先)、列は病気 (ありが先) です。', '仅限 2 × 2: 行为检查结果 (阳性在前)，列为疾病 (有病在前)。', '2 × 2만 됩니다. 행은 검사 결과(양성이 먼저), 열은 질병(있음이 먼저)입니다.', 'Solo 2 × 2: el resultado de la prueba en las filas (positivo primero) y la enfermedad en las columnas (presente primero).', 'Nur 2 × 2: das Testergebnis in den Zeilen (positiv zuerst), die Krankheit in den Spalten (vorhanden zuerst).', '2 × 2 seulement : le résultat du test en lignes (positif d’abord), la maladie en colonnes (présente d’abord).', 'Apenas 2 × 2: o resultado do teste nas linhas (positivo primeiro) e a doença nas colunas (presente primeiro).'],
  groups: ['The groups to compare are', '比べる群', '要比较的组是', '비교할 군', 'Los grupos que se comparan son', 'Die zu vergleichenden Gruppen sind', 'Les groupes à comparer sont', 'Os grupos a comparar são'],
  'groups.rows': ['the rows', '行', '行', '행', 'las filas', 'die Zeilen', 'les lignes', 'as linhas'],
  'groups.columns': ['the columns', '列', '列', '열', 'las columnas', 'die Spalten', 'les colonnes', 'as colunas'],
  row: ['Row {n}', '行{n}', '行{n}', '행{n}', 'Fila {n}', 'Zeile {n}', 'Ligne {n}', 'Linha {n}'],
  column: ['Column {n}', '列{n}', '列{n}', '열{n}', 'Columna {n}', 'Spalte {n}', 'Colonne {n}', 'Coluna {n}'],
  category: ['Category {n}', '分類{n}', '类别{n}', '범주{n}', 'Categoría {n}', 'Kategorie {n}', 'Catégorie {n}', 'Categoria {n}'],
  positive: ['Test positive', '検査 陽性', '检查阳性', '검사 양성', 'Prueba positiva', 'Test positiv', 'Test positif', 'Teste positivo'],
  negative: ['Test negative', '検査 陰性', '检查阴性', '검사 음성', 'Prueba negativa', 'Test negativ', 'Test négatif', 'Teste negativo'],
  present: ['Disease present', '病気あり', '患病', '질병 있음', 'Con la enfermedad', 'Krank', 'Malade', 'Com a doença'],
  absent: ['Disease absent', '病気なし', '未患病', '질병 없음', 'Sin la enfermedad', 'Nicht krank', 'Non malade', 'Sem a doença'],
  'axis.group': ['Group', '群', '组', '군', 'Grupo', 'Gruppe', 'Groupe', 'Grupo'],
  'axis.outcome': ['Outcome', '結果', '结果', '결과', 'Resultado', 'Ergebnis', 'Résultat', 'Desfecho'],
  'axis.first': ['First answer', '1 回目', '第一次', '첫 번째', 'Primera respuesta', 'Erste Antwort', 'Première réponse', 'Primeira resposta'],
  'axis.second': ['Second answer', '2 回目', '第二次', '두 번째', 'Segunda respuesta', 'Zweite Antwort', 'Seconde réponse', 'Segunda resposta'],
  'axis.rater1': ['Rater 1', '評価者 1', '评价者 1', '평가자 1', 'Evaluador 1', 'Beurteiler 1', 'Évaluateur 1', 'Avaliador 1'],
  'axis.rater2': ['Rater 2', '評価者 2', '评价者 2', '평가자 2', 'Evaluador 2', 'Beurteiler 2', 'Évaluateur 2', 'Avaliador 2'],
  'axis.test': ['Test result', '検査', '检查', '검사', 'Prueba', 'Test', 'Test', 'Teste'],
  'axis.disease': ['Disease', '病気', '疾病', '질병', 'Enfermedad', 'Krankheit', 'Maladie', 'Doença'],
  nameOf: ['Name of {name}', '{name} の名前', '{name} 的名称', '{name}의 이름', 'Nombre de {name}', 'Name von {name}', 'Nom de {name}', 'Nome de {name}'],
  size: ['{rows} rows × {columns} columns, n = {n}', '{rows} 行 × {columns} 列、n = {n}', '{rows} 行 × {columns} 列，n = {n}', '{rows}행 × {columns}열, n = {n}', '{rows} filas × {columns} columnas, n = {n}', '{rows} Zeilen × {columns} Spalten, n = {n}', '{rows} lignes × {columns} colonnes, n = {n}', '{rows} linhas × {columns} colunas, n = {n}'],
  zeros: ['Empty cells inside the table count as 0.', '表の中の空のセルは 0 として計算します。', '表内的空单元格按 0 计算。', '표 안의 빈 셀은 0으로 계산합니다.', 'Las celdas vacías dentro de la tabla cuentan como 0.', 'Leere Zellen innerhalb der Tabelle zählen als 0.', 'Les cellules vides à l’intérieur du tableau comptent pour 0.', 'As células vazias dentro da tabela contam como 0.'],
  clear: ['Clear all', '全クリア', '全部清除', '모두 지우기', 'Borrar todo', 'Alles löschen', 'Tout effacer', 'Limpar tudo'],
  cleared: ['The table was cleared.', '表を消しました。', '表格已清除。', '표를 지웠습니다.', 'Se borró la tabla.', 'Die Tabelle wurde geleert.', 'Le tableau a été effacé.', 'A tabela foi limpa.'],
  undo: ['Undo', '元に戻す', '撤销', '되돌리기', 'Deshacer', 'Rückgängig', 'Annuler', 'Desfazer'],
  paste: ['Paste a table…', '表を貼り付ける…', '粘贴表格…', '표 붙여 넣기…', 'Pegar una tabla…', 'Tabelle einfügen…', 'Coller un tableau…', 'Colar uma tabela…'],
  'cell.notNumber': ['Not a number, left empty: {items}', '数ではないので空にしました: {items}', '不是数字，已留空: {items}', '숫자가 아니어서 비웠습니다: {items}', 'No es un número, se dejó vacío: {items}', 'Keine Zahl, leer gelassen: {items}', 'Pas un nombre, laissé vide : {items}', 'Não é um número, deixado vazio: {items}'],
  'cell.notWhole': ['Counts are whole numbers, left empty: {items}', '件数は整数なので空にしました: {items}', '计数必须是整数，已留空: {items}', '개수는 정수여야 해서 비웠습니다: {items}', 'Los recuentos son números enteros, se dejó vacío: {items}', 'Anzahlen sind ganze Zahlen, leer gelassen: {items}', 'Les effectifs sont des nombres entiers, laissé vide : {items}', 'As contagens são números inteiros, deixado vazio: {items}'],
  'cell.range': ['Out of range, moved to the nearest limit: {items}', '範囲の外なので端の値にしました: {items}', '超出范围，已改为最近的界限: {items}', '범위를 벗어나 가장 가까운 한계로 바꿨습니다: {items}', 'Fuera de rango, se ajustó al límite más cercano: {items}', 'Außerhalb des Bereichs, auf die nächste Grenze gesetzt: {items}', 'Hors limites, ramené à la limite la plus proche : {items}', 'Fora do intervalo, ajustado ao limite mais próximo: {items}'],
  cut: ['Only the part that fits in the table was taken.', '表に入る分だけを取り込みました。', '只取入了表格能容纳的部分。', '표에 들어가는 부분만 넣었습니다.', 'Solo se tomó la parte que cabe en la tabla.', 'Nur der Teil, der in die Tabelle passt, wurde übernommen.', 'Seule la partie qui tient dans le tableau a été reprise.', 'Só foi usada a parte que cabe na tabela.'],
  thousands: ['Commas were read as thousands separators.', 'カンマは桁区切りとして読みました。', '逗号已按千位分隔符读取。', '쉼표를 천 단위 구분으로 읽었습니다.', 'Las comas se leyeron como separadores de miles.', 'Kommas wurden als Tausendertrennzeichen gelesen.', 'Les virgules ont été lues comme séparateurs de milliers.', 'As vírgulas foram lidas como separadores de milhar.'],
  'problem.empty': ['Type the counts in the table of the direct input, or paste a table.', '直接入力の表に件数を入れるか、表を貼り付けてください。', '请在直接输入的表格中输入计数，或粘贴表格。', '직접 입력 표에 개수를 입력하거나 표를 붙여 넣으세요.', 'Escriba los recuentos en la tabla de la entrada directa o pegue una tabla.', 'Geben Sie die Anzahlen in die Tabelle der Direkteingabe ein oder fügen Sie eine Tabelle ein.', 'Saisissez les effectifs dans le tableau de la saisie directe ou collez un tableau.', 'Digite as contagens na tabela da entrada direta ou cole uma tabela.'],
  'problem.needTwo': ['Fill in at least two rows and two columns.', '2 行 2 列以上を入れてください。', '请至少填写两行两列。', '두 행 두 열 이상을 입력하세요.', 'Rellene al menos dos filas y dos columnas.', 'Füllen Sie mindestens zwei Zeilen und zwei Spalten aus.', 'Remplissez au moins deux lignes et deux colonnes.', 'Preencha pelo menos duas linhas e duas colunas.'],
  'problem.emptyLine': ['A row or column has only zeros: fill it in, or leave it out.', 'すべて 0 の行か列があります。件数を入れるか、その行や列を除いてください。', '有一行或一列全为 0: 请填写或去掉它。', '모두 0인 행이나 열이 있습니다. 개수를 넣거나 그 행이나 열을 빼세요.', 'Una fila o columna solo tiene ceros: rellénela o quítela.', 'Eine Zeile oder Spalte enthält nur Nullen: ausfüllen oder weglassen.', 'Une ligne ou une colonne ne contient que des zéros : remplissez-la ou retirez-la.', 'Uma linha ou coluna só tem zeros: preencha-a ou retire-a.'],
  'refuse.square': ['This kind needs as many rows as columns. The table was kept as it is.', 'この種類では、行と列の数が同じでなければなりません。表はそのまま残しました。', '此类型要求行数与列数相同。表格保持不变。', '이 종류는 행과 열의 수가 같아야 합니다. 표는 그대로 두었습니다.', 'Este tipo necesita tantas filas como columnas. La tabla se dejó como estaba.', 'Diese Art braucht gleich viele Zeilen und Spalten. Die Tabelle blieb unverändert.', 'Ce type demande autant de lignes que de colonnes. Le tableau est resté tel quel.', 'Este tipo precisa de tantas linhas quanto colunas. A tabela foi mantida como estava.'],
  'refuse.twoByTwo': ['This kind is only for 2 × 2 tables. The table was kept as it is.', 'この種類は 2 × 2 の表だけに使えます。表はそのまま残しました。', '此类型仅适用于 2 × 2 表。表格保持不变。', '이 종류는 2 × 2 표에만 씁니다. 표는 그대로 두었습니다.', 'Este tipo es solo para tablas 2 × 2. La tabla se dejó como estaba.', 'Diese Art gilt nur für 2 × 2-Tafeln. Die Tabelle blieb unverändert.', 'Ce type est réservé aux tableaux 2 × 2. Le tableau est resté tel quel.', 'Este tipo é só para tabelas 2 × 2. A tabela foi mantida como estava.'],
  usesTable: ['The counts come from the table typed under “Direct input”.', '「直接入力」の表の件数で計算します。', '使用“直接输入”表格中的计数。', '“직접 입력” 표의 개수로 계산합니다.', 'Los recuentos vienen de la tabla de «Entrada directa».', 'Die Anzahlen kommen aus der Tabelle unter „Direkteingabe“.', 'Les effectifs viennent du tableau de « Saisie directe ».', 'As contagens vêm da tabela de “Entrada direta”.'],
  toDirect: ['Type or paste a table instead', '表を直接入力する', '改为直接输入表格', '표를 직접 입력하기', 'Escribir o pegar una tabla', 'Stattdessen eine Tabelle eingeben', 'Saisir ou coller plutôt un tableau', 'Digitar ou colar uma tabela'],
  toData: ['Use the columns of the data instead', 'データの列から計算する', '改用数据中的列', '데이터의 열로 계산하기', 'Usar las columnas de los datos', 'Stattdessen Spalten der Daten verwenden', 'Utiliser plutôt les colonnes des données', 'Usar as colunas dos dados'],
  keep: ['Keep in the analysis log', '記録に残す', '保存到分析记录', '기록에 남기기', 'Guardar en el registro', 'Im Protokoll behalten', 'Garder dans le journal', 'Guardar no registro'],
  kept: ['Kept in the analysis log.', '記録に残しました。', '已保存到分析记录。', '기록에 남겼습니다.', 'Guardado en el registro.', 'Im Protokoll behalten.', 'Gardé dans le journal.', 'Guardado no registro.'],
  notKept: ['This result is not in the analysis log yet.', 'この結果は、まだ記録に残していません。', '此结果尚未保存到分析记录。', '이 결과는 아직 기록에 남기지 않았습니다.', 'Este resultado aún no está en el registro.', 'Dieses Ergebnis ist noch nicht im Protokoll.', 'Ce résultat n’est pas encore dans le journal.', 'Este resultado ainda não está no registro.'],
  input: ['A table typed by hand', '直接入力した表', '直接输入的表格', '직접 입력한 표', 'Una tabla introducida a mano', 'Eine direkt eingegebene Tabelle', 'Un tableau saisi à la main', 'Uma tabela digitada'],
  pasteTitle: ['Paste a table', '表を貼り付ける', '粘贴表格', '표 붙여 넣기', 'Pegar una tabla', 'Tabelle einfügen', 'Coller un tableau', 'Colar uma tabela'],
  pasteHint: ['Copy a table from a web page, a paper or a spreadsheet and paste it here (Ctrl+V).', 'Web ページ、論文、表計算ソフトの表をコピーして、ここに貼り付けてください (Ctrl+V)。', '从网页、论文或电子表格复制表格并粘贴到此处 (Ctrl+V)。', '웹 페이지, 논문, 스프레드시트의 표를 복사해 여기에 붙여 넣으세요 (Ctrl+V).', 'Copie una tabla de una página web, un artículo o una hoja de cálculo y péguela aquí (Ctrl+V).', 'Kopieren Sie eine Tabelle aus einer Webseite, einem Artikel oder einer Tabellenkalkulation und fügen Sie sie hier ein (Strg+V).', 'Copiez un tableau d’une page web, d’un article ou d’un tableur et collez-le ici (Ctrl+V).', 'Copie uma tabela de uma página da web, de um artigo ou de uma planilha e cole-a aqui (Ctrl+V).'],
  pasted: ['Pasted table', '貼り付けた表', '粘贴的表格', '붙여 넣은 표', 'Tabla pegada', 'Eingefügte Tabelle', 'Tableau collé', 'Tabela colada'],
  taken: ['Table to take in', '取り込む表', '要取入的表格', '가져올 표', 'Tabla que se tomará', 'Zu übernehmende Tabelle', 'Tableau à reprendre', 'Tabela a importar'],
  headerRows: ['Heading rows', '見出しの行の数', '标题行数', '머리글 행 수', 'Filas de encabezado', 'Kopfzeilen', 'Lignes d’en-tête', 'Linhas de cabeçalho'],
  nameColumns: ['Columns of names', '名前の列の数', '名称列数', '이름 열 수', 'Columnas de nombres', 'Namensspalten', 'Colonnes de noms', 'Colunas de nomes'],
  dropRow: ['Leave out the row of totals', '合計の行を除く', '去掉合计行', '합계 행 빼기', 'Quitar la fila de totales', 'Summenzeile weglassen', 'Retirer la ligne des totaux', 'Retirar a linha de totais'],
  dropColumn: ['Leave out the column of totals', '合計の列を除く', '去掉合计列', '합계 열 빼기', 'Quitar la columna de totales', 'Summenspalte weglassen', 'Retirer la colonne des totaux', 'Retirar a coluna de totais'],
  transpose: ['Swap rows and columns', '行と列を入れ替える', '交换行和列', '행과 열 바꾸기', 'Intercambiar filas y columnas', 'Zeilen und Spalten tauschen', 'Permuter lignes et colonnes', 'Trocar linhas e colunas'],
  take: ['Take in', '取り込む', '取入', '가져오기', 'Tomar', 'Übernehmen', 'Reprendre', 'Importar'],
  cancel: ['Cancel', 'キャンセル', '取消', '취소', 'Cancelar', 'Abbrechen', 'Annuler', 'Cancelar'],
  again: ['Paste another table', '別の表を貼り付ける', '粘贴其他表格', '다른 표 붙여 넣기', 'Pegar otra tabla', 'Andere Tabelle einfügen', 'Coller un autre tableau', 'Colar outra tabela'],
  noTable: ['No table was found in what was pasted.', '貼り付けた内容に、表が見つかりません。', '粘贴的内容中没有找到表格。', '붙여 넣은 내용에서 표를 찾지 못했습니다.', 'No se encontró ninguna tabla en lo pegado.', 'Im Eingefügten wurde keine Tabelle gefunden.', 'Aucun tableau n’a été trouvé dans ce qui a été collé.', 'Nenhuma tabela foi encontrada no que foi colado.'],
  cannotTake: ['These cells cannot be read as counts:', '件数として読めないセルがあります:', '以下单元格无法读作计数:', '개수로 읽을 수 없는 셀이 있습니다:', 'Estas celdas no se pueden leer como recuentos:', 'Diese Zellen lassen sich nicht als Anzahl lesen:', 'Ces cellules ne peuvent pas être lues comme des effectifs :', 'Estas células não podem ser lidas como contagens:'],
  'bad.percent': ['a percentage without a count', '件数のない割合', '只有百分比而没有计数', '개수 없는 비율', 'un porcentaje sin recuento', 'ein Prozentwert ohne Anzahl', 'un pourcentage sans effectif', 'uma porcentagem sem contagem'],
  'bad.negative': ['a negative number', '負の数', '负数', '음수', 'un número negativo', 'eine negative Zahl', 'un nombre négatif', 'um número negativo'],
  'bad.notWhole': ['not a whole number', '整数でない数', '不是整数', '정수가 아님', 'no es un número entero', 'keine ganze Zahl', 'pas un nombre entier', 'não é um número inteiro'],
  'bad.notNumber': ['not a number', '数ではない', '不是数字', '숫자가 아님', 'no es un número', 'keine Zahl', 'pas un nombre', 'não é um número'],
  tooBig: ['The table is too large: at most {n} rows and columns.', '表が大きすぎます。行と列は {n} までです。', '表格过大: 行和列最多 {n}。', '표가 너무 큽니다. 행과 열은 {n}까지입니다.', 'La tabla es demasiado grande: como máximo {n} filas y columnas.', 'Die Tabelle ist zu groß: höchstens {n} Zeilen und Spalten.', 'Le tableau est trop grand : au plus {n} lignes et colonnes.', 'A tabela é grande demais: no máximo {n} linhas e colunas.'],
  pasteData: ['Paste and import…', '貼り付けて読み込む…', '粘贴并导入…', '붙여 넣어 불러오기…', 'Pegar e importar…', 'Einfügen und importieren…', 'Coller et importer…', 'Colar e importar…'],
  pasteDataTitle: ['Paste data', 'データを貼り付ける', '粘贴数据', '데이터 붙여 넣기', 'Pegar datos', 'Daten einfügen', 'Coller des données', 'Colar dados'],
  pasteDataHint: ['One row for each person or observation, with the names of the columns in the first row.', '1 行に 1 人 (1 件) ずつ、最初の行に列の名前がある表を貼り付けてください。', '每行一个人 (一条记录)，第一行为列名。', '한 행에 한 사람(한 건)씩, 첫 행에 열 이름이 있는 표를 붙여 넣으세요.', 'Una fila por persona u observación, con los nombres de las columnas en la primera fila.', 'Eine Zeile je Person oder Beobachtung, mit den Spaltennamen in der ersten Zeile.', 'Une ligne par personne ou observation, avec les noms des colonnes sur la première ligne.', 'Uma linha por pessoa ou observação, com os nomes das colunas na primeira linha.'],
  pastedFile: ['Pasted data', '貼り付けたデータ', '粘贴的数据', '붙여 넣은 데이터', 'Datos pegados', 'Eingefügte Daten', 'Données collées', 'Dados colados'],
};

/** (key, params) => the words in one language. */
export function directText(locale) {
  const at = Math.max(0, DIRECT_LOCALES.indexOf(locale));
  return (key, params = {}) => String(DIRECT_TEXTS[key]?.[at] ?? key).replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '');
}

const letter = (index) => String.fromCharCode(65 + index);
/** (side, index) => the name shown until the user gives one (services/count-table.js, tableNames). */
export function directNames(locale, kind) {
  const D = directText(locale);
  if (kind === 'accuracy') return (side, index) => D((side === 'rows' ? ['positive', 'negative'] : ['present', 'absent'])[index]);
  return (side, index) => (side === 'both' ? D('category', { n: index + 1 }) : side === 'rows' ? D('row', { n: index + 1 }) : D('column', { n: letter(index) }));
}

/** What the rows and the columns of a typed table are: { rowName, columnName }. */
export function directAxes(locale, { kind, groups }) {
  const D = directText(locale);
  const [row, column] = { cross: groups === 'rows' ? ['group', 'outcome'] : ['outcome', 'group'], paired: ['first', 'second'], agreement: ['rater1', 'rater2'], accuracy: ['test', 'disease'] }[kind];
  return { rowName: D(`axis.${row}`), columnName: D(`axis.${column}`) };
}
