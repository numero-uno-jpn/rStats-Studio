// What a setting of a chart means, where its name does not say it: written below the field, for the choice that is made
// (components/ChartOptionsPanel.vue). `label` or `label.choice` of charts/chart-options.js and chart-kinds.js.
// [en, ja]; the other languages show the English until they are translated.
export const CHART_OPTION_NOTES = {
  'summaryStat.median': ['Less affected by a few very large or small values.', '極端に大きい値や小さい値が少しあっても、動きにくい値です。'],
  'summaryInterval.sd': ['Standard deviation: how much the values differ from person to person.', '標準偏差。人によって値がどのくらい違うかを表します。'],
  'summaryInterval.se': ['Standard error: how precise the mean is. Much shorter than the SD, so say in the legend which one is shown.', '標準誤差。平均の確かさを表します。SD よりずっと短くなるので、どちらを描いたかを図の説明に書きます。'],
  'summaryInterval.ci': ['Confidence interval: the range in which the true mean is likely to be.', '本当の平均がありそうな範囲です。'],
  'summaryInterval.iqr': ['The middle half of the values, from the lower to the upper quarter.', '値を小さい順に並べたときの、真ん中の半分が入る範囲です。'],
  'errorBar.sd': ['Standard deviation: how much the values differ from person to person.', '標準偏差。人によって値がどのくらい違うかを表します。'],
  'errorBar.se': ['Standard error: how precise the mean is. Much shorter than the SD, so say in the legend which one is shown.', '標準誤差。平均の確かさを表します。SD よりずっと短くなるので、どちらを描いたかを図の説明に書きます。'],
  'errorBar.ci': ['Confidence interval: the range in which the true mean is likely to be.', '本当の平均がありそうな範囲です。'],
  'barArrangement.percent': ['Every bar has the same height, so that the shares can be compared. The numbers of people are not seen.', 'どの棒も同じ高さにして、割合を比べます。人数の違いは見えなくなります。'],
  'breaks.Sturges': ['The number of bins follows from the number of values. Good for up to a few hundred values.', '値の数から区間の数を決めます。数百件くらいまでに向いています。'],
  'breaks.Scott': ['The width follows from the standard deviation. For values that are roughly bell-shaped.', '標準偏差から幅を決めます。山が 1 つで左右対称に近いデータに向いています。'],
  'breaks.FD': ['The width follows from the middle half of the values, so that outliers matter little.', '真ん中の半分の値の広がりから幅を決めます。外れ値の影響を受けにくい方法です。'],
  'breaks.width': ['For round limits, such as every 5 years of age.', '「年齢 5 歳ごと」のように、切りのよい幅にしたいときに使います。'],
  'yValue.density': ['The areas of the bars add up to 1. For comparing with a curve, or groups of different size.', '棒の面積の合計が 1 になる高さです。曲線と重ねるときや、人数の違う群を比べるときに使います。'],
  normalCurve: ['A normal distribution with the mean and the SD of the data, to see how far the data are from it.', 'データと同じ平均・SD の正規分布です。データの形がどのくらい違うかを見ます。'],
  densityCurve: ['A smoothed outline of the data.', 'データの形をなめらかにした線です。'],
  'whisker.iqr': ['Values beyond the whiskers are drawn as outliers. The usual box plot.', 'ひげより外の値を、外れ値の点として描きます。ふつうの箱ひげ図です。'],
  'whisker.range': ['The whiskers reach all values; no point is marked as an outlier.', 'ひげがすべての値に届きます。外れ値の印は付きません。'],
  notch: ['The box is narrowed around the median. When the notches of two groups do not overlap, their medians probably differ.', '中央値のまわりで箱がくびれます。2 つの群のくびれが重ならなければ、中央値に差がありそうだと読みます。'],
  violin: ['The wider, the more values are there. Shows two peaks, which a box hides.', '幅が広い所ほど、値が多くあります。箱だけでは見えない「山が 2 つある」形も分かります。'],
  'trendMethod.ols': ['The usual regression line. X is taken as measured without error.', 'ふつうの回帰直線です。X には測定の誤差がないとみなします。'],
  'trendMethod.orthogonal': ['For two measurements with errors of the same size.', '同じくらいの誤差がある 2 つの測定値に使います。'],
  'trendMethod.deming': ['For two measurements whose errors differ in size, when their ratio is known.', '誤差の大きさが違う 2 つの測定値に使います。誤差の比が分かっている必要があります。'],
  'trendMethod.passing': ['For comparing two methods of measurement. A few outliers hardly move the line.', '2 つの測定法の比較に使います。外れ値が少しあっても、線はほとんど動きません。'],
  demingRatio: ['1 when both measurements are equally precise.', '2 つの測定が同じくらい正確なら 1 です。'],
  band: ['Where the true line is likely to be.', '本当の直線がありそうな範囲です。'],
  predictionBand: ['Where the value of one new person is likely to be. Much wider than the confidence band.', '新しい 1 人の値が入りそうな範囲です。信頼帯よりずっと広くなります。'],
  smooth: ['Follows the data without assuming a straight line. For seeing whether a line fits.', '直線と決めつけずに、データの動きを追う線です。直線でよいかを確かめるのに使います。'],
  smoothSpan: ['The share of the data used at each point. Larger is smoother.', '線の 1 点ごとに、データの何割を使うかです。大きいほどなめらかになります。'],
  bandwidth: ['Larger hides small bumps; smaller shows them, chance ones too.', '大きくすると細かい山が消え、小さくすると偶然の山まで見えます。'],
  contourSmooth: ['Larger hides small bumps; smaller shows them, chance ones too.', '大きくすると細かい山が消え、小さくすると偶然の山まで見えます。'],
  ellipseLevel: ['The area expected to hold this share of the people, if both columns are normally distributed.', '2 つの列が正規分布なら、この割合の人が入ると見込まれる範囲です。'],
  'timeTrend.moving': ['The mean of the last few values. It follows the data with a delay.', '直前のいくつかの値の平均です。データの動きに少し遅れてついていきます。'],
  'timeTrend.smooth': ['Follows the data without assuming a shape.', '形を決めつけずに、データの動きを追う線です。'],
  cubeLine: ['The direction in which the points spread most.', '点が最も長く広がっている向きに引く線です。'],
  'balanceEstimand.ATT': ['Looks for a similar control for each treated person.', '治療を受けた人それぞれに、似た対照の人を探します。'],
  'balanceEstimand.ATC': ['Looks for a similar treated person for each control.', '対照の人それぞれに、治療を受けた似た人を探します。'],
  'balanceEstimand.ATE': ['Looks for a partner for everyone, on both sides.', '両方の群の全員に、相手を探します。'],
  balanceCaliper: ['Pairs whose scores differ by more than this are not made. 0.2 is common. Smaller: closer pairs, but more people without a partner.', 'スコアがこれより離れた人どうしは組にしません。0.2 がよく使われます。小さくすると、よく似た組になりますが、相手のいない人が増えます。'],
  'waterfallBoundary.below': ['With −0.3, a change of exactly −30% counts as shrinkage.', '−0.3 なら、ちょうど −30% の人も縮小に数えます。'],
  'pairsMethod.pearson': ['Whether the two rise together along a straight line.', '直線に沿って一緒に増えるかを見ます。'],
  'pairsMethod.spearman': ['Uses the ranks. For curves that only rise or only fall, and for outliers.', '順位を使います。曲線でも一方向に増える関係や、外れ値があるときに向いています。'],
  'pairsMethod.kendall': ['Uses the ranks. For few people or many equal values.', '順位を使います。人数が少ないときや、同じ値が多いときに向いています。'],
};
const LOCALES = ['en', 'ja'];
/** The note for a field and its value, or ''. */
export function chartOptionNote(field, value, locale) {
  const on = field.type === 'checkbox' ? value : true;
  const rows = on ? CHART_OPTION_NOTES[`${field.key}.${value}`] ?? CHART_OPTION_NOTES[`${field.label}.${value}`] ?? CHART_OPTION_NOTES[field.key] ?? CHART_OPTION_NOTES[field.label] : undefined;
  return rows?.[LOCALES.indexOf(locale)] ?? rows?.[0] ?? '';
}
