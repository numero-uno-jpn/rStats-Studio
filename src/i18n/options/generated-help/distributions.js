// Probability distributions: densities, probabilities, quantiles and random numbers.
import { on } from './on.js';

// Functions with continuous values, and with whole-number values
const D_CONT = 'darcsine dbeta dcauchy dchisq dexp df dgamma dinvgamma dkumar dlaplace dlnorm dlogis dnorm dpareto dt dtriang dunif dweibull';
const P_CONT = 'parcsine pbeta pcauchy pchisq pexp pf pgamma pinvgamma pkumar plaplace plnorm plogis pnorm ppareto pt ptriang punif pweibull';
const Q_CONT = 'qarcsine qbeta qcauchy qchisq qexp qf qgamma qinvgamma qkumar qlaplace qlnorm qlogis qnorm qpareto qt qtriang qunif qweibull';
const D_COUNT = 'dbinom dpois dnbinom dgeom dhyper';
const RANDOM = 'rarcsine rbeta rbinom rcauchy rchisq rexp rf rgamma rgeom rinvgamma rkumar rlaplace rlnorm rlogis rnbinom rnorm rpareto rpois rt rtriang runif rweibull';

const UNKNOWN_LIMIT = ['For a side without a limit, enter a very large number such as -1000000 or 1000000.', '端を設けない側には、-1000000 や 1000000 のような非常に大きな値を入れます。'];
const SMALL_STEPS = ['leave it as it is.', '変えずにそのまま使います。'];

