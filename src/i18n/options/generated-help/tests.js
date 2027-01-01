// Tests of means and ranks, multiple comparisons, ANOVA, equivalence, survival, generalized linear models, factor analysis.
import { on } from './on.js';

const LEAVE = ['leave it as it is.', '変えずにそのまま使います。'];
const EMPTY = ['leave it empty.', '空欄のまま。'];
const OFF = ['off.', 'オフ。'];
const ON = ['on.', 'オン。'];
const ZERO = ['0.', '0。'];
const AUTO = ['leave it unchanged.', '変えずにそのままにします。'];
const CONFIDENCE = ['How sure the interval should be: 0.95 for a 95% interval, which would contain the true value in about 95 of 100 repeated studies. A higher value makes it wider.', '区間をどのくらい確かなものにするかです。0.95 なら 95% 信頼区間で、同じ研究を 100 回繰り返したとき、約 95 回の区間が真の値を含みます。高くすると、区間は広くなります。'];
const TOLERANCE = ['The steps of the calculation stop when the answer changes by less than this. A smaller value is more exact but takes longer; the result usually changes only in the last digits.', '答えの変わり方がこの値より小さくなったら、繰り返しの計算を終えます。小さくすると細かく求めますが、時間がかかります。変わるのは、ふつう結果の最後の桁だけです。'];

// The adjustments of p values, in the words of the dedicated screens
const HOLM = ['Limits the chance of finding even one difference that is not real. Never worse than Bonferroni.', '1 つでも間違って「差がある」とする確率を抑えます。Bonferroni より不利になることはありません。'];
const HOCHBERG = ['Like Holm, sometimes with smaller p-values, but only valid when the comparisons are independent or positively related.', 'Holm に似ていて p 値が小さくなることがありますが、比較どうしが独立か、正の関係にあるときだけ正しい方法です。'];
const HOMMEL = ['Finds slightly more than Hochberg, under the same condition.', '条件は Hochberg と同じで、差を少し見つけやすい方法です。'];
const BONFERRONI = ['Multiplies each p-value by the number of comparisons. Simple but too strict; Holm is better.', 'p 値に比較の数を掛けます。単純ですが厳しすぎるので、Holm の方が優れています。'];
const BH = ['Limits how many of the differences found are not real, as a share. For exploring many comparisons.', '「差がある」としたものの中に、間違いが混じる割合を抑えます。多くの比較を探索的に調べるときに使います。'];
const BY = ['Like Benjamini–Hochberg, valid however the comparisons are related, and stricter.', 'Benjamini–Hochberg に似ていますが、比較どうしにどんな関係があっても使えます。そのぶん厳しくなります。'];
const UNADJUSTED = ['Finding differences that are not real becomes more likely the more pairs there are.', '組が多いほど、偶然の差を「差がある」としやすくなります。'];
const ADJUST = ['The more pairs are compared, the more often a difference appears by chance. This makes the p-values larger to allow for it.', '比べる組が多いほど、偶然の差を「差がある」としやすくなります。それを防ぐために p 値を大きくする方法です。'];

// The standard errors, in the words of the dedicated screens
const HC0 = ['Without a correction, for large samples. Used in the modified Poisson regression.', '補正なしで、人数が多いとき向けです。修正ポアソン回帰で使われます。'];
const HC1 = ['With a small correction for the number of terms.', '項の数に合わせた小さい補正をします。'];
const HC2 = ['Between HC1 and HC3.', 'HC1 と HC3 の中間の補正です。'];

// Tests of a fitted model
const LRT = ['Compares how well the model fits with and without the effect. Often steadier than the Wald test, but still an approximation: read it with care when there are few people or events.', '効果を入れたモデルと入れないモデルの、当てはまりの差を比べます。Wald 検定より安定していることが多い方法です。ただし、これも近似なので、人数やイベントが少ないときは慎重に読んでください。'];
const RAO = ['Judged from the model without the effect alone. Still works when an estimate runs off to infinity.', '効果を入れないモデルだけから判定します。推定値が無限大になってしまうときも使えます。'];
const WALD = ['The estimate divided by its standard error. Simple, but unreliable when an estimate is very large.', '推定値を標準誤差で割って判定します。単純ですが、推定値がとても大きいときは当てになりません。'];

const DEVIANCE = ['How much each row adds to the misfit of the model, with the sign of the difference. The usual choice for finding rows that fit badly.', 'その行が、モデルの当てはまりの悪さにどれだけ関わるかを、差の符号を付けて示します。当てはまりの悪い行を探すときの標準です。'];
const WORKING = ['Used inside the calculation of the fit. Seldom needed for checking a model.', '当てはめの計算の中で使う残差です。モデルの確認に使うことはあまりありません。'];
const DFBETA = ['How much each coefficient would change if the row were left out, in the units of the coefficient.', 'その行を除くと各係数がどれだけ変わるかを、係数の単位で示します。'];
const DFBETAS = ['The same change divided by the standard error, so that the coefficients can be compared with one another.', '同じ変化を標準誤差で割ったものです。係数どうしで大きさを比べられます。'];
const SCALE_KNOWN = ['0, which means not known.', '0 (分かっていない、という意味です)。'];

