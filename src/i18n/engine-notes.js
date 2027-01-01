// The notes the engine writes in English below estimated marginal means and what is made of them (comparisons, tests, other
// scales). Shared with rStats Sheets, which has the same sentences.
import { dataNoteTemplate } from './data-notes.js';
import { createTranslator } from './messages.js';
import { RESULT_TABLE_LOCALES } from './result-tables.js';

// [en, ja, zh, ko, es, de, fr, pt-BR]
const TEXTS = {
  level: ['Confidence level: {level}', '信頼水準: {level}', '置信水平：{level}', '신뢰수준: {level}', 'Nivel de confianza: {level}', 'Konfidenzniveau: {level}', 'Niveau de confiance : {level}', 'Nível de confiança: {level}'],
  levelAdjusted: ['Confidence level adjustment: {method} (count: {n})', '信頼水準の調整: {method} ({n} 個)', '置信水平的调整：{method} ({n} 个)', '신뢰수준 조정: {method} ({n}개)', 'Ajuste del nivel de confianza: {method} (cantidad: {n})', 'Anpassung des Konfidenzniveaus: {method} (Anzahl: {n})', 'Ajustement du niveau de confiance : {method} (nombre : {n})', 'Ajuste do nível de confiança: {method} (quantidade: {n})'],
  pAdjusted: ['p-value adjustment: {method} (count: {n})', 'p 値の調整: {method} ({n} 個)', 'p 值的调整：{method} ({n} 个)', 'p값 조정: {method} ({n}개)', 'Ajuste del valor p: {method} (cantidad: {n})', 'p-Wert-Anpassung: {method} (Anzahl: {n})', 'Ajustement des valeurs p : {method} (nombre : {n})', 'Ajuste dos valores p: {method} (quantidade: {n})'],
  levelRank: ['Confidence level adjustment: {method} (rank: {rank})', '信頼水準の調整: {method} (階数 {rank})', '置信水平的调整：{method} (秩 {rank})', '신뢰수준 조정: {method} (계수 {rank})', 'Ajuste del nivel de confianza: {method} (rango: {rank})', 'Anpassung des Konfidenzniveaus: {method} (Rang: {rank})', 'Ajustement du niveau de confiance : {method} (rang : {rank})', 'Ajuste do nível de confiança: {method} (posto: {rank})'],
  pRank: ['p-value adjustment: {method} (rank: {rank})', 'p 値の調整: {method} (階数 {rank})', 'p 值的调整：{method} (秩 {rank})', 'p값 조정: {method} (계수 {rank})', 'Ajuste del valor p: {method} (rango: {rank})', 'p-Wert-Anpassung: {method} (Rang: {rank})', 'Ajustement des valeurs p : {method} (rang : {rank})', 'Ajuste dos valores p: {method} (posto: {rank})'],
  levelVaries: ['Confidence level adjustment: {method} (the number compared differs between families)', '信頼水準の調整: {method} (比べる数は、族ごとに違います)', '置信水平的调整：{method} (各族比较的个数不同)', '신뢰수준 조정: {method} (비교하는 수는 패밀리마다 다릅니다)', 'Ajuste del nivel de confianza: {method} (el número de comparaciones varía entre familias)', 'Anpassung des Konfidenzniveaus: {method} (die Anzahl der Vergleiche ist je Familie verschieden)', 'Ajustement du niveau de confiance : {method} (le nombre de comparaisons varie selon la famille)', 'Ajuste do nível de confiança: {method} (o número de comparações varia entre as famílias)'],
  pVaries: ['p-value adjustment: {method} (the number compared differs between families)', 'p 値の調整: {method} (比べる数は、族ごとに違います)', 'p 值的调整：{method} (各族比较的个数不同)', 'p값 조정: {method} (비교하는 수는 패밀리마다 다릅니다)', 'Ajuste del valor p: {method} (el número de comparaciones varía entre familias)', 'p-Wert-Anpassung: {method} (die Anzahl der Vergleiche ist je Familie verschieden)', 'Ajustement des valeurs p : {method} (le nombre de comparaisons varie selon la famille)', 'Ajuste dos valores p: {method} (o número de comparações varia entre as famílias)'],
  pAcross: ['p-value adjustment across families: {method} (count: {n})', '族の間での p 値の調整: {method} ({n} 個)', '跨族的 p 值调整：{method} ({n} 个)', '패밀리 간 p값 조정: {method} ({n}개)', 'Ajuste del valor p entre familias: {method} (cantidad: {n})', 'p-Wert-Anpassung über die Familien hinweg: {method} (Anzahl: {n})', 'Ajustement des valeurs p entre familles : {method} (nombre : {n})', 'Ajuste dos valores p entre famílias: {method} (quantidade: {n})'],
  dfGiven: ['Df: value given in the settings', '自由度: 設定で決めた値', '自由度: 设置中指定的值', '자유도: 설정에서 지정한 값', 'gl: valor indicado en los ajustes', 'Freiheitsgrade: in den Einstellungen angegebener Wert', 'ddl : valeur indiquée dans les réglages', 'gl: valor informado nas configurações'],
  dfInherited: ['Df method: {method} (found before the scale was changed)', '自由度の求め方: {method} (尺度を変える前に求めた値)', '自由度算法: {method} (变换尺度之前求得)', '자유도 계산법: {method} (척도를 바꾸기 전에 구한 값)', 'Método de los gl: {method} (calculados antes de cambiar la escala)', 'Methode für die Freiheitsgrade: {method} (vor dem Wechsel der Skala bestimmt)', 'Méthode des ddl : {method} (calculés avant le changement d’échelle)', 'Método dos gl: {method} (calculados antes de mudar a escala)'],
  dfMethod: ['Df method: {method}', '自由度の求め方: {method}', '自由度算法: {method}', '자유도 계산법: {method}', 'Método de los gl: {method}', 'Methode für die Freiheitsgrade: {method}', 'Méthode des ddl : {method}', 'Método dos gl: {method}'],
  scale: ['Results are on the {scale} scale, not the scale of the original values.', '結果は {scale} の尺度で、もとの値の尺度ではありません。', '结果为 {scale} 尺度，而非原始值的尺度。', '결과는 {scale} 척도이며 원래 값의 척도가 아닙니다.', 'Los resultados están en la escala {scale}, no en la de los valores originales.', 'Die Ergebnisse stehen auf der {scale}-Skala, nicht auf der Skala der Originalwerte.', 'Les résultats sont sur l’échelle {scale}, pas sur celle des valeurs d’origine.', 'Os resultados estão na escala {scale}, não na escala dos valores originais.'],
  someRows: ['The following notes apply only to some rows.', '次の注は、一部の行だけに当てはまります。', '以下注释仅适用于部分行。', '다음 주석은 일부 행에만 해당합니다.', 'Las notas siguientes solo se aplican a algunas filas.', 'Die folgenden Anmerkungen gelten nur für einige Zeilen.', 'Les notes suivantes ne concernent que certaines lignes.', 'As notas a seguir se aplicam apenas a algumas linhas.'],
  toSidak: ['The adjustment was changed from Tukey to Šidák. Tukey is only for one set of all pairwise comparisons.', '調整の方法を Tukey から Šidák に変えました。Tukey を使えるのは、1 組の総当たりの比較だけです。', '调整方法已从 Tukey 改为 Šidák。Tukey 仅适用于一组全部两两比较。', '조정 방법을 Tukey에서 Šidák으로 바꾸었습니다. Tukey는 한 묶음의 모든 쌍 비교에만 쓸 수 있습니다.', 'El ajuste se cambió de Tukey a Šidák. Tukey solo sirve para un único conjunto de comparaciones por pares.', 'Die Anpassung wurde von Tukey auf Šidák geändert. Tukey eignet sich nur für einen einzigen Satz paarweiser Vergleiche.', 'L’ajustement est passé de Tukey à Šidák. Tukey ne convient qu’à un seul ensemble de comparaisons par paires.', 'O ajuste foi alterado de Tukey para Šidák. Tukey serve apenas para um único conjunto de comparações aos pares.'],
  intervalScale: ['Confidence intervals were found on the {scale} scale and converted back to the original scale.', '信頼区間は、{scale} の尺度で求めてから、もとの尺度に戻しています。', '置信区间先在 {scale} 尺度上求得，再转换回原尺度。', '신뢰구간은 {scale} 척도에서 구한 뒤 원래 척도로 되돌린 값입니다.', 'Los intervalos de confianza se calcularon en la escala {scale} y se convirtieron a la escala original.', 'Die Konfidenzintervalle wurden auf der {scale}-Skala berechnet und auf die Originalskala zurückgerechnet.', 'Les intervalles de confiance ont été calculés sur l’échelle {scale}, puis ramenés à l’échelle d’origine.', 'Os intervalos de confiança foram calculados na escala {scale} e convertidos de volta à escala original.'],
  testScale: ['Tests were done on the {scale} scale.', '検定は、{scale} の尺度で行っています。', '检验在 {scale} 尺度上进行。', '검정은 {scale} 척도에서 수행했습니다.', 'Las pruebas se realizaron en la escala {scale}.', 'Die Tests wurden auf der {scale}-Skala durchgeführt.', 'Les tests ont été effectués sur l’échelle {scale}.', 'Os testes foram feitos na escala {scale}.'],
  contrastScale: ['Contrasts are still on the {scale} scale. To compare values on the original scale, use “{title}” first.', '対比は {scale} の尺度のままです。もとの尺度に戻した値どうしを比べるには、先に「{title}」を使ってください。', '对比仍在 {scale} 尺度上。若要比较原尺度上的值，请先使用“{title}”。', '대비는 아직 {scale} 척도입니다. 원래 척도의 값끼리 비교하려면 먼저 ‘{title}’을(를) 사용하세요.', 'Los contrastes siguen en la escala {scale}. Para comparar valores en la escala original, use antes «{title}».', 'Die Kontraste stehen noch auf der {scale}-Skala. Um Werte auf der Originalskala zu vergleichen, verwenden Sie zuerst „{title}“.', 'Les contrastes sont encore sur l’échelle {scale}. Pour comparer des valeurs sur l’échelle d’origine, utilisez d’abord « {title} ».', 'Os contrastes ainda estão na escala {scale}. Para comparar valores na escala original, use antes “{title}”.'],
  biasAdjusted: ['Corrected for the bias of converting back to the original scale (sigma = {sigma}).', 'もとの尺度に戻すときの偏りを補正しています (sigma = {sigma})。', '已校正转换回原尺度时产生的偏倚 (sigma = {sigma})。', '원래 척도로 되돌릴 때의 편향을 보정했습니다(sigma = {sigma}).', 'Se corrigió el sesgo de la conversión a la escala original (sigma = {sigma}).', 'Die Verzerrung durch die Rückrechnung auf die Originalskala wurde korrigiert (sigma = {sigma}).', 'Le biais dû au retour à l’échelle d’origine a été corrigé (sigma = {sigma}).', 'O viés da conversão para a escala original foi corrigido (sigma = {sigma}).'],
  rightTailed: ['p-values are one-sided (right).', 'p 値は右片側です。', 'p 值为右侧单侧。', 'p값은 오른쪽 단측입니다.', 'Los valores p son unilaterales (derecha).', 'Die p-Werte sind einseitig (rechts).', 'Les valeurs p sont unilatérales (à droite).', 'Os valores p são unilaterais (à direita).'],
  leftTailed: ['p-values are one-sided (left).', 'p 値は左片側です。', 'p 值为左侧单侧。', 'p값은 왼쪽 단측입니다.', 'Los valores p son unilaterales (izquierda).', 'Die p-Werte sind einseitig (links).', 'Les valeurs p sont unilatérales (à gauche).', 'Os valores p são unilaterais (à esquerda).'],
  equivalence: ['Tests of equivalence (margin: {delta}).', '同等性の検定です (マージン {delta})。', '等效性检验 (界值 {delta})。', '동등성 검정입니다(한계 {delta}).', 'Pruebas de equivalencia (margen: {delta}).', 'Tests auf Äquivalenz (Grenze: {delta}).', 'Tests d’équivalence (marge : {delta}).', 'Testes de equivalência (margem: {delta}).'],
  noninferiority: ['Tests of non-inferiority (margin: {delta}).', '非劣性の検定です (マージン {delta})。', '非劣效性检验 (界值 {delta})。', '비열등성 검정입니다(한계 {delta}).', 'Pruebas de no inferioridad (margen: {delta}).', 'Tests auf Nichtunterlegenheit (Grenze: {delta}).', 'Tests de non-infériorité (marge : {delta}).', 'Testes de não inferioridade (margem: {delta}).'],
  nonsuperiority: ['Tests of non-superiority (margin: {delta}).', '非優越性の検定です (マージン {delta})。', '非优效性检验 (界值 {delta})。', '비우월성 검정입니다(한계 {delta}).', 'Pruebas de no superioridad (margen: {delta}).', 'Tests auf Nichtüberlegenheit (Grenze: {delta}).', 'Tests de non-supériorité (marge : {delta}).', 'Testes de não superioridade (margem: {delta}).'],
  dependent: ['d: The numerator df was reduced because some comparisons depend on others.', 'd: ほかの行と重なる比較があるため、分子の自由度を減らしました。', 'd: 由于部分比较与其他比较线性相关，已减少分子自由度。', 'd: 다른 비교와 겹치는 비교가 있어 분자 자유도를 줄였습니다.', 'd: Se redujeron los gl del numerador porque algunas comparaciones dependen de otras.', 'd: Die Zählerfreiheitsgrade wurden verringert, weil einige Vergleiche von anderen abhängen.', 'd : Les ddl du numérateur ont été réduits, car certaines comparaisons dépendent d’autres.', 'd: Os gl do numerador foram reduzidos porque algumas comparações dependem de outras.'],
  notEstimable: ['e: The numerator df was reduced because some comparisons cannot be estimated.', 'e: 推定できない比較があるため、分子の自由度を減らしました。', 'e: 由于部分比较无法估计，已减少分子自由度。', 'e: 추정할 수 없는 비교가 있어 분자 자유도를 줄였습니다.', 'e: Se redujeron los gl del numerador porque algunas comparaciones no se pueden estimar.', 'e: Die Zählerfreiheitsgrade wurden verringert, weil einige Vergleiche nicht schätzbar sind.', 'e : Les ddl du numérateur ont été réduits, car certaines comparaisons ne sont pas estimables.', 'e: Os gl do numerador foram reduzidos porque algumas comparações não podem ser estimadas.'],
  averaged: ['Averaged over the levels of: {names}', '次の因子の水準で平均しています: {names}', '已对以下因子的水平取平均：{names}', '다음 요인의 수준에 대해 평균했습니다: {names}', 'Promediado sobre los niveles de: {names}', 'Gemittelt über die Ausprägungen von: {names}', 'Moyenne sur les modalités de : {names}', 'Média sobre os níveis de: {names}'],
  singular: ['The fit is singular: a variance between the groups is (almost) 0, or a correlation is ±1. The model may be too complex for these data.', '特異な当てはめです。グループ間の分散がほぼ 0 か、相関が ±1 になっています。このデータには、モデルが複雑すぎるかもしれません。', '拟合为奇异：组间方差几乎为 0，或相关为 ±1。对这些数据而言，模型可能过于复杂。', '특이 적합입니다. 집단 간 분산이 거의 0이거나 상관이 ±1입니다. 이 데이터에는 모형이 너무 복잡할 수 있습니다.', 'El ajuste es singular: una varianza entre grupos es (casi) 0 o una correlación es ±1. El modelo puede ser demasiado complejo para estos datos.', 'Die Anpassung ist singulär: Eine Varianz zwischen den Gruppen ist (fast) 0 oder eine Korrelation ist ±1. Das Modell ist für diese Daten möglicherweise zu komplex.', 'L’ajustement est singulier : une variance entre groupes est (presque) nulle ou une corrélation vaut ±1. Le modèle est peut-être trop complexe pour ces données.', 'O ajuste é singular: uma variância entre grupos é (quase) 0 ou uma correlação é ±1. O modelo pode ser complexo demais para estes dados.'],
  dunnettx: ['Dunnett (approximate)', 'Dunnett (近似)', 'Dunnett (近似)', 'Dunnett (근사)', 'Dunnett (aproximado)', 'Dunnett (Näherung)', 'Dunnett (approché)', 'Dunnett (aproximado)'],
  mvt: ['Multivariate t', '多変量 t 分布', '多元 t 分布', '다변량 t 분포', 't multivariante', 'Multivariate t-Verteilung', 't multivariée', 't multivariada'],
  logOddsRatio: ['log odds ratio', '対数オッズ比', '对数比值比', '로그 오즈비', 'log de la razón de momios', 'Log-Odds-Ratio', 'log du rapport des cotes', 'log da razão de chances'],
  asymptotic: ['normal approximation', '正規近似', '正态近似', '정규 근사', 'aproximación normal', 'Normalapproximation', 'approximation normale', 'aproximação normal'],
};

