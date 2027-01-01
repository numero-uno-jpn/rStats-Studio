// What an analysis did with the data that its own output does not say (services/data-notes.js): shown with the result and
// written below its text. [en, ja, zh, ko, es, de, fr, pt-BR]
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
export const DATA_NOTES = {
  cumincNoCensoring: [
    'No row used has the censoring value “{value}”, so nobody was treated as censored: every other value counts as an event.',
    '使った行に、打ち切りの値「{value}」がありません。打ち切りなしとして計算し、ほかの値はすべて事象として扱いました。',
    '所用的行中没有删失值“{value}”。按无删失计算，其他值均视为事件。',
    '사용한 행에 중도절단 값 "{value}"이(가) 없습니다. 중도절단이 없는 것으로 계산했고, 다른 값은 모두 사건으로 처리했습니다.',
    'Ninguna fila usada tiene el valor de censura «{value}»: se calculó sin censuras y todos los demás valores cuentan como eventos.',
    'Keine verwendete Zeile hat den Zensierungswert „{value}“: Es wurde ohne Zensierung gerechnet, alle anderen Werte zählen als Ereignisse.',
    'Aucune ligne utilisée n’a la valeur de censure « {value} » : le calcul est fait sans censure et toutes les autres valeurs comptent comme des événements.',
    'Nenhuma linha usada tem o valor de censura “{value}”: o cálculo foi feito sem censura e todos os outros valores contam como eventos.',
  ],
  qualityGroupsLeftOut: [
    'Subgroups without a usable value were left out of the chart: {names}.',
    '使える値がないサブグループを、管理図から除きました: {names}',
    '没有可用值的子组未纳入控制图：{names}。',
    '사용할 수 있는 값이 없는 부분군을 관리도에서 제외했습니다: {names}',
    'Se excluyeron del gráfico los subgrupos sin valores utilizables: {names}.',
    'Untergruppen ohne verwendbaren Wert wurden nicht in die Karte aufgenommen: {names}.',
    'Les sous-groupes sans valeur utilisable ont été exclus de la carte : {names}.',
    'Os subgrupos sem valor utilizável foram excluídos do gráfico: {names}.',
  ],
  qualityRowsLeftOut: [
    'Rows left out because the count or the sample size is missing: {count}.',
    '件数かサンプルサイズが欠けているため除いた行: {count}',
    '因计数或样本量缺失而排除的行：{count}。',
    '개수 또는 표본 크기가 없어 제외한 행: {count}',
    'Filas excluidas porque falta el recuento o el tamaño de la muestra: {count}.',
    'Ausgeschlossene Zeilen, weil Anzahl oder Stichprobengröße fehlt: {count}.',
    'Lignes exclues car l’effectif compté ou la taille de l’échantillon manque : {count}.',
    'Linhas excluídas porque falta a contagem ou o tamanho da amostra: {count}.',
  ],
  qualityPointsLeftOut: [
    'Missing points were skipped and the chart goes on after them. The other points keep their numbers. Skipped: {names}.',
    '欠損の点を飛ばして、その後も続けて計算しました。ほかの点の番号は元のままです。飛ばした点: {names}',
    '已跳过缺失点并继续计算，其余点的编号不变。跳过的点：{names}。',
    '결측인 점은 건너뛰고 그 뒤를 이어서 계산했습니다. 다른 점의 번호는 그대로입니다. 건너뛴 점: {names}',
    'Se omitieron los puntos faltantes y el gráfico continúa después de ellos. Los demás puntos conservan su número. Omitidos: {names}.',
    'Fehlende Punkte wurden übersprungen, die Karte läuft danach weiter. Die übrigen Punkte behalten ihre Nummern. Übersprungen: {names}.',
    'Les points manquants ont été ignorés et la carte continue après eux. Les autres points gardent leur numéro. Ignorés : {names}.',
    'Os pontos ausentes foram ignorados e o gráfico continua depois deles. Os outros pontos mantêm seus números. Ignorados: {names}.',
  ],
  missingKept: [
    'The chosen columns have missing values, and they were not left out: a result shown as NaN could not be calculated because of them. Turn on the setting that removes missing values and run again.',
    '選んだ列に欠損値があり、除かずに計算しました。NaN と出ている所は、そのために計算できなかった値です。「欠測値を除く」をオンにして、もう一度実行してください。',
    '所选列含有缺失值，且未被剔除：显示为 NaN 的结果因此无法计算。请打开剔除缺失值的设置后重新运行。',
    '선택한 열에 결측값이 있으며 제외하지 않고 계산했습니다. NaN으로 표시된 값은 그 때문에 계산할 수 없었습니다. 결측값을 제외하는 설정을 켠 뒤 다시 실행하세요.',
    'Las columnas elegidas tienen valores faltantes que no se excluyeron: los resultados que aparecen como NaN no se pudieron calcular por ello. Active la opción que elimina los valores faltantes y vuelva a ejecutar.',
    'Die gewählten Spalten enthalten fehlende Werte, die nicht ausgeschlossen wurden: Als NaN gezeigte Ergebnisse konnten deshalb nicht berechnet werden. Schalten Sie die Einstellung zum Entfernen fehlender Werte ein und starten Sie erneut.',
    'Les colonnes choisies contiennent des valeurs manquantes qui n’ont pas été exclues : les résultats affichés NaN n’ont pas pu être calculés pour cette raison. Activez l’option qui retire les valeurs manquantes, puis relancez.',
    'As colunas escolhidas têm valores ausentes que não foram excluídos: os resultados mostrados como NaN não puderam ser calculados por isso. Ative a opção que remove os valores ausentes e execute novamente.',
  ],
  interactionAveraged: [
    'These results average over a factor that is part of an interaction. Also check the results within each level of that factor.',
    '交互作用のある因子で平均しています。その因子の水準ごとに分けた結果も確かめてください。',
    '结果对参与交互作用的因子取了平均。请同时查看该因子各水平下的结果。',
    '상호작용이 있는 요인에 대해 평균했습니다. 그 요인의 수준별 결과도 확인하세요.',
    'Estos resultados promedian sobre un factor que participa en una interacción. Revise también los resultados en cada nivel de ese factor.',
    'Hier wurde über einen Faktor gemittelt, der an einer Interaktion beteiligt ist. Prüfen Sie auch die Ergebnisse für jede Ausprägung dieses Faktors.',
    'Ces résultats sont moyennés sur un facteur qui intervient dans une interaction. Vérifiez aussi les résultats pour chaque modalité de ce facteur.',
    'Estes resultados são médias sobre um fator que participa de uma interação. Confira também os resultados em cada nível desse fator.',
  ],
  matchDrawn: [
    'Several partners were at the same distance {count} times; each time the partner was drawn at random. The draw is fixed, so the same data and settings always give the same pairs.',
    '同じ距離の相手が複数いた場面が {count} 回あり、そのつど、くじで選びました。くじの結果は固定しているので、データと設定が同じなら、いつも同じ組になります。',
    '有 {count} 次出现多个距离相同的匹配对象，每次均随机抽取。抽取结果已固定，因此数据和设置相同时，配对始终相同。',
    '거리가 같은 상대가 여럿인 경우가 {count}번 있었고, 그때마다 무작위로 뽑았습니다. 추첨 결과는 고정되어 있으므로 데이터와 설정이 같으면 항상 같은 쌍이 됩니다.',
    'En {count} ocasiones había varias parejas a la misma distancia y se eligió una al azar. El sorteo es fijo: con los mismos datos y ajustes se obtienen siempre las mismas parejas.',
    'In {count} Fällen lagen mehrere Partner im gleichen Abstand; dann wurde jeweils zufällig gezogen. Die Ziehung ist festgelegt: Gleiche Daten und Einstellungen ergeben immer dieselben Paare.',
    'À {count} reprises, plusieurs partenaires étaient à la même distance et le choix a été fait au hasard. Le tirage est fixe : les mêmes données et réglages donnent toujours les mêmes paires.',
    'Em {count} ocasiões havia vários pares à mesma distância, e a escolha foi por sorteio. O sorteio é fixo: os mesmos dados e configurações geram sempre os mesmos pares.',
  ],
  missingRefused: [
    'The chosen columns have missing values, so this cannot be calculated. Turn on the setting that removes missing values and run again.',
    '選んだ列に欠損値があるため、計算できません。「欠測値を除く」をオンにして、もう一度実行してください。',
    '所选列含有缺失值，因此无法计算。请打开剔除缺失值的设置后重新运行。',
    '선택한 열에 결측값이 있어 계산할 수 없습니다. 결측값을 제외하는 설정을 켠 뒤 다시 실행하세요.',
    'Las columnas elegidas tienen valores faltantes, por lo que no se puede calcular. Active la opción que elimina los valores faltantes y vuelva a ejecutar.',
    'Die gewählten Spalten enthalten fehlende Werte, daher ist keine Berechnung möglich. Schalten Sie die Einstellung zum Entfernen fehlender Werte ein und starten Sie erneut.',
    'Les colonnes choisies contiennent des valeurs manquantes : le calcul est impossible. Activez l’option qui retire les valeurs manquantes, puis relancez.',
    'As colunas escolhidas têm valores ausentes, por isso não é possível calcular. Ative a opção que remove os valores ausentes e execute novamente.',
  ],
};

export function dataNoteTemplate(key, locale) {
  return DATA_NOTES[key]?.[Math.max(0, LOCALES.indexOf(locale))] ?? '';
}
