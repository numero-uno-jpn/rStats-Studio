// The words for making columns from others (docs/UI_SPECIFICATION.ja.md §39).
// [en, ja, zh, ko, es, de, fr, pt-BR]
export const TRANSFORM_LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const TRANSFORM_TEXTS = {
  open: ['Make a new column', '新しい列を作る', '生成新列', '새 열 만들기', 'Crear una columna nueva', 'Neue Spalte erstellen', 'Créer une nouvelle colonne', 'Criar uma nova coluna'],
  title: ['New column from the data', 'データから新しい列を作る', '由数据生成新列', '데이터로 새 열 만들기', 'Nueva columna a partir de los datos', 'Neue Spalte aus den Daten', 'Nouvelle colonne à partir des données', 'Nova coluna a partir dos dados'],
  editTitle: ['How “{name}” is made', '「{name}」の作り方', '“{name}”的生成方法', '‘{name}’을(를) 만드는 방법', 'Cómo se obtiene «{name}»', 'So entsteht „{name}“', 'Comment « {name} » est obtenue', 'Como “{name}” é obtida'],
  close: ['Close', '閉じる', '关闭', '닫기', 'Cerrar', 'Schließen', 'Fermer', 'Fechar'],
  operations: ['What to do', '操作', '操作', '작업', 'Qué hacer', 'Was zu tun ist', 'Opération', 'O que fazer'],
  back: ['Other operations', 'ほかの操作', '其他操作', '다른 작업', 'Otras operaciones', 'Andere Schritte', 'Autres opérations', 'Outras operações'],
  'op.number': ['Transform numbers', '数値を変換', '转换数值', '수치 변환', 'Transformar números', 'Zahlen umformen', 'Transformer des nombres', 'Transformar números'],
  'op.number.note': ['Logarithm, standardization, rank, …', '対数、標準化、順位など', '对数、标准化、秩等', '로그, 표준화, 순위 등', 'Logaritmo, estandarización, rango…', 'Logarithmus, Standardisierung, Rang …', 'Logarithme, standardisation, rang…', 'Logaritmo, padronização, posto…'],
  'op.cut': ['Divide into groups', '区切って分類', '分段分组', '구간으로 나누기', 'Dividir en grupos', 'In Gruppen einteilen', 'Répartir en classes', 'Dividir em grupos'],
  'op.cut.note': ['Age → under 40, 40 to 59, …', '年齢 → 40 歳未満、40〜59 歳など', '年龄 → 40 岁以下、40–59 岁等', '나이 → 40세 미만, 40~59세 등', 'Edad → menos de 40, de 40 a 59…', 'Alter → unter 40, 40 bis 59 …', 'Âge → moins de 40, 40 à 59…', 'Idade → menos de 40, 40 a 59…'],
  'op.recode': ['Replace values', '値を置き換える', '替换取值', '값 바꾸기', 'Reemplazar valores', 'Werte ersetzen', 'Remplacer des valeurs', 'Substituir valores'],
  'op.recode.note': ['Join categories, correct spellings', 'カテゴリをまとめる、表記をそろえる', '合并类别、统一写法', '범주 합치기, 표기 통일', 'Unir categorías, corregir grafías', 'Kategorien zusammenfassen, Schreibweisen angleichen', 'Regrouper des catégories, corriger l’orthographe', 'Juntar categorias, corrigir grafias'],
  'op.expression': ['Calculate', '式で計算', '用公式计算', '식으로 계산', 'Calcular', 'Berechnen', 'Calculer', 'Calcular'],
  'op.expression.note': ['From one or more columns, e.g. BMI', '1 つ以上の列から計算 (BMI など)', '由一列或多列计算（如 BMI）', '하나 이상의 열로 계산(BMI 등)', 'Con una o más columnas, p. ej. IMC', 'Aus einer oder mehreren Spalten, z. B. BMI', 'À partir d’une ou plusieurs colonnes, p. ex. IMC', 'Com uma ou mais colunas, p. ex. IMC'],
  needsNumbers: ['Needs a column of numbers', '数値の列が必要です', '需要数值列', '수치 열이 필요합니다', 'Requiere una columna numérica', 'Benötigt eine Zahlenspalte', 'Nécessite une colonne numérique', 'Requer uma coluna numérica'],
  source: ['Column', '元の列', '原列', '원래 열', 'Columna', 'Spalte', 'Colonne', 'Coluna'],
  sources: ['Columns', '元の列', '原列', '원래 열', 'Columnas', 'Spalten', 'Colonnes', 'Colunas'],
  function: ['Transformation', '変換の種類', '转换方式', '변환 종류', 'Transformación', 'Umformung', 'Transformation', 'Transformação'],
  'group.shape': ['Change the shape of the distribution', '分布の形を変える', '改变分布形状', '분포의 모양 바꾸기', 'Cambiar la forma de la distribución', 'Form der Verteilung ändern', 'Modifier la forme de la distribution', 'Mudar a forma da distribuição'],
  'group.scale': ['Put on a common scale', '尺度をそろえる', '统一尺度', '척도 맞추기', 'Llevar a una escala común', 'Auf eine gemeinsame Skala bringen', 'Ramener à une échelle commune', 'Levar a uma escala comum'],
  'group.other': ['Other', 'その他', '其他', '기타', 'Otras', 'Weitere', 'Autres', 'Outras'],
  'fn.log10': ['Logarithm, base 10', '常用対数 (底 10)', '常用对数（底 10）', '상용로그(밑 10)', 'Logaritmo en base 10', 'Logarithmus zur Basis 10', 'Logarithme décimal', 'Logaritmo na base 10'],
  'fn.ln': ['Natural logarithm', '自然対数', '自然对数', '자연로그', 'Logaritmo natural', 'Natürlicher Logarithmus', 'Logarithme naturel', 'Logaritmo natural'],
  'fn.log2': ['Logarithm, base 2', '対数 (底 2)', '以 2 为底的对数', '로그(밑 2)', 'Logaritmo en base 2', 'Logarithmus zur Basis 2', 'Logarithme en base 2', 'Logaritmo na base 2'],
  'fn.sqrt': ['Square root', '平方根', '平方根', '제곱근', 'Raíz cuadrada', 'Quadratwurzel', 'Racine carrée', 'Raiz quadrada'],
  'fn.square': ['Square', '2 乗', '平方', '제곱', 'Cuadrado', 'Quadrat', 'Carré', 'Quadrado'],
  'fn.reciprocal': ['Reciprocal (1 / x)', '逆数 (1 / x)', '倒数（1 / x）', '역수(1 / x)', 'Recíproco (1 / x)', 'Kehrwert (1 / x)', 'Inverse (1 / x)', 'Recíproco (1 / x)'],
  'fn.abs': ['Absolute value', '絶対値', '绝对值', '절댓값', 'Valor absoluto', 'Absolutbetrag', 'Valeur absolue', 'Valor absoluto'],
  'fn.center': ['Center (mean 0)', '中心化 (平均を 0 に)', '中心化（均值为 0）', '중심화(평균 0)', 'Centrar (media 0)', 'Zentrieren (Mittelwert 0)', 'Centrer (moyenne 0)', 'Centrar (média 0)'],
  'fn.standardize': ['Standardize (mean 0, SD 1)', '標準化 (平均 0、SD 1)', '标准化（均值 0，SD 1）', '표준화(평균 0, SD 1)', 'Estandarizar (media 0, DE 1)', 'Standardisieren (Mittelwert 0, SD 1)', 'Standardiser (moyenne 0, écart-type 1)', 'Padronizar (média 0, DP 1)'],
  'fn.divideSd': ['Divide by the SD', 'SD で割る', '除以 SD', 'SD로 나누기', 'Dividir por la DE', 'Durch die SD teilen', 'Diviser par l’écart-type', 'Dividir pelo DP'],
  'fn.range01': ['Range 0 to 1', '0〜1 にそろえる', '缩放到 0–1', '0~1 범위로', 'Rango de 0 a 1', 'Bereich 0 bis 1', 'Étendue de 0 à 1', 'Intervalo de 0 a 1'],
  'fn.rank': ['Rank (ties share the mean rank)', '順位 (同じ値は平均順位)', '秩（相同值取平均秩）', '순위(같은 값은 평균 순위)', 'Rango (empates: rango medio)', 'Rang (Bindungen: mittlerer Rang)', 'Rang (ex æquo : rang moyen)', 'Posto (empates: posto médio)'],
  'fn.timeUnit': ['Unit of time', '時間の単位', '时间单位', '시간 단위', 'Unidad de tiempo', 'Zeiteinheit', 'Unité de temps', 'Unidade de tempo'],
  add: ['Add before the logarithm', '対数の前に足す数', '取对数前加上', '로그 전에 더할 값', 'Sumar antes del logaritmo', 'Vor dem Logarithmus addieren', 'Ajouter avant le logarithme', 'Somar antes do logaritmo'],
  addNote: ['Values of 0 or less have no logarithm. A small number such as 1 keeps zeros in; report it with the result.', '0 以下の値には対数がありません。1 などの小さな数を足すと 0 も残せます。足した数は結果と一緒に報告してください。', '0 及以下的值没有对数。加上 1 等小数值可保留 0；请在报告结果时说明。', '0 이하의 값에는 로그가 없습니다. 1 같은 작은 수를 더하면 0도 남길 수 있습니다. 더한 값은 결과와 함께 보고하세요.', 'Los valores de 0 o menos no tienen logaritmo. Un número pequeño, como 1, conserva los ceros; indíquelo junto al resultado.', 'Werte von 0 oder darunter haben keinen Logarithmus. Eine kleine Zahl wie 1 erhält die Nullen; geben Sie sie mit dem Ergebnis an.', 'Les valeurs inférieures ou égales à 0 n’ont pas de logarithme. Un petit nombre, comme 1, conserve les zéros ; indiquez-le avec le résultat.', 'Valores de 0 ou menos não têm logaritmo. Um número pequeno, como 1, preserva os zeros; informe-o com o resultado.'],
  wholeColumn: ['Uses all rows of the column, whatever the row filter.', '行の絞り込みに関係なく、列のすべての行を使います。', '使用该列的所有行，不受行筛选影响。', '행 필터와 관계없이 열의 모든 행을 사용합니다.', 'Usa todas las filas de la columna, sea cual sea el filtro de filas.', 'Verwendet alle Zeilen der Spalte, unabhängig vom Zeilenfilter.', 'Utilise toutes les lignes de la colonne, quel que soit le filtre de lignes.', 'Usa todas as linhas da coluna, seja qual for o filtro de linhas.'],
  from: ['Unit now', '元の単位', '原单位', '원래 단위', 'Unidad actual', 'Jetzige Einheit', 'Unité actuelle', 'Unidade atual'],
  to: ['New unit', '新しい単位', '新单位', '새 단위', 'Unidad nueva', 'Neue Einheit', 'Nouvelle unité', 'Nova unidade'],
  'unit.seconds': ['seconds', '秒', '秒', '초', 'segundos', 'Sekunden', 'secondes', 'segundos'],
  'unit.minutes': ['minutes', '分', '分钟', '분', 'minutos', 'Minuten', 'minutes', 'minutos'],
  'unit.hours': ['hours', '時間', '小时', '시간', 'horas', 'Stunden', 'heures', 'horas'],
  'unit.days': ['days', '日', '天', '일', 'días', 'Tage', 'jours', 'dias'],
  'unit.weeks': ['weeks', '週', '周', '주', 'semanas', 'Wochen', 'semaines', 'semanas'],
  'unit.months': ['months', '月', '月', '개월', 'meses', 'Monate', 'mois', 'meses'],
  'unit.years': ['years', '年', '年', '년', 'años', 'Jahre', 'années', 'anos'],
  unitNote: ['1 year = 365.25 days, 1 month = 1/12 year.', '1 年 = 365.25 日、1 か月 = 1/12 年として計算します。', '按 1 年 = 365.25 天、1 个月 = 1/12 年计算。', '1년 = 365.25일, 1개월 = 1/12년으로 계산합니다.', '1 año = 365,25 días, 1 mes = 1/12 de año.', '1 Jahr = 365,25 Tage, 1 Monat = 1/12 Jahr.', '1 an = 365,25 jours, 1 mois = 1/12 d’an.', '1 ano = 365,25 dias, 1 mês = 1/12 de ano.'],
  cutMethod: ['Where to divide', '区切り方', '分段方式', '나누는 방법', 'Dónde dividir', 'Wo geteilt wird', 'Où couper', 'Onde dividir'],
  'cut.manual': ['My own cut points', '自分で決める', '自行指定', '직접 정하기', 'Mis propios puntos de corte', 'Eigene Grenzen', 'Mes propres seuils', 'Meus próprios pontos de corte'],
  'cut.width': ['Equal width', '等しい幅', '等宽', '같은 폭', 'Igual amplitud', 'Gleiche Breite', 'Amplitudes égales', 'Mesma amplitude'],
  'cut.count': ['Equal number of rows', 'ほぼ等しい人数', '人数大致相等', '비슷한 인원수', 'Igual número de filas', 'Gleich viele Zeilen', 'Effectifs égaux', 'Mesmo número de linhas'],
  'cut.median': ['At the median', '中央値で 2 つに', '按中位数分两组', '중앙값으로 둘로', 'En la mediana', 'Am Median', 'À la médiane', 'Na mediana'],
  'cut.sd': ['Mean ± 1 SD', '平均 ± 1 SD', '均值 ± 1 SD', '평균 ± 1 SD', 'Media ± 1 DE', 'Mittelwert ± 1 SD', 'Moyenne ± 1 écart-type', 'Média ± 1 DP'],
  cutKept: ['The cut points are kept as these numbers: they do not move when the data are corrected.', '境界はこの数字のまま残ります。データを直しても動きません。', '分界点以这些数字保存，修改数据时不会移动。', '경계는 이 숫자로 남으며, 데이터를 고쳐도 움직이지 않습니다.', 'Los puntos de corte se guardan como estos números: no se mueven al corregir los datos.', 'Die Grenzen bleiben als diese Zahlen erhalten: Sie verschieben sich nicht, wenn Daten korrigiert werden.', 'Les seuils sont conservés tels quels : ils ne bougent pas quand les données sont corrigées.', 'Os pontos de corte ficam guardados com estes números: não mudam quando os dados são corrigidos.'],
  groupCount: ['Number of groups', '群の数', '组数', '군의 수', 'Número de grupos', 'Anzahl der Gruppen', 'Nombre de classes', 'Número de grupos'],
  fewerGroups: ['Many equal values: only {n} groups can be made this way.', '同じ値が多いため、この方法では {n} 群にしか分けられません。', '相同值较多，此方式只能分为 {n} 组。', '같은 값이 많아 이 방법으로는 {n}군까지만 나눌 수 있습니다.', 'Hay muchos valores iguales: así solo se pueden formar {n} grupos.', 'Viele gleiche Werte: So lassen sich nur {n} Gruppen bilden.', 'Beaucoup de valeurs égales : seules {n} classes sont possibles ainsi.', 'Muitos valores iguais: só é possível formar {n} grupos deste modo.'],
  cutPoint: ['Cut point {n}', '境界 {n}', '分界点 {n}', '경계 {n}', 'Punto de corte {n}', 'Grenze {n}', 'Seuil {n}', 'Ponto de corte {n}'],
  addCut: ['Add a cut point', '境界を足す', '添加分界点', '경계 추가', 'Añadir un punto de corte', 'Grenze hinzufügen', 'Ajouter un seuil', 'Adicionar um ponto de corte'],
  removeCut: ['Remove cut point {n}', '境界 {n} を消す', '删除分界点 {n}', '경계 {n} 삭제', 'Quitar el punto de corte {n}', 'Grenze {n} entfernen', 'Supprimer le seuil {n}', 'Remover o ponto de corte {n}'],
  groupName: ['Name of group {n}', '群 {n} の名前', '第 {n} 组名称', '군 {n}의 이름', 'Nombre del grupo {n}', 'Name der Gruppe {n}', 'Nom de la classe {n}', 'Nome do grupo {n}'],
  groupsAndCuts: ['Groups and cut points', '群の名前と境界', '组名与分界点', '군 이름과 경계', 'Grupos y puntos de corte', 'Gruppen und Grenzen', 'Classes et seuils', 'Grupos e pontos de corte'],
  closed: ['A value equal to a cut point goes to', '境界と同じ値は', '等于分界点的值归入', '경계와 같은 값은', 'Un valor igual al punto de corte va al', 'Ein Wert gleich der Grenze kommt in die', 'Une valeur égale au seuil va dans la', 'Um valor igual ao ponto de corte vai para o'],
  'closed.left': ['the upper group', '大きい側の群に入れる', '较大的一组', '큰 쪽 군에 넣기', 'grupo superior', 'obere Gruppe', 'classe supérieure', 'grupo superior'],
  'closed.right': ['the lower group', '小さい側の群に入れる', '较小的一组', '작은 쪽 군에 넣기', 'grupo inferior', 'untere Gruppe', 'classe inférieure', 'grupo inferior'],
  labelStyle: ['Names of the groups', '群の名前の書き方', '组名写法', '군 이름 표기', 'Nombres de los grupos', 'Namen der Gruppen', 'Noms des classes', 'Nomes dos grupos'],
  'style.words': ['In words', '言葉 (以上・未満)', '文字', '말로(이상·미만)', 'Con palabras', 'In Worten', 'En toutes lettres', 'Por extenso'],
  'style.signs': ['With signs (≥, <)', '記号 (≥・<)', '符号（≥、<）', '기호(≥, <)', 'Con signos (≥, <)', 'Mit Zeichen (≥, <)', 'Avec des signes (≥, <)', 'Com sinais (≥, <)'],
  'style.numbers': ['Numbers (1, 2, 3)', '番号 (1、2、3)', '编号（1、2、3）', '번호(1, 2, 3)', 'Números (1, 2, 3)', 'Nummern (1, 2, 3)', 'Numéros (1, 2, 3)', 'Números (1, 2, 3)'],
  'style.own': ['My own names', '自分で付ける', '自定义', '직접 정하기', 'Mis propios nombres', 'Eigene Namen', 'Mes propres noms', 'Meus próprios nomes'],
  'left.first': ['under {b}', '{b}未満', '小于{b}', '{b} 미만', 'menos de {b}', 'unter {b}', 'moins de {b}', 'menos de {b}'],
  'left.middle': ['{a} to under {b}', '{a}以上{b}未満', '{a}至不足{b}', '{a} 이상 {b} 미만', 'de {a} a menos de {b}', '{a} bis unter {b}', '{a} à moins de {b}', 'de {a} a menos de {b}'],
  'left.last': ['{a} or more', '{a}以上', '不小于{a}', '{a} 이상', '{a} o más', 'ab {a}', '{a} ou plus', '{a} ou mais'],
  'right.first': ['{b} or less', '{b}以下', '不大于{b}', '{b} 이하', '{b} o menos', 'bis {b}', '{b} ou moins', '{b} ou menos'],
  'right.middle': ['over {a} to {b}', '{a}超{b}以下', '大于{a}至{b}', '{a} 초과 {b} 이하', 'más de {a} hasta {b}', 'über {a} bis {b}', 'plus de {a} à {b}', 'mais de {a} até {b}'],
  'right.last': ['over {a}', '{a}超', '大于{a}', '{a} 초과', 'más de {a}', 'über {a}', 'plus de {a}', 'mais de {a}'],
  dragHint: ['Drag a line, or move it with the arrow keys.', '線をドラッグするか、矢印キーで動かせます。', '可拖动线条，或用方向键移动。', '선을 끌거나 화살표 키로 움직일 수 있습니다.', 'Arrastre una línea o muévala con las flechas.', 'Linie ziehen oder mit den Pfeiltasten bewegen.', 'Faites glisser une ligne ou déplacez-la avec les flèches.', 'Arraste uma linha ou mova-a com as setas.'],
  valueNow: ['Value now', '今の値', '当前值', '지금 값', 'Valor actual', 'Jetziger Wert', 'Valeur actuelle', 'Valor atual'],
  valueNew: ['New value', '新しい値', '新值', '새 값', 'Valor nuevo', 'Neuer Wert', 'Nouvelle valeur', 'Novo valor'],
  count: ['Rows', '件数', '行数', '개수', 'Filas', 'Zeilen', 'Lignes', 'Linhas'],
  percent: ['%', '%', '%', '%', '%', '%', '%', '%'],
  newValueOf: ['New value for {value}', '「{value}」の新しい値', '“{value}”的新值', '‘{value}’의 새 값', 'Valor nuevo de «{value}»', 'Neuer Wert für „{value}“', 'Nouvelle valeur de « {value} »', 'Novo valor de “{value}”'],
  selectValue: ['Select {value}', '「{value}」を選ぶ', '选择“{value}”', '‘{value}’ 선택', 'Seleccionar «{value}»', '„{value}“ auswählen', 'Sélectionner « {value} »', 'Selecionar “{value}”'],
  joinHint: ['Type a new value, or select several values to join them or make them missing.', '新しい値を打ち込むか、値をいくつか選んで、1 つにまとめたり欠損にしたりします。', '输入新值，或选择多个取值进行合并或设为缺失。', '새 값을 입력하거나, 여러 값을 선택해 하나로 합치거나 결측으로 만드세요.', 'Escriba un valor nuevo o seleccione varios valores para unirlos o marcarlos como perdidos.', 'Neuen Wert eingeben oder mehrere Werte auswählen, um sie zusammenzufassen oder als fehlend zu setzen.', 'Saisissez une nouvelle valeur ou sélectionnez-en plusieurs pour les regrouper ou les rendre manquantes.', 'Digite um novo valor ou selecione vários valores para juntá-los ou torná-los ausentes.'],
  joinAs: ['Join the selected values as', '選んだ値をまとめる名前', '将所选值合并为', '선택한 값을 합칠 이름', 'Unir los valores seleccionados como', 'Ausgewählte Werte zusammenfassen als', 'Regrouper les valeurs sélectionnées sous', 'Juntar os valores selecionados como'],
  join: ['Join', 'まとめる', '合并', '합치기', 'Unir', 'Zusammenfassen', 'Regrouper', 'Juntar'],
  makeMissing: ['Make missing', '欠損にする', '设为缺失', '결측으로', 'Marcar como perdidos', 'Als fehlend setzen', 'Rendre manquantes', 'Tornar ausentes'],
  missing: ['missing', '欠損', '缺失', '결측', 'perdido', 'fehlend', 'manquant', 'ausente'],
  reset: ['Start again', '最初に戻す', '重新开始', '처음으로', 'Empezar de nuevo', 'Zurücksetzen', 'Recommencer', 'Recomeçar'],
  similar: ['Written differently, probably the same:', '書き方だけが違う値:', '仅写法不同的值：', '표기만 다른 값:', 'Escritos de otra forma, probablemente iguales:', 'Nur anders geschrieben, vermutlich gleich:', 'Écrites différemment, sans doute identiques :', 'Escritos de outro modo, provavelmente iguais:'],
  joinSimilar: ['Join them', 'そろえる', '统一', '통일', 'Unirlos', 'Angleichen', 'Harmoniser', 'Uniformizar'],
  others: ['Values you do not change', '変えない値', '未更改的值', '바꾸지 않은 값', 'Valores que no cambia', 'Werte, die Sie nicht ändern', 'Valeurs non modifiées', 'Valores que você não altera'],
  'others.keep': ['stay as they are', 'そのまま残す', '保持原样', '그대로 두기', 'se quedan igual', 'bleiben, wie sie sind', 'restent telles quelles', 'ficam como estão'],
  'others.missing': ['become missing', '欠損にする', '设为缺失', '결측으로 하기', 'pasan a perdidos', 'werden fehlend', 'deviennent manquantes', 'ficam ausentes'],
  'others.value': ['all become', 'すべて次の値にする', '全部改为', '모두 다음 값으로', 'pasan todos a', 'werden alle zu', 'deviennent toutes', 'passam todos a'],
  tooMany: ['The {n} most frequent of {total} values are listed. Set the rest below.', '{total} 種類のうち、件数の多い {n} 個を出しています。残りの扱いは下で決めます。', '共 {total} 种取值，仅列出最常见的 {n} 个。其余在下方设置。', '{total}종류 중 많은 순으로 {n}개를 표시합니다. 나머지는 아래에서 정하세요.', 'Se muestran los {n} valores más frecuentes de {total}. Decida abajo sobre el resto.', 'Aufgeführt sind die {n} häufigsten von {total} Werten. Den Rest unten festlegen.', 'Les {n} valeurs les plus fréquentes sur {total} sont listées. Réglez le reste ci-dessous.', 'São listados os {n} valores mais frequentes de {total}. Defina o restante abaixo.'],
  expression: ['Expression', '計算式', '公式', '식', 'Expresión', 'Ausdruck', 'Expression', 'Expressão'],
  expressionHint: ['One value for each row, e.g. Weight / (Height / 100)^2. Click a column or a function to put it in.', '1 行ごとに計算します。例: Weight / (Height / 100)^2。列や関数を押すと式に入ります。', '逐行计算，例如 Weight / (Height / 100)^2。点击列或函数即可插入。', '행마다 계산합니다. 예: Weight / (Height / 100)^2. 열이나 함수를 누르면 식에 들어갑니다.', 'Un valor por fila, p. ej. Weight / (Height / 100)^2. Pulse una columna o función para insertarla.', 'Ein Wert je Zeile, z. B. Weight / (Height / 100)^2. Spalte oder Funktion anklicken, um sie einzufügen.', 'Une valeur par ligne, p. ex. Weight / (Height / 100)^2. Cliquez sur une colonne ou une fonction pour l’insérer.', 'Um valor por linha, p. ex. Weight / (Height / 100)^2. Clique numa coluna ou função para inseri-la.'],
  columns: ['Columns', '列', '列', '열', 'Columnas', 'Spalten', 'Colonnes', 'Colunas'],
  rowFunctions: ['Signs and functions for each row', '記号と、1 行ごとの関数', '符号与逐行函数', '기호와 행별 함수', 'Signos y funciones por fila', 'Zeichen und Funktionen je Zeile', 'Signes et fonctions par ligne', 'Sinais e funções por linha'],
  columnFunctions: ['Of a whole column (missing values left out)', '列全体の値 (欠損を除く)', '整列的值（不含缺失）', '열 전체의 값(결측 제외)', 'De toda la columna (sin perdidos)', 'Der ganzen Spalte (ohne fehlende Werte)', 'De toute la colonne (hors valeurs manquantes)', 'Da coluna inteira (sem ausentes)'],
  before: ['Original column', '元の列', '原列', '원래 열', 'Columna original', 'Ursprüngliche Spalte', 'Colonne d’origine', 'Coluna original'],
  after: ['New column', '新しい列', '新列', '새 열', 'Columna nueva', 'Neue Spalte', 'Nouvelle colonne', 'Nova coluna'],
  firstRows: ['First rows', '最初の行', '前几行', '처음 몇 행', 'Primeras filas', 'Erste Zeilen', 'Premières lignes', 'Primeiras linhas'],
  row: ['Row', '行', '行', '행', 'Fila', 'Zeile', 'Ligne', 'Linha'],
  missingCount: ['Missing: {after} (original: {before})', '欠損: {after} (元の列: {before})', '缺失：{after}（原列：{before}）', '결측: {after}(원래 열: {before})', 'Perdidos: {after} (original: {before})', 'Fehlend: {after} (ursprünglich: {before})', 'Manquantes : {after} (origine : {before})', 'Ausentes: {after} (original: {before})'],
  lost: ['{n} value(s) cannot be used and become missing, e.g. {examples}', '{n} 個の値は計算できず、欠損になります (例: {examples})', '{n} 个值无法计算，将变为缺失（例如 {examples}）', '{n}개의 값은 계산할 수 없어 결측이 됩니다(예: {examples})', '{n} valor(es) no se pueden usar y pasan a perdidos, p. ej. {examples}', '{n} Wert(e) sind nicht verwendbar und werden fehlend, z. B. {examples}', '{n} valeur(s) inutilisable(s) deviennent manquantes, p. ex. {examples}', '{n} valor(es) não podem ser usados e ficam ausentes, p. ex. {examples}'],
  summary: ['Mean {mean}, SD {sd}, skewness {skew}', '平均 {mean}、SD {sd}、歪度 {skew}', '均值 {mean}，SD {sd}，偏度 {skew}', '평균 {mean}, SD {sd}, 왜도 {skew}', 'Media {mean}, DE {sd}, asimetría {skew}', 'Mittelwert {mean}, SD {sd}, Schiefe {skew}', 'Moyenne {mean}, écart-type {sd}, asymétrie {skew}', 'Média {mean}, DP {sd}, assimetria {skew}'],
  previewOf: ['Shown: {name}', '表示中: {name}', '当前显示：{name}', '표시 중: {name}', 'Se muestra: {name}', 'Angezeigt: {name}', 'Affichée : {name}', 'Em exibição: {name}'],
  newName: ['Name of the new column', '新しい列の名前', '新列名称', '새 열의 이름', 'Nombre de la columna nueva', 'Name der neuen Spalte', 'Nom de la nouvelle colonne', 'Nome da nova coluna'],
  newNames: ['New columns: {names}', '新しい列: {names}', '新列：{names}', '새 열: {names}', 'Columnas nuevas: {names}', 'Neue Spalten: {names}', 'Nouvelles colonnes : {names}', 'Novas colunas: {names}'],
  nameTaken: ['There is already a column with this name.', '同じ名前の列があります。', '已存在同名的列。', '같은 이름의 열이 있습니다.', 'Ya hay una columna con este nombre.', 'Eine Spalte mit diesem Namen gibt es schon.', 'Une colonne porte déjà ce nom.', 'Já existe uma coluna com este nome.'],
  addColumn: ['Add column', '列を追加', '添加列', '열 추가', 'Añadir columna', 'Spalte hinzufügen', 'Ajouter la colonne', 'Adicionar coluna'],
  addColumns: ['Add {n} columns', '{n} 列を追加', '添加 {n} 列', '{n}개 열 추가', 'Añadir {n} columnas', '{n} Spalten hinzufügen', 'Ajouter {n} colonnes', 'Adicionar {n} colunas'],
  saveChange: ['Change column', '作り方を変える', '更改该列', '열 변경', 'Cambiar columna', 'Spalte ändern', 'Modifier la colonne', 'Alterar coluna'],
  keepsSource: ['The original column stays as it is. The new one follows it when values are corrected.', '元の列は変わりません。元の値を直すと、新しい列も変わります。', '原列保持不变。修改原值时，新列会随之更新。', '원래 열은 바뀌지 않습니다. 원래 값을 고치면 새 열도 바뀝니다.', 'La columna original no cambia. La nueva la sigue cuando se corrigen valores.', 'Die ursprüngliche Spalte bleibt unverändert. Die neue folgt ihr, wenn Werte korrigiert werden.', 'La colonne d’origine ne change pas. La nouvelle la suit quand des valeurs sont corrigées.', 'A coluna original não muda. A nova a acompanha quando valores são corrigidos.'],
  added: ['Added: {names}', '追加しました: {names}', '已添加：{names}', '추가함: {names}', 'Añadido: {names}', 'Hinzugefügt: {names}', 'Ajouté : {names}', 'Adicionado: {names}'],
  followsSources: ['Calculated from other columns. The cells cannot be edited.', 'ほかの列から計算した列です。セルは直接直せません。', '由其他列计算得出，单元格不能直接编辑。', '다른 열로 계산한 열입니다. 셀은 직접 고칠 수 없습니다.', 'Calculada a partir de otras columnas. Sus celdas no se pueden editar.', 'Aus anderen Spalten berechnet. Die Zellen sind nicht bearbeitbar.', 'Calculée à partir d’autres colonnes. Ses cellules ne sont pas modifiables.', 'Calculada a partir de outras colunas. As células não podem ser editadas.'],
  nowFixed: ['No longer calculated, kept with their present values: {names}', '元の列がなくなったか計算できないため、今の値のまま固定しました: {names}', '不再计算，保留当前值：{names}', '더 이상 계산하지 않고 지금 값으로 고정했습니다: {names}', 'Ya no se calculan y conservan sus valores actuales: {names}', 'Nicht mehr berechnet, mit den jetzigen Werten beibehalten: {names}', 'Ne sont plus calculées et gardent leurs valeurs actuelles : {names}', 'Não são mais calculadas e mantêm os valores atuais: {names}'],
  origin: ['How it is made', '作り方', '生成方法', '만드는 방법', 'Cómo se obtiene', 'So entsteht sie', 'Comment elle est obtenue', 'Como é obtida'],
  originFixed: ['The values are fixed: they no longer follow the original column.', '値は固定されています。元の列を直しても変わりません。', '值已固定，不再随原列变化。', '값이 고정되어 원래 열을 따라 바뀌지 않습니다.', 'Los valores están fijos: ya no siguen a la columna original.', 'Die Werte sind fest: Sie folgen der ursprünglichen Spalte nicht mehr.', 'Les valeurs sont figées : elles ne suivent plus la colonne d’origine.', 'Os valores estão fixos: não acompanham mais a coluna original.'],
  'menu.edit': ['Change how it is made…', '作り方を直す…', '修改生成方法…', '만드는 방법 고치기…', 'Cambiar cómo se obtiene…', 'Berechnung ändern …', 'Modifier le calcul…', 'Alterar como é obtida…'],
  'menu.fix': ['Keep as fixed values', '値として固定', '固定为当前值', '값으로 고정', 'Conservar como valores fijos', 'Als feste Werte behalten', 'Conserver comme valeurs fixes', 'Manter como valores fixos'],
  'menu.number': ['Transform the numbers…', '数値を変換…', '转换数值…', '수치 변환…', 'Transformar los números…', 'Zahlen umformen …', 'Transformer les nombres…', 'Transformar os números…'],
  'menu.cut': ['Divide into groups…', '区切って分類…', '分段分组…', '구간으로 나누기…', 'Dividir en grupos…', 'In Gruppen einteilen …', 'Répartir en classes…', 'Dividir em grupos…'],
  'menu.recode': ['Replace values…', '値を置き換える…', '替换取值…', '값 바꾸기…', 'Reemplazar valores…', 'Werte ersetzen …', 'Remplacer des valeurs…', 'Substituir valores…'],
  'menu.expression': ['Calculate a new column…', '式で新しい列を作る…', '用公式新建列…', '식으로 새 열 만들기…', 'Calcular una columna nueva…', 'Neue Spalte berechnen …', 'Calculer une nouvelle colonne…', 'Calcular uma nova coluna…'],
  'is.number': ['{source}: {what}', '{source} の{what}', '{source}：{what}', '{source}: {what}', '{source}: {what}', '{source}: {what}', '{source} : {what}', '{source}: {what}'],
  'is.cut': ['{source} divided at {breaks}', '{source} を {breaks} で区切った分類', '{source} 按 {breaks} 分组', '{source}을(를) {breaks}에서 나눈 구간', '{source} dividida en {breaks}', '{source}, geteilt bei {breaks}', '{source}, coupée à {breaks}', '{source} dividida em {breaks}'],
  'is.recode': ['{source} with values replaced', '{source} の値を置き換えたもの', '{source} 替换取值后', '{source}의 값을 바꾼 것', '{source} con valores reemplazados', '{source} mit ersetzten Werten', '{source} avec des valeurs remplacées', '{source} com valores substituídos'],
  'suffix.groups': ['{n}groups', '{n}群', '{n}组', '{n}군', '{n}grupos', '{n}Gruppen', '{n}classes', '{n}grupos'],
  'suffix.recode': ['recoded', '置換', '替换', '변경', 'recod', 'umkodiert', 'recodé', 'recod'],
  loading: ['Calculating…', '計算しています…', '正在计算…', '계산하는 중…', 'Calculando…', 'Wird berechnet …', 'Calcul en cours…', 'Calculando…'],
  sameNames: ['Two groups have the same name.', '同じ名前の群があります。', '有两组名称相同。', '이름이 같은 군이 있습니다.', 'Dos grupos tienen el mismo nombre.', 'Zwei Gruppen haben denselben Namen.', 'Deux classes ont le même nom.', 'Dois grupos têm o mesmo nome.'],
  badCuts: ['Fill in every cut point, from small to large.', '境界をすべて、小さい順に入れてください。', '请从小到大填写所有分界点。', '경계를 모두 작은 순서로 입력하세요.', 'Rellene todos los puntos de corte, de menor a mayor.', 'Alle Grenzen ausfüllen, von klein nach groß.', 'Indiquez tous les seuils, du plus petit au plus grand.', 'Preencha todos os pontos de corte, do menor ao maior.'],
  noChange: ['Change at least one value.', '新しい値を 1 つ以上変えてください。', '请至少更改一个值。', '값을 하나 이상 바꾸세요.', 'Cambie al menos un valor.', 'Mindestens einen Wert ändern.', 'Modifiez au moins une valeur.', 'Altere pelo menos um valor.'],
  chooseColumn: ['Choose a column.', '列を選んでください。', '请选择列。', '열을 선택하세요.', 'Elija una columna.', 'Eine Spalte wählen.', 'Choisissez une colonne.', 'Escolha uma coluna.'],
};