const COUNT = String.raw`method for (?:comparing a family of )?(?<n>\d+) (?:estimates|tests)$`;
const VARIES = String.raw`method (?:for varying .+|with rank \(varies\))$`;
/** The note of the engine → the key of its words; the named groups are their places. */
const NOTES = [
  [/^boundary \(singular\) fit: see help\('isSingular'\)$/, 'singular'],
  [/^Confidence level used: (?<level>[\d.]+)$/, 'level'],
  [new RegExp(`^Conf-level adjustment: (?<method>.+) ${COUNT}`), 'levelAdjusted'],
  [new RegExp(`^P value adjustment: (?<method>.+) ${COUNT}`), 'pAdjusted'],
  [/^Conf-level adjustment: (?<method>.+) method with rank (?<rank>\d+)$/, 'levelRank'],
  [/^P value adjustment: (?<method>.+) method with rank (?<rank>\d+)$/, 'pRank'],
  [new RegExp(`^Conf-level adjustment: (?<method>.+) ${VARIES}`), 'levelVaries'],
  [new RegExp(`^P value adjustment: (?<method>.+) ${VARIES}`), 'pVaries'],
  [/^Cross-group P-value adjustment: (?<method>.+) method for (?<n>\d+) tests$/, 'pAcross'],
  [/^Degrees-of-freedom method: user-specified$/, 'dfGiven'],
  [/^Degrees-of-freedom method: inherited from (?<method>\S+) when re-gridding$/, 'dfInherited'],
  [/^Degrees-of-freedom method: (?<method>\S+)$/, 'dfMethod'],
  [/^Results are given on the (?<scale>.+) \(not the response\) scale\.?$/, 'scale'],
  [/^The following messages apply only to some rows:$/, 'someRows'],
  [/^Note: adjust = "tukey" was changed to "sidak"\s+because "tukey" is only appropriate for one set of pairwise comparisons$/, 'toSidak'],
  [/^Intervals are back-transformed from the (?<scale>.+) scale$/, 'intervalScale'],
  [/^Tests are performed on the (?<scale>.+) scale$/, 'testScale'],
  [/^Note: contrasts are still on the (?<scale>.+) scale\. Consider using\s+regrid\(\) if you want contrasts of back-transformed estimates\.$/, 'contrastScale'],
  [/^Bias adjustment applied based on sigma = (?<sigma>.+)$/, 'biasAdjusted'],
  [/^P values are right-tailed$/, 'rightTailed'],
  [/^P values are left-tailed$/, 'leftTailed'],
  [/^Statistics are tests of equivalence with a threshold of (?<delta>.+)$/, 'equivalence'],
  [/^Statistics are tests of noninferiority with a threshold of (?<delta>.+)$/, 'noninferiority'],
  [/^Statistics are tests of nonsuperiority with a threshold of (?<delta>.+)$/, 'nonsuperiority'],
  [/^d: df1 reduced due to linear dependence$/, 'dependent'],
  [/^e: df1 reduced due to non-estimability$/, 'notEstimable'],
  [/^Results are averaged over the levels of: (?<names>.+)$/, 'averaged'],
];
// Of the English notes only the one that names a function is replaced.
const IN_ENGLISH = new Set(['contrastScale']);
const NAMES = {
  tukey: 'Tukey', sidak: 'Šidák', bonferroni: 'Bonferroni', holm: 'Holm', hochberg: 'Hochberg', hommel: 'Hommel', fdr: 'Benjamini–Hochberg', BH: 'Benjamini–Hochberg',
  BY: 'Benjamini–Yekutieli', scheffe: 'Scheffé', 'kenward-roger': 'Kenward–Roger', satterthwaite: 'Satterthwaite',
};
const SAID = { dunnettx: 'dunnettx', mvt: 'mvt', 'log odds ratio': 'logOddsRatio', asymptotic: 'asymptotic' };

