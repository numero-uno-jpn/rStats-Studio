// Help of the tests of typed means, SDs and sizes, merged into analysisHelp (analysis.js).
export const summaryMeansHelp = {
  en: {
    use: 'Compares groups when only their means, standard deviations and sizes are known, as in a published table.',
    data: 'A table typed or pasted under “Direct input”: one row for each group, with the mean, the SD and the number of people. One group is compared with a fixed value, two by a t-test, three or more by an analysis of variance.',
    assumptions: 'Those of the t-test and the analysis of variance: independent people, and means that are roughly normally distributed. The groups are different people; for two measurements of the same people, type the mean and the SD of the differences as one group.',
    reading: 'Read the difference of the means with its confidence interval, then the p-value. Cohen’s d gives the difference in units of the SD.',
    cautions: 'A paper may give the standard error instead of the SD: check before typing. The distribution cannot be seen from a mean and an SD, so skewed data go unnoticed, and rank tests cannot be calculated. Rounded values change the result a little.',
  },
  ja: {
    use: '論文の表のように、平均・標準偏差・人数だけが分かっているときに、群を比べます。',
    data: '「直接入力」に打ち込むか貼り付けた表です。1 行に 1 群で、平均、SD、人数を入れます。1 群なら決めた値と比べ、2 群なら t 検定、3 群以上なら分散分析をします。',
    assumptions: 't 検定や分散分析と同じです。人どうしが独立で、平均の分布がおおむね正規分布とみなせることが必要です。群どうしは別の人です。同じ人を 2 回測ったときは、差の平均と差の SD を 1 群として入れてください。',
    reading: 'まず平均の差とその信頼区間を読み、次に p 値を読みます。Cohen の d は、差が SD の何倍かを示します。',
    cautions: '論文に載っているのが SD ではなく標準誤差のことがあります。入れる前に確かめてください。平均と SD からは分布の形が分からないので、偏りがあっても気づけません。順位を使う検定も計算できません。丸めた値を使うと、結果が少し変わります。',
  },
  zh: {
    use: '当只知道各组的均值、标准差和人数时 (例如已发表的表格)，用来比较各组。',
    data: '在“直接输入”中键入或粘贴的表格: 每行一个组，包括均值、标准差和人数。一组与固定值比较，两组进行 t 检验，三组及以上进行方差分析。',
    assumptions: '与 t 检验和方差分析相同: 受试者相互独立，均值近似正态分布。各组是不同的人；同一批人测量两次时，请把差值的均值和标准差作为一组输入。',
    reading: '先看均值差及其置信区间，再看 p 值。Cohen’s d 表示差值是标准差的多少倍。',
    cautions: '论文给出的可能是标准误而不是标准差，输入前请确认。仅凭均值和标准差看不出分布形状，偏态不会被发现，也无法计算秩检验。四舍五入的数值会使结果略有变化。',
  },
  ko: {
    use: '논문의 표처럼 평균, 표준편차, 인원수만 알 때 군을 비교합니다.',
    data: '“직접 입력”에 입력하거나 붙여 넣은 표입니다. 한 행에 한 군씩 평균, SD, 인원수를 넣습니다. 한 군은 정한 값과 비교하고, 두 군은 t 검정, 세 군 이상은 분산분석을 합니다.',
    assumptions: 't 검정, 분산분석과 같습니다. 사람들이 서로 독립이고 평균의 분포가 대체로 정규분포여야 합니다. 군은 서로 다른 사람입니다. 같은 사람을 두 번 측정했을 때는 차이의 평균과 SD를 한 군으로 넣으세요.',
    reading: '먼저 평균의 차이와 신뢰구간을 읽고, 그다음 p 값을 읽습니다. Cohen의 d는 차이가 SD의 몇 배인지를 나타냅니다.',
    cautions: '논문에 SD가 아니라 표준오차가 실려 있을 수 있으니 넣기 전에 확인하세요. 평균과 SD만으로는 분포의 모양을 알 수 없어 치우침을 알아차릴 수 없고, 순위 검정도 계산할 수 없습니다. 반올림한 값을 쓰면 결과가 조금 달라집니다.',
  },
  es: {
    use: 'Compara grupos cuando solo se conocen sus medias, desviaciones estándar y tamaños, como en una tabla publicada.',
    data: 'Una tabla escrita o pegada en «Entrada directa»: una fila por grupo, con la media, la DE y el número de personas. Un grupo se compara con un valor fijo, dos con una prueba t y tres o más con un análisis de varianza.',
    assumptions: 'Los de la prueba t y el análisis de varianza: personas independientes y medias con distribución aproximadamente normal. Los grupos son personas distintas; para dos mediciones de las mismas personas, escriba la media y la DE de las diferencias como un solo grupo.',
    reading: 'Lea la diferencia de medias con su intervalo de confianza y después el valor p. La d de Cohen expresa la diferencia en unidades de la DE.',
    cautions: 'Un artículo puede dar el error estándar en lugar de la DE: compruébelo antes de escribir. Con una media y una DE no se ve la distribución, así que la asimetría pasa inadvertida y no se pueden calcular pruebas de rangos. Los valores redondeados cambian un poco el resultado.',
  },
  de: {
    use: 'Vergleicht Gruppen, von denen nur Mittelwerte, Standardabweichungen und Anzahlen bekannt sind, etwa aus einer veröffentlichten Tabelle.',
    data: 'Eine unter „Direkteingabe“ eingegebene oder eingefügte Tabelle: eine Zeile pro Gruppe mit Mittelwert, SD und Anzahl der Personen. Eine Gruppe wird mit einem festen Wert verglichen, zwei mit einem t-Test, drei oder mehr mit einer Varianzanalyse.',
    assumptions: 'Die des t-Tests und der Varianzanalyse: unabhängige Personen und annähernd normalverteilte Mittelwerte. Die Gruppen sind verschiedene Personen; bei zwei Messungen derselben Personen geben Sie Mittelwert und SD der Differenzen als eine Gruppe ein.',
    reading: 'Lesen Sie zuerst die Mittelwertdifferenz mit ihrem Konfidenzintervall, dann den p-Wert. Cohens d gibt die Differenz in Einheiten der SD an.',
    cautions: 'Ein Artikel kann statt der SD den Standardfehler angeben: vor der Eingabe prüfen. Aus Mittelwert und SD ist die Verteilung nicht zu erkennen, eine Schiefe bleibt also unbemerkt, und Rangtests lassen sich nicht berechnen. Gerundete Werte ändern das Ergebnis ein wenig.',
  },
  fr: {
    use: 'Compare des groupes dont on ne connaît que les moyennes, les écarts types et les effectifs, comme dans un tableau publié.',
    data: 'Un tableau saisi ou collé dans la « Saisie directe » : une ligne par groupe, avec la moyenne, l’écart type et le nombre de personnes. Un groupe est comparé à une valeur fixe, deux par un test t, trois ou plus par une analyse de variance.',
    assumptions: 'Celles du test t et de l’analyse de variance : personnes indépendantes et moyennes à peu près normalement distribuées. Les groupes sont des personnes différentes ; pour deux mesures des mêmes personnes, saisissez la moyenne et l’écart type des différences comme un seul groupe.',
    reading: 'Lisez la différence des moyennes avec son intervalle de confiance, puis la valeur p. Le d de Cohen exprime la différence en unités d’écart type.',
    cautions: 'Un article peut donner l’erreur standard au lieu de l’écart type : vérifiez avant de saisir. Une moyenne et un écart type ne montrent pas la distribution : une asymétrie passe inaperçue, et les tests de rangs ne peuvent pas être calculés. Des valeurs arrondies modifient un peu le résultat.',
  },
  'pt-BR': {
    use: 'Compara grupos dos quais só se conhecem as médias, os desvios padrão e os tamanhos, como em uma tabela publicada.',
    data: 'Uma tabela digitada ou colada em “Entrada direta”: uma linha por grupo, com a média, o DP e o número de pessoas. Um grupo é comparado com um valor fixo, dois por um teste t e três ou mais por uma análise de variância.',
    assumptions: 'Os do teste t e da análise de variância: pessoas independentes e médias com distribuição aproximadamente normal. Os grupos são pessoas diferentes; para duas medidas das mesmas pessoas, digite a média e o DP das diferenças como um só grupo.',
    reading: 'Leia a diferença das médias com seu intervalo de confiança e depois o valor de p. O d de Cohen expressa a diferença em unidades do DP.',
    cautions: 'Um artigo pode trazer o erro padrão em vez do DP: confira antes de digitar. Com uma média e um DP não se vê a distribuição, então a assimetria passa despercebida, e testes de postos não podem ser calculados. Valores arredondados mudam um pouco o resultado.',
  },
};
