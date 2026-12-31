// Help of the contingency-table tests, merged into analysisHelp (analysis.js).
export const contingencyHelp = {
  en: {
    use: 'Tests whether the shares of the categories differ between groups, or change along ordered groups.',
    data: 'Two categorical columns: the outcome and the group. Each row of the data is one person. Rows with a missing value in either column are left out and counted.',
    assumptions: 'Each person is counted once. The chi-squared tests also need expected counts that are not too small; Fisher’s and Boschloo’s tests do not. Trend tests take the categories as evenly spaced, in their defined order.',
    reading: 'Read the counts and percentages of the table first, then the p-value. The smaller the p-value, the less compatible the data are with equal shares. It does not show in which category they differ.',
    cautions: 'The p-value does not show how large the difference is, and other differences between the groups are not adjusted for. Repeated answers of the same people need McNemar’s or Cochran’s Q test.',
  },
  ja: {
    use: 'カテゴリの割合が群の間で違うか、または順序のある群に沿って変化するかを検定します。',
    data: 'カテゴリの列 2 つ (結果と群)。データの 1 行が 1 人です。どちらかが欠損の行は除き、その数を示します。',
    assumptions: '1 人を 1 回だけ数えていること。χ² 検定では、期待度数が小さすぎないことも必要です。Fisher と Boschloo の検定では要りません。傾向の検定は、カテゴリを決められた順に等間隔に並ぶものとして扱います。',
    reading: 'まず表の件数と割合を読み、次に p 値を読みます。p 値が小さいほど、「割合に違いがない」という仮定とデータが合いにくいことを表します。どのカテゴリが違うかは示しません。',
    cautions: 'p 値は差の大きさを示しません。群の背景の違いも調整しません。同じ人の繰り返しの回答には、McNemar 検定か Cochran の Q 検定が必要です。',
  },
  zh: {
    use: '检验各类别的比例在组间是否不同，或是否沿有序的组变化。',
    data: '两个分类列: 结果和组。数据的每一行是一个人。任一列缺失的行会被排除并计数。',
    assumptions: '每人只计一次。卡方检验还要求期望频数不能太小；Fisher 和 Boschloo 检验不需要。趋势检验把类别视为按定义的顺序等间距排列。',
    reading: '先看表中的计数和百分比，再看 p 值。p 值越小，数据与“比例相同”的假设越不相容，但不说明是哪个类别不同。',
    cautions: 'p 值不表示差异的大小，也不调整组间的其他差别。同一人的重复回答需要 McNemar 检验或 Cochran Q 检验。',
  },
  ko: {
    use: '범주의 비율이 집단 간에 다른지, 또는 순서가 있는 집단을 따라 변하는지 검정합니다.',
    data: '범주 열 2개 (결과와 집단). 데이터의 한 행이 한 사람입니다. 어느 한쪽이 결측인 행은 제외하고 그 수를 표시합니다.',
    assumptions: '한 사람을 한 번만 세어야 합니다. 카이제곱 검정은 기대 도수가 너무 작지 않아야 하며, Fisher와 Boschloo 검정에는 필요하지 않습니다. 추세 검정은 범주를 정해진 순서대로 같은 간격으로 봅니다.',
    reading: '먼저 표의 개수와 비율을 읽고 그다음 p 값을 읽습니다. p 값이 작을수록 데이터가 "비율이 같다"는 가정과 잘 맞지 않습니다. 어느 범주가 다른지는 알려 주지 않습니다.',
    cautions: 'p 값은 차이의 크기를 나타내지 않으며 집단 간의 다른 차이도 조정하지 않습니다. 같은 사람의 반복 응답에는 McNemar 검정이나 Cochran Q 검정이 필요합니다.',
  },
  es: {
    use: 'Comprueba si las proporciones de las categorías difieren entre grupos o cambian a lo largo de grupos ordenados.',
    data: 'Dos columnas categóricas: el resultado y el grupo. Cada fila es una persona. Las filas con un valor ausente en cualquiera de ellas se excluyen y se cuentan.',
    assumptions: 'Cada persona se cuenta una sola vez. Las pruebas chi cuadrado necesitan además frecuencias esperadas no demasiado pequeñas; las de Fisher y Boschloo no. Las pruebas de tendencia toman las categorías como equidistantes, en su orden definido.',
    reading: 'Lea primero los recuentos y porcentajes de la tabla y después el valor p. Cuanto menor es el valor p, menos compatibles son los datos con proporciones iguales. No indica en qué categoría difieren.',
    cautions: 'El valor p no muestra el tamaño de la diferencia ni ajusta otras diferencias entre los grupos. Las respuestas repetidas de las mismas personas requieren la prueba de McNemar o la Q de Cochran.',
  },
  de: {
    use: 'Prüft, ob sich die Anteile der Kategorien zwischen Gruppen unterscheiden oder sich entlang geordneter Gruppen ändern.',
    data: 'Zwei kategoriale Spalten: Ergebnis und Gruppe. Jede Datenzeile ist eine Person. Zeilen mit einem fehlenden Wert in einer der Spalten werden ausgelassen und gezählt.',
    assumptions: 'Jede Person wird einmal gezählt. Die Chi-Quadrat-Tests brauchen außerdem nicht zu kleine erwartete Häufigkeiten; die Tests nach Fisher und Boschloo nicht. Trendtests behandeln die Kategorien in ihrer festgelegten Reihenfolge als gleich weit voneinander entfernt.',
    reading: 'Lesen Sie zuerst Anzahlen und Anteile der Tafel, dann den p-Wert. Je kleiner der p-Wert, desto weniger sind die Daten mit gleichen Anteilen vereinbar. In welcher Kategorie sie sich unterscheiden, zeigt er nicht.',
    cautions: 'Der p-Wert zeigt nicht, wie groß der Unterschied ist, und andere Unterschiede zwischen den Gruppen werden nicht berücksichtigt. Wiederholte Antworten derselben Personen brauchen den McNemar-Test oder Cochrans Q-Test.',
  },
  fr: {
    use: 'Teste si les proportions des catégories diffèrent entre groupes ou évoluent le long de groupes ordonnés.',
    data: 'Deux colonnes catégorielles : le résultat et le groupe. Chaque ligne correspond à une personne. Les lignes avec une valeur manquante dans l’une des colonnes sont exclues et comptées.',
    assumptions: 'Chaque personne est comptée une seule fois. Les tests du khi-deux demandent aussi des effectifs attendus pas trop petits ; ceux de Fisher et de Boschloo, non. Les tests de tendance considèrent les catégories comme équidistantes, dans leur ordre défini.',
    reading: 'Lisez d’abord les effectifs et les pourcentages du tableau, puis la valeur p. Plus la valeur p est petite, moins les données sont compatibles avec des proportions égales. Elle ne dit pas dans quelle catégorie elles diffèrent.',
    cautions: 'La valeur p ne montre pas l’ampleur de la différence, et les autres différences entre groupes ne sont pas ajustées. Des réponses répétées des mêmes personnes demandent le test de McNemar ou le test Q de Cochran.',
  },
  'pt-BR': {
    use: 'Testa se as proporções das categorias diferem entre grupos ou mudam ao longo de grupos ordenados.',
    data: 'Duas colunas categóricas: o desfecho e o grupo. Cada linha dos dados é uma pessoa. Linhas com valor ausente em qualquer das colunas são excluídas e contadas.',
    assumptions: 'Cada pessoa é contada uma única vez. Os testes qui-quadrado também precisam de contagens esperadas não muito pequenas; os de Fisher e Boschloo, não. Os testes de tendência tratam as categorias como igualmente espaçadas, na ordem definida.',
    reading: 'Leia primeiro as contagens e porcentagens da tabela e depois o valor p. Quanto menor o valor p, menos compatíveis são os dados com proporções iguais. Ele não mostra em qual categoria diferem.',
    cautions: 'O valor p não mostra o tamanho da diferença, e outras diferenças entre os grupos não são ajustadas. Respostas repetidas das mesmas pessoas exigem o teste de McNemar ou o Q de Cochran.',
  },
};