export default [
  // Means: t tests, z test
  { of: ['tTest.mu', 'zTest.mu'], what: ['The value the result is tested against: a mean for one sample, or the difference first minus second for two.', '検定で比べる相手の値です。標本が 1 つなら平均、2 つなら「1 つ目 − 2 つ目」の差を入れます。'], tip: ['0 for two samples: is there any difference at all?', '2 つの標本なら 0 (差があるかどうかの検定)。'] },
  { of: on('sigmaX', 'zTest'), what: ['The standard deviation of the first population, known from outside these data. Do not enter the one calculated from the sample: use the t test then.', '1 つ目の母集団の標準偏差です。このデータ以外から分かっている値を入れます。標本から計算した値しかないときは、t 検定を使います。'] },
  { of: on('sigmaY', 'zTest'), what: ['The standard deviation of the second population, known from outside these data. Needed only with a second sample.', '2 つ目の母集団の標準偏差です。このデータ以外から分かっている値を入れます。2 つ目の標本があるときだけ必要です。'] },
  { of: on('varEqual', 'tTest tTOST bootTTOST tost'), what: ['Assumes that both groups spread equally (Student’s t test). Off: Welch’s method, which also works when the spreads differ. No effect on paired samples or a single sample.', '2 群のばらつき (分散) が等しいと仮定します (Student の t 検定)。オフなら、ばらつきが違っていても使える Welch の方法です。対応のある標本や 1 つの標本では、変えても結果は同じです。'], tip: OFF },
  { of: ['logTOST.varEqual'], what: ['Assumes that the logs of the values spread equally in both groups. Off: Welch’s method, which also works when the spreads differ. No effect on paired samples.', '値の対数のばらつきが、2 群で等しいと仮定します。オフなら、ばらつきが違っていても使える Welch の方法です。対応のある標本では、変えても結果は同じです。'], tip: OFF },
  { of: ['onewayTest.varEqual'], what: ['Assumes that all groups spread equally (the classical analysis of variance). Off: Welch’s analysis of variance, which also works when the spreads differ.', 'すべての群のばらつき (分散) が等しいと仮定します (古典的な分散分析)。オフなら、ばらつきが違っていても使える Welch の分散分析です。'], tip: ['off. There is no need to test the variances first.', 'オフ。先に等分散の検定をする必要はありません。'] },
  { of: on('paired', 'tTest tTOST bootTTOST tost'), what: ['Turn it on when the two values of a row come from the same person or a matched pair. The differences first minus second are then tested.', '同じ行の 2 つの値が、同じ人 (または 1 対 1 で組にした相手) のものならオンにします。「1 つ目 − 2 つ目」の差を検定します。'] },
  { of: on('paired', 'wilcoxTest wilcoxTOST'), what: ['Turn it on when the two values of a row come from the same person or a matched pair. The differences first minus second are then ranked (Wilcoxon signed-rank test).', '同じ行の 2 つの値が、同じ人 (または 1 対 1 で組にした相手) のものならオンにします。「1 つ目 − 2 つ目」の差に順位を付けて検定します (Wilcoxon の符号付き順位検定)。'] },
  { of: ['logTOST.paired'], what: ['Turn it on when the two values of a row come from the same person or a matched pair. The ratios first ÷ second are then tested.', '同じ行の 2 つの値が、同じ人 (または 1 対 1 で組にした相手) のものならオンにします。「1 つ目 ÷ 2 つ目」の比を検定します。'] },
  { of: ['pairwiseTTest.paired', 'pairwiseWilcoxTest.paired'], what: ['For the same people measured in every group. The first value of one group is paired with the first of the other, and so on, so all groups need the same people in the same order.', '同じ人をすべての群で測ったときに使います。ある群の 1 番目の値を、別の群の 1 番目の値と組にします。どの群にも、同じ人が同じ順で並んでいる必要があります。'] },
  { of: ['pairwiseTTest.poolSd'], what: ['Works out one standard deviation from all groups together and uses it for every pair. Good for small groups that spread equally. This is the method used unless you change it: turn it off when you have no reason to think that the spreads are equal. It is not for paired tests, where it must stay off.', '全部の群をまとめて 1 つの標準偏差を求め、どの組にも使います。ばらつきが等しい、人数の少ない群に向きます。変えなければ、この方法で計算します。ばらつきが等しいと考える根拠がないときは、オフにしてください。対応のある検定では使わないので、オンにしないでください。'] },
  { of: on('pAdjustMethod', 'pairwiseTTest pairwiseWilcoxTest kwAllPairsDunnTest kwAllPairsConoverTest frdAllPairsConoverTest'), what: ADJUST, tip: LEAVE },
  { of: ['pAdjust.method'], what: ['The more tests there are, the more often one is significant by chance. This makes the p-values larger to allow for it.', '検定の数が多いほど、偶然に有意になるものが増えます。それを防ぐために p 値を大きくする方法です。'], tip: ['Holm.', 'Holm。'] },
  { of: ['pAdjust.n'], what: ['How many tests were made in all. Enter it when some of them are not in the list, for example 10 tests of which only 3 p-values are given. It cannot be smaller than the number of p-values.', '行った検定の全部の数です。10 個の検定のうち 3 個の p 値だけを入れるときのように、一覧にないものがあるときに入れます。p 値の個数より小さくはできません。'], tip: ['leave it empty: the p-values given are counted.', '空欄のまま。入れた p 値の個数を数えます。'] },

  // Ranks
  { of: ['wilcoxTest.confInt'], what: ['Adds how far apart the groups are: the median of all differences between a value of the first group and one of the second, with its interval. For pairs or one sample, a typical value of the differences or of the sample.', '2 群がどのくらい離れているかを出します。1 番目の群と 2 番目の群の値の差をすべての組み合わせで求め、その中央値と信頼区間を示します。対応のあるデータや 1 つの標本では、差や値の代表値です。'], tip: ['turn it on; a p-value alone does not say how large the difference is.', 'オンにしてください。p 値だけでは、差の大きさが分かりません。'] },
  { of: ['wilcoxTest.mu'], what: ['The value the result is tested against: the shift first minus second for two samples or pairs, or the centre of the values for one sample.', '検定で比べる相手の値です。2 つの標本や対応のあるデータなら「1 つ目 − 2 つ目」のずれ、1 つの標本なら値の中心です。'], tip: ZERO },
  { of: ['pairwiseWilcoxTest.mu'], what: ['The shift that every pair is tested against: the later group minus the earlier one, in the order of the groups.', 'どの組についても、検定で比べる相手のずれです。群の並びで「後の群 − 前の群」の値を入れます。'], tip: ZERO },
  {
    of: ['wilcoxTest.exact'],
    what: ['Whether the p-value is calculated exactly or from an approximation that is good for large groups.', 'p 値を正確に計算するか、人数が多いときに合う近似で求めるかです。'],
    choices: {
      true: ['Always exact. With large groups and many equal values it may stop because it would take too long.', 'いつも正確に計算します。人数が多く、同じ値も多いと、時間がかかりすぎるため止まることがあります。'],
      false: ['Fast. Rough when the groups are small.', '速く計算できます。人数が少ないと大まかな値になります。'],
      null: ['Exact with fewer than 50 values in each group, otherwise the approximation.', 'どの群も 50 件未満なら正確に計算し、それ以外は近似にします。'],
    },
    tip: ['keep “Automatic”.', '「自動」のままにしてください。'],
  },
  { of: ['pairwiseWilcoxTest.exact'], what: ['Whether the p-values are calculated exactly or from an approximation. Left empty, each pair is exact when both groups have fewer than 50 values.', 'p 値を正確に計算するか、近似で求めるかです。空欄なら、どちらの群も 50 件未満の組は正確に計算し、それ以外は近似にします。'], tip: EMPTY },
  { of: ['wilcoxTest.correct'], what: ['Refines the approximate p-value; no effect where it is calculated exactly. Left empty, the continuity correction is used. 1, 2 or 3 adds that many extra terms, which only work when no two values are equal.', '近似で求める p 値を、より正確な値に近づけるための調整です。p 値を正確に計算するときは関係ありません。空欄なら「連続性の補正」です。1、2、3 を入れると、その数だけ項を足します。項が効くのは、同じ値が 1 つもないときだけです。'], tip: EMPTY },
  { of: ['pairwiseWilcoxTest.correct'], what: ['Refines the approximate p-value. It has no effect where the p-value is calculated exactly.', '近似で求める p 値を、より正確な値に近づけるための調整です。p 値を正確に計算するときは関係ありません。'], tip: ['keep the continuity correction.', '「連続性の補正」のままにしてください。'] },
  { of: on('digitsRank', 'wilcoxTest wilcoxTOST pairwiseWilcoxTest'), what: ['Rounds the values (or the differences) to this many significant digits before they are ranked, so that nearly equal ones count as equal. Left empty, only the tiny errors of computer arithmetic are evened out.', '順位を付ける前に、値 (または差) をこの桁数の有効数字に丸めます。ほとんど同じ値を、同じ値として扱うためです。空欄なら、計算機の計算で生じるごく小さな誤差だけをならします。'], tip: EMPTY },
  { of: ['wilcoxTest.tolRoot'], what: ['How precisely the ends of the interval are searched for in the approximation. Smaller is more precise.', '近似で信頼区間を求めるとき、両端の値をどこまで細かく探すかです。小さいほど正確です。'], tip: LEAVE },
  { of: ['ansariTest.confInt'], what: ['Adds how many times more the first sample spreads than the second, with its interval. 2 means twice the spread.', '1 つ目の標本のばらつきが 2 つ目の何倍かを、信頼区間とともに出します。2 なら 2 倍ばらついています。'], tip: ['turn it on; a p-value alone does not say how large the difference is.', 'オンにしてください。p 値だけでは、差の大きさが分かりません。'] },
  { of: ['ansariTest.exact'], what: ['Calculates the p-value exactly instead of from an approximation. Unless you change it, this is done when both samples have fewer than 50 values and no two are equal. With equal values the approximation is always used.', '近似ではなく、p 値を正確に計算します。変えなければ、どちらの標本も 50 件未満で、同じ値がないときに正確に計算します。同じ値があると、いつも近似になります。'], tip: AUTO },
  { of: ['ksTest.exact'], what: ['Calculates the p-value exactly instead of from an approximation. Unless you change it, this is done for one sample of fewer than 100 different values, and for two samples when their sizes multiplied are below 10000.', '近似ではなく、p 値を正確に計算します。変えなければ、標本が 1 つなら同じ値がなく 100 件未満のとき、2 つなら件数を掛けて 10000 未満のときに、正確に計算します。'], tip: AUTO },
  { of: ['corTest.exact'], what: ['Calculates the p-value exactly instead of from an approximation, for Kendall and Spearman. Unless you change it, this is done with fewer than 50 pairs (Kendall) or up to 1290 (Spearman). With equal values the approximation is always used.', 'Kendall と Spearman の p 値を、近似ではなく正確に計算します。変えなければ、Kendall は 50 組未満、Spearman は 1290 組までなら正確に計算します。同じ値があると、いつも近似になります。'], tip: AUTO },
  { of: ['jonckheereTest.exact'], what: ['Calculates the p-value exactly instead of from an approximation. Unless you change it, this is done with up to 100 values, no two of them equal. Not available with “As in clinfun (R)”.', '近似ではなく、p 値を正確に計算します。変えなければ、全部で 100 件までで、同じ値がないときに正確に計算します。「clinfun (R) と同じ計算」では選べません。'], tip: AUTO },
  {
    of: ['jonckheereTest.variant'],
    what: ['Which R package the calculation follows, for comparing with results from it.', '計算をどの R パッケージに合わせるかです。そのパッケージの結果と比べるときに選びます。'],
    choices: {
      DescTools: ['Lets you choose between the exact calculation and the approximation.', '正確な計算と近似を選べます。'],
      clinfun: ['Gives the same p-value, but without the choice of an exact calculation. Leaves out infinite values.', '同じ p 値になりますが、正確な計算かどうかは選べません。無限大の値は除きます。'],
    },
    tip: ['“As in DescTools (R)”.', '「DescTools (R) と同じ計算」。'],
  },
  {
    of: ['corTest.method'],
    what: ['What kind of relationship the correlation measures.', 'どのような関係の強さを測るかを決めます。'],
    choices: {
      pearson: ['How closely the points follow a straight line. A few extreme values can change it a lot.', '点がどのくらい直線に沿って並ぶかです。極端な値が少しあるだけで、大きく変わります。'],
      kendall: ['Whether one rises when the other does, from comparing the points two by two. Its values are usually smaller than Spearman’s.', '一方が大きいほど他方も大きいかを、点を 2 つずつ比べて求めます。値はふつう Spearman より小さくなります。'],
      spearman: ['The Pearson correlation of the ranks: whether one rises when the other does, also along a curve. For ordered categories and data with extreme values.', '順位で計算した Pearson の相関です。曲線の関係でも、一方が大きいほど他方も大きければ高くなります。順序のある分類や、極端な値のあるデータに向きます。'],
    },
  },
  { of: ['corTest.continuity'], what: ['Adjusts the approximate p-value of Kendall and Spearman slightly, because ranks move in steps. No effect on Pearson or where the p-value is calculated exactly.', '順位が飛び飛びの値であることを考えて、Kendall と Spearman の近似の p 値を少し調整します。Pearson や、p 値を正確に計算するときは関係ありません。'], tip: OFF },
  { of: ['kendallW.correct'], what: ['Allows for equal ratings by the same rater. Without it, W comes out too small when there are such ties.', '同じ評定者が同じ評価を付けたことを考えに入れます。オフだと、同じ評価があるときに W が小さく出ます。'], tip: ON },

  // Variances, distributions, outliers
  { of: ['varTest.ratio'], what: ['The ratio of the variances, first ÷ second, that the data are tested against.', '検定で比べる相手の、分散の比 (1 つ目 ÷ 2 つ目) です。'], tip: ['1: are the variances equal?', '1 (分散が等しいかどうかの検定)。'] },
  {
    of: ['leveneTest.center'],
    what: ['The test compares how far the values lie from the centre of their group. This is what counts as the centre.', 'この検定は、値が群の中心からどのくらい離れているかを比べます。その中心を何にするかを決めます。'],
    choices: {
      median: ['Works for skewed data too (the Brown–Forsythe test).', '偏った分布のデータでも使えます (Brown–Forsythe 検定)。'],
      mean: ['The original Levene test. For symmetric data; with skewed data it finds differences that are not there.', 'もとの Levene 検定です。左右対称のデータに向きます。偏った分布では、ない差を「差がある」としやすくなります。'],
    },
    tip: ['the median.', '中央値。'],
  },
  { of: ['pearsonTest.nClasses'], what: ['Into how many classes the values are sorted before they are compared with the normal distribution. Left empty, the number follows from the sample size: 13 for 100 values. The p-value depends on it.', '値をいくつの区分に分けて、正規分布と比べるかです。空欄なら標本の大きさから決めます (100 件なら 13)。区分の数で p 値が変わります。'], tip: EMPTY },
  { of: ['pearsonTest.adjust'], what: ['Allows for the mean and standard deviation having been estimated from the same data. Off, the p-value is larger, and departures from the normal distribution are missed more easily.', '平均と標準偏差を同じデータから求めたことを考えに入れます。オフにすると p 値が大きくなり、正規分布からのずれを見逃しやすくなります。'], tip: ON },
  { of: ['grubbsTest.opposite'], what: ['The test looks at the value farthest from the mean. On: the value at the other end instead, for example the smallest when the largest is farther away.', 'ふつうは、平均から最も遠い値を調べます。オンにすると反対側の端の値を調べます。最大値の方が遠いときは、最小値です。'], tip: OFF },
  { of: ['grubbsTest.twoSided'], what: ['Doubles the p-value, because the outlier could have been at either end. Off is right only when it was decided beforehand which end to test.', '外れ値がどちらの端にあってもよかったことを考えて、p 値を 2 倍にします。オフでよいのは、どちらの端を調べるかを前もって決めてあったときだけです。'], tip: ON },
  { of: on('n', 'pgrubbs qgrubbs'), what: ['How many values the sample has, with the suspected outlier included.', '標本に値がいくつあるかです。外れ値と疑う値も数えます。'] },
  { of: on('type', 'pgrubbs qgrubbs'), what: ['Which form of the Grubbs test. Only 10, the test for a single outlier, is available.', 'Grubbs 検定の種類です。使えるのは 10 (外れ値 1 つの検定) だけです。'], tip: LEAVE },
  { of: ['qgrubbs.p'], what: ['The probability of a statistic of this size or less when there is no outlier. 0.95 gives the critical value of the one-sided test at 5%.', '外れ値がないとき、統計量がこの値以下になる確率です。0.95 なら、有意水準 5% の片側検定の限界値が出ます。'], tip: ['0.95, for the one-sided test at 5%.', '0.95 (有意水準 5% の片側検定)。'] },
  { of: ['poissonTest.x'], what: ['How many events were counted. Two numbers such as 30, 18 compare two groups.', '数えた出来事の件数です。30, 18 のように 2 つ入れると、2 群を比べます。'] },
  { of: ['poissonTest.T'], what: ['How long, or how many person-years, were observed for the events. For two groups one number each, such as 1000, 800. The rate is the events divided by this.', '出来事を数えた時間の長さや人年です。2 群なら、1000, 800 のように 1 つずつ入れます。件数をこれで割ったものが発生率です。'] },
  { of: ['poissonTest.r'], what: ['The value the result is tested against: a rate per unit of the time base, or for two groups the rate ratio first ÷ second.', '検定で比べる相手の値です。1 群なら「時間基準」の 1 単位あたりの発生率、2 群なら発生率の比 (1 つ目 ÷ 2 つ目) です。'], tip: ['1 for two groups: are the rates equal?', '2 群なら 1 (発生率が等しいかどうかの検定)。'] },

  // Comparisons after a test of all groups
  { of: ['dunnTest.altp'], what: ['Gives two-sided p-values, twice the one-sided ones. Off, a p-value has to be compared with 0.025, not 0.05.', '両側の p 値 (片側の 2 倍) を出します。オフのときは片側の p 値なので、0.05 ではなく 0.025 と比べます。'], tip: ON },
  {
    of: ['dunnTest.method'], what: ADJUST,
    choices: {
      holm: HOLM, hochberg: HOCHBERG, bonferroni: BONFERRONI, none: UNADJUSTED,
      sidak: ['Hardly less strict than Bonferroni. Exact when the comparisons are independent.', 'Bonferroni よりわずかに緩い方法です。比較どうしが独立なら正確です。'],
      hs: ['Holm’s steps with the Šidák formula. Slightly smaller p-values than Holm.', 'Holm の手順に Šidák の式を使います。p 値は Holm よりわずかに小さくなります。'],
      bh: BH, by: BY,
    },
    tip: ['Holm.', 'Holm。'],
  },
  {
    of: ['kwManyOneDunnTest.pAdjustMethod', 'kwManyOneConoverTest.pAdjustMethod'], what: ['Every group is compared with the control. The more groups there are, the more often a difference appears by chance. This makes the p-values larger to allow for it.', 'それぞれの群を対照群と比べます。群が多いほど、偶然の差を「差がある」としやすくなります。それを防ぐために p 値を大きくする方法です。'],
    choices: {
      'single-step': ['Judges all comparisons with the control together, as Dunnett’s method does. Made for this purpose.', 'Dunnett 法と同じ考え方で、対照群との比較をまとめて判定します。この目的のための方法です。'],
      holm: HOLM, hochberg: HOCHBERG, hommel: HOMMEL, bonferroni: BONFERRONI, BH, BY, none: UNADJUSTED,
    },
    tip: ['all comparisons at once.', '「すべての比較を一度に扱う」。'],
  },
  {
    of: ['kwAllPairsNemenyiTest.dist'], what: ['The distribution the p-values are taken from.', 'p 値を求めるのに使う分布です。'],
    choices: {
      Tukey: ['The usual version. It does not correct for equal values.', 'ふつうの方法です。同じ値があっても、その補正はしません。'],
      Chisquare: ['Corrects for equal values, and gives somewhat larger p-values.', '同じ値があることを補正します。p 値は大きめになります。'],
    },
    tip: ['keep the studentized range; choose the chi-squared version when many values are equal.', '「スチューデント化された範囲」のままにします。同じ値が多いときは、カイ二乗にしてください。'],
  },
  { of: ['tamhaneT2Test.welch'], what: ['Allows for groups that spread differently when the p-values are worked out (T2). Off, a simpler count is used (T2′), and the p-values are usually too small when the spreads differ.', 'p 値を求めるときに、群によってばらつきが違うことを考えに入れます (T2)。オフだと簡単な数え方になり (T2′)、ばらつきが違うとき p 値が小さく出がちです。'], tip: ON },
  { of: ['scheffePostHoc.contrasts'], what: ['Your own comparisons of the group means. Left empty, every pair is compared. One row per group in sorted order, one column per comparison, each column adding up to 0: [[1], [-0.5], [-0.5]] compares the first group with the average of the other two.', '群の平均を、自分で決めた組み合わせで比べます。空欄なら、すべての 2 群を比べます。1 行が 1 つの群 (並べ替えた順)、1 列が 1 つの比較で、各列の合計は 0 にします。[[1], [-0.5], [-0.5]] なら、最初の群を残り 2 群の平均と比べます。'], tip: EMPTY },
  {
    of: ['shirleyWilliamsTest.method'], what: ['How it is judged whether a dose differs from the control.', '各用量が対照群と違うかどうかを、どう判定するかを決めます。'],
    choices: {
      'look-up': ['Compares with a table for the 5% level, in the direction chosen beforehand. Gives no p-value. With a two-sided hypothesis, permutation is used instead.', '有意水準 5% の表の値と比べます。前もって決めた向きだけを調べ、p 値は出ません。対立仮説が両側のときは、代わりに並べ替えを使います。'],
      boot: ['Shuffles the data many times and gives p-values. Always two-sided.', 'データを何度も並べ替えて、p 値を求めます。いつも両側の検定です。'],
    },
  },
  { of: ['shirleyWilliamsTest.nperm'], what: ['How often the data are shuffled for the p-values. More makes them steadier but takes longer. Not used with the table of critical values.', 'p 値を求めるために、データを何回並べ替えるかです。多いほど p 値が安定しますが、時間がかかります。棄却限界値の表を使うときは関係ありません。'], tip: ['10000.', '10000。'] },

  // Analysis of variance
  { of: ['aov.contrasts'], what: ['How the categories of a factor are turned into coefficients. The analysis of variance table stays the same.', '因子のカテゴリを、どのような係数で表すかです。分散分析表は変わりません。'], tip: EMPTY },
  { of: ['aov.weights'], what: ['The name of a column that says how much each row counts, for example how many people a mean was calculated from.', '行ごとの重みを入れた列の名前です。たとえば、各行が何人の平均かという人数です。'], tip: EMPTY },
  { of: ['aovEz.type'], what: ['What each effect is adjusted for when the groups differ in size. Type III: for all other effects, interactions included. Type II: for all but the interactions it is part of; finds main effects more easily when there is no interaction. With equal group sizes both agree.', '群の人数が違うとき、各効果を何で調整するかです。タイプ III は、交互作用も含むほかのすべての効果で調整します。タイプ II は、その効果を含む交互作用では調整せず、交互作用がなければ主効果を見つけやすくなります。人数が同じなら、どちらも同じです。'], tip: ['Type III, the usual one for this design.', 'タイプ III。この計画でよく使われます。'] },
  { of: ['Anova.type'], what: ['What each effect is adjusted for. Type II: for all others except the interactions it is part of. Type III: for all others, interactions included; its main effects are only meaningful when the model was fitted with contrasts that add up to 0. Without interactions both agree.', '各効果を何で調整するかです。タイプ II は、その効果を含む交互作用を除く、ほかのすべてで調整します。タイプ III は交互作用も含めて調整しますが、合計が 0 になる対比で当てはめたモデルでないと、主効果に意味がありません。交互作用がなければ、どちらも同じです。'], tip: ['Type II.', 'タイプ II。'] },
  {
    of: ['aovEz.correction'], what: ['With three or more repeated measurements, p-values come out too small when the differences between the times do not all spread equally (no sphericity). This corrects for it.', '繰り返しの測定が 3 回以上あり、時点どうしの差のばらつきがそろっていない (球面性がない) と、p 値が小さく出すぎます。それを補正します。'],
    choices: {
      none: ['Only when sphericity can be taken for granted. No difference with two repeated measurements.', '球面性があるといえるときだけ使います。繰り返しが 2 回なら、補正しても同じです。'],
      GG: ['The careful choice, and the most common one.', '慎重な補正で、最もよく使われます。'],
      HF: ['Corrects less, so differences are found a little more easily.', '補正が弱めなので、差を少し見つけやすくなります。'],
    },
    tip: ['Greenhouse–Geisser.', 'Greenhouse–Geisser。'],
  },
  {
    of: ['aovEz.es'], what: ['The effect size shown in the table: a share of the variation explained by each effect.', '表に出す効果量です。それぞれの効果が、ばらつきのどのくらいを説明するかを表します。'],
    choices: {
      ges: ['Can be compared between studies whether the same or different people were measured under each condition.', '各条件を同じ人で測った研究と、違う人で測った研究の間でも比べられます。'],
      pes: ['Leaves out the variation due to the other effects, and in repeated measurements that between people. Usually larger; much used in psychology.', 'ほかの効果によるばらつきと、繰り返し測定では人による違いも除いて計算します。値は大きくなりやすく、心理学でよく使われます。'],
    },
    tip: ['generalized η².', '一般化 η²。'],
  },

  // Semiparametric one-way layout
  { of: ['free1way.mu'], what: ['The shift of the groups that the data are tested against, on the scale of the link. The estimates are shown minus this value. With several groups, one number for each group after the first.', '検定で比べる相手の、群のずれです (リンクの尺度)。推定値は、この値を引いて表示されます。群が 3 つ以上なら、2 番目からの群ごとに 1 つずつ入れることもできます。'], tip: ZERO },
  { of: ['free1way.exact'], what: ['Works out the p-value of the permutation test from all possible arrangements. Only for two groups without blocks and without censored times. For small samples.', '並べ替え検定の p 値を、ありうるすべての並べ方から求めます。2 群で、ブロックも打ち切りもないときだけ使えます。人数の少ないデータに向きます。'] },
  { of: ['free1way.B'], what: ['How often the data are shuffled for the p-value of the permutation test. 0 uses an approximation that is good for large groups. For small groups enter 10000, for example.', '並べ替え検定の p 値を求めるために、データを何回並べ替えるかです。0 なら、人数が多いときに合う近似を使います。人数が少ないときは、10000 などを入れます。'] },
  { of: ['free1way.nbins'], what: ['Sorts the values into this many classes plus one, of about equal size, which speeds up large data at the cost of some detail. 0 or empty uses the values as they are.', '値を、ほぼ同じ人数の「この数 + 1」個の区分にまとめます。データが多いときに速くなりますが、細かい情報は失われます。0 か空欄なら、値をそのまま使います。'], tip: EMPTY },
  { of: ['free1way.MPL_Jeffreys'], what: ['Pulls the estimates towards 0 a little, so that they stay finite even when the groups do not overlap at all. Enter the strength, such as 1; empty means none. Only the Wald test is available then.', '推定値を少し 0 に近づけます。群の値がまったく重ならないときも、推定値が無限大になりません。1 のように強さを入れます。空欄なら使いません。使うと、検定は Wald 検定だけになります。'], tip: EMPTY },
  {
    of: ['free1waySummary.test'], what: ['Which test of the difference between the groups is added. Left unchanged, only the table of the shifts is shown.', '群の差を調べる検定を、どれか 1 つ加えます。変えなければ、ずれの表だけが出ます。'],
    choices: { LRT, Rao: RAO, Permutation: ['Judged by shuffling the group labels. With the logit link it is the Wilcoxon or Kruskal–Wallis test.', '群の割り当てを並べ替えて判定します。リンクがロジットなら、Wilcoxon 検定や Kruskal–Wallis 検定と同じです。'], Wald: WALD },
  },
  {
    of: ['free1wayConfint.test'], what: ['Which test the interval is the counterpart of. Choose the one whose p-value you report, so that the two agree.', 'どの検定に対応する区間にするかです。報告する p 値と同じ検定を選ぶと、結論が一致します。'],
    choices: { LRT, Rao: RAO, Permutation: ['Agrees with the Wilcoxon test when the link is the logit. Only for two groups.', 'リンクがロジットなら、Wilcoxon 検定と結論が一致します。2 群のときだけ使えます。'], Wald: ['The estimate plus and minus a margin. The only one available with the Jeffreys penalty.', '推定値に一定の幅を足し引きした区間です。Jeffreys の罰則を使ったときは、これだけが使えます。'] },
  },
  {
    of: ['free1wayConfint.what'], what: ['In which form the difference between the groups is given.', '群の差を、どの形で示すかを決めます。'],
    choices: {
      shift: ['The estimate itself, on the scale of the link. With the logit link, exp(shift) is an odds ratio.', 'リンクの尺度の推定値そのものです。リンクがロジットなら、exp(ずれ) がオッズ比です。'],
      PI: ['The chance that a value of the second group exceeds one of the first. At 0.5 neither tends to be larger.', '2 番目の群の値が、最初の群の値より大きい確率です。0.5 なら、どちらかが大きいという傾向はありません。'],
      OVL: ['How much the two distributions overlap: 1 for identical groups, 0 for groups fully apart.', '2 つの分布がどのくらい重なるかです。1 ならまったく同じ、0 なら完全に離れています。'],
    },
  },
  { of: ['rfree1way.n'], what: ['How many values are made for the control group in the first block. The other groups and blocks follow from the size ratios.', '最初のブロックの対照群で、いくつの値を作るかです。ほかの群とブロックの数は、大きさの比で決まります。'] },
  { of: ['rfree1way.delta'], what: ['How far each group is shifted from the control group, on the scale of the link: one number for each group after the first. Above 0 gives larger values. 1, 2 makes three groups.', 'それぞれの群が、対照群からどれだけずれているかです (リンクの尺度)。2 番目からの群ごとに 1 つずつ入れます。0 より大きいと、値が大きい方へずれます。1, 2 と入れると 3 群になります。'] },
  { of: ['rfree1way.allocRatio'], what: ['How large each further group is compared with the control group. 2 makes it twice as large. One number for all, or one for each group.', 'ほかの群の人数が、対照群の何倍かです。2 なら 2 倍です。全部に共通の 1 つか、群ごとに 1 つずつ入れます。'], tip: ['1, equal sizes.', '1 (同じ人数)。'] },
  { of: ['rfree1way.blocks'], what: ['How many blocks the data have, such as hospitals or age groups. All groups appear in each block.', '施設や年齢層のようなブロックを、いくつ作るかです。どのブロックにも、すべての群が入ります。'] },
  { of: ['rfree1way.strataRatio'], what: ['How large each further block is compared with the first. 2 makes it twice as large. One number for all, or one for each block.', '2 番目からのブロックの大きさが、最初のブロックの何倍かです。2 なら 2 倍です。全部に共通の 1 つか、ブロックごとに 1 つずつ入れます。'], tip: ['1, equal sizes.', '1 (同じ大きさ)。'] },
  { of: ['rfree1way.prob'], what: ['For an outcome of ordered categories: the share of each category in the control group, such as 0.2, 0.3, 0.5. Left empty, the outcome is a continuous number.', '結果が順序のある分類のとき、対照群での各分類の割合を 0.2, 0.3, 0.5 のように入れます。空欄なら、結果は連続する数値になります。'] },

  // Equivalence
  { of: on('alpha', 'tTOST bootTTOST logTOST wilcoxTOST'), what: ['The largest acceptable chance of a wrong conclusion in each of the two one-sided tests. The intervals follow from it: 0.05 gives 90% intervals.', '2 つの片側検定のそれぞれで、誤った結論を出す確率の上限です。区間の広さもこれで決まり、0.05 なら 90% 信頼区間になります。'], tip: ['0.05.', '0.05。'] },
  { of: ['tost.epsilon'], what: ['The largest difference of the means, in either direction, that would still be unimportant in practice, in the units of the data. The narrower it is, the harder it is to show equivalence.', '「この程度の平均の差なら、実際上は同じとみなせる」という差の上限です。データの単位で入れ、プラスとマイナスの両側に使います。狭いほど、同等とは示しにくくなります。'], tip: ['decide it before seeing the data, from what matters in practice. Do not keep 1 without a reason.', 'データを見る前に、実際上の意味から決めます。理由なく 1 のままにしないでください。'] },
  { of: on('eqb', 'tTOST bootTTOST'), what: ['The range of differences that would still be unimportant in practice. One number such as 5 means −5 to 5; two numbers such as -3, 5 give both ends. “Bounds units” or “Bound units” says what they are measured in.', '「この範囲の差なら、実際上は同じとみなせる」という範囲です。5 のように 1 つ入れると −5 から 5、-3, 5 のように 2 つ入れると両端になります。何の単位かは「限界の単位」で決めます。'], tip: ['decide it before seeing the data.', 'データを見る前に決めます。'] },
  { of: ['wilcoxTOST.eqb'], what: ['The range of shifts that would still be unimportant in practice, in the units of the data. One number such as 5 means −5 to 5; two numbers such as -3, 5 give both ends.', '「この範囲のずれなら、実際上は同じとみなせる」という範囲を、データの単位で入れます。5 のように 1 つ入れると −5 から 5、-3, 5 のように 2 つ入れると両端になります。'], tip: ['decide it before seeing the data.', 'データを見る前に決めます。'] },
  { of: ['logTOST.eqb'], what: ['The range of ratios, first ÷ second, that would still count as the same. One number such as 1.25 means 0.8 to 1.25; two numbers such as 0.9, 1.1 give both ends.', '「この範囲の比 (1 つ目 ÷ 2 つ目) なら、同じとみなせる」という範囲です。1.25 のように 1 つ入れると 0.8 から 1.25、0.9, 1.1 のように 2 つ入れると両端になります。'], tip: ['1.25, the usual limit for the bioequivalence of drugs.', '1.25。薬の生物学的同等性で使われる限界です。'] },
  { of: on('lowEqbound', 'tTOST bootTTOST wilcoxTOST'), what: ['The lower end of the range that counts as equivalent. Another way to enter the range: fill in both ends, and leave the field with the range as a whole empty, because that one is used first.', '同じとみなせる範囲の下の端です。範囲を入れるもう 1 つの方法で、上限と両方を入れます。「同等性の限界」に値があるとそちらを使うので、そこは空欄にします。'] },
  { of: on('highEqbound', 'tTOST bootTTOST wilcoxTOST'), what: ['The upper end of the range that counts as equivalent. Another way to enter the range: fill in both ends, and leave the field with the range as a whole empty, because that one is used first.', '同じとみなせる範囲の上の端です。範囲を入れるもう 1 つの方法で、下限と両方を入れます。「同等性の限界」に値があるとそちらを使うので、そこは空欄にします。'] },
  {
    of: on('eqboundType', 'tTOST bootTTOST'), what: ['What the equivalence bounds are measured in.', '同等性の限界を、何の単位で入れるかを決めます。'],
    choices: {
      raw: ['The bounds are differences as measured, such as 5 mmHg.', '5 mmHg のように、測った値の単位の差で入れます。'],
      SMD: ['0.5 means half a standard deviation. That standard deviation comes from the same data, so the bounds shift by chance and the test is not quite right.', '0.5 なら標準偏差の半分です。その標準偏差は同じデータから求めるので、限界が偶然に左右され、検定はやや不正確になります。'],
    },
    tip: ['the units of the data.', 'データの単位。'],
  },
  {
    of: on('hypothesis', 'tTOST bootTTOST logTOST wilcoxTOST'), what: ['What the test tries to show.', '何を示そうとする検定かを決めます。'],
    choices: {
      EQU: ['Whether the effect is too small to matter. The smaller the p-value, the less compatible the data are with an effect at or beyond the bounds.', '効果が、意味があるほど大きくないかを調べます。p 値が小さいほど、「効果が限界以上に大きい」という仮定とデータが合いにくくなります。'],
      MET: ['Whether the effect is beyond the bounds, on one side or the other, and not just different from 0. The smaller the p-value, the less compatible the data are with an effect within the bounds.', '効果が 0 でないだけでなく、どちらかの限界を超えて大きいかを調べます。p 値が小さいほど、「効果が限界の内側にある」という仮定とデータが合いにくくなります。'],
    },
  },
  { of: on('mu', 'tTOST bootTTOST'), what: ['A value subtracted from the difference first minus second (or from the mean of one sample) before everything else. The ordinary two-sided test asks whether the rest is 0, and the bounds are counted from here too.', '「1 つ目 − 2 つ目」の差 (標本が 1 つなら平均) から、はじめに引く値です。ふつうの両側検定は残りが 0 かどうかを調べます。同等性の限界も、この値を中心に数えます。'], tip: ['0; for one sample, the reference value.', '0。標本が 1 つなら、比べたい基準の値。'] },
  { of: ['wilcoxTOST.mu'], what: ['A value subtracted from the shift first minus second (or from the centre of one sample) before everything else. The ordinary two-sided test asks whether the rest is 0, and the bounds are counted from here too.', '「1 つ目 − 2 つ目」のずれ (標本が 1 つなら値の中心) から、はじめに引く値です。ふつうの両側検定は残りが 0 かどうかを調べます。同等性の限界も、この値を中心に数えます。'], tip: ['0; for one sample, the reference value.', '0。標本が 1 つなら、比べたい基準の値。'] },
  { of: ['logTOST.null'], what: ['The ratio, first ÷ second, that the ordinary two-sided test compares with. The test of equivalence does not depend on it.', '一緒に出るふつうの両側検定で、比べる相手の比 (1 つ目 ÷ 2 つ目) です。同等性の検定には影響しません。'], tip: ['1.', '1。'] },
  { of: on('biasCorrection', 'tTOST bootTTOST'), what: ['Makes the standardized difference slightly smaller, because it comes out too large in small samples (Hedges’ g instead of Cohen’s d). The test itself does not change when the bounds are in the units of the data.', '人数が少ないと標準化した差が大きく出るので、少し小さくします (Cohen の d ではなく Hedges の g)。限界がデータの単位なら、検定そのものは変わりません。'], tip: ON },
  { of: on('rmCorrection', 'tTOST bootTTOST'), what: ['For paired samples: expresses the difference in standard deviations of the values instead of those of the differences, so that it can be compared with studies of separate groups. No effect on other samples.', '対応のある標本で、差を「差の標準偏差」ではなく、もとの値の標準偏差で割った大きさに直します。別々の群を比べた研究の値と比べやすくなります。ほかの標本では、変えても同じです。'] },
  {
    of: on('glass', 'tTOST bootTTOST'), what: ['Divides the difference by the standard deviation of one sample only. For when the treatment changes the spread and the other sample is the control. Left unchanged, both samples are used. No effect with a single sample.', '差を、片方の標本だけの標準偏差で割ります。治療によってばらつきも変わるときに、対照群の標準偏差を使うための設定です。変えなければ両方の標本を使います。標本が 1 つなら関係ありません。'],
    choices: { glass1: ['When the first sample is the control.', '1 つ目の標本が対照群のときに選びます。'], glass2: ['When the second sample is the control.', '2 つ目の標本が対照群のときに選びます。'] },
  },
  {
    of: ['tTOST.smdCi'], what: ['How the interval of the standardized difference is calculated. The test does not change.', '標準化した差の信頼区間を、どう計算するかです。検定の結果は変わりません。'],
    choices: {
      nct: ['Follows the distribution of the standardized difference itself. The standard way.', '標準化した差がもつ分布から求めます。標準の方法です。'],
      goulet: ['A variant by these authors, also from a noncentral t distribution.', 'この著者たちによる変形で、やはり非心 t 分布を使います。'],
      t: ['The estimate plus and minus a margin from the t distribution. A rough approximation in small samples.', '推定値に、t 分布で決めた幅を足し引きします。人数が少ないと大まかな値です。'],
      z: ['The same with the normal distribution, and a little narrower. For large samples.', '正規分布で同じように計算し、少し狭くなります。人数が多いとき向けです。'],
    },
    tip: ['the noncentral t.', '非心 t。'],
  },
  { of: ['bootTTOST.R'], what: ['How many times new samples are drawn from the data. More makes the p-values and intervals steadier but takes longer.', 'データから標本を取り直す回数です。多いほど p 値と区間が安定しますが、時間がかかります。'], tip: ['1999; for a paper 9999.', '1999。論文に載せるなら 9999。'] },
  {
    of: ['bootTTOST.bootCi'], what: ['How the interval is read from the repeated samples. The p-values do not change.', '取り直した標本から、区間をどう求めるかです。p 値は変わりません。'],
    choices: {
      stud: ['Allows for the standard error of each new sample. Usually the most accurate for differences of means, and goes with the test.', '取り直した標本ごとの標準誤差を考えに入れます。平均の差ではふつう最も正確で、検定とも合います。'],
      basic: ['Mirrors the spread of the repeated estimates around the estimate from the data.', '取り直した推定値の散らばりを、元の推定値を中心に折り返して使います。'],
      perc: ['Takes the ends directly from the sorted estimates. Easy to explain, but too narrow in small samples.', '取り直した推定値を並べて、両端をそのまま使います。説明しやすい方法ですが、人数が少ないと狭く出がちです。'],
    },
    tip: ['studentized.', 'スチューデント化。'],
  },
  {
    of: ['wilcoxTOST.ses'], what: ['In which form the size of the difference is given. All four say the same thing in other numbers.', '差の大きさを、どの形で示すかを決めます。4 つとも、同じ内容を別の数で表したものです。'],
    choices: {
      rb: ['From −1 to 1. 0 means no difference, above 0 that the first sample tends to be larger.', '−1 から 1 の値です。0 なら差がなく、0 より大きければ 1 つ目の方が大きい傾向です。'],
      odds: ['How many times likelier it is that the first is larger than that the second is. 1 means no difference.', '「1 つ目の方が大きい」ことが、「2 つ目の方が大きい」ことの何倍起こりやすいかです。1 なら差がありません。'],
      logodds: ['The natural log of the odds. 0 means no difference.', 'オッズの自然対数です。0 なら差がありません。'],
      cstat: ['The chance that the first is larger, equal values counted as half. At 0.5 neither tends to be larger. Easy to explain.', '1 つ目の方が大きい確率です (同じ値は半分と数えます)。0.5 なら、どちらかが大きいという傾向はありません。説明しやすい形です。'],
    },
  },

  // Effect sizes
  { of: ['esH.p1'], what: ['The proportion in the first group, from 0 to 1: 0.3 for 30%. The effect size is above 0 when this one is the larger.', '1 つ目の群の割合です。0 から 1 で入れ、30% なら 0.3 です。こちらが大きいと、効果量は 0 より大きくなります。'] },
  { of: ['esH.p2'], what: ['The proportion in the second group, from 0 to 1: 0.3 for 30%.', '2 つ目の群の割合です。0 から 1 で入れ、30% なら 0.3 です。'] },
  { of: ['esW1.p0'], what: ['The share of each category when there is no effect, such as 0.25, 0.25, 0.5. Shares, not counts; together they make 1.', '効果がないときの、各カテゴリの割合です。0.25, 0.25, 0.5 のように入れます。件数ではなく割合で、合計は 1 にします。'] },
  { of: ['esW1.p1'], what: ['The share of each category that you expect or have observed, in the same order as the expected ones. Shares, not counts; together they make 1.', '予想する (または実際に観測した) 各カテゴリの割合です。「期待確率」と同じ順に入れます。件数ではなく割合で、合計は 1 にします。'] },
  { of: ['esW2.p'], what: ['The table as shares of all people, row by row: [[0.2, 0.3], [0.4, 0.1]]. Shares, not counts; the whole table makes 1.', '表の各セルの人数を、全体に対する割合で、行ごとに入れます。例: [[0.2, 0.3], [0.4, 0.1]]。件数ではなく割合で、表全体の合計は 1 にします。'] },
  {
    of: ['cohenES.test'], what: ['For which analysis the rule-of-thumb effect size is looked up. Each has its own scale.', 'どの分析のための、効果量の目安を調べるかです。分析ごとに尺度が違います。'],
    choices: {
      p: ['Cohen’s h, for comparing proportions: 0.2, 0.5, 0.8.', '割合を比べるときの Cohen の h です。小・中・大は 0.2、0.5、0.8 です。'],
      t: ['Cohen’s d, the difference in standard deviations: 0.2, 0.5, 0.8.', '平均の差が標準偏差の何倍かを表す Cohen の d です。小・中・大は 0.2、0.5、0.8 です。'],
      r: ['The correlation coefficient: 0.1, 0.3, 0.5.', '相関係数です。小・中・大は 0.1、0.3、0.5 です。'],
      anov: ['Cohen’s f, for three or more means: 0.1, 0.25, 0.4.', '3 つ以上の平均を比べるときの Cohen の f です。小・中・大は 0.1、0.25、0.4 です。'],
      chisq: ['Cohen’s w, for tables of counts: 0.1, 0.3, 0.5.', '件数の表に使う Cohen の w です。小・中・大は 0.1、0.3、0.5 です。'],
      f2: ['Cohen’s f², for the share of variation explained: 0.02, 0.15, 0.35.', '説明できるばらつきの大きさを表す Cohen の f² です。小・中・大は 0.02、0.15、0.35 です。'],
    },
  },
  {
    of: ['cohenES.size'], what: ['Which of Cohen’s three rough sizes is looked up. They are only rough guides; a value from earlier studies is better.', 'Cohen が示した 3 段階の目安の、どれを調べるかです。大まかな目安なので、先行研究の値があればその方がよいものです。'],
    choices: { small: ['A difference that is hard to notice in everyday life.', 'ふだんの生活では気づきにくい程度の差です。'], medium: ['A difference that a careful observer notices.', '注意して見れば気づく程度の差です。'], large: ['A difference that is obvious at a glance.', 'ひと目で分かる程度の差です。'] },
  },

  // Survival curves
  { of: ['survfit.confInt', 'survfitCoxph.confInt'], what: CONFIDENCE, tip: ['0.95.', '0.95。'] },
  { of: ['survfit.confType', 'survfitCoxph.confType'], what: ['The scale on which the interval of the curve is calculated. The curve itself does not change.', '曲線の信頼区間を、どの尺度で計算するかです。曲線そのものは変わりません。'], tip: ['keep “Log”.', '「対数」のままにしてください。'] },
  { of: ['survfit.ctype'], what: ['How the cumulative hazard is calculated when several events share a time: Nelson–Aalen counts them together, Fleming–Harrington as if one came just after another. Without such ties both give the same.', '同じ時刻に複数のイベントがあるときの、累積ハザードの計算方法です。Nelson–Aalen はまとめて数え、Fleming–Harrington は 1 つずつ続けて起きたものとして数えます。同じ時刻のものがなければ、どちらも同じです。'], tip: LEAVE },
  { of: ['survfit.stype'], what: ['How the survival probability is estimated. Kaplan–Meier is the standard in medical papers. From the cumulative hazard it comes out slightly higher, mostly when few people remain.', '生存確率の推定方法です。医学論文では Kaplan–Meier 法が標準です。累積ハザードから求めると少し高くなり、残りの人数が少ないほど差が出ます。'], tip: ['Kaplan–Meier.', 'カプラン・マイヤー。'] },
  { of: ['survfit.cluster'], what: ['A column that says which rows belong together, such as a matched pair or a clinic. The standard errors and intervals then allow for rows of one cluster being alike; the curves do not change. In pairs with one member in each group, nothing changes.', 'どの行が同じまとまり (マッチングの組や施設など) に入るかを表す列です。同じまとまりの行が似ていることを、標準誤差と信頼区間に反映します。曲線は変わりません。1 対 1 の組で、群ごとに 1 人ずつのときは、何も変わりません。'], tip: ['the pair or the clinic, if the rows were sampled that way. Otherwise leave it empty.', '組や施設ごとに集めたデータなら、その列。そうでなければ空欄のまま。'] },
  { of: ['survfit.robust'], what: ['Calculates standard errors that are right for weights that are not counts of people, such as inverse probability weights. Unless you change it, this is done when some weight is not a whole number.', '重みが人数を表さないとき (逆確率重みなど) にも正しい、標準誤差を使います。変えなければ、整数でない重みがあるときに使います。'], tip: AUTO },
  {
    of: ['survfit.rmean'], what: ['Up to which time the mean survival time is calculated: a number in the units of the time column, or one of the choices. The mean depends on this limit, so report it.', '平均生存時間を、どの時点まで計算するかです。時間の列と同じ単位の数を入れるか、下から選びます。平均はこの上限で変わるので、一緒に報告します。'],
    choices: {
      none: ['Leaves the mean out. The median is still given.', '平均を出しません。中央値は出ます。'],
      common: ['The longest time in the data, the same for every group, so the groups can be compared.', 'データで最も長い時間まで計算します。どの群も同じ上限なので、群を比べられます。'],
      individual: ['The longest time of each group. The groups cannot be compared directly.', '群ごとに、その群で最も長い時間まで計算します。群どうしを直接は比べられません。'],
    },
  },
  { of: ['survfit.scale', 'survfitCoxph.scale'], what: ['The times in the results are divided by this number. With days in the data, 365.25 gives years. Times that you enter stay in the units of the data.', '結果の時間を、この数で割ります。データが日なら、365.25 で年になります。自分で入れる時点は、データの単位のままです。'], tip: ['1.', '1。'] },
  { of: ['survfit.times', 'survfitCoxph.times'], what: ['Times at which to read the curves, in the units of the time column. Left empty, every time in the data is used.', '曲線の値を読み取る時点です。時間の列と同じ単位で入れます。空なら、データにあるすべての時点を使います。'] },
  { of: ['survdiff.rho'], what: ['How much weight the test gives to early events. 0 counts all alike (log-rank test); above 0 gives more to early differences, and 1 is the Peto–Peto form of the Wilcoxon test. Decide it before seeing the data.', '群の差の検定で、早い時期のイベントをどのくらい重くみるかです。0 はどの時期も同じ (ログランク検定)、0 より大きいと早い時期の差を重くみます。1 は Peto–Peto 型の Wilcoxon 検定です。データを見る前に決めます。'], tip: ZERO },
  { of: ['rmst2.tau'], what: ['The mean survival time is calculated from the start up to this time, in the units of the time column. Left empty, the latest time that both groups allow is used; a later one is not accepted.', '平均生存時間を、開始からどの時点まで計算するかです。時間の列と同じ単位で入れます。空欄なら、両群のデータで計算できる最も遅い時点を使います。それより遅い時点は入れられません。'], tip: ['a time that matters clinically, such as 5 years, decided before seeing the data.', '5 年など臨床的に意味のある時点を、データを見る前に決めて入れます。'] },
  { of: ['rmst2.covariateNames'], what: ['Names for the covariates in the result table, separated by commas, in the order of the columns. Only the labels change.', '結果の表に出す共変量の名前です。列の順に、コンマで区切って入れます。変わるのは表示だけです。'] },

  // Splitting survival data
  { of: ['survSplit.cut'], what: ['The times at which the follow-up of each person is cut into pieces, such as 12, 24. A person followed for 30 then gets three rows. For effects that change over time.', '1 人の追跡期間を切り分ける時点です。12, 24 なら、30 まで追跡した人は 3 行に分かれます。時間とともに変わる効果を調べる準備に使います。'] },
  { of: ['survSplit.start'], what: ['The name of the new column with the start of each piece. If the data already have a start column, that one is updated unless you enter another name.', '切り分けた期間の開始時刻を入れる、新しい列の名前です。開始時刻の列がもともとあるデータでは、別の名前を入れない限り、その列を書き換えます。'], tip: LEAVE },
  { of: ['survSplit.end'], what: ['The name of a new column for the end of each piece. Left empty, the time column itself is changed to hold it.', '切り分けた期間の終わりの時刻を、新しい列に入れるときの名前です。空欄なら、時間の列そのものを書き換えます。'], tip: EMPTY },
  { of: ['survSplit.event'], what: ['The name of a new column that says whether a piece ended with the event. Left empty, the status column itself is changed. Only the last piece of a person can have the event.', '切り分けた期間がイベントで終わったかどうかを、新しい列に入れるときの名前です。空欄なら、イベントの列そのものを書き換えます。イベントが付くのは、その人の最後の期間だけです。'], tip: EMPTY },
  { of: ['survSplit.episode'], what: ['The name of a new column that numbers the periods: 1 before the first cut, 2 between the first and the second, and so on. Useful as a predictor for effects that differ between periods.', '期間の番号を入れる新しい列の名前です。最初の分割時刻より前が 1、最初と 2 番目の間が 2、と続きます。期間によって効果が違うかを調べるときに使います。'] },
  { of: ['survSplit.id'], what: ['The name of a column that says which rows came from the same person. If the data have no such column, one is made with the numbers of the original rows.', 'どの行が同じ人のものかを示す列の名前です。その名前の列がデータになければ、元の行の番号を入れた列を作ります。'], tip: ['enter one; later analyses often need it.', '名前を入れておきます。後の分析で必要になることがよくあります。'] },
  { of: ['survSplit.zero'], what: ['The time at which everyone’s follow-up starts. Used only when the data have no start column.', '全員の追跡が始まる時刻です。開始時刻の列がないデータでだけ使います。'], tip: ZERO },

  // Competing risks
  { of: ['cuminc.cencode', 'crr.cencode'], what: ['The value that means no event had happened when the person was last seen.', '最後に確認した時点で、どのイベントも起きていなかったことを表す値です。'] },
  { of: ['crr.failcode'], what: ['The value in the event column for the event you want to study. All other values except the one for censoring count as competing events.', 'イベントの列で、調べたいイベントを表す値です。打ち切りの値を除くほかの値は、すべて競合するイベントとして扱います。'] },
  { of: ['cuminc.rho'], what: ['How much weight Gray’s test gives to early events. 0 is the standard test; above 0 gives more to early differences.', 'Gray 検定で、早い時期のイベントをどのくらい重くみるかです。0 が標準の検定で、0 より大きいと早い時期の差を重くみます。'], tip: ZERO },
  { of: ['timepoints.times'], what: ['The times for which the cumulative incidence is given, in the units of the time column, such as 12, 24, 60. After the end of a group’s follow-up there is no value.', '累積発生率を示す時点です。時間の列と同じ単位で、12, 24, 60 のように入れます。群の追跡が終わった後の時点には、値が出ません。'] },
  { of: ['crr.gtol'], what: ['How close to the best solution the calculation has to come before it stops. Smaller is more exact; the result usually changes only in the last digits.', '最もよい解にどこまで近づいたら、計算を終えるかです。小さいほど細かく求めます。変わるのは、ふつう結果の最後の桁だけです。'], tip: LEAVE },
  { of: ['crr.variance'], what: ['Calculates the standard errors, intervals and p-values. Off, only the coefficients are given, which is faster with large data.', '標準誤差、信頼区間、p 値を計算します。オフだと係数だけになり、大きなデータでは速くなります。'], tip: ON },
  { of: ['crr.names'], what: ['Names for the coefficients in the result table, separated by commas, in the order of the columns. Only the labels change.', '結果の表に出す係数の名前です。列の順に、コンマで区切って入れます。変わるのは表示だけです。'] },

  // Predictive values at a time
  { of: ['seSpPPVNPV.cutpoint'], what: ['People with a marker value above this count as positive; a value equal to it is negative.', 'マーカーの値がこれより大きい人を陽性とします。ちょうど同じ値は陰性です。'] },
  { of: ['seSpPPVNPV.times'], what: ['The times at which the test is judged, in the units of the time column: does a positive result mean the event by then? Several can be given, such as 12, 24.', '検査の良さを評価する時点です。陽性の人に、その時点までにイベントが起きているかを調べます。時間の列と同じ単位で、12, 24 のようにいくつか入れられます。'] },
  { of: ['seSpPPVNPV.cause'], what: ['The value in the event column for the event the marker should predict. 0 is censoring; every other value is a competing event.', 'イベントの列で、マーカーで予測したいイベントを表す値です。0 は打ち切り、そのほかの値は競合するイベントとして扱います。'], tip: ['1.', '1。'] },
  {
    of: ['seSpPPVNPV.weighting'], what: ['People censored before the time in question leave a gap, which is filled by giving others more weight. This decides how that weight is calculated.', '評価する時点より前に打ち切られた人の分は、ほかの人の重みを増やして補います。その重みをどう計算するかを決めます。'],
    choices: {
      marginal: ['When being censored has nothing to do with the marker. The only one with standard errors.', '打ち切りがマーカーの値と関係ないときに使います。標準誤差を出せるのは、これだけです。'],
      cox: ['When the chance of being censored depends on the marker or the other covariates chosen, by a constant ratio over time.', '打ち切られやすさが、マーカーや選んだ共変量で変わるときに使います。その比は、時間によらず一定と考えます。'],
      aalen: ['The same, but the influence on being censored may change over time.', '同じ場合に使いますが、打ち切りへの影響が時間とともに変わってもかまいません。'],
    },
    tip: ['Kaplan–Meier.', 'カプラン・マイヤー。'],
  },
  { of: ['seSpPPVNPV.iid'], what: ['Adds the standard errors of the sensitivity, the specificity and the predictive values. Only with the censoring weighting “Kaplan–Meier”.', '感度、特異度、的中率の標準誤差を加えます。「打ち切りの重み付け」がカプラン・マイヤーのときだけ使えます。'], tip: ON },

  // Cox regression
  { of: ['coxph.ties', 'survfitCoxph.ties'], what: ['How events at the same time are handled. Without such ties all give the same.', '同じ時刻に起きたイベントの扱い方です。同じ時刻のものがなければ、どれも同じです。'], tip: ['Efron.', 'Efron。'] },
  {
    of: ['clogit.method'], what: ['How sets with several cases are handled. With one case in each set all give the same.', '1 つの組に症例が何人もいるときの扱い方です。どの組も症例が 1 人なら、どれも同じです。'],
    choices: {
      exact: ['The correct calculation. Slow when sets have many cases and many controls.', '正しい計算です。1 つの組に症例も対照も多いと、時間がかかります。'],
      breslow: ['Fast, but with several cases in a set the odds ratios come out too close to 1.', '速く計算できますが、組に症例が何人もいると、オッズ比が 1 に近く出ます。'],
      approximate: ['Another name for “Approximate (Breslow)”.', '「近似 (Breslow)」の別名です。'],
    },
    tip: ['exact.', '正確な計算。'],
  },
  { of: ['coxph.robust', 'survfitCoxph.robust'], what: ['Calculates standard errors that hold even if the model is not quite right. The coefficients stay the same. Unless you change it, this is done when some weight is not a whole number or a person has several events. Not available with the exact handling of ties.', 'モデルが少し合っていなくても成り立つ標準誤差を使います。係数は変わりません。変えなければ、整数でない重みがあるときや、同じ人に複数のイベントがあるときに使います。同時刻の扱いが「正確法」のときは使えません。'], tip: AUTO },
  { of: on('init', 'coxph survfitCoxph crr survreg').concat('glm.start'), what: ['Where the calculation starts. One number per coefficient, in the order of the result table. Needed only when the fit does not converge.', '計算を始める値です。結果の表の並びで、係数の数だけ入れます。計算が収束しないときだけ必要です。'], tip: EMPTY },
  { of: ['coxph.timefix', 'survfitCoxph.timefix'], what: ['Counts times as equal that differ only by the tiny errors of computer arithmetic, as can happen with times calculated from dates.', '計算機の計算で生じるごく小さな誤差だけ違う時刻を、同じ時刻として扱います。日付から計算した時間などで起こります。'], tip: ON },
  { of: ['coxph.tolerInf', 'survfitCoxph.tolerInf'], what: ['When a covariate separates those with the event from the others completely, its coefficient grows without end. This sets how readily a warning about it is given; the estimates stay the same.', '共変量だけでイベントの有無が完全に分かれると、係数が際限なく大きくなります。その警告の出やすさを決めます。推定値は変わりません。'], tip: LEAVE },
  { of: ['survfitCoxph.nocenter'], what: ['The curve is drawn for a person with average covariates. Columns that hold only these values are set to 0 instead of their average, because an average of a yes/no column describes no one.', '曲線は、共変量が平均の人について描きます。ただし、ここにある値しか入っていない列は、平均ではなく 0 にします。「はい・いいえ」の列の平均に当たる人はいないからです。'], tip: LEAVE },
  { of: ['survfitCoxph.weights'], what: ['A column that says how much each row counts, such as weights from propensity scores. All must be above 0. When they are not whole numbers, robust standard errors are used.', '行ごとの重みを入れた列です (傾向スコアから作った重みなど)。すべて 0 より大きい必要があります。整数でない重みでは、頑健な標準誤差を使います。'] },
  { of: ['coxZph.global'], what: ['Adds one test for all covariates together to the tests of each.', '共変量ごとの検定に加えて、全体をまとめた検定を 1 つ出します。'], tip: ON },
  { of: ['coxZph.collapseTerms'], what: ['Gives one test for each categorical covariate as a whole. Off, there is a test for each of its categories compared with the reference.', 'カテゴリの共変量を、まとめて 1 つの検定で調べます。オフだと、基準と比べたカテゴリごとに検定します。'], tip: ON },
  {
    of: ['coxphResiduals.type'], what: ['What each residual says about the model. Which one to use depends on what you want to check.', '残差が、モデルの何を表すかを決めます。確かめたいことに合わせて選びます。'],
    choices: {
      score: ['The part of each row in finding the coefficients. The raw material of robust standard errors.', '係数を決める計算への、各行の関わりです。頑健な標準誤差のもとになります。'],
      deviance: ['The martingale residuals made more symmetric around 0. For finding people who had the event far too early or too late for the model.', 'マルチンゲール残差を、0 を中心に対称に近づけたものです。モデルの予想より極端に早く、または遅くイベントが起きた人を探すときに使います。'],
      dfbeta: DFBETA, dfbetas: DFBETAS,
      martingale: ['Events observed minus events expected by the model. Plotted against a covariate, a curve shows that its effect is not a straight line.', '「観測したイベント − モデルが予想するイベント」です。共変量に対して図にしたとき曲がっていれば、効果が直線的ではありません。'],
      schoenfeld: ['For each event: the covariates of that person minus the average of those still at risk. One row per event.', 'イベントごとに、その人の共変量から、その時点で残っていた人の平均を引いたものです。1 つのイベントが 1 行になります。'],
      scaledsch: ['For checking proportional hazards: plotted against time, a trend shows that the effect changes over time. One row per event.', '比例ハザード性を確かめるときに使います。時間に対して図にして傾向があれば、効果が時間とともに変わっています。1 つのイベントが 1 行になります。'],
      partial: ['The martingale residuals plus the effect of one covariate, for each covariate. Plotted against it, they show the shape of its effect.', 'マルチンゲール残差に、共変量 1 つの効果を足したものです (共変量ごと)。その共変量に対して図にすると、効果の形が分かります。'],
    },
  },
  { of: ['coxphResiduals.weighted'], what: ['Whether the residuals are multiplied by the weights of the rows. By default, only the two kinds that show the change in the coefficients are. No effect without weights.', '残差に、行の重みを掛けるかどうかを決めます。既定では、係数の変化を表す 2 種類にだけ掛けます。重みを使っていなければ関係ありません。'], tip: LEAVE },

  // Parametric survival models
  {
    of: ['survreg.dist'], what: ['Which distribution the times are thought to follow. For most of them exp(coefficient) says by how many times the survival time gets longer.', '時間がどの分布に従うと考えるかを決めます。多くの分布では、exp(係数) が「生存時間が何倍に延びるか」を表します。'],
    choices: {
      t: ['For the times themselves, less affected by extreme values. A coefficient is a difference in time.', '時間そのものに使い、極端な値の影響を受けにくいものです。係数は時間の差です。'],
      weibull: ['For a risk that steadily rises or steadily falls over time. The most common choice; it also agrees with proportional hazards.', '危険度が時間とともに上がり続ける、または下がり続けるときに使います。最もよく使われ、比例ハザードの考え方とも合います。'],
      gaussian: ['For the times themselves, or other censored measurements such as values below a detection limit. A coefficient is a difference.', '時間そのものや、検出限界より小さい値のように打ち切られた測定値に使います。係数は差です。'],
      extreme: ['For the times themselves, with a long tail towards small values. A coefficient is a difference. Rarely needed.', '時間そのものに使い、小さい方へ裾が長い分布です。係数は差です。使う場面は多くありません。'],
      logistic: ['Like the normal distribution, with slightly heavier tails. A coefficient is a difference.', '正規分布に似て、両端の裾が少し長い分布です。係数は差です。'],
      exponential: ['For a risk that stays the same over time.', '危険度が時間によらず一定のときに使います。'],
      rayleigh: ['For a risk that rises in proportion to time.', '危険度が時間に比例して上がるときに使います。'],
      lognormal: ['For a risk that rises at first and then falls.', '危険度がはじめに上がり、後で下がるときに使います。'],
      loglogistic: ['For a risk that rises at first and then falls, or only falls. exp(−coefficient ÷ scale) is an odds ratio of the event.', '危険度がはじめに上がって後で下がる、または下がり続けるときに使います。exp(−係数 ÷ 尺度) が、イベントのオッズ比です。'],
    },
    tip: ['Weibull; compare the fit of others with the log-likelihood.', 'ワイブル分布。ほかの分布とは、対数尤度で当てはまりを比べます。'],
  },
  { of: ['survreg.df'], what: ['Used only for Student’s t. The smaller it is (3 at least), the less extreme values count; a large value comes close to the normal distribution.', 't 分布を選んだときだけ使います。小さいほど (3 以上)、極端な値の影響を受けにくくなります。大きくすると正規分布に近づきます。'], tip: ['4.', '4。'] },
  { of: ['survreg.parms'], what: ['The same as “Degrees of freedom”, under another name. Fill in only one of the two.', '「自由度」と同じ設定の、別の名前です。入れるのは、どちらか一方だけにします。'], tip: EMPTY },
  { of: ['survreg.scale'], what: ['Fixes how much the times scatter instead of estimating it. For Weibull, 1 means a constant risk, below 1 a rising and above 1 a falling one. Not possible with separate scales for strata.', '時間のばらつきの大きさを、推定せずに決めた値にします。ワイブル分布では、1 なら危険度が一定、1 より小さいと上がり、大きいと下がります。層ごとに尺度を分けるときは使えません。'], tip: ['leave it empty, so that it is estimated.', '空欄のまま。データから推定します。'] },
  { of: ['survreg.robust'], what: ['Calculates standard errors that hold even if the model is not quite right. The coefficients stay the same; the p-values change.', 'モデルが少し合っていなくても成り立つ標準誤差を使います。係数は同じで、p 値が変わります。'] },
  { of: ['survreg.relTolerance', 'glm.epsilon'], what: TOLERANCE, tip: LEAVE },
  {
    of: ['survregPredict.type'], what: ['What is predicted for each row.', '行ごとに、何を予測するかを決めます。'],
    choices: {
      response: ['A time in the units of the data. For Weibull it is the time by which about 63% have had the event, for lognormal and log-logistic the median.', 'データの単位の時間です。ワイブル分布では約 63% にイベントが起きる時点、対数正規分布と対数ロジスティック分布では中央値です。'],
      quantile: ['The times by which given shares of people have had the event. The shares are set in “Quantile probabilities”.', '決めた割合の人にイベントが起きる時点です。割合は「分位点の確率」で決めます。'],
      lp: ['The sum of the coefficients times the predictors. For most distributions it is the log of a time.', '係数と説明変数を掛けて足した値です。多くの分布では、時間の対数に当たります。'],
      uquantile: ['The quantiles before they are turned back into times. For most distributions the log of the time.', '時間に戻す前の分位点です。多くの分布では、時間の対数です。'],
    },
    tip: ['quantiles with 0.5, which gives the median time.', '分位点で 0.5 とし、時間の中央値を出します。'],
  },
  { of: ['survregPredict.p'], what: ['The shares of people with the event for which the times are given. 0.5 gives the median, 0.1 the time by which 10% have had it. Used only for the two kinds of quantiles.', 'イベントが起きた人の割合です。その割合になる時点を求めます。0.5 なら中央値、0.1 なら 10% の人に起きる時点です。「予測の種類」が分位点の 2 つのときだけ使います。'], tip: ['0.5, the median.', '0.5 (中央値)。'] },
  { of: ['survregPredict.seFit'], what: ['Adds a standard error to each prediction, which says how uncertain it is.', '予測値ごとに、不確かさを表す標準誤差を加えます。'] },
  { of: ['survregPredict.newOffset'], what: ['Replaces the offset of each row, one number per row. Only for a model fitted with an offset.', '行ごとのオフセットを、別の値に置き換えます。行の数だけ入れます。オフセットを使ったモデルのときだけ関係します。'], tip: EMPTY },
  { of: ['survregPredict.newStrata'], what: ['Replaces the stratum of each row, one per row. Only for a model with separate scales for strata, and it changes only the quantiles.', '行ごとの層を、別の層に置き換えます。行の数だけ入れます。層ごとに尺度を分けたモデルのときだけ関係し、変わるのは分位点だけです。'], tip: EMPTY },
  {
    of: ['survregResiduals.type'], what: ['What each residual says about the model. Which one to use depends on what you want to check.', '残差が、モデルの何を表すかを決めます。確かめたいことに合わせて選びます。'],
    choices: {
      deviance: DEVIANCE, working: WORKING,
      response: ['The observed time minus the predicted time, in the units of the data.', '「観測した時間 − 予測した時間」を、データの単位で示します。'],
      dfbeta: DFBETA, dfbetas: DFBETAS,
      ldcase: ['How much the whole fit would change if the row were left out. Large values mark influential rows.', 'その行を除くと、モデル全体の当てはめがどれだけ変わるかです。大きい行ほど影響が強い行です。'],
      ldresp: ['How much the fit reacts to a small change in the time of the row.', 'その行の時間が少し変わったとき、当てはめがどれだけ変わるかです。'],
      ldshape: ['How much the fit reacts when the scale is changed a little for the row.', 'その行の尺度を少し変えたとき、当てはめがどれだけ変わるかです。'],
      matrix: ['The six quantities from which the other residuals are calculated. For calculations of your own.', 'ほかの残差のもとになる 6 つの値です。自分で計算するときに使います。'],
    },
  },
  { of: ['survregResiduals.weighted'], what: ['Multiplies the residuals by the weights of the rows. No effect without weights.', '残差に行の重みを掛けます。重みを使っていなければ関係ありません。'], tip: OFF },

  // Generalized linear models
  { of: ['glm.family'], what: ['What kind of values the response has. This decides which regression is fitted.', '目的変数がどんな値かを選びます。これで、どの回帰を行うかが決まります。'], tip: ['0/1 values: binomial. Counts: quasi-Poisson, which allows for extra spread. Measurements: Gaussian.', '0 と 1 だけなら二項分布、回数なら準ポアソン (ばらつきの大きさに合わせられます)、測定値なら正規分布を選びます。'] },
  { of: on('dispersion', 'glmSummary glmPredict glmAnova'), what: ['The size of the spread, when it is known beforehand. Left empty, it follows from the family or is estimated. A larger value gives larger standard errors and p-values.', 'ばらつきの大きさが前もって分かっているときに入れます。空なら、分布族から決めるか、データから見積もります。大きくすると、標準誤差や p 値が大きくなります。'], tip: EMPTY },
  { of: on('dispersion', 'glmRstandard glmCooksDistance'), what: ['The size of the spread, when it is known beforehand. Left empty, it follows from the family or is estimated. A larger value makes all results smaller.', 'ばらつきの大きさが前もって分かっているときに入れます。空なら、分布族から決めるか、データから見積もります。大きくすると、結果の値はどれも小さくなります。'], tip: EMPTY },
  { of: ['glmAnova.test'], what: ['The test for each row of the table. Chi-squared, the same as the likelihood ratio, suits families whose spread is known (binomial, Poisson); F suits those where it is estimated. Mallows’ Cp gives a measure for comparing models instead of a p-value.', '表の各行の検定です。ばらつきの大きさが決まっている分布 (二項・ポアソン) にはカイ二乗検定 (尤度比検定と同じ)、データから見積もる分布には F 検定が合います。Mallows の Cp は p 値ではなく、モデルを比べるための値を出します。'], tip: ['leave it unchanged: the test that suits the family is used.', '変えずにそのままにします。分布族に合う検定になります。'] },
  { of: ['glmConfint.test'], what: ['Which test the interval is the counterpart of.', 'どの検定に対応する区間にするかです。'], choices: { LRT, Rao: RAO }, tip: ['the likelihood ratio.', '尤度比検定。'] },
  { of: ['glmConfint.parm'], what: ['Shows the intervals of some coefficients only, by their position in the result table: 0 is the intercept, 1 the first predictor.', '一部の係数の区間だけを出します。結果の表での位置を番号で入れます。0 が切片、1 が最初の説明変数です。'], tip: ['leave it empty for all of them.', '空欄のまま。すべての係数を出します。'] },
  { of: ['coefci.parm'], what: ['Shows the intervals of some coefficients only: their names, or their position in the result table, where 0 is the intercept and 1 the first predictor.', '一部の係数の区間だけを出します。係数の名前か、結果の表での位置を入れます。位置は 0 が切片、1 が最初の説明変数です。'], tip: ['leave it empty for all of them.', '空欄のまま。すべての係数を出します。'] },
  {
    of: ['glmPredict.type'], what: ['On which scale the predictions are given.', '予測値を、どの尺度で出すかを決めます。'],
    choices: {
      link: ['The scale of the coefficients, such as log odds for logistic regression. Suited to calculating intervals.', '係数と同じ尺度です。ロジスティック回帰なら対数オッズです。信頼区間を計算するときに向きます。'],
      response: ['What the reader wants to see: a probability for logistic regression, a mean count for Poisson.', '読む人に分かりやすい値です。ロジスティック回帰なら確率、ポアソン回帰なら回数の平均です。'],
    },
    tip: ['the original scale.', '元の尺度。'],
  },
  { of: ['glmPredict.newoffset'], what: ['The offset for new rows. This screen predicts the rows the model was fitted to, so a value here gives an error.', '新しい行のためのオフセットです。この画面で予測するのは、モデルの当てはめに使った行なので、ここに入れるとエラーになります。'], tip: EMPTY },
  {
    of: ['glmResiduals.type'], what: ['On which scale the difference between observed and fitted values is measured.', '観測値と予測値の差を、どの尺度で測るかを決めます。'],
    choices: {
      pearson: ['The difference divided by the standard deviation the model expects. Shows whether the data scatter more than the model allows.', '差を、モデルが想定する標準偏差で割ったものです。データがモデルの想定より大きくばらついているかが分かります。'],
      deviance: DEVIANCE, working: WORKING,
      response: ['The plain difference in the units of the outcome. Rows with a large expected spread have large values too.', '目的変数の単位の、そのままの差です。もともとばらつきの大きい行では、値も大きくなります。'],
    },
    tip: ['deviance residuals.', '逸脱度残差。'],
  },
  {
    of: ['glmRstandard.type'], what: ['Which residuals are standardized. Values beyond about ±2 deserve a look.', 'どの残差を標準化するかを決めます。±2 くらいを超える行は、確かめる価値があります。'],
    choices: {
      pearson: ['From the difference divided by the standard deviation the model expects.', '差を、モデルが想定する標準偏差で割った残差を使います。'],
      deviance: ['From how much each row adds to the misfit. Usually closer to a normal distribution.', '各行が当てはまりの悪さにどれだけ関わるかを表す残差を使います。ふつう、こちらの方が正規分布に近くなります。'],
    },
  },
  {
    of: ['lmRstandard.type'], what: ['How the residuals are made comparable between rows.', '残差を、行どうしで比べられるようにする方法を決めます。'],
    choices: {
      'sd.1': ['Divides by the standard error of each residual. Values beyond about ±2 deserve a look.', 'それぞれの残差を、その標準誤差で割ります。±2 くらいを超える行は、確かめる価値があります。'],
      predictive: ['How far off the prediction is when the row itself is not used for the fit, in the units of the outcome.', 'その行を使わずに当てはめたモデルで予測すると、どれだけ外れるかです。目的変数の単位で示します。'],
    },
  },
  {
    of: ['predict.interval'], what: ['Which interval is added to each prediction.', '予測値に、どの区間を付けるかを決めます。'],
    choices: {
      none: ['Gives the predictions only.', '予測値だけを出します。'],
      confidence: ['Where the mean of all people with these values lies. Gets narrow with many rows.', '同じ値をもつ人全体の平均が、どこにあるかを示します。行が多いほど狭くなります。'],
      prediction: ['Where the value of a single new person will lie. Always wider, because people differ.', '新しい 1 人の値が、どこに入るかを示します。個人差があるので、いつも信頼区間より広くなります。'],
    },
  },

  // Robust standard errors
  {
    of: ['vcovHC.type'], what: ['How the standard errors allow for a spread that differs between rows. The coefficients stay the same.', 'ばらつきが行によって違うことを、標準誤差にどう反映するかを決めます。係数は変わりません。'],
    choices: {
      const: ['Assumes that the spread of the data is as the model says.', 'データのばらつきがモデルの想定どおりだとみなします。'],
      HC0, HC1, HC2,
      HC3: ['Holds when the spread differs between rows. The careful choice for small samples.', 'ばらつきが行によって違っても成り立ちます。人数が少ないときに向く、慎重な方法です。'],
      HC4: ['Corrects more than HC3 for rows with very unusual predictor values, and less for ordinary rows.', '説明変数の値がとても珍しい行を HC3 より強く補正し、ふつうの行は弱く補正します。'],
      HC4m: ['Close to HC3 for ordinary rows, and a little stronger for unusual ones.', 'ふつうの行では HC3 に近く、珍しい行は少し強く補正します。'],
      HC5: ['Like HC4, but the strength also depends on the most unusual row of all. For data with a few extreme predictor values.', 'HC4 に似ていますが、最も珍しい行の値によっても強さが変わります。説明変数に極端な値が少しあるときのものです。'],
    },
    tip: ['HC3.', 'HC3。'],
  },
  {
    of: ['vcovCL.type'], what: ['How the standard errors are corrected when the number of clusters is small. Left at HC1, HC0 is used for a generalized linear model.', 'まとまり (クラスター) の数が少ないことを、標準誤差でどう補正するかを決めます。HC1 のままなら、一般化線形モデルでは HC0 を使います。'],
    choices: {
      HC0: ['Without a further correction. For many clusters.', 'これ以上の補正をしません。クラスターが多いとき向けです。'], HC1, HC2,
      HC3: ['The careful choice for few clusters. Like leaving out one cluster at a time.', 'クラスターが少ないときに向く、慎重な方法です。クラスターを 1 つずつ除いて確かめるのに似ています。'],
    },
    tip: ['HC1; with fewer than about 40 clusters HC3.', 'HC1。クラスターが 40 くらいより少なければ HC3。'],
  },
  { of: ['vcovHC.omega'], what: ['Your own weights for the squared residuals, one number per row, in place of those of the type. Only for a method that is not in the list.', '残差の 2 乗に当たる重みを、「推定量の種類」の代わりに自分で決めます。行の数だけ入れます。一覧にない方法を使うときだけのものです。'], tip: EMPTY },
  { of: ['vcovHC.sandwich', 'vcovCL.sandwich'], what: ['Gives the finished variances and covariances of the coefficients. Off, only an intermediate result is given, which cannot be used for standard errors.', '係数の分散と共分散を、完成した形で出します。オフだと計算の途中の行列だけが出て、標準誤差には使えません。'], tip: ON },
  { of: ['vcovCL.cadjust'], what: ['Makes the standard errors a little larger, because they come out too small with few clusters. With 10 clusters the variance is multiplied by 10/9.', 'クラスターが少ないと標準誤差が小さく出るので、少し大きくします。クラスターが 10 個なら、分散を 10/9 倍にします。'], tip: ON },
  { of: ['vcovCL.multi0'], what: ['For clusters of two kinds at once, such as patients and doctors: treats every row as a cluster of its own where the kinds are combined, without the small corrections. With one kind it only takes the corrections away.', '患者と医師のように 2 種類のまとまりを同時に扱うとき、両方を組み合わせた部分で、1 行を 1 つのまとまりとみなし、小さい補正もしません。1 種類のときは、補正がなくなるだけです。'], tip: OFF },
  { of: ['vcovCL.fix'], what: ['With clusters of several kinds, a variance can come out below 0 by calculation. This repairs the result, so that standard errors can be given.', '何種類ものまとまりを同時に扱うと、計算上、分散が 0 より小さくなることがあります。そのとき結果を直して、標準誤差を出せるようにします。'], tip: ['off, unless no standard errors can be calculated.', 'オフ。標準誤差が計算できないときだけオンにします。'] },
  { of: ['coeftest.vcov', 'coefci.vcov'], what: ['Variances and covariances of the coefficients to use instead of the model’s own, as a table row by row: [[0.04, 0.01], [0.01, 0.09]]. For example robust ones from another analysis.', 'モデルの代わりに使う、係数の分散と共分散の表です。[[0.04, 0.01], [0.01, 0.09]] のように、行ごとに入れます。別の分析で求めた頑健な値などを使います。'], tip: ['leave it empty to use those of the model.', '空欄のまま。モデルの値を使います。'] },
  { of: ['coeftest.df', 'coefci.df'], what: ['Which t distribution is used. The smaller it is, the larger the p-values and the wider the intervals. Left empty, linear regression takes it from the data, and a generalized linear model uses the normal distribution.', 'どの t 分布を使うかです。小さいほど p 値は大きく、区間は広くなります。空欄なら、線形回帰ではデータから決め、一般化線形モデルでは正規分布を使います。'], tip: ['leave it empty; with clusters, their number minus 1 is often used.', '空欄のまま。クラスターがあるときは、その数から 1 を引いた値もよく使われます。'] },

  // Choosing a model
  { of: on('k', 'step stepAIC extractAIC add1 drop1'), what: ['How much each further coefficient has to improve the fit to be worth it. Larger values lead to smaller models. 2 is the AIC; the natural log of the number of rows (4.6 for 100 rows) is the BIC.', '係数を 1 つ増やすのに、どれだけの改善を求めるかです。大きくすると、小さいモデルが選ばれやすくなります。2 が AIC、行数の自然対数 (100 行なら 4.6) が BIC です。'], tip: ['2.', '2。'] },
  {
    of: ['step.direction', 'stepAIC.direction'], what: ['Whether the search takes terms out of the starting model, puts terms in, or both.', '開始モデルから項を除いていくか、足していくか、両方行うかを決めます。'],
    choices: {
      both: ['At each step takes the best move of either kind. Without a “Model scope”, only terms of the starting model that were removed can come back.', '各段階で、足すのと除くのとの良い方を選びます。「モデルの範囲」が空欄なら、足せるのは、開始モデルから除いた項だけです。'],
      backward: ['Starts from the full model and takes out what is not needed.', 'すべての項を入れたモデルから始めて、いらない項を除いていきます。'],
      forward: ['Starts from a small model and puts in what helps. Needs a “Model scope”; without it nothing happens.', '小さいモデルから始めて、役に立つ項を足していきます。「モデルの範囲」が必要で、空欄だと何も変わりません。'],
    },
  },
  { of: ['step.scope', 'stepAIC.scope'], what: ['The largest model the search may reach, written with a ~ in front: ~ age + sex + bmi. It has to contain all terms of the starting model. Left empty, terms can only be removed.', '探索で使ってよい最大のモデルです。~ age + sex + bmi のように、~ を付けて書きます。開始モデルの項をすべて含めます。空欄なら、項を除くことしかできません。'] },
  { of: ['step.steps', 'stepAIC.steps'], what: ['The search stops after this many moves at the latest. It normally ends by itself much earlier.', '項を足したり除いたりする回数の上限です。ふつうは、ずっと前に自然に終わります。'], tip: LEAVE },
  { of: ['drop1.scope'], what: ['Tries leaving out only these terms, written with a ~ in front: ~ age + sex. Left empty, every term is tried, except those that are part of an interaction in the model.', 'ここに書いた項だけを、1 つずつ除いて調べます。~ age + sex のように、~ を付けて書きます。空欄なら、モデルの交互作用に含まれる項を除く、すべての項を調べます。'], tip: EMPTY },
  { of: ['add1.scope'], what: ['The terms to try, written with a ~ in front: ~ age + sex + bmi. Each one that is not yet in the model is added on its own. This field has to be filled in.', '足してみる項です。~ age + sex + bmi のように、~ を付けて書きます。まだモデルにない項を、1 つずつ足して調べます。必ず入れてください。'] },
  {
    of: ['add1.test', 'drop1.test'], what: ['Adds a p-value for each term. Without it, the terms are compared by the AIC only.', '項ごとに p 値を加えます。加えなければ、AIC だけで比べます。'],
    choices: {
      none: ['Shows the AIC only.', 'AIC だけを出します。'],
      LRT: ['For models whose spread is known, such as logistic and Poisson regression.', 'ロジスティック回帰やポアソン回帰のように、ばらつきの大きさが決まっているモデルに使います。'],
      F: ['For linear regression and other models whose spread is estimated from the data.', '線形回帰のように、ばらつきをデータから見積もるモデルに使います。'],
      Chisq: ['The same as the likelihood ratio test.', '尤度比検定と同じです。'],
    },
  },
  { of: on('scale', 'step stepAIC add1 drop1'), what: ['The variance of the outcome around the model, when it is known beforehand. For linear regression, Mallows’ Cp then takes the place of the AIC; for generalized linear models the spread is set to this value.', 'モデルのまわりの目的変数の分散が、前もって分かっているときに入れます。線形回帰では、AIC の代わりに Mallows の Cp で比べます。一般化線形モデルでは、ばらつきをこの値にします。'], tip: SCALE_KNOWN },
  { of: ['extractAIC.scale'], what: ['The variance of the outcome around the model, when it is known beforehand. For linear regression, Mallows’ Cp is then given in place of the AIC. No effect on generalized linear models.', 'モデルのまわりの目的変数の分散が、前もって分かっているときに入れます。線形回帰では、AIC の代わりに Mallows の Cp を出します。一般化線形モデルでは、変えても同じです。'], tip: SCALE_KNOWN },

  // Factor analysis, omega, correlations of ordered categories
  { of: ['factanal.factors'], what: ['How many common factors should explain the correlations between the variables. Too many for the number of variables gives an error.', '変数どうしの相関を、いくつの共通の因子で説明するかです。変数の数に対して多すぎると、エラーになります。'], tip: ['start from theory or a parallel analysis, and compare neighbouring numbers.', '理論や平行分析から見当を付け、前後の数も比べます。'] },
  { of: ['omega.nfactors'], what: ['Into how many groups the items fall, besides the one factor they all share.', '全項目に共通の因子のほかに、項目がいくつのグループに分かれるかです。'], tip: ['3, or the number of subscales.', '3。下位尺度があるなら、その数。'] },
  {
    of: ['factanal.rotation'], what: ['Turns the factors so that each variable belongs mainly to one of them and they are easier to name. The fit does not change. No effect with a single factor.', '各変数がおもに 1 つの因子に属するように因子の向きを変え、解釈しやすくします。当てはまりは変わりません。因子が 1 つなら関係ありません。'],
    choices: {
      none: ['The factors as calculated. Usually hard to interpret.', '計算したままの因子です。ふつう、解釈しにくくなります。'],
      varimax: ['Keeps the factors uncorrelated. For factors that have nothing to do with each other.', '因子どうしを無相関に保ちます。互いに関係のない因子を考えるときに使います。'],
      promax: ['Lets the factors correlate, as abilities or symptoms usually do.', '因子どうしの相関を許します。能力や症状のように、因子が関係し合うと考えられるときに使います。'],
    },
  },
  {
    of: ['factanal.scores'], what: ['Estimates for each person how high they are on each factor. Needs the data themselves, not only a correlation matrix.', '1 人ごとに、各因子の高さを見積もります。相関行列だけでは計算できず、データそのものが必要です。'],
    choices: {
      none: ['Gives the loadings only.', '因子負荷量だけを出します。'],
      regression: ['The closest to the unknown factor values, but pulled towards the average.', '未知の因子の値に最も近くなりますが、平均の方へ寄った値になります。'],
      Bartlett: ['Not pulled towards the average, but scatters more.', '平均の方へ寄りませんが、ばらつきは大きくなります。'],
    },
  },
  { of: ['factanal.lower'], what: ['The smallest share of a variable that may stay unexplained. It keeps a variable from being explained completely, which upsets the calculation.', '各変数で、因子では説明できない部分の割合の下限です。変数が完全に説明されてしまい、計算が不安定になるのを防ぎます。'], tip: LEAVE },
  { of: ['factanal.start'], what: ['Where the calculation starts: for each variable, a guess of the share that the factors do not explain, between 0 and 1. Needed only when the calculation does not converge.', '計算を始める値です。因子では説明できない部分の割合の見当を、変数ごとに 0 から 1 で入れます。計算が収束しないときだけ必要です。'], tip: EMPTY },
  { of: ['factanal.covmat', 'omega.covmat'], what: ['A table of correlations or covariances, for example from a paper, row by row: [[1, 0.5], [0.5, 1]]. When it is filled in, the columns of the data are not used.', '論文などにある、相関または共分散の表です。[[1, 0.5], [0.5, 1]] のように、行ごとに入れます。入れると、データの列は使いません。'], tip: ['leave it empty when you have the data.', 'データがあるなら空欄のまま。'] },
  { of: ['factanal.nObs'], what: ['From how many people the matrix was calculated. Needed for the test of whether the number of factors is enough. Not used when the data themselves are analysed.', '入れた行列が、何人のデータから計算されたかです。因子の数が足りているかの検定に必要です。データそのものを分析するときは使いません。'] },
  { of: ['polychor.ML', 'polyserial.ML'], what: ['Estimates the correlation and the borders between the categories together. Off, the borders come first, from the shares of the categories, which is faster and usually gives nearly the same.', '相関と、カテゴリの境目を同時に推定します。オフなら、先にカテゴリの割合から境目を決めます。その方が速く、ふつう結果はほとんど同じです。'] },
  { of: ['polychor.stdErr', 'polyserial.stdErr'], what: ['Adds how uncertain the correlation is, the borders between the categories, and a test of whether a hidden normal distribution fits the data.', '相関の不確かさと、カテゴリの境目、そして「背後に正規分布がある」という前提が合っているかの検定を加えます。'], tip: ON },

  // Meta-analysis: clusters, components
  { of: ['robustRma.adjust'], what: ['Makes the standard errors larger to allow for a small number of clusters. No effect when “CR2 estimator” is on.', 'まとまり (クラスター) の数が少ないことを考えて、標準誤差を大きくします。「CR2 推定量」がオンのときは関係ありません。'], tip: ON },
  { of: ['robustRma.clubSandwich'], what: ['Uses a finer correction for few clusters, with degrees of freedom worked out for each coefficient. The estimates stay the same; standard errors and p-values change.', 'まとまりが少ないときのための、より細かい補正を使います。自由度も係数ごとに求めます。推定値は同じで、標準誤差と p 値が変わります。'], tip: ['on, above all with fewer than about 40 clusters.', 'オン。まとまりが 40 くらいより少ないときは特に。'] },
  { of: ['profileRmaMv.sigma2'], what: ['Draws the curve for the variance of one of the grouping levels, such as studies: 1 is the first in the model. Fill in only one of the fields for components.', '研究など、まとまりごとの分散 (σ²) の 1 つについて曲線を求めます。1 なら、モデルの最初のものです。成分を選ぶ欄は、どれか 1 つだけに入れます。'] },
  { of: ['profileRmaMv.tau2'], what: ['Draws the curve for a variance (τ²) of the first term in which effects within a study are linked: 1 is the first. Fill in only one of the fields for components.', '研究の中の効果どうしを関連づけた最初の項の、分散 (τ²) について曲線を求めます。1 なら、その最初のものです。成分を選ぶ欄は、どれか 1 つだけに入れます。'] },
  { of: ['profileRmaMv.rho'], what: ['Draws the curve for a correlation (ρ) of the first term in which effects within a study are linked: 1 is the first. Fill in only one of the fields for components.', '研究の中の効果どうしを関連づけた最初の項の、相関 (ρ) について曲線を求めます。1 なら、その最初のものです。成分を選ぶ欄は、どれか 1 つだけに入れます。'] },
  { of: ['profileRmaMv.gamma2'], what: ['The same as tau², for the second such term of the model. Fill in only one of the fields for components.', 'τ² と同じものを、モデルの 2 番目の項について求めます (γ²)。成分を選ぶ欄は、どれか 1 つだけに入れます。'] },
  { of: ['profileRmaMv.phi'], what: ['The same as rho, for the second such term of the model. Fill in only one of the fields for components.', 'ρ と同じものを、モデルの 2 番目の項について求めます (φ)。成分を選ぶ欄は、どれか 1 つだけに入れます。'] },
  { of: ['profileRmaMv.xlim'], what: ['From which to which value of the component the curve is drawn, such as 0, 0.5. Left empty, a range around the estimate is chosen. When the effects are very small numbers, that range can be too wide and miss the peak.', '成分のどの値からどの値まで曲線を求めるかを、0, 0.5 のように入れます。空欄なら、推定値のまわりの範囲にします。効果量がとても小さい数のときは、その範囲が広すぎて、山の頂上を外すことがあります。'], tip: EMPTY },
  { of: ['profileRmaMv.steps'], what: ['At how many points the curve is calculated. More makes it smoother but takes longer, because the model is fitted again at each point. Several numbers are taken as the points themselves.', '曲線をいくつの点で計算するかです。点ごとにモデルを当てはめ直すので、多いほど滑らかですが時間がかかります。いくつか並べると、その値を点として使います。'], tip: ['20.', '20。'] },
  { of: ['discomb.inactive'], what: ['The treatment that has no effect of its own, such as placebo, written as in the data. The effects of the components are then given in comparison with it.', 'プラセボのように、それ自体の効果がないとみなす治療です。データと同じ書き方で入れます。各成分の効果は、これと比べた値になります。'] },
  { of: ['discomb.sep'], what: ['The sign that joins the parts of a combined treatment in the data: + for “A+B”.', '併用した治療の名前で、成分をつないでいる記号です。「A+B」なら + です。'], tip: ['leave it empty when it is +.', '+ なら空欄のまま。'] },
];