/** A note in a language; what is none of these comes back as it is. */
export function engineNote(note, locale) {
  const said = String(note).trim();
  const at = Math.max(0, RESULT_TABLE_LOCALES.indexOf(locale));
  if (/^NOTE: .*involvement in interactions$/.test(said)) return dataNoteTemplate('interactionAveraged', locale);
  // One of the notes that apply only to some rows.
  if (said.startsWith('* ')) return `* ${engineNote(said.slice(2), locale)}`;
  for (const [pattern, key] of NOTES) {
    const found = pattern.exec(said);
    if (!found) continue;
    if (at === 0 && !IN_ENGLISH.has(key)) return note;
    const word = (text) => (Object.hasOwn(SAID, text) ? TEXTS[SAID[text]][at] : Object.hasOwn(NAMES, text) ? NAMES[text] : text);
    const places = { ...found.groups, title: key === 'contrastScale' ? createTranslator(locale)('rs:regrid') : '' };
    return TEXTS[key][at].replace(/\{(\w+)\}/g, (_, name) => (['level', 'sigma', 'delta'].includes(name) && Number.isFinite(Number(places[name]))
      ? new Intl.NumberFormat(locale, { maximumSignificantDigits: 6, useGrouping: false }).format(Number(places[name])) : word(places[name])));
  }
  return note;
}

/** What is to be said with the estimated marginal means of a regression: that they average over an interaction. */
export const meansCautions = (emm, locale) => (emm?.grid?.messages ?? []).filter((message) => /^NOTE: /.test(message)).map((message) => engineNote(message, locale));