export default [
  // Values at which to calculate
  { of: on('x', D_CONT), what: ['The values at which to get the height of the curve (the density). It is not a probability and can exceed 1. Several values can be typed, such as -1, 0, 1.', '曲線の高さ (確率密度) を求める値です。高さは確率ではなく、1 を超えることもあります。-1, 0, 1 のように、いくつか並べて入れられます。'] },
  { of: on('x', D_COUNT), what: ['The counts whose probability you want. For example, 3 gives the probability of exactly 3. Several can be typed, such as 0, 1, 2, 3.', '確率を知りたい個数や回数です。たとえば 3 を入れると、ちょうど 3 になる確率が出ます。0, 1, 2, 3 のように、いくつか並べて入れられます。'] },
  { of: on('x', 'dwilcox dsignrank'), what: ['Values of the test statistic (a sum based on ranks). The result is the probability of getting exactly that value when there is no difference. Several can be typed.', '順位から計算する検定統計量の値です。差がないときに、ちょうどその値になる確率が出ます。いくつか並べて入れられます。'] },
  { of: on('x', 'dmultinom'), what: ['How many fell into each category, such as 1, 2, 1. The result is the probability of exactly this combination. Give as many numbers as there are category weights.', '各カテゴリに入った個数を、1, 2, 1 のように入れます。ちょうどこの組み合わせになる確率が出ます。個数は、カテゴリの重みと同じ数だけ入れます。'] },
  { of: on('q', P_CONT), what: ['The values up to which to add up probability. The result is the probability of this value or less: for the standard normal, 1.96 gives about 0.975. Several values can be typed.', 'どの値までの確率を求めるかを入れます。結果は「この値以下」になる確率で、標準正規分布なら 1.96 を入れると約 0.975 です。いくつか並べて入れられます。'] },
  { of: on('q', 'pbinom ppois pnbinom pgeom phyper'), what: ['Counts up to which to add up probability. For example, 3 gives the probability of 3 or fewer. With “Lower tail” off, it is the probability of more than 3.', 'どの個数・回数までの確率を求めるかを入れます。3 なら「3 以下」になる確率です。「下側確率」をオフにすると、3 より大きくなる確率です。'] },
  { of: on('q', 'pwilcox psignrank'), what: ['The observed value of the rank-based test statistic. The result is the probability of this value or less when there is no difference.', '順位から計算した検定統計量の、観測した値です。差がないときに「この値以下」になる確率が出ます。'] },
  { of: on('q', 'ptukey'), what: ['The observed studentized range: the difference between the largest and smallest group means divided by the standard error of a single group mean. For a p value, turn “Lower tail” off.', '観測したスチューデント化範囲、つまり群の平均の最大と最小の差を、1 つの群の平均の標準誤差で割った値です。p 値を求めるときは「下側確率」をオフにします。'] },
  { of: on('q', 'psmirnov'), what: ['The observed Smirnov statistic D: the largest gap between the cumulative proportions of the two samples, from 0 to 1. The result is the probability of a value below it.', '観測した Smirnov 統計量 D、つまり 2 つの標本の累積割合の差の最大値 (0 から 1) です。D がこの値より小さくなる確率が出ます。'] },
  { of: on('lowerTail', 'psmirnov'), what: ['On: the probability that the statistic is below the entered value. Off: the probability that it is the entered value or more, which is the p value.', 'オンなら統計量が入れた値より小さくなる確率、オフなら入れた値以上になる確率 (p 値) です。'], tip: ['off for a p value.', 'p 値を求めるならオフ。'] },

  // Probabilities turned back into values
  { of: on('p', Q_CONT), what: ['Probabilities between 0 and 1; the result is the value that has that much probability at or below it. For the standard normal, 0.975 gives about 1.96. Several can be typed.', '0 から 1 の確率を入れると、「その値以下」になる確率がそれに等しい値 (分位点) が出ます。標準正規分布なら 0.975 で約 1.96 です。いくつか並べられます。'] },
  { of: on('p', 'qbinom qpois qnbinom qgeom qhyper qsignrank qwilcox'), what: ['Probabilities between 0 and 1; the result is the smallest count or statistic whose probability of that value or less reaches it. For example, 0.5 gives the median.', '0 から 1 の確率を入れると、「その値以下」の確率がそれ以上になる、いちばん小さい個数や統計量が出ます。たとえば 0.5 なら中央値です。'] },
  { of: on('p', 'qtukey'), what: ['The cumulative probability; the result is the matching studentized range. For example, 0.95 gives the critical value of Tukey’s method at the 5% level.', '累積確率を入れると、対応するスチューデント化範囲が出ます。たとえば 0.95 なら、Tukey 法の 5% 水準の棄却限界値です。'] },
  { of: on('p', 'qsmirnov'), what: ['A cumulative probability; the result is the smallest value of the Smirnov statistic D whose probability of that value or less reaches it. For example, 0.95.', '累積確率を入れると、「D がその値以下」の確率がそれ以上になる、いちばん小さい Smirnov 統計量 D が出ます。たとえば 0.95 です。'] },
  { of: on('p', 'qmvnorm qmvt'), what: ['The probability you want the region to have, such as 0.95. The result is one boundary value c shared by all variables.', '範囲に入ってほしい確率を、0.95 のように入れます。すべての変数に共通の境界の値 c が出ます。'] },
  { of: on('tail', 'qmvnorm qmvt'), what: ['Which region the probability refers to, for all variables at the same time.', '指定した確率が、どの範囲の確率かを決めます。すべての変数が同時にその範囲に入る確率です。'], choices: { 'both.tails': ['All variables lie between −c and c, as for two-sided simultaneous intervals.', 'すべての変数が −c から c の間に入ります。両側の同時信頼区間に使います。'], 'lower.tail': ['All variables are c or less.', 'すべての変数が c 以下になります。'], 'upper.tail': ['All variables are c or more.', 'すべての変数が c 以上になります。'] }, tip: ['both sides.', '両側。'] },

  // Output
  { of: on('log', `${D_CONT} ${D_COUNT} dsignrank dwilcox dmultinom`), what: ['Gives the natural log of the probability or density instead of the value itself. Useful for numbers so small that they would show as 0.', '確率や密度そのものではなく、その自然対数を出します。小さすぎて 0 と表示される値を扱うときに使います。'], tip: ['off.', 'オフ。'] },

  // Normal and lognormal
  { of: on('mean', 'dnorm pnorm qnorm rnorm'), what: ['The centre of the normal curve. A larger value moves the whole distribution to the right without changing its spread.', '正規分布の中心です。大きくすると、ばらつきはそのままで、分布全体が右へ動きます。'] },
  { of: on('sd', 'dnorm pnorm qnorm rnorm'), what: ['The standard deviation (not the variance). A larger value makes the curve wider and lower.', '標準偏差です (分散ではありません)。大きくすると、分布は横に広がり、山は低くなります。'] },
  { of: on('meanlog', 'dlnorm plnorm qlnorm rlnorm'), what: ['The mean of the logarithm of the values, not of the values themselves. e to this power is the median; a larger value shifts the distribution to larger values.', '値の自然対数の平均です (元の値の平均ではありません)。e のこの値乗が中央値になり、大きくすると分布は大きい値の方へ移ります。'] },
  { of: on('sdlog', 'dlnorm plnorm qlnorm rlnorm'), what: ['The standard deviation of the logarithm of the values. A larger value gives more spread and a longer tail to the right.', '値の自然対数の標準偏差です。大きくすると、ばらつきが増え、右に長く裾を引きます。'] },

  // Location and scale
  { of: on('location', 'dcauchy pcauchy qcauchy rcauchy'), what: ['The centre (median) of the Cauchy distribution. A larger value moves it to the right. The distribution has no mean.', 'コーシー分布の中心 (中央値) です。大きくすると右へ動きます。この分布には平均がありません。'] },
  { of: on('scale', 'dcauchy pcauchy qcauchy rcauchy'), what: ['The spread of the Cauchy distribution: half of the values lie within this distance of the centre.', 'コーシー分布の広がりです。値の半分が、中心からこの距離以内に入ります。'] },
  { of: on('location', 'dlogis plogis qlogis rlogis'), what: ['The centre of the logistic distribution (its mean and median). A larger value moves it to the right.', 'ロジスティック分布の中心 (平均であり中央値) です。大きくすると右へ動きます。'] },
  { of: on('scale', 'dlogis plogis qlogis rlogis'), what: ['The spread of the logistic distribution. The standard deviation is about 1.81 times this value.', 'ロジスティック分布の広がりです。標準偏差は、この値の約 1.81 倍になります。'] },
  { of: on('mu', 'dlaplace plaplace qlaplace rlaplace'), what: ['The centre of the Laplace distribution (its mean and median), where the peak is.', 'ラプラス分布の中心 (平均であり中央値) で、山の頂点の位置です。'] },
  { of: on('sigma', 'dlaplace plaplace qlaplace rlaplace'), what: ['The spread of the Laplace distribution; greater than 0. The standard deviation is about 1.41 times this value.', 'ラプラス分布の広がりで、0 より大きい値です。標準偏差は、この値の約 1.41 倍になります。'] },

  // Exponential, gamma, Weibull, inverse gamma
  { of: on('rate', 'dexp pexp qexp rexp'), what: ['How often the event happens per unit of time. The mean waiting time is 1 divided by this value, so a larger rate gives shorter times.', '単位時間あたりに出来事が起こる回数 (率) です。平均の待ち時間は「1 ÷ この値」で、大きくするほど時間は短くなります。'] },
  { of: on('rate', 'dgamma pgamma qgamma rgamma'), what: ['The reciprocal of the scale; the mean is shape ÷ rate, so a larger rate gives smaller values. Change either rate or scale from 1, not both.', '尺度の逆数です。平均は「形状 ÷ レート」で、大きくすると値は小さくなります。レートと尺度は、どちらか片方だけを 1 から変えます。'] },
  { of: on('scale', 'dgamma pgamma qgamma rgamma'), what: ['Stretches the distribution; the mean is shape × scale. It is 1 ÷ rate: change either scale or rate from 1, not both.', '分布を引き伸ばす値で、平均は「形状 × 尺度」です。「1 ÷ レート」にあたるので、尺度とレートはどちらか片方だけを 1 から変えます。'] },
  { of: on('shape', 'dgamma pgamma qgamma rgamma'), what: ['Sets the form of the gamma distribution. At 1 it is exponential; a larger value raises the mean and makes the curve closer to a symmetric bell.', 'ガンマ分布の形を決めます。1 なら指数分布です。大きくすると平均が大きくなり、形は左右対称の山に近づきます。'] },
  { of: on('shape', 'dweibull pweibull qweibull rweibull'), what: ['How the risk of the event changes over time: below 1 it falls, at 1 it stays constant (exponential), above 1 it rises.', '時間とともに出来事の起こりやすさがどう変わるかを決めます。1 未満なら下がり、1 なら一定 (指数分布)、1 より大きいと上がります。'] },
  { of: on('scale', 'dweibull pweibull qweibull rweibull'), what: ['Stretches the time axis: the time by which about 63.2% have had the event. A larger value means longer times.', '時間の目盛りを引き伸ばす値で、約 63.2% に出来事が起こるまでの時間です。大きくするほど、時間は長くなります。'] },
  { of: on('alpha', 'dinvgamma pinvgamma qinvgamma rinvgamma'), what: ['The shape of the inverse gamma distribution; greater than 0. A larger value gives smaller, less spread values. The mean exists only above 1.', '逆ガンマ分布の形を決める値で、0 より大きくします。大きいほど値は小さく、ばらつきも小さくなります。平均があるのは 1 より大きいときだけです。'] },
  { of: on('beta', 'dinvgamma pinvgamma qinvgamma rinvgamma'), what: ['The scale of the inverse gamma distribution. Doubling it doubles the values; the mean is this value ÷ (shape − 1).', '逆ガンマ分布の尺度です。2 倍にすると値も 2 倍になります。平均は「この値 ÷ (形状 − 1)」です。'] },

  // Distributions on an interval, Pareto, Beta, Kumaraswamy
  { of: on('min', 'dunif punif qunif runif'), what: ['The smallest possible value of the uniform distribution. Every value between the minimum and maximum is equally likely.', '一様分布がとる値の下限です。最小値と最大値の間の値は、どれも同じ起こりやすさです。'] },
  { of: on('max', 'dunif punif qunif runif'), what: ['The largest possible value of the uniform distribution; it must not be below the minimum. A wider interval lowers the density.', '一様分布がとる値の上限で、最小値以上にします。区間を広げると、密度は低くなります。'] },
  { of: [...on('a', 'darcsine parcsine qarcsine rarcsine'), ...on('a', 'dtriang ptriang qtriang rtriang')], what: ['The lower end of the range of values that can occur.', 'とりうる値の範囲の下端です。'] },
  { of: [...on('b', 'darcsine parcsine qarcsine rarcsine'), ...on('b', 'dtriang ptriang qtriang rtriang')], what: ['The upper end of the range of values that can occur; make it larger than the lower end.', 'とりうる値の範囲の上端です。下端より大きくします。'] },
  { of: on('c', 'dtriang ptriang qtriang rtriang'), what: ['The most frequent value, where the peak of the triangle is. It lies between the lower and upper ends; if left empty, their midpoint is used.', '最もよく現れる値 (三角形の頂点) です。下端と上端の間の値を入れます。空欄なら、ちょうど中間になります。'] },
  { of: on('a', 'dpareto ppareto qpareto rpareto'), what: ['The shape of the Pareto distribution; greater than 0. A larger value concentrates values near the minimum; a smaller one gives a longer tail. The mean is infinite at 1 or less.', 'パレート分布の形を決める正の値です。大きいと値は下限の近くに集まり、小さいと裾が長くなります。1 以下では平均が無限大です。'] },
  { of: on('b', 'dpareto ppareto qpareto rpareto'), what: ['The smallest possible value of the Pareto distribution (its scale); greater than 0. Doubling it doubles all values.', 'パレート分布がとる値の下限 (尺度) で、0 より大きくします。2 倍にすると、値もすべて 2 倍になります。'] },
  { of: on('shape1', 'dbeta pbeta qbeta rbeta'), what: ['First shape of the beta distribution (between 0 and 1). The mean is this ÷ (this + second shape), so a larger value moves values towards 1.', 'ベータ分布 (0 から 1) の 1 つ目の形状です。平均は「この値 ÷ (この値 + 形状パラメータ 2)」で、大きくすると 1 の側に寄ります。'] },
  { of: on('shape2', 'dbeta pbeta qbeta rbeta'), what: ['Second shape of the beta distribution. A larger value moves values towards 0. Increasing both shapes together narrows the spread.', 'ベータ分布の 2 つ目の形状です。大きくすると 0 の側に寄ります。2 つの形状を一緒に大きくすると、ばらつきが小さくなります。'] },
  { of: on('a', 'dkumar pkumar qkumar rkumar'), what: ['First shape of the Kumaraswamy distribution (between 0 and 1); greater than 0. A larger value moves values towards 1.', 'クマラスワミ分布 (0 から 1) の 1 つ目の形状で、0 より大きくします。大きくすると 1 の側に寄ります。'] },
  { of: on('b', 'dkumar pkumar qkumar rkumar'), what: ['Second shape of the Kumaraswamy distribution; greater than 0. A larger value moves values towards 0.', 'クマラスワミ分布の 2 つ目の形状で、0 より大きくします。大きくすると 0 の側に寄ります。'] },

  // Degrees of freedom and noncentrality
  { of: on('df', 'dt pt qt rt'), what: ['Degrees of freedom of the t distribution. The smaller, the heavier the tails; a large value is close to the standard normal.', 't 分布の自由度です。小さいほど裾が厚くなり、大きくすると標準正規分布に近づきます。'] },
  { of: on('df', 'dchisq pchisq qchisq rchisq'), what: ['Degrees of freedom of the chi-squared distribution. It equals the mean; the variance is twice it. A larger value moves the distribution to the right.', 'カイ二乗分布の自由度です。平均はこの値、分散はその 2 倍で、大きくすると分布は右へ広がります。'] },
  { of: on('df1', 'df pf qf rf'), what: ['Numerator degrees of freedom of the F distribution; in analysis of variance, usually the number of groups minus 1.', 'F 分布の分子の自由度です。分散分析では、ふつう「群の数 − 1」です。'] },
  { of: on('df2', 'df pf qf rf'), what: ['Denominator (error) degrees of freedom of the F distribution. A larger value makes the right tail lighter.', 'F 分布の分母 (誤差) の自由度です。大きくすると、右側の裾が薄くなります。'] },
  { of: on('df', 'ptukey qtukey'), what: ['Degrees of freedom of the estimated standard deviation; in one-way analysis of variance, the number of subjects minus the number of groups.', '標準偏差の推定に使った自由度です。一元配置分散分析では「対象の数 − 群の数」です。'] },
  { of: on('df', 'pmvt'), what: ['Degrees of freedom of the multivariate t distribution. Smaller values give heavier tails; 0 gives the multivariate normal.', '多変量 t 分布の自由度です。小さいほど裾が厚くなります。0 にすると多変量正規分布になります。'] },
  { of: on('df', 'qmvt'), what: ['Degrees of freedom of the multivariate t distribution. For a usual probability such as 0.95, smaller values give a larger boundary; 0 gives the multivariate normal.', '多変量 t 分布の自由度です。0.95 のようなふつうの確率では、小さいほど境界の値は大きくなります。0 にすると多変量正規分布になります。'] },
  { of: on('ncp', 'dt pt qt rt'), what: ['Noncentrality: how far the t statistic is shifted when there is a true effect, as in power calculations. A positive value shifts it to the right. Leave empty for the usual t distribution.', '非心度は、本当に効果があるときに t 統計量がずれる大きさで、検出力の計算に使います。正の値なら右へずれます。ふつうの t 分布では空欄にします。'] },
  { of: [...on('ncp', 'dchisq pchisq qchisq rchisq'), ...on('ncp', 'df pf qf rf'), ...on('ncp', 'dbeta pbeta qbeta rbeta')], what: ['Noncentrality, used when there is a true effect, as in power calculations. A larger value moves the distribution towards larger values. Leave empty for the usual distribution.', '非心度は、本当に効果があるときの分布を表す値で、検出力の計算に使います。大きくすると、分布は大きい値の方へ動きます。ふつうの分布では空欄にします。'] },

  // Studentized range
  { of: on('nmeans', 'ptukey qtukey'), what: ['The number of group means being compared. With more means, larger differences arise by chance.', '比べる平均 (群) の数です。多いほど、偶然でも大きな差が出やすくなります。'] },
  { of: on('nranges', 'ptukey qtukey'), what: ['The number of independent sets of means; the statistic is the largest range among them.', '独立した平均の組の数です。それぞれの範囲のうち、最大のものを統計量とします。'], tip: ['1.', '1。'] },

  // Counts: binomial, geometric, negative binomial, Poisson
  { of: on('size', 'dbinom pbinom qbinom rbinom'), what: ['The number of trials, such as the number of patients. The mean count is this value × the success probability.', '試行の回数 (患者の人数など) です。成功の回数の平均は「この値 × 成功確率」になります。'] },
  { of: on('prob', 'dbinom pbinom qbinom rbinom'), what: ['The probability of success in each trial, from 0 to 1 (not a percentage).', '1 回の試行で成功する確率を、0 から 1 で入れます (% ではありません)。'] },
  { of: on('prob', 'dgeom pgeom qgeom rgeom'), what: ['The probability of success in each trial. The value counted is the number of failures before the first success; a higher probability gives fewer failures.', '1 回の試行で成功する確率です。数えるのは、初めて成功するまでの失敗の回数で、確率が高いほど失敗は少なくなります。'] },
  { of: on('size', 'dnbinom pnbinom qnbinom rnbinom'), what: ['The number of successes to wait for; failures are counted until then. It need not be whole. With the mean fixed, a larger value gives less spread, nearer to the Poisson distribution.', '何回成功するまで失敗を数えるかです。整数でなくてもかまいません。平均が同じなら、大きくするほどばらつきが減り、ポアソン分布に近づきます。'] },
  { of: on('prob', 'dnbinom pnbinom qnbinom rnbinom'), what: ['The probability of success in each trial; higher means fewer failures. Fill in either this or the mean, not both.', '1 回の試行で成功する確率です。高いほど失敗は少なくなります。この欄か「平均」の、どちらか片方だけを入れます。'] },
  { of: on('mu', 'dnbinom pnbinom qnbinom rnbinom'), what: ['The mean number of failures, another way to set the distribution. Fill in either this or the success probability, not both.', '失敗の回数の平均で、分布を指定するもう 1 つの方法です。この欄か「成功確率」の、どちらか片方だけを入れます。'] },
  { of: on('lambda', 'dpois ppois qpois rpois'), what: ['The average number of events in the period or area. It is both the mean and the variance of the Poisson distribution.', '一定の期間や範囲で起こる出来事の、平均の回数です。ポアソン分布では、平均も分散もこの値になります。'] },

  // Hypergeometric
  { of: on('m', 'dhyper phyper qhyper rhyper'), what: ['The number of items of the kind being counted (white balls) in the whole set, such as the people with the disease in a population.', '全体の中の、数えたい種類 (白玉) の個数です。たとえば、集団の中の病気の人の数です。'] },
  { of: on('n', 'dhyper phyper qhyper rhyper'), what: ['The number of the other items (black balls) in the whole set. It is not the total: the total is white plus black.', '全体の中の、それ以外 (黒玉) の個数です。全体の数ではありません。全体は白玉と黒玉の合計です。'] },
  { of: on('k', 'dhyper phyper qhyper rhyper'), what: ['How many are drawn without putting them back; at most white plus black. The mean number of white balls drawn is this × white ÷ total.', '戻さずに取り出す個数で、白玉と黒玉の合計以下にします。取り出される白玉の数の平均は「この値 × 白玉 ÷ 全体」です。'] },

  // Rank sum and signed rank
  { of: on('m', 'dwilcox pwilcox qwilcox rwilcox'), what: ['The number of observations in the first group of the rank sum (Mann-Whitney) test. The statistic runs from 0 to the product of the two group sizes.', '順位和検定 (Mann-Whitney 検定) の、1 群目の人数 (データ数) です。統計量は 0 から「2 群の人数の積」までの値をとります。'] },
  { of: on('n', 'dwilcox pwilcox qwilcox rwilcox'), what: ['The number of observations in the second group of the rank sum (Mann-Whitney) test.', '順位和検定 (Mann-Whitney 検定) の、2 群目の人数 (データ数) です。'] },
  { of: on('n', 'dsignrank psignrank qsignrank rsignrank'), what: ['The number of pairs (or observations) ranked in the signed rank test. The statistic runs from 0 to n(n + 1)/2.', '符号付き順位検定で順位をつける対 (データ) の数 n です。統計量は 0 から n(n + 1)/2 までの値をとります。'] },

  // Two-sample Smirnov
  { of: on('sizes', 'psmirnov qsmirnov rsmirnov'), what: ['The number of observations in each of the two samples, such as 5, 7.', '2 つの標本のそれぞれのデータ数を、5, 7 のように 2 つ入れます。'] },
  { of: on('z', 'psmirnov qsmirnov rsmirnov'), what: ['All observations of both samples together. Give them when some values are equal (ties), so that this is taken into account. Their number is the sum of the two sample sizes.', '2 つの標本の値をまとめたものです。同じ値 (同順位) があるときに入れると、それを考慮します。個数は、2 つの標本サイズの合計にします。'], tip: ['leave empty when no values are equal.', '同じ値がなければ空欄にします。'] },
  { of: on('exact', 'psmirnov qsmirnov'), what: ['On: calculates from the exact distribution. Off: uses the approximation for large samples. Ignored when simulation is on.', 'オンなら正確な分布で計算します。オフなら、標本が大きいときの近似を使います。シミュレーションがオンのときは使われません。'], tip: ['on.', 'オン。'] },
  { of: on('simulate', 'psmirnov qsmirnov'), what: ['Estimates the distribution by repeating random draws instead of calculating it. The result varies a little with the random numbers.', '分布を計算する代わりに、乱数を何度も引いて推定します。結果は乱数によって少し変わります。'], tip: ['off.', 'オフ。'] },
  { of: on('B', 'psmirnov qsmirnov'), what: ['How many random statistics are drawn when simulation is on. More gives a more stable result but takes longer.', 'シミュレーションがオンのときに、乱数で作る統計量の数です。多いほど結果は安定しますが、時間がかかります。'], tip: ['2000.', '2000。'] },

  // Birthday problem
  { of: on('n', 'pbirthday'), what: ['The number of people. The result is the probability that at least the given number of them share a birthday (or class).', '人数です。このうち指定した人数以上が、同じ誕生日 (区分) になる確率が出ます。'] },
  { of: on('prob', 'qbirthday'), what: ['The probability to reach, from 0 to 1. The result is the smallest number of people for which the coincidence is at least this likely.', '目標の確率を 0 から 1 で入れます。一致が起こる確率がこれ以上になる、いちばん少ない人数が出ます。'] },
  { of: on('classes', 'pbirthday qbirthday'), what: ['The number of equally likely classes, such as 365 days. With more classes, coincidences are rarer.', '同じ確率で割り当てられる区分の数です (誕生日なら 365 日)。多いほど、一致は起こりにくくなります。'] },
  { of: on('coincident', 'pbirthday qbirthday'), what: ['How many people must fall into the same class to count as a coincidence: 2 for a shared pair, 3 for three sharing.', '何人が同じ区分になれば「一致」と数えるかです。2 なら 2 人、3 なら 3 人が重なる場合です。'] },
  { of: on('exact', 'pbirthday qbirthday'), what: ['With 3 or more sharing, calculates exactly instead of using the Diaconis and Mosteller approximation. It makes no difference for 2.', '重なる人数が 3 以上のとき、Diaconis と Mosteller の近似ではなく正確に計算します。2 の場合は違いがありません。'] },

  // Multivariate normal and t
  { of: on('lower', 'pbvnorm'), what: ['The lower limits of the two variables, such as -1, -1, in units of standard deviations from the mean. For a side without a limit, enter a very large number such as -1000000.', '2 つの変数の下限を -1, -1 のように入れます。単位は「平均から標準偏差いくつ分」です。端を設けない側には、-1000000 のような非常に大きな値を入れます。'] },
  { of: on('upper', 'pbvnorm'), what: ['The upper limits of the two variables, such as 1, 1. The result is the probability that both lie between their limits.', '2 つの変数の上限を 1, 1 のように入れます。両方の変数が、下限から上限の間に入る確率が出ます。'] },
  { of: on('lower', 'pmvnorm pmvt'), what: [`The lower limit of each variable, measured from the centre (0), such as -1, -1. ${UNKNOWN_LIMIT[0]}`, `各変数の下限を、中心 (0) を基準に -1, -1 のように入れます。${UNKNOWN_LIMIT[1]}`] },
  { of: on('upper', 'pmvnorm pmvt'), what: ['The upper limit of each variable, in the same order as the lower limits. The result is the probability that all lie within their limits at once.', '各変数の上限を、下限と同じ順に入れます。すべての変数が同時に範囲内に入る確率が出ます。'] },
  { of: on('rho', 'pbvnorm'), what: ['The correlation between the two variables, from -1 to 1. At 0 they are independent.', '2 つの変数の相関係数で、-1 から 1 の値です。0 なら 2 つは独立です。'] },
  { of: on('corr', 'pmvnorm pmvt qmvt'), what: ['The correlations between the variables, typed row by row, such as [[1, 0.5], [0.5, 1]]. Give this or the covariance matrix. If neither: independent variables (a single variable for t quantiles).', '変数どうしの相関を [[1, 0.5], [0.5, 1]] のように行ごとに入れます。これか共分散行列を指定します。両方空欄なら変数は互いに独立 (t の分位点では 1 変数) です。'] },
  { of: on('corr', 'qmvnorm'), what: ['The correlations between the variables, typed row by row, such as [[1, 0.5], [0.5, 1]]. This or the covariance matrix is required.', '変数どうしの相関を [[1, 0.5], [0.5, 1]] のように行ごとに入れます。これか共分散行列のどちらかが必要です。'] },
  { of: on('sigma', 'pmvnorm'), what: ['Variances and covariances, typed row by row, such as [[4, 1], [1, 9]]; the limits are then in the original units. Ignored if a correlation matrix is given.', '分散と共分散を [[4, 1], [1, 9]] のように行ごとに入れます。下限と上限は元の単位になります。相関行列を入れた場合は使われません。'] },
  { of: on('sigma', 'pmvt'), what: ['The scale matrix of the t distribution (close to the covariances when degrees of freedom are large), such as [[4, 1], [1, 9]]. Ignored if a correlation matrix is given.', 't 分布の尺度行列 (自由度が大きければ共分散行列に近い) を [[4, 1], [1, 9]] のように入れます。相関行列を入れた場合は使われません。'] },
  { of: on('sigma', 'qmvnorm qmvt'), what: ['A covariance (for t, scale) matrix such as [[4, 1], [1, 9]]. The one boundary found then applies to every variable in its original units. Ignored if a correlation matrix is given.', '共分散行列 (t では尺度行列) を [[4, 1], [1, 9]] のように入れます。求まる 1 つの境界は、各変数の元の単位にそのまま当てはまります。相関行列があれば使われません。'] },
  { of: on('abseps', 'pmvnorm pmvt'), what: ['The target size of the calculation error. Smaller is more exact but slower. With two variables a separate precise method is used and this has little role.', '計算誤差の目標の大きさです。小さくすると正確になりますが、時間がかかります。変数が 2 つのときは別の精密な方法を使うため、ほぼ関係しません。'], tip: SMALL_STEPS },
  { of: on('abseps', 'qmvnorm qmvt'), what: ['The target error of the probabilities used to find the boundary; smaller is slower but more exact. Left at the initial 0.000001, the value actually used is 0.00001.', '境界を探すときの確率の計算誤差の目標です。小さいほど正確ですが遅くなります。初期表示の 0.000001 のままだと、実際には 0.00001 が使われます。'], tip: SMALL_STEPS },
  { of: on('maxpts', 'pmvnorm pmvt qmvnorm qmvt'), what: ['An upper limit on the points used in each round of the numerical calculation; more can reduce the error but takes longer. Left at the initial 1000000, about 83000 are actually used.', '数値計算の 1 回分で使う点の数の上限です。多いと誤差を減らせますが、時間がかかります。初期表示の 1000000 のままだと、実際には約 83000 点が上限です。'], tip: SMALL_STEPS },

  // Multinomial
  { of: on('prob', 'dmultinom rmultinom'), what: ['How likely each category is, such as 0.2, 0.5, 0.3. They need not add up to 1: each is divided by the total.', '各カテゴリの起こりやすさを 0.2, 0.5, 0.3 のように入れます。合計が 1 でなくても、合計で割って使います。'] },
  { of: on('size', 'dmultinom'), what: ['The total number of objects. It must equal the sum of the counts, so it can be left empty.', '全体の個数です。各カテゴリの個数の合計と一致する必要があるので、空欄でかまいません。'], tip: ['leave empty.', '空欄にします。'] },
  { of: on('size', 'rmultinom'), what: ['How many objects are shared out among the categories in each draw.', '1 回の抽出で、各カテゴリに振り分ける個数です。'] },
  { of: on('n', 'rmultinom'), what: ['How many times to draw. Each draw gives one set of counts for all categories.', '抽出を何回行うかです。1 回ごとに、全カテゴリの個数が 1 組できます。'] },

  // How many random values
  { of: [...on('n', RANDOM), ...on('nn', 'rhyper rsignrank rwilcox')], what: ['How many random numbers to generate.', '生成する乱数の個数です。'] },
  { of: on('n', 'rsmirnov'), what: ['How many random values of the Smirnov statistic to generate, under no difference between the two samples.', '2 つの標本に差がないとした場合の Smirnov 統計量を、いくつ乱数で生成するかです。'] },

  // Random tables and sampling
  { of: on('n', 'r2dtable'), what: ['How many random tables to generate.', 'ランダムな分割表をいくつ作るかです。'] },
  { of: on('r', 'r2dtable'), what: ['The total of each row of the table, such as 3, 2. The row totals must add up to the same number as the column totals.', '表の各行の合計を 3, 2 のように入れます。行の合計を足した数は、列の合計を足した数と同じにします。'] },
  { of: on('c', 'r2dtable'), what: ['The total of each column of the table, such as 2, 3. They must add up to the same number as the row totals.', '表の各列の合計を 2, 3 のように入れます。足した数は、行の合計を足した数と同じにします。'] },
  { of: on('n', 'sampleInt'), what: ['The number of candidates. The numbers drawn run from 0 to this value minus 1; for 10, from 0 to 9.', '候補の数です。選ばれる番号は 0 から「この値 − 1」までで、10 なら 0 から 9 です。'] },
  { of: on('size', 'sample sampleInt'), what: ['How many to draw. If left empty, as many as there are candidates, which without replacement is a random reordering.', 'いくつ選ぶかです。空欄なら候補と同じ数を選ぶので、戻さない場合は全体を無作為に並べ替えることになります。'] },
  { of: on('replace', 'sample sampleInt'), what: ['On: a chosen item is put back and can be chosen again. Off: each is chosen at most once, so no more than the number of candidates can be drawn.', 'オンなら、選んだものを戻すので同じものが何度も選ばれます。オフなら各 1 回までで、候補の数より多くは選べません。'] },

  // Random number generator
  {
    of: on('kind', 'RNGkind'),
    what: ['The method that produces the random numbers. The same seed gives different numbers with a different method.', '乱数を作る方法です。方法が違うと、同じ番号から始めても違う乱数になります。'],
    choices: {
      'Mersenne-Twister': ['The usual method, used unless you choose another.', '標準の方法で、ほかを選ばなければこれが使われます。'],
      "L'Ecuyer-CMRG": ['For splitting work into several streams of random numbers that do not overlap.', '重ならない乱数の列を複数作り、計算を分けて行うときに使います。'],
      'Wichmann-Hill': ['An older method, for reproducing earlier work that used it.', '古い方法です。これを使った過去の計算を再現するときに選びます。'],
      'Marsaglia-Multicarry': ['An older method, for reproducing earlier work that used it.', '古い方法です。これを使った過去の計算を再現するときに選びます。'],
      'Super-Duper': ['An older method, for reproducing earlier work that used it.', '古い方法です。これを使った過去の計算を再現するときに選びます。'],
      'Knuth-TAOCP': ['Knuth’s method with the 1997 way of starting, for reproducing earlier work.', 'Knuth の方法で、1997 年版の始め方です。過去の計算の再現に使います。'],
      'Knuth-TAOCP-2002': ['Knuth’s method with the revised 2002 way of starting, for reproducing earlier work.', 'Knuth の方法で、2002 年の改訂版の始め方です。過去の計算の再現に使います。'],
      default: ['Returns to the usual method (Mersenne Twister).', '標準の方法 (メルセンヌ・ツイスタ) に戻します。'],
    },
    tip: ['the Mersenne Twister.', 'メルセンヌ・ツイスタ。'],
  },
  { of: on('normalKind', 'RNGkind'), what: ['How normally distributed random numbers are made from uniform ones: inversion (the usual method), Box-Muller or Kinderman-Ramage. It changes which numbers you get.', '一様な乱数から正規分布の乱数を作る方法です。標準は逆関数法で、ほかに Box-Muller 法と Kinderman-Ramage 法があります。出てくる乱数の値が変わります。'], tip: ['leave it unchanged.', '変えずにそのまま使います。'] },
  {
    of: on('sampleKind', 'RNGkind'),
    what: ['How random numbers are turned into a random choice from candidates. It matters for random sampling.', '候補から無作為に選ぶときに、乱数を番号に変える方法です。無作為抽出の結果に関係します。'],
    choices: {
      default: ['Returns to the current method.', '今の標準の方法に戻します。'],
      Rejection: ['The current method, which chooses every candidate with equal probability.', '今の方法です。どの候補も同じ確率で選ばれます。'],
      Rounding: ['The old method, only for reproducing earlier results. With very many candidates the probabilities are slightly unequal.', '以前の方法で、古い結果を再現するときだけ使います。候補が非常に多いと、選ばれる確率がわずかに偏ります。'],
    },
    tip: ['the current method.', '今の方法。'],
  },
  { of: on('state', 'setRandomSeed'), what: ['The list of whole numbers saved earlier from “Current random generator state”. Restoring it makes the random numbers continue from that point again.', '以前「現在の乱数生成器の状態」で控えた整数の並びを入れます。復元すると、その時点から同じ乱数がもう一度出ます。'] },
  { of: on('state', 'nextRNGStream nextRNGSubStream'), what: ['The current state for L’Ecuyer’s method: 7 whole numbers from “Current random generator state”. The result is the starting state of the next block of random numbers.', 'L’Ecuyer の方法の現在の状態 (「現在の乱数生成器の状態」で出る 7 個の整数) を入れます。結果は、次の乱数の区切りの開始状態です。'] },

  // Distribution summary
  {
    of: on('distribution', 'distSummary'),
    what: ['The distribution whose mean, variance, median, mode, skewness and kurtosis are shown.', '平均・分散・中央値・最頻値・歪度・尖度を知りたい分布を選びます。'],
    choices: {
      beta: ['Values between 0 and 1, such as proportions. Parameters: shape1, shape2.', '割合のような 0 から 1 の値。パラメータは shape1, shape2。'],
      norm: ['The symmetric bell curve. Parameters: mean, sd.', '左右対称の釣鐘形。パラメータは mean (平均), sd (標準偏差)。'],
      lnorm: ['Positive values whose logarithm is normal. Parameters: meanlog, sdlog.', '対数が正規分布になる正の値。パラメータは meanlog, sdlog。'],
      unif: ['Every value in a range equally likely. Parameters: min, max.', '範囲内のどの値も同じ起こりやすさ。パラメータは min, max。'],
      exp: ['Waiting times at a constant rate. Parameter: rate.', '一定の率で起こる出来事までの時間。パラメータは rate。'],
      gamma: ['Positive, right-skewed values. Parameters: shape, and rate or scale.', '右に裾を引く正の値。パラメータは shape と、rate か scale。'],
      chisq: ['Used in tests of tables and variances. Parameter: df.', '分割表や分散の検定に使います。パラメータは df。'],
      t: ['Used to compare means. Parameter: df.', '平均の比較に使います。パラメータは df。'],
      f: ['Used in analysis of variance. Parameters: df1, df2.', '分散分析に使います。パラメータは df1, df2。'],
      cauchy: ['Very heavy tails; it has no mean. Parameters: location, scale.', '裾が非常に厚く、平均がありません。パラメータは location, scale。'],
      weibull: ['Times to failure or death. Parameters: shape, scale.', '故障や死亡までの時間。パラメータは shape, scale。'],
      logis: ['Like the normal with heavier tails. Parameters: location, scale.', '正規分布に似て裾がやや厚い形。パラメータは location, scale。'],
      binom: ['Number of successes in a set number of trials. Parameters: size, prob.', '決まった回数の試行での成功数。パラメータは size, prob。'],
      pois: ['Number of events in a period. Parameter: lambda.', '一定期間の出来事の回数。パラメータは lambda。'],
      geom: ['Failures before the first success. Parameter: prob.', '初めて成功するまでの失敗の回数。パラメータは prob。'],
      nbinom: ['Counts more spread than Poisson. Parameters: size, and prob or mu.', 'ポアソン分布よりばらつく回数。パラメータは size と、prob か mu。'],
      hyper: ['Drawing without replacement. Parameters: m, n, k.', '戻さずに取り出すときの個数。パラメータは m, n, k。'],
      invgamma: ['The reciprocal of a gamma value. Parameters: alpha, beta.', 'ガンマ分布に従う値の逆数。パラメータは alpha, beta。'],
      kumar: ['Values between 0 and 1, similar to the beta. Parameters: a, b.', 'ベータ分布に似た 0 から 1 の値。パラメータは a, b。'],
      pareto: ['A long tail above a minimum, such as incomes. Parameters: a, b.', '所得のように下限から長い裾を引く値。パラメータは a, b。'],
      triang: ['A minimum, a most likely value and a maximum. Parameters: a, b, c.', '下端・最頻値・上端で決まる三角形。パラメータは a, b, c。'],
      laplace: ['A sharp peak and heavier tails than the normal. Parameters: mu, sigma.', '頂点が鋭く、正規分布より裾が厚い形。パラメータは mu, sigma。'],
      arcsine: ['Values in a range, gathered near both ends. Parameters: a, b.', '範囲の両端に集まる値。パラメータは a, b。'],
    },
  },
  { of: on('params', 'distSummary'), what: ['The numbers that define the chosen distribution, typed like {"shape": 2, "rate": 3}. The names are listed with each distribution. A missing required value gives no result; others take their usual values.', '選んだ分布を決める数値を {"shape": 2, "rate": 3} の形で入れます。名前は分布の説明にあります。必須の値が足りないと結果が出ず、省略できる値は標準の値になります。'] },
];