const cache = new Map();
/** transformText(locale)(key, values) */
export function transformText(locale) {
  const at = Math.max(0, TRANSFORM_LOCALES.indexOf(locale));
  if (!cache.has(at)) {
    cache.set(at, (key, values = {}) => {
      const texts = TRANSFORM_TEXTS[key];
      if (!texts) throw new Error('No text: ' + key);
      return texts[at].replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
    });
  }
  return cache.get(at);
}

/** The names of the groups between cut points, in a style: 'words', 'signs' or 'numbers'. */
export function groupLabels(locale, breaks, closed, style) {
  const T = transformText(locale);
  const last = breaks.length;
  return Array.from({ length: last + 1 }, (_, i) => {
    const [a, b] = [breaks[i - 1], breaks[i]].map((value) => (value === undefined ? '' : String(value)));
    if (style === 'numbers') return String(i + 1);
    if (style === 'signs') {
      const [above, below] = closed === 'left' ? ['≥', '<'] : ['>', '≤'];
      return [i > 0 ? above + a : '', i < last ? below + b : ''].filter(Boolean).join(', ');
    }
    return T(`${closed}.${i === 0 ? 'first' : i === last ? 'last' : 'middle'}`, { a, b });
  });
}

/** How a column was made, in a sentence; '' for a column that was not made from others. */
export function originText(locale, variable, variables) {
  const origin = variable?.derivedFrom;
  if (!origin) return '';
  const T = transformText(locale);
  const names = origin.sourceNames ?? origin.sources?.map((id) => variables.find((item) => item.id === id)?.name ?? '?') ?? [];
  const source = names[0];
  if (origin.op === 'number') return T('is.number', { source, what: T('fn.' + origin.params.fn) + (origin.params.add ? ` (+ ${origin.params.add})` : '') + (origin.params.fn === 'timeUnit' ? ` (${T('unit.' + origin.params.from)} → ${T('unit.' + origin.params.to)})` : '') });
  if (origin.op === 'cut') return T('is.cut', { source, breaks: origin.params.breaks.join(', ') });
  if (origin.op === 'recode') return T('is.recode', { source });
  return origin.params?.expression ?? origin.expression ?? '';
}
