// The (i) of the settings of the generated forms, where rstats-ui's own text does not help: what the setting decides, what
// each choice is for, and what to do when unsure (docs/UI_SPECIFICATION.ja.md §61). Names, defaults and the values that are
// taken stay those of rstats-ui. Each text is a list in the order of OPTION_LOCALES; a language that is not written yet
// shows rstats-ui's text (generated/help.js). Checked against the formulas of the calculation engine.
const on = (setting, fns) => fns.split(' ').map((fn) => `${fn}.${setting}`);

const MEANS = 'twoSampleMeanEquality twoSampleMeanNis twoSampleMeanEquivalence';
const PROPORTIONS = 'twoSampleProportionEquality twoSampleProportionNis twoSampleProportionEquivalence';
const SURVIVAL = 'twoSampleSurvivalEquality twoSampleSurvivalNis twoSampleSurvivalEquivalence';
const COX = 'coxEquality coxNis coxEquivalence';
const EPI_MEANS = 'epiSssupc epiSsninfc epiSsequc';
const EPI_SHARES = 'epiSssupb epiSsninfb epiSsequb';
const STAGES = 'gsdesignNormal gsdesignBinomial gsdesignSurvival';
const PWR = 'pwrTTest pwrT2nTest pwrNormTest pwr2pTest pwr2p2nTest pwrPTest pwrRTest';

const LEVEL = ['The largest acceptable chance of finding a difference when there is none. The smaller it is, the more subjects are needed.', '本当は差がないのに「差がある」と判定してしまう確率の上限です。小さくするほど、必要な人数が増えます。'];
const ONE_SIDED = ['The chance of a wrong conclusion in one direction. A 95 % confidence interval corresponds to 0.025 here, not to 0.05.', '片側だけで数えた、誤った結論を出す確率の上限です。95 % 信頼区間で判定する試験に合わせるなら、0.05 ではなく 0.025 を入れます。'];
const POWER = ['The chance of finding the effect when it is really there. The higher it is, the more subjects are needed.', '本当に効果があるとき、それを検定で見つけられる確率です。高くするほど、必要な人数が増えます。'];
const POWER_LEFT = [`${POWER[0]} Usually left empty: it is calculated from the size and the shift.`, `${POWER[1]}ふつうは空欄にします。人数とずれから計算します。`];
const USUAL_POWER = ['0.8, or 0.9 for an important trial.', '0.8。重要な試験では 0.9。'];
const TWO_SIDED = ['For a difference in either direction. The usual choice.', '差がどちらの向きでもよいときに使います。ふつうはこれです。'];
const ONE_DIRECTION = ['Only one direction counts, decided before the study. Needs fewer subjects, but a difference the other way cannot be shown.', '調べる向きを、研究の前に 1 つに決めてあるときだけ使います。人数は少なくて済みますが、逆向きの差は示せません。'];
const size = (small, medium, large) => ({ small: [`${small}: hard to notice in everyday life.`, `${small}。ふだんの生活では気づきにくい程度の差です。`], medium: [`${medium}: noticeable to a careful observer.`, `${medium}。注意して見れば気づく程度の差です。`], large: [`${large}: obvious at a glance.`, `${large}。ひと目で分かる程度の差です。`] });
const EFFECT_TIP = ['use a value from earlier studies, or the smallest effect that would matter. Small, medium and large are only rough guides.', '先行研究の値か、「これより小さければ意味がない」と思う大きさを使います。小・中・大は大まかな目安です。'];
const PLANNING = ['take it from earlier studies or a pilot study.', '先行研究か、予備調査の値を使います。'];

export const GENERATED_HELP = [
  // Links
  {
    of: ['clm.link', 'clmm.link'],
    what: ['Which curve ties the predictors to the chance of being in a higher category. It decides how the coefficients are read.', '説明変数と「より高いカテゴリになる確率」を、どの形の曲線で結びつけるかを決めます。係数の読み方が変わります。'],
    choices: {
      logit: ['exp(coefficient) is the odds ratio of being in a higher category (proportional odds model).', 'exp(係数) が、より高いカテゴリになるオッズ比です (比例オッズモデル)。'],
      probit: ['Treats the categories as cuts of a hidden, normally distributed scale. The results are close to the logit; the coefficients are not odds ratios.', 'カテゴリを、正規分布する見えない尺度を区切ったものと考えるとき。結果はロジットに近く、係数はオッズ比になりません。'],
      cloglog: ['For categories that are periods of time, such as year 1, year 2, later. exp(−coefficient) is a hazard ratio.', '「1 年目・2 年目・それ以降」のように、カテゴリが時期のとき。exp(−係数) がハザード比です。'],
      loglog: ['The complementary log-log with the order of the categories reversed.', '補対数対数を、カテゴリの順序を逆にして使ったものと同じです。'],
      cauchit: ['Less affected by a few answers far from what the model expects.', 'モデルの予想から大きく外れた回答が少数あっても、影響を受けにくいものです。'],
    },
    tip: ['the logit.', 'ロジット。'],
  },
  {
    of: ['free1way.link', 'rfree1way.link', 'powerFree1wayTest.link'],
    what: ['The scale on which the groups are thought to be shifted. It decides what the size of the difference between groups means.', '群の間の「ずれ」を、どの尺度で測るかを決めます。ずれの読み方が変わります。'],
    choices: {
      logit: ['exp(shift) is an odds ratio. Goes with the Wilcoxon and Kruskal–Wallis tests.', 'exp(ずれ) がオッズ比です。Wilcoxon 検定や Kruskal–Wallis 検定に対応します。'],
      probit: ['The shift reads like Cohen’s d. For values that would be normal after a suitable transformation.', 'ずれを Cohen の d のように読めます。うまく変換すれば正規分布になる値に向きます。'],
      cloglog: ['exp(−shift) is a hazard ratio. For times until an event.', 'exp(−ずれ) がハザード比です。出来事が起きるまでの時間に向きます。'],
      loglog: ['The mirror image of the complementary log-log: the chance of staying at or below a value is raised to the power exp(shift). Rarely needed.', '補対数対数を裏返した形です。ある値以下になる確率が、対照群の確率の exp(ずれ) 乗になります。使う場面は多くありません。'],
    },
    tip: ['the logit.', 'ロジット。'],
  },
  {
    of: ['betareg.link'],
    what: ['Which curve ties the predictors to the mean of the proportion. It decides how the coefficients are read.', '説明変数と割合の平均を、どの形の曲線で結びつけるかを決めます。係数の読み方が変わります。'],
    choices: {
      logit: ['exp(coefficient) is the ratio of the odds, mean / (1 − mean).', 'exp(係数) が、平均 ÷ (1 − 平均) の比になります。'],
      probit: ['Uses the normal curve. The results are close to the logit; the coefficients are not odds ratios.', '正規分布の曲線を使います。結果はロジットに近く、係数はオッズ比になりません。'],
      cauchit: ['Approaches 0 and 1 more slowly than the logit.', 'ロジットより、0 と 1 にゆっくり近づきます。'],
      cloglog: ['Leaves 0 slowly and reaches 1 quickly.', '0 からはゆっくり離れ、1 には急に近づきます。'],
      loglog: ['Leaves 0 quickly and reaches 1 slowly.', '0 からは急に離れ、1 にはゆっくり近づきます。'],
      log: ['exp(coefficient) is the ratio of the means. The predicted mean can exceed 1.', 'exp(係数) が平均の比になります。予測値が 1 を超えることがあります。'],
    },
    tip: ['the logit.', 'ロジット。'],
  },
  {
    of: ['betareg.linkPhi'],
    what: ['The scale on which the precision is modelled. The higher the precision, the less the proportions scatter around their mean.', '精度を、どの尺度でモデルに入れるかを決めます。精度が高いほど、割合は平均の近くに集まります。'],
    choices: {
      log: ['Keeps the precision positive. For a precision that depends on predictors.', '精度が必ず正の値になります。精度も説明変数で変わるモデルに向きます。'],
      identity: ['The precision itself. Easy to read when it is one number for all rows.', '精度の値をそのまま使います。全体で 1 つの精度なら、読みやすくなります。'],
      sqrt: ['Between the two. Rarely needed.', '上の 2 つの中間です。使う場面は多くありません。'],
    },
    tip: ['leave it as it is.', '変えずにそのまま使います。'],
  },
  {
    of: ['btm.link'],
    what: ['How the difference in strength between two items is turned into the chance that one is preferred.', '2 つの対象の強さの差を、「一方が選ばれる確率」に変える曲線を決めます。'],
    choices: {
      logit: ['The Bradley–Terry model. exp(difference in strength) is the odds of being preferred.', 'Bradley–Terry モデルです。exp(強さの差) が、選ばれるオッズになります。'],
      probit: ['The Thurstone model, which takes the impressions of the items as normally distributed. The order hardly changes.', 'Thurstone モデルです。対象から受ける印象が正規分布すると考えます。順位はほとんど変わりません。'],
      cauchit: ['Less affected by a few surprising choices.', '意外な選択が少数あっても、影響を受けにくいものです。'],
    },
    tip: ['the logit.', 'ロジット。'],
  },
  {
    of: ['geeglm.link', 'glmer.link'],
    what: ['Which scale of the mean the predictors act on. It decides how the coefficients are read.', '説明変数が、平均のどの尺度に働くと考えるかを決めます。係数の読み方が変わります。'],
    choices: {
      logit: ['For yes/no outcomes. exp(coefficient) is an odds ratio.', '「はい・いいえ」の結果に使います。exp(係数) がオッズ比です。'],
      log: ['For counts and positive values. exp(coefficient) is a ratio of means or rates.', '回数や正の値に使います。exp(係数) が平均や発生率の比です。'],
      identity: ['For continuous values. The coefficient is a difference of means.', '連続する値に使います。係数がそのまま平均の差です。'],
      probit: ['For yes/no outcomes. The results are close to the logit; the coefficients are not odds ratios.', '「はい・いいえ」の結果に使います。結果はロジットに近く、係数はオッズ比になりません。'],
      cloglog: ['For yes/no outcomes that say whether something happened within a period. exp(coefficient) is a hazard ratio.', '期間内に起きたかどうかだけを記録した結果に使います。exp(係数) がハザード比です。'],
      cauchit: ['Like the logit, but less affected by a few surprising results.', 'ロジットに似ていますが、予想外の結果が少数あっても影響を受けにくいものです。'],
      inverse: ['The predictors act on 1 / mean, so a positive coefficient means a smaller mean.', '平均の逆数に働きます。係数が正なら平均は小さくなるので、読み間違えやすいものです。'],
      '1/mu^2': ['The predictors act on 1 / mean². A positive coefficient means a smaller mean.', '平均の 2 乗の逆数に働きます。係数が正なら平均は小さくなります。'],
      sqrt: ['The predictors act on the square root of the mean. For counts; hard to read.', '平均の平方根に働きます。回数に使えますが、係数は読みにくくなります。'],
    },
    tip: ['the logit for yes/no outcomes, the log for counts, the identity for continuous values.', '「はい・いいえ」ならロジット、回数なら対数、連続する値なら恒等。'],
  },
  {
    of: ['glmNb.link'],
    what: ['Which scale of the mean count the predictors act on. It decides how the coefficients are read.', '説明変数が、回数の平均のどの尺度に働くと考えるかを決めます。係数の読み方が変わります。'],
    choices: {
      log: ['exp(coefficient) is a ratio of rates.', 'exp(係数) が発生率の比です。'],
      identity: ['The coefficient is a difference of mean counts. The fit can fail when a predicted mean falls below 0.', '係数がそのまま平均の回数の差です。予測値が 0 を下回ると、計算できないことがあります。'],
      sqrt: ['Acts on the square root of the mean. Hard to read.', '平均の平方根に働きます。係数は読みにくくなります。'],
    },
    tip: ['the log.', '対数。'],
  },
  {
    of: ['weightit.link'],
    what: ['Which curve turns the covariates into the propensity score. The groups are compared through the weights, so its coefficients are not read.', '共変量から傾向スコアを求める曲線を決めます。比較には重みだけを使うので、この曲線の係数を読む必要はありません。'],
    choices: {
      logit: ['The usual choice. Works with every method that has a link.', 'ふつうはこれを使います。リンクを選べる方法のすべてで使えます。'],
      probit: ['Uses the normal curve. The weights are close to those of the logit.', '正規分布の曲線を使います。重みはロジットとほとんど変わりません。'],
      cauchit: ['Gives fewer scores very close to 0 or 1, and so fewer extreme weights. Only for the logistic regression method.', '0 や 1 に極端に近いスコアが出にくく、極端な重みが減ります。回帰で傾向スコアを求める方法でだけ使えます。'],
      cloglog: ['For scores that leave 0 slowly and reach 1 quickly. Only for the logistic regression method.', '0 からはゆっくり離れ、1 には急に近づく形です。回帰で傾向スコアを求める方法でだけ使えます。'],
    },
    tip: ['the logit; change it only when the covariates stay unbalanced.', 'ロジット。共変量の偏りが残るときだけ、ほかを試します。'],
  },

  // Sample size and power: levels, power, direction
  { of: [...on('sigLevel', `${PWR} powerTTest powerPropTest powerFree1wayTest powerPaired2x2 ssizePaired2x2 powerRocTest pwrAnovaTest powerAnovaTest pwrF2Test pwrChisqTest ${STAGES}`), ...on('alpha', `wpRmanova wpCorrelation numDEpi powerCT ssizeCT powerEpi ssizeEpi powerEpiInt twoSampleMeanEquality twoSampleProportionEquality twoSampleSurvivalEquality coxEquality mcnemarSampleSize`)], what: LEVEL, tip: ['0.05.', '0.05。'] },
  { of: on('alpha', 'twoSampleMeanNis twoSampleProportionNis twoSampleSurvivalNis coxNis epiSsninfc epiSsninfb powerStratify ssizeStratify'), what: ONE_SIDED, tip: ['0.025.', '0.025。'] },
  { of: on('alpha', 'epiSssupc epiSssupb'), what: ['The largest acceptable chance of a wrong conclusion. Whether it counts one side or both is set under “More settings”; it starts as one side.', '誤って「優れている」と判定してしまう確率の上限です。片側で数えるか両側で数えるかは「詳しい設定」で選びます。初めは片側です。'], tip: ['0.025 with one side, 0.05 with both sides. The two give the same size.', '片側なら 0.025、両側なら 0.05。どちらも同じ人数になります。'] },
  { of: on('alpha', 'twoSampleMeanEquivalence twoSampleProportionEquivalence twoSampleSurvivalEquivalence coxEquivalence epiSsequc epiSsequb'), what: ['The largest acceptable chance of calling the groups equivalent when they are not. It is used for each of the two limits, so 0.05 corresponds to a 90 % confidence interval.', '本当は同等でないのに「同等」と判定してしまう確率の上限です。上と下の限界のそれぞれに使うので、0.05 は 90 % 信頼区間での判定にあたります。'], tip: ['0.05, or 0.025 when a 95 % confidence interval is required.', '0.05。95 % 信頼区間での判定を求められるときは 0.025。'] },
  { of: on('beta', `${MEANS} ${PROPORTIONS} ${SURVIVAL} ${COX} mcnemarSampleSize`), what: ['The chance of missing the effect although it is really there. The power is 1 minus this value: 0.2 means a power of 80 %.', '本当に効果があるのに、検定で示せずに終わる確率です。1 からこの値を引いたものが検出力で、0.2 なら検出力は 80 % です。'], tip: ['0.2, or 0.1 for an important trial.', '0.2。重要な試験では 0.1。'] },
  { of: ['powerFree1wayTest.power'], what: POWER_LEFT },
  { of: on('power', `${PWR} powerTTest powerPropTest powerRocTest pwrAnovaTest powerAnovaTest pwrF2Test pwrChisqTest wpRmanova wpCorrelation ${EPI_MEANS} ${EPI_SHARES}`), what: POWER, tip: USUAL_POWER },
  { of: on('power', `ssizePaired2x2 numDEpi ssizeCT ssizeEpi ssizeStratify ${STAGES}`), what: POWER, tip: USUAL_POWER },
  {
    of: on('alternative', PWR), what: ['Which direction of the effect the test looks for.', '効果のどちらの向きを調べるかを決めます。'],
    choices: { 'two.sided': TWO_SIDED, less: ['Only a negative effect counts. Enter the effect size as a negative number.', '効果が負の向きだけを調べます。効果量は負の数で入れます。'], greater: ['Only a positive effect counts. Enter the effect size as a positive number.', '効果が正の向きだけを調べます。効果量は正の数で入れます。'] }, tip: ['two-sided.', '両側。'],
  },
  {
    of: on('alternative', 'wpCorrelation powerFree1wayTest'), what: ['Which direction the test looks for.', 'どちらの向きの違いを調べるかを決めます。'],
    choices: { 'two.sided': TWO_SIDED, less: ['Only values below that of the null hypothesis count.', '帰無仮説の値より小さい向きだけを調べます。'], greater: ['Only values above that of the null hypothesis count.', '帰無仮説の値より大きい向きだけを調べます。'] }, tip: ['two-sided.', '両側。'],
  },
  { of: on('alternative', `powerTTest powerPropTest powerPaired2x2 ssizePaired2x2 powerRocTest ${STAGES}`), what: ['Whether a difference in either direction counts, or in one only.', '差をどちらの向きでも調べるか、片方の向きだけを調べるかを決めます。'], choices: { 'two.sided': TWO_SIDED, 'one.sided': ONE_DIRECTION }, tip: ['two-sided.', '両側。'] },
  { of: on('sidedTest', 'epiSssupc epiSssupb'), what: ['1 counts the significance level on one side, 2 on both sides. One side with 0.025 and both sides with 0.05 give the same size.', '有意水準を、1 なら片側で、2 なら両側で数えます。片側の 0.025 と両側の 0.05 は、同じ人数になります。'] },
  { of: on('type', 'epiSsequc epiSsequb'), what: ['What the study is meant to show.', '研究で何を示したいかを選びます。'], choices: { equivalence: ['The two differ by less than the margin.', '2 つの差が、決めた範囲に収まることを示します。'], equality: ['An ordinary two-sided test of a difference. The margin is not used.', '差があるかどうかの、ふつうの両側検定です。マージンは使いません。'] } },
  {
    of: on('type', 'powerTTest pwrTTest'), what: ['Which t-test is planned. It also decides what the number of observations counts.', 'どの t 検定を計画しているかを選びます。観測数の数え方も変わります。'],
    choices: { 'two.sample': ['Two separate groups. The number is per group.', '別々の 2 群を比べます。観測数は 1 群あたりの人数です。'], 'one.sample': ['One group against a fixed value. The number is that of the group.', '1 群の平均を、決めた値と比べます。観測数はその群の人数です。'], paired: ['The same subjects measured twice. The number is that of the pairs, and the effect is relative to the SD of the differences.', '同じ人を 2 回測って比べます。観測数は対の数で、効果は「差の標準偏差」を基準にします。'] },
  },

  // Effects
  { of: ['pwrTTest.d', 'pwrT2nTest.d'], what: ['The difference of the means divided by the standard deviation (Cohen’s d): with a difference of 5 and an SD of 10 it is 0.5.', '平均の差を標準偏差で割った値 (Cohen の d) です。差が 5、標準偏差が 10 なら 0.5 です。'], choices: size(0.2, 0.5, 0.8), tip: EFFECT_TIP },
  { of: ['pwrNormTest.d'], what: ['The difference between the mean and the value it is compared with, divided by the known standard deviation.', '平均と比べる値との差を、分かっている標準偏差で割った値です。'], choices: size(0.2, 0.5, 0.8), tip: EFFECT_TIP },
  { of: ['pwrAnovaTest.f'], what: ['The standard deviation of the group means divided by the standard deviation within the groups (Cohen’s f). With two groups it is half of d.', '群の平均どうしのばらつき (標準偏差) を、群の中の標準偏差で割った値 (Cohen の f) です。2 群なら d の半分になります。'], choices: size(0.1, 0.25, 0.4), tip: EFFECT_TIP },
  { of: ['wpRmanova.f'], what: ['How large the effect is compared with the scatter (Cohen’s f): about 0.1 is small, 0.25 medium and 0.4 large.', '効果の大きさを、ばらつきを基準に表した値 (Cohen の f) です。0.1 が小、0.25 が中、0.4 が大の目安です。'], tip: EFFECT_TIP },
  { of: ['pwrF2Test.f2'], what: ['R² / (1 − R²) of the predictors that are tested: an R² of 0.13 gives about 0.15.', '調べる説明変数の R² から、R² ÷ (1 − R²) で求めます。R² が 0.13 なら約 0.15 です。'], choices: size(0.02, 0.15, 0.35), tip: EFFECT_TIP },
  { of: ['pwrChisqTest.w'], what: ['How far the proportions are from those expected without a relation (Cohen’s w). In a 2 × 2 table it equals the phi coefficient.', '関連がないときに期待される割合から、どれだけ離れているかを表す値 (Cohen の w) です。2 × 2 の表では φ 係数と同じです。'], choices: size(0.1, 0.3, 0.5), tip: EFFECT_TIP },
  { of: ['pwr2pTest.h', 'pwr2p2nTest.h'], what: ['The difference of the two proportions after an arcsine transformation (Cohen’s h): 50 % against 30 % gives about 0.41.', '2 つの割合の差を、逆正弦変換してから測った値 (Cohen の h) です。50 % と 30 % なら約 0.41 です。'], choices: size(0.2, 0.5, 0.8), tip: EFFECT_TIP },
  { of: ['pwrPTest.h'], what: ['The difference between the proportion and the one it is compared with, after an arcsine transformation (Cohen’s h): 50 % against 30 % gives about 0.41.', '割合と比べる割合との差を、逆正弦変換してから測った値 (Cohen の h) です。50 % と 30 % なら約 0.41 です。'], choices: size(0.2, 0.5, 0.8), tip: EFFECT_TIP },
  { of: ['pwrRTest.r'], what: ['The correlation you expect, compared with no correlation (0).', '予想する相関係数です。相関なし (0) と比べます。'], choices: size(0.1, 0.3, 0.5), tip: EFFECT_TIP },
  { of: ['wpCorrelation.r'], what: ['The correlation you expect. About 0.1 is small, 0.3 medium and 0.5 large.', '予想する相関係数です。0.1 が小、0.3 が中、0.5 が大の目安です。'], tip: EFFECT_TIP },
  { of: ['wpCorrelation.rho0'], what: ['The correlation that the expected one is compared with. 0 asks whether there is a correlation at all.', '予想する相関係数と比べる値です。0 なら「相関があるかどうか」を調べます。'], tip: ['0.', '0。'] },
  { of: ['wpCorrelation.p'], what: ['For a partial correlation: how many other variables are held constant. 0 is an ordinary correlation.', '偏相関のとき、影響を取り除くほかの変数がいくつあるかを入れます。0 ならふつうの相関です。'], tip: ['0.', '0。'] },
  { of: ['powerTTest.delta'], what: ['The difference of the means to be found, in the unit of the measurement.', '見つけたい平均の差を、測定した単位のまま入れます。'], tip: ['the smallest difference that would matter in practice.', '「これより小さければ意味がない」と思う差を使います。'] },
  { of: ['gsdesignNormal.delta'], what: ['The difference of the means to be found, in the unit of the measurement.', '見つけたい平均の差を、測定した単位のまま入れます。'], tip: ['the smallest difference that would matter in practice.', '「これより小さければ意味がない」と思う差を使います。'] },
  { of: ['powerFree1wayTest.delta'], what: ['How far each group is shifted from the first, on the scale chosen under the link. With the logit it is the log of the odds ratio: 0.69 for an odds ratio of 2. One value for each group after the first.', '最初の群から見た、ほかの群のずれです。リンク関数で選んだ尺度で入れます。ロジットなら対数オッズ比で、オッズ比 2 は 0.69 です。最初の群を除く群ごとに 1 つ入れます。'] },
  { of: ['powerFree1wayTest.mu'], what: ['The shift under the null hypothesis, on the scale of the link. 0 asks whether the groups differ at all.', '帰無仮説でのずれを、リンク関数の尺度で入れます。0 なら「群の間に違いがあるか」を調べます。'], tip: ['0.', '0。'] },
  { of: ['powerFree1wayTest.prob'], what: ['For an ordered outcome: the share of the first group in each category, from the lowest up, adding up to 1. Empty means a continuous outcome without ties.', '順序のあるカテゴリの結果のとき、最初の群での各カテゴリの割合を、低い方から順に入れます。合計は 1 です。空欄なら、同じ値のない連続した結果とみなします。'], tip: PLANNING },
  { of: ['powerFree1wayTest.allocRatio'], what: ['The size of the other groups compared with the first: 2 means twice as many. One value for all, or one for each group.', '最初の群に対する、ほかの群の人数の比です。2 なら 2 倍です。全部に同じ値を 1 つ入れるか、群ごとに入れます。'], tip: ['1.', '1。'] },
  { of: ['powerFree1wayTest.blocks'], what: ['The number of blocks, such as centres, within which the groups are compared. Empty or 1 means no blocks.', '施設など、その中で群どうしを比べるまとまり (ブロック) の数です。空欄か 1 なら、ブロックはありません。'] },
  { of: ['powerFree1wayTest.strataRatio'], what: ['The size of the other blocks compared with the first. 1 means that all are the same size.', '最初のブロックに対する、ほかのブロックの大きさの比です。1 なら全部同じ大きさです。'], tip: ['1.', '1。'] },
  { of: ['powerAnovaTest.betweenVar'], what: ['The variance of the means of the groups. For expected means of 10, 12 and 14 it is 4.', '群の平均どうしの分散です。予想する平均が 10、12、14 なら 4 です。'], tip: ['write down the mean you expect in each group and take their variance.', '各群で予想する平均を書き出し、その分散を計算します。'] },
  { of: ['powerAnovaTest.withinVar'], what: ['The variance of the values within a group, that is the standard deviation squared. Taken to be the same in every group.', '1 つの群の中での値の分散 (標準偏差の 2 乗) です。どの群でも同じと考えます。'], tip: PLANNING },
  { of: ['powerTTest.sd'], what: ['The standard deviation of the values in each group; of the differences for paired data. The larger it is, the more subjects are needed.', '各群の値の標準偏差です。対応のあるデータでは「差の標準偏差」を入れます。大きいほど、必要な人数が増えます。'], tip: PLANNING },
  { of: ['gsdesignNormal.sd', 'epiSssupc.sigma', 'epiSsninfc.sigma', 'epiSsequc.sigma', ...on('sigma', MEANS)], what: ['The standard deviation of the values within a group, taken to be the same in both. The larger it is, the more subjects are needed.', '1 つの群の中での値の標準偏差です。両群で同じと考えます。大きいほど、必要な人数が増えます。'], tip: PLANNING },
  { of: ['powerPropTest.p1', 'powerPropTest.p2'], what: ['The proportion expected in this group, from 0 to 1 (30 % is 0.3). The power depends on both proportions, not only on their difference.', 'この群で予想する割合を、0 から 1 で入れます (30 % なら 0.3)。差だけでなく、両方の割合の大きさで検出力が変わります。'], tip: PLANNING },
  { of: on('treat', EPI_MEANS), what: ['The mean you expect in the treatment group, with larger values being better.', '処置群で予想する平均です。大きいほどよい値として計算します。'], tip: PLANNING },
  { of: on('control', EPI_MEANS), what: ['The mean you expect in the control group, in the same unit as that of the treatment group.', '対照群で予想する平均です。処置群と同じ単位で入れます。'], tip: PLANNING },
  { of: on('treat', EPI_SHARES), what: ['The proportion you expect in the treatment group, from 0 to 1, with larger values being better (recovered, not died).', '処置群で予想する割合を、0 から 1 で入れます。大きいほどよいものとして計算するので、「死亡」ではなく「回復」の割合を使います。'], tip: PLANNING },
  { of: on('control', EPI_SHARES), what: ['The proportion you expect in the control group, from 0 to 1.', '対照群で予想する割合を、0 から 1 で入れます。'], tip: PLANNING },
  { of: on('p1', PROPORTIONS), what: ['The proportion of responders you expect with the test drug, from 0 to 1.', '試験薬で予想する、効いた人の割合を 0 から 1 で入れます。'], tip: PLANNING },
  { of: on('p2', PROPORTIONS), what: ['The proportion of responders you expect with the control drug, from 0 to 1.', '対照薬で予想する、効いた人の割合を 0 から 1 で入れます。'], tip: PLANNING },
  { of: ['gsdesignBinomial.pC', 'gsdesignBinomial.pE'], what: ['The proportion of successes you expect in this group, between 0 and 1.', 'この群で予想する、成功した人の割合を 0 から 1 の間で入れます。'], tip: PLANNING },

  // Margins and true differences
  { of: ['twoSampleMeanEquality.margin'], what: ['The difference of the means to be found, group 2 minus group 1. Its sign does not matter.', '見つけたい平均の差 (群 2 − 群 1) です。符号は結果に影響しません。'], tip: ['the smallest difference that would matter in practice.', '「これより小さければ意味がない」と思う差を使います。'] },
  { of: ['twoSampleMeanNis.margin'], what: ['The difference you really expect, group 2 (test) minus group 1 (control). This is not the limit that is allowed, which has its own field.', '実際に予想する平均の差 (群 2 (試験群) − 群 1 (対照群)) です。許せる限界の値ではありません。限界は別の欄に入れます。'], tip: ['0 when the two are expected to be the same.', '2 つが同じと予想するなら 0。'] },
  { of: ['twoSampleMeanEquivalence.margin'], what: ['The difference you really expect, group 2 minus group 1. It has to be smaller than the limit of equivalence.', '実際に予想する平均の差 (群 2 − 群 1) です。同等とみなす限界より小さくなければなりません。'], tip: ['0 when the two are expected to be the same.', '2 つが同じと予想するなら 0。'] },
  { of: ['twoSampleProportionNis.delta', 'twoSampleProportionEquivalence.delta'], what: ['The difference you really expect: the first proportion minus the second. Enter the same difference as between the two proportions above.', '実際に予想する割合の差 (試験薬 − 対照薬) です。上で入れた 2 つの割合の差と同じ値にします。'], tip: ['0 when the two are expected to be the same.', '2 つが同じと予想するなら 0。'] },
  { of: ['twoSampleMeanNis.delta', 'twoSampleProportionNis.margin'], what: ['The limit that decides. A negative value asks whether the test treatment is worse by no more than this (non-inferiority), a positive one whether it is better by more than this (superiority). Larger values must be better.', '判定に使う限界の差です。負の値なら「これ以上は劣らない」(非劣性)、正の値なら「これより優れている」(優越性) を調べます。値が大きいほどよい結果のときに使います。'], tip: ['decide it on clinical grounds before the study, not from the data.', 'データからではなく、臨床的な意味から、研究の前に決めます。'] },
  { of: ['twoSampleMeanEquivalence.delta', 'twoSampleProportionEquivalence.margin', 'twoSampleSurvivalEquivalence.margin', 'coxEquivalence.delta', 'epiSsequc.delta', 'epiSsequb.delta'], what: ['How far apart the two may be, in either direction, and still count as equivalent. Enter a positive number. The narrower it is, the more subjects are needed.', '「この範囲の差なら同等とみなす」という限界を、正の数で入れます。上下どちらの向きにも使います。狭くするほど、必要な人数が増えます。'], tip: ['decide it on clinical grounds before the study, not from the data.', 'データからではなく、臨床的な意味から、研究の前に決めます。'] },
  { of: ['twoSampleSurvivalNis.margin'], what: ['The limit that decides. A negative value asks whether the hazard of the test group is higher by no more than this (non-inferiority), a positive one whether it is lower by more than this (superiority).', '判定に使う限界の差です。負の値なら「試験群のハザード率は、高くてもこの差まで」(非劣性)、正の値なら「この差より低い」(優越性) を調べます。'], tip: ['decide it on clinical grounds before the study, not from the data.', 'データからではなく、臨床的な意味から、研究の前に決めます。'] },
  { of: ['coxNis.delta'], what: ['The limit that decides. A negative value asks for non-inferiority: −0.26 means that the hazard of the test group may be up to 1.3 times that of the control group. A positive value asks for superiority.', '判定に使う限界です。負の値なら非劣性を調べます。−0.26 なら「試験群のハザードは、高くても対照群の 1.3 倍まで」という意味です。正の値なら優越性を調べます。'], tip: ['decide it on clinical grounds before the study, not from the data.', 'データからではなく、臨床的な意味から、研究の前に決めます。'] },
  { of: ['epiSsninfc.delta', 'epiSsninfb.delta'], what: ['How much worse than the control the treatment may be and still count as non-inferior. Enter a positive number. The smaller it is, the more subjects are needed.', '「対照よりこれだけ劣っていても許せる」という限界を、正の数で入れます。小さくするほど、必要な人数が増えます。'], tip: ['decide it on clinical grounds before the study, not from the data.', 'データからではなく、臨床的な意味から、研究の前に決めます。'] },
  { of: ['epiSssupc.delta', 'epiSssupb.delta'], what: ['How much better than the control the treatment has to be. 0 asks whether it is better at all; the expected difference has to exceed this value.', '対照より、どれだけ優れていることを示したいかを入れます。0 なら「少しでも優れているか」を調べます。予想する差は、この値より大きくなければなりません。'], tip: ['0.', '0。'] },

  // Numbers of subjects and their split
  { of: ['pwrTTest.n', 'powerTTest.n'], what: ['Subjects in each group (two groups), in the group (one group), or pairs.', '2 群なら 1 群あたりの人数、1 群ならその人数、対応ありなら対の数です。'] },
  { of: ['pwrAnovaTest.n', 'powerAnovaTest.n', 'powerPropTest.n', 'pwr2pTest.n'], what: ['Subjects in each group, not in total.', '合計ではなく、1 群あたりの人数です。'] },
  { of: ['pwrPTest.n', 'pwrNormTest.n', 'pwrRTest.n', 'wpCorrelation.n', 'pwrChisqTest.N'], what: ['Subjects in total.', '全体の人数です。'] },
  { of: ['wpRmanova.n', ...on('n', `${EPI_MEANS} ${EPI_SHARES}`)], what: ['Subjects in all groups together.', 'すべての群を合わせた人数です。'] },
  { of: ['powerFree1wayTest.n'], what: ['Subjects in the first (control) group. The sizes of the others follow from the ratios of the groups and blocks.', '最初の群 (対照群) の人数です。ほかの群の人数は、群やブロックの大きさの比から決まります。'] },
  { of: ['powerEpi.n', 'powerEpiInt.n', 'powerStratify.n'], what: ['Subjects in all groups together, including those in whom the event does not occur.', 'すべての群を合わせた人数です。出来事が起きない人も数えます。'] },
  { of: ['pwrT2nTest.n1', 'pwrT2nTest.n2', 'pwr2p2nTest.n1', 'pwr2p2nTest.n2'], what: ['Subjects in this group; the two groups may differ in size.', 'この群の人数です。2 つの群で違っていてもかまいません。'] },
  { of: ['powerCT.nE', 'powerCT.nC'], what: ['Subjects in this group, including those in whom the event does not occur.', 'この群の人数です。出来事が起きない人も数えます。'] },
  { of: ['selectionDesign.n'], what: ['Patients in each arm. Leave it empty to find the smallest number that reaches the target probability.', '1 群あたりの患者数です。空欄なら、目標の確率に届く最小の人数を求めます。'] },
  { of: ['powerPaired2x2.npairs'], what: ['Subjects measured twice, or matched pairs, including those with the same result both times.', '2 回測った人数、またはマッチングした組の数です。2 回とも同じ結果だった組も数えます。'] },
  { of: ['powerRocTest.ncases', 'powerRocTest.ncontrols'], what: ['People with the disease are cases, those without it are controls.', '病気のある人が症例、ない人が対照です。'] },
  { of: ['powerRocTest.kappa'], what: ['Controls for each case, used when the numbers are calculated: 2 means twice as many controls as cases.', '人数を求めるときの、症例 1 人に対する対照の人数です。2 なら、対照が症例の 2 倍です。'] },
  { of: on('k', `${MEANS} ${PROPORTIONS} ${SURVIVAL}`), what: ['The size of group 1 divided by that of group 2: 1 for equal groups, 2 when group 1 is twice as large. Equal groups need the fewest subjects or nearly so.', '群 1 の人数を群 2 の人数で割った比です。同じ人数なら 1、群 1 が 2 倍なら 2 です。同じ人数にすると、合計の人数がほぼ最小になります。'], tip: ['1.', '1。'] },
  { of: ['ssizeCT.k'], what: ['Subjects in the experimental group for each one in the control group: 1 for equal groups, 2 for twice as many.', '対照群 1 人に対する、実験群の人数です。同じ人数なら 1、実験群が 2 倍なら 2 です。'], tip: ['1.', '1。'] },
  { of: on('r', `${EPI_MEANS} ${EPI_SHARES} ${STAGES}`), what: ['Subjects in the treatment group for each one in the control group: 1 for equal groups, 2 for twice as many.', '対照群 1 人に対する、処置群 (実験群) の人数です。同じ人数なら 1、2 倍なら 2 です。'], tip: ['1.', '1。'] },
  { of: ['pwrAnovaTest.k', 'powerAnovaTest.groups'], what: ['How many groups are compared. The number of subjects is counted for each of them.', 'いくつの群を比べるかです。人数は、この群ごとに数えます。'] },
  { of: ['wpRmanova.ng'], what: ['How many separate groups of people there are. 1 when everybody is in the same group, which only the within-subject effect allows.', '別々の人からなる群がいくつあるかです。全員が同じ群なら 1 で、このときは被験者内の効果だけを調べられます。'] },
  { of: ['wpRmanova.nm'], what: ['How many times each person is measured, such as 3 for before, after and one month later.', '1 人を何回測るかです。「前・後・1 か月後」なら 3 です。'] },
  { of: ['wpRmanova.nscor'], what: ['1 when the differences between any two times scatter equally (sphericity). Lower values, down to 1 / (times − 1), need more subjects.', 'どの 2 時点の差も同じくらいばらつくなら 1 です (球面性)。そうでなければ小さくします。下限は 1 ÷ (測定の回数 − 1) で、小さいほど必要な人数が増えます。'], tip: ['1, or about 0.7 to be on the safe side.', '1。控えめに見積もるなら 0.7 くらい。'] },
  { of: ['wpRmanova.type'], what: ['0: do the groups differ? 1: do the values change over the times? 2: does the change differ between the groups (interaction)?', '調べたい効果を番号で入れます。0 は群の違い、1 は時点による変化、2 は「変化のしかたが群で違うか」(交互作用) です。'], tip: ['2 for a trial that compares changes between groups.', '変化を群の間で比べる試験なら 2。'] },
  { of: ['pwrF2Test.u'], what: ['How many predictors are tested together; a categorical one counts as its categories minus 1.', 'まとめて調べる説明変数の数です。カテゴリの変数は「カテゴリ数 − 1」と数えます。'] },
  { of: ['pwrF2Test.v'], what: ['Subjects minus all the predictors of the model minus 1. When it is what you look for, add those back to get the number of subjects.', '人数から、モデルの説明変数の数と 1 を引いた値です。これを求めたときは、引いた分を足し戻すと必要な人数になります。'] },
  { of: ['pwrChisqTest.df'], what: ['For a table: (rows − 1) × (columns − 1), so 1 for 2 × 2. For the shares of one variable: categories − 1.', '表なら (行数 − 1) × (列数 − 1) で、2 × 2 なら 1 です。1 つの変数の割合を調べるときは「カテゴリ数 − 1」です。'] },
  { of: on('nfractional', `${EPI_MEANS} ${EPI_SHARES} epiSssimpleestc epiSssimpleestb`), what: ['Shows the calculated size with its decimals, for checking against other software. Off, it is rounded up to whole subjects.', '計算した人数を、小数のまま表示します。ほかのソフトの値と見比べるときに使います。オフなら整数に切り上げます。'], tip: ['off.', 'オフ。'] },

  // Paired proportions
  { of: ['mcnemarSampleSize.psai'], what: ['Among the pairs whose two results differ, how many changed one way for each that changed the other way. 1 means no effect.', '2 回の結果が食い違う組のうち、一方の向きに変わった組が、逆向きに変わった組の何倍かです。1 なら効果なしです。'], tip: PLANNING },
  { of: ['mcnemarSampleSize.paid'], what: ['The share of all pairs whose two results differ, in either direction, from 0 to 1.', '全部の組のうち、2 回の結果が食い違う組の割合です。向きは問わず、0 から 1 で入れます。'], tip: PLANNING },
  { of: ['powerPaired2x2.pb', 'ssizePaired2x2.pb'], what: ['The share of all pairs in which only the treatment had the event, from 0 to 1. The effect lies in how this differs from the opposite share.', '全部の組のうち、処置のときだけ起きた組の割合です (0 から 1)。逆の組の割合との違いが効果になります。'], tip: PLANNING },
  { of: ['powerPaired2x2.pc', 'ssizePaired2x2.pc'], what: ['The share of all pairs in which only the control had the event, from 0 to 1. The effect lies in how this differs from the opposite share.', '全部の組のうち、対照のときだけ起きた組の割合です (0 から 1)。逆の組の割合との違いが効果になります。'], tip: PLANNING },
  { of: on('nullOddsRatio', 'powerPaired2x2 ssizePaired2x2'), what: ['The ratio of the two kinds of differing pairs that the test starts from. 1 asks whether both are equally common.', '食い違う組の 2 つの向きの比を、いくつと比べるかです。1 なら「どちらの向きも同じくらい起きるか」を調べます。'], tip: ['1.', '1。'] },
  {
    of: on('tsmethod', 'powerPaired2x2 ssizePaired2x2'), what: ['How the exact two-sided p value is made up. Choose the one the later test will use.', '正確な両側の p 値を、どう作るかを決めます。あとで行う検定と同じものを選びます。'],
    choices: { central: ['Twice the smaller one-sided p value. Agrees with the usual exact confidence interval.', '片側の p 値の小さい方を 2 倍します。ふつうの正確な信頼区間と結論が一致します。'], minlike: ['Adds up all results that are no more likely than the one observed, as Fisher’s exact test usually does.', '観測された結果と同じか、それより起こりにくい結果の確率をすべて足します。Fisher の正確検定でよく使われる方法です。'], blaker: ['Never larger than the first, so slightly more powerful. Less common.', '「小さい側の 2 倍」より大きくなることがなく、検出力がわずかに高くなります。使われることは多くありません。'] }, tip: ['twice the smaller side.', '小さい側の 2 倍。'],
  },
  { of: on('strict', 'powerTTest powerPropTest powerPaired2x2 ssizePaired2x2'), what: ['In a two-sided test, also counts results that are significant in the wrong direction. It matters only for very small effects.', '両側検定で、逆の向きに有意になる場合も検出力に数えます。違いが出るのは、効果がとても小さいときだけです。'], tip: ['off.', 'オフ。'] },
  { of: on('errbound', 'powerPaired2x2 ssizePaired2x2'), what: ['Very unlikely results are skipped to save time; this is how much probability may be skipped. 0 counts them all.', '計算を速くするため、ほとんど起きない結果を省きます。省いてよい確率の合計です。0 なら省きません。'], tip: ['leave it as it is.', '変えずにそのまま使います。'] },
  { of: ['ssizePaired2x2.nmax'], what: ['The search stops here. Raise it when no size is found.', 'ここまで調べて見つからなければ、計算を止めます。「見つからない」と出たら大きくします。'] },
  { of: on('tol', 'powerTTest powerPropTest'), what: ['How precisely the unknown value is searched for. The result changes only in the last digits.', '求める値を、どこまで細かく探すかです。変えても、結果の最後の桁しか変わりません。'], tip: ['leave it as it is.', '変えずにそのまま使います。'] },

  // ROC curves
  { of: ['powerRocTest.auc'], what: ['The area under the ROC curve you expect, compared with 0.5 (no better than chance). 1 would be a perfect test.', '予想する ROC 曲線の下の面積です。0.5 (当てずっぽう) と比べます。1 なら完全に見分けられる検査です。'], tip: PLANNING },
  { of: ['powerRocTest.curve'], what: ['An ROC curve already calculated. Its area and its numbers of people are used for the power.', 'すでに計算した ROC 曲線です。その面積と人数から検出力を求めます。'] },
  { of: ['powerRocTest.roc1', 'powerRocTest.roc2'], what: ['Two ROC curves of the same people, already calculated. The power is that of the comparison of their areas.', '同じ人たちで計算済みの、2 本の ROC 曲線です。2 つの面積を比べる検定の検出力を求めます。'] },
  {
    of: ['powerRocTest.method'], what: ['Used only when two curves are compared: how the uncertainty of the areas is worked out.', '2 本の曲線を比べるときだけ使います。面積のばらつきを、どう見積もるかを決めます。'],
    choices: { delong: ['Fast, and makes no assumption about the values. Whole areas only.', '速く、値の分布を仮定しません。面積全体を比べるときに使います。'], bootstrap: ['Draws the people again and again. Needed for a part of the area; slower and slightly different each time.', '人を何度も選び直して見積もります。面積の一部を比べるときに要ります。時間がかかり、毎回わずかに変わります。'], obuchowski: ['Assumes that the values are normal in both groups, after a suitable transformation.', '病気のある人とない人の値が、うまく変換すればどちらも正規分布になると仮定します。'] }, tip: ['DeLong.', 'DeLong。'],
  },
  { of: ['powerRocTest.bootN'], what: ['Used only with the bootstrap: how often the people are drawn again. More gives steadier results but takes longer.', 'ブートストラップのときだけ使います。人を選び直す回数です。多いほど結果が安定しますが、時間がかかります。'], tip: ['2000.', '2000。'] },
  { of: ['powerRocTest.bootStratified'], what: ['Used only with the bootstrap: keeps the numbers of people with and without the disease the same in every draw.', 'ブートストラップのときだけ使います。選び直すたびに、病気のある人とない人の人数を元のまま保ちます。'], tip: ['on.', 'オン。'] },
  { of: ['powerRocTest.partialAuc'], what: ['Used only when two curves are compared: compares the area in this range only, for example specificity from 0.9 to 1. Empty means the whole area.', '2 本の曲線を比べるときだけ使います。この範囲の面積だけを比べます (例: 特異度 0.9 から 1)。空欄なら全体を比べます。'] },
  { of: ['powerRocTest.focus'], what: ['Which axis the range of the partial area refers to.', '面積の範囲を、どちらの軸で指定するかです。'], choices: { specificity: ['For tests that must rarely be positive in healthy people.', '健康な人を誤って陽性にしたくない検査に向きます。'], sensitivity: ['For tests that must rarely miss the disease.', '病気を見逃したくない検査に向きます。'] } },
  { of: ['powerRocTest.correct'], what: ['Rescales a partial area so that 0.5 is chance and 1 is perfect. The power cannot be calculated with it, so leave it off here.', '面積の一部を、0.5 が当てずっぽう、1 が完全になるように直します。直した面積では検出力を計算できないので、ここではオフのままにします。'], tip: ['off.', 'オフ。'] },

  // Survival
  { of: ['twoSampleSurvivalNis.lam1', 'twoSampleSurvivalNis.lam2'], what: ['How often the event occurs per unit of time in this group. With a median survival time it is 0.693 divided by that time.', 'この群で、単位時間あたりに出来事が起きる率です。生存時間の中央値が分かっていれば、0.693 をその値で割ります。'], tip: ['use the same unit of time in all fields, such as years.', '時間の単位 (年など) を、すべての欄でそろえます。'] },
  { of: on('lam1', 'twoSampleSurvivalEquality twoSampleSurvivalEquivalence'), what: ['How often the event occurs per unit of time in group 1 (control). With a median survival time it is 0.693 divided by that time.', '群 1 (対照群) で、単位時間あたりに出来事が起きる率です。生存時間の中央値が分かっていれば、0.693 をその値で割ります。'], tip: ['use the same unit of time in all fields, such as years.', '時間の単位 (年など) を、すべての欄でそろえます。'] },
  { of: on('lam2', 'twoSampleSurvivalEquality twoSampleSurvivalEquivalence'), what: ['How often the event occurs per unit of time in group 2 (test). With a median survival time it is 0.693 divided by that time.', '群 2 (試験群) で、単位時間あたりに出来事が起きる率です。生存時間の中央値が分かっていれば、0.693 をその値で割ります。'], tip: ['use the same unit of time in all fields, such as years.', '時間の単位 (年など) を、すべての欄でそろえます。'] },
  { of: on('ttotal', SURVIVAL), what: ['From the first patient entering to the end of the follow-up, in the unit of time of the hazard rates.', '最初の患者の登録から、追跡の終わりまでの長さです。ハザード率と同じ時間の単位で入れます。'] },
  { of: on('taccrual', SURVIVAL), what: ['How long patients are taken in. It cannot be longer than the whole trial; the rest is follow-up only.', '患者の登録を続ける長さです。試験全体より長くはできません。残りの期間は追跡だけになります。'] },
  { of: on('gamma', SURVIVAL), what: ['How the entries spread over the accrual period. 0: evenly. Positive: more at the start. Negative: more towards the end.', '登録が期間の中でどう散らばるかです。0 なら一定のペース、正なら初めに多く、負なら終わりに多く登録されます。'], tip: ['0.', '0。'] },
  { of: ['coxNis.loghr'], what: ['The natural log of the hazard ratio you expect, control against test. Above 0 the test group does better: 0.69 when the hazard of the control group is twice as high.', '予想するハザード比 (対照群 ÷ 試験群) の自然対数です。0 より大きければ試験群の方がよく、対照群のハザードが 2 倍なら 0.69 です。'], tip: ['0 when the two are expected to be the same.', '2 つが同じと予想するなら 0。'] },
  { of: on('loghr', 'coxEquality coxEquivalence'), what: ['The natural log of the hazard ratio you expect, group 2 against group 1. A hazard ratio of 2 is 0.69, one of 0.5 is −0.69.', '予想するハザード比 (群 1 に対する群 2) の自然対数です。ハザード比 2 なら 0.69、0.5 なら −0.69 です。'], tip: PLANNING },
  { of: ['coxNis.p1'], what: ['The share of all patients who are in the test group: 0.5 for equal groups.', '全体のうち、試験群に入る人の割合です。同じ人数なら 0.5 です。'], tip: ['0.5.', '0.5。'] },
  { of: on('p1', 'coxEquality coxEquivalence'), what: ['The share of all patients who are in group 1: 0.5 for equal groups.', '全体のうち、群 1 に入る人の割合です。同じ人数なら 0.5 です。'], tip: ['0.5.', '0.5。'] },
  { of: on('d', COX), what: ['The share of all patients in whom the event is seen before the study ends. The lower it is, the more patients are needed.', '全体のうち、研究が終わるまでに出来事が起きる人の割合です。低いほど、必要な人数が増えます。'], tip: PLANNING },
  { of: ['powerCT.RR', 'ssizeCT.RR'], what: ['The hazard ratio you expect, experimental against control. Below 1 means that the event is rarer in the experimental group.', '予想するハザード比 (実験群 ÷ 対照群) です。1 より小さければ、実験群の方が出来事が起きにくいことを表します。'], tip: PLANNING },
  { of: ['powerCT.pE', 'powerCT.pC', 'ssizeCT.pE', 'ssizeCT.pC'], what: ['The share of this group in whom the event is seen before the study ends, from 0 to 1.', 'この群で、研究が終わるまでに出来事が起きる人の割合です (0 から 1)。'], tip: PLANNING },
  { of: ['gsdesignSurvival.hazRatio'], what: ['The hazard ratio to be found. The nearer it is to 1, the more events are needed.', '見つけたいハザード比です。1 に近いほど、必要な出来事の数が増えます。'], tip: ['the smallest effect that would matter in practice.', '「これより小さければ意味がない」と思う効果を使います。'] },
  { of: on('theta', 'numDEpi powerEpi ssizeEpi'), what: ['The hazard ratio you expect between those with and those without the factor. 1 would mean no effect.', '調べる要因がある人の、ない人に対するハザード比の予想です。1 なら効果なしです。'], tip: PLANNING },
  { of: ['powerEpiInt.theta'], what: ['How many times the hazard ratio of one factor becomes when the other factor is present too. 1 would mean no interaction.', 'もう 1 つの要因があると、一方の要因のハザード比が何倍になるかです。1 なら交互作用なしです。'], tip: PLANNING },
  { of: on('p', 'numDEpi powerEpi ssizeEpi'), what: ['The share of all subjects who have the factor under study, from 0 to 1. Near 0 or 1, more subjects are needed.', '全体のうち、調べる要因がある人の割合です (0 から 1)。0 や 1 に近いほど、必要な人数が増えます。'], tip: PLANNING },
  { of: on('psi', 'powerEpi ssizeEpi powerEpiInt'), what: ['The share of all subjects in whom the event is seen before the study ends, from 0 to 1. The lower it is, the more subjects are needed.', '全体のうち、研究が終わるまでに出来事が起きる人の割合です (0 から 1)。低いほど、必要な人数が増えます。'], tip: PLANNING },
  { of: on('rho2', 'numDEpi powerEpi ssizeEpi'), what: ['The squared correlation between the factor under study and the other covariate of the model. The more they overlap, the more subjects are needed.', '調べる要因と、モデルに入れるもう 1 つの共変量との相関係数を 2 乗した値です。2 つが似ているほど、必要な人数が増えます。'], tip: ['0 in a randomised trial.', '無作為に割り付けた試験なら 0。'] },
  { of: ['powerEpiInt.covariates'], what: ['How the two factors occur together. With counts of a pilot study, enter mya: neither, myb: only the second, myc: only the first, myd: both.', '2 つの要因の組合せです。予備調査の人数なら、mya にどちらもなし、myb に 2 つ目だけ、myc に 1 つ目だけ、myd に両方ありの人数を入れます。'] },
  { of: on('timeUnit', 'powerStratify ssizeStratify'), what: ['The length of the whole study divided by the length of the entry period: 5 / 4 = 1.25 for 4 years of entry and 1 more year of follow-up.', '研究全体の長さを、登録期間の長さで割った値です。登録が 4 年、その後の追跡が 1 年なら 5 ÷ 4 = 1.25 です。'] },
  { of: on('lambda0Vec', 'powerStratify ssizeStratify'), what: ['How often the event occurs in group 0 of each stratum, per entry period. With 4 years of entry and 0.1 per year it is 0.4. One value for each stratum.', '各層の群 0 で、登録期間の長さあたりに出来事が起きる率です。登録が 4 年、1 年あたり 0.1 なら 0.4 です。層ごとに 1 つ入れます。'], tip: PLANNING },
  { of: on('gVec', 'powerStratify ssizeStratify'), what: ['The share of all subjects in each stratum. One value for each stratum, adding up to 1.', '全体のうち、各層に入る人の割合です。層ごとに 1 つ入れ、合計を 1 にします。'] },
  { of: on('PVec', 'powerStratify ssizeStratify'), what: ['The share of group 1 within each stratum: 0.5 where both groups are equally large. One value for each stratum.', '各層の中で、群 1 に入る人の割合です。2 群が同じ人数なら 0.5 です。層ごとに 1 つ入れます。'], tip: ['0.5 in every stratum.', 'どの層も 0.5。'] },
  { of: on('HR', 'powerStratify ssizeStratify'), what: ['The hazard ratio you expect, group 1 against group 0, taken to be the same in every stratum.', '予想するハザード比 (群 1 ÷ 群 0) です。どの層でも同じと考えます。'], tip: PLANNING },

  // Estimates of one proportion or mean
  { of: ['epiSssimpleestb.Py'], what: ['The proportion you expect, from 0 to 1.', '予想する割合を、0 から 1 で入れます。'], tip: ['use earlier studies. With an absolute error, 0.5 gives the largest number and so is always safe.', '先行研究の値を使います。誤差を絶対値で決めるなら、0.5 が最も多い人数になるので安全です。'] },
  { of: ['epiSssimpleestc.xbar'], what: ['The mean you expect. It matters only when the error is given relative to it.', '予想する平均です。誤差を「推定値に対する割合」で決めるときだけ、結果に影響します。'], tip: PLANNING },
  { of: ['epiSssimpleestc.sigma'], what: ['The standard deviation you expect. Twice as large needs four times as many subjects.', '予想する標準偏差です。2 倍になると、必要な人数は 4 倍になります。'], tip: PLANNING },
  { of: ['epiSssimpleestb.epsilon', 'epiSssimpleestc.epsilon'], what: ['How far the estimate may be from the true value: half the width of the confidence interval. Half the error needs about four times as many subjects.', '推定値が本当の値からずれてもよい大きさで、信頼区間の幅の半分にあたります。半分にすると、必要な人数は約 4 倍になります。'] },
  { of: ['epiSssimpleestb.error', 'epiSssimpleestc.error'], what: ['How the error above is meant.', '上の誤差を、どちらの意味で入れたかを選びます。'], choices: { relative: ['As a share of the expected value: 0.1 with an expected 20 % means ±2 points.', '予想する値に対する割合です。予想が 20 % で 0.1 なら、±2 ポイントです。'], absolute: ['In the unit of the value itself: 0.1 with an expected 20 % means ±10 points.', '値そのものの単位です。予想が 20 % で 0.1 なら、±10 ポイントです。'] } },
  { of: ['epiSssimpleestb.N', 'epiSssimpleestc.N'], what: ['How many people there are in all. A small population needs fewer subjects. Empty means very many.', '調べたい集団の全体の人数です。集団が小さいと、必要な人数は減ります。空欄なら、とても多いとみなします。'] },
  { of: ['epiSssimpleestb.se'], what: ['The share of those with the condition whom the test finds. 1 is a test without errors.', '病気などのある人を、検査が正しく陽性にする割合です。1 なら誤りのない検査です。'] },
  { of: ['epiSssimpleestb.sp'], what: ['The share of those without the condition whom the test clears. 1 is a test without errors.', '病気などのない人を、検査が正しく陰性にする割合です。1 なら誤りのない検査です。'] },
  { of: ['epiSssimpleestb.confLevel', 'epiSssimpleestc.confLevel'], what: ['How sure you want to be that the error stays within the limit. The higher it is, the more subjects are needed.', 'ずれが決めた範囲に収まることを、どのくらい確かにしたいかです。高くするほど、必要な人数が増えます。'], tip: ['0.95.', '0.95。'] },

  // Phase II and group sequential designs
  { of: ['ph2single.pu', 'ph2simon.pu'], what: ['A response rate so low that the treatment is not worth studying further.', '「これなら、開発を続ける価値がない」という低い奏効率です。'], tip: ['often the rate of the standard treatment.', '標準治療の奏効率をよく使います。'] },
  { of: ['ph2single.pa', 'ph2simon.pa'], what: ['A response rate high enough to go on with the treatment. The nearer it is to the unacceptable rate, the more patients are needed.', '「これなら、開発を続けたい」という高い奏効率です。許容できない奏効率に近いほど、必要な人数が増えます。'] },
  { of: ['ph2single.ep1', 'ph2simon.ep1'], what: ['The largest acceptable chance of going on with a treatment that is not worth it.', '価値のない治療なのに、開発を続けると判定してしまう確率の上限です。'], tip: ['0.05 or 0.1.', '0.05 か 0.1。'] },
  { of: ['ph2single.ep2', 'ph2simon.ep2'], what: ['The largest acceptable chance of dropping a treatment that is good. 0.2 means a power of 80 %.', 'よい治療なのに、開発をやめると判定してしまう確率の上限です。0.2 なら検出力は 80 % です。'], tip: ['0.1 or 0.2.', '0.1 か 0.2。'] },
  { of: ['ph2single.nsoln'], what: ['How many designs are listed, from the smallest number of patients up.', '人数の少ないものから順に、いくつのデザインを一覧に出すかです。'] },
  { of: ['ph2single.nmax', 'ph2simon.nmax', 'selectionDesign.nMax'], what: ['The search stops at this number of patients. Raise it when no design is found.', 'この人数まで調べて、計算を止めます。「見つからない」と出たら大きくします。'] },
  { of: ['selectionDesign.p'], what: ['The response rate you expect in all arms but the best, from 0 to 1.', '最もよい群を除く、ほかの群で予想する奏効率です (0 から 1)。'], tip: PLANNING },
  { of: ['selectionDesign.D'], what: ['How much higher the response rate of the best arm is. 0.15 means 15 points. The smaller it is, the more patients are needed.', '最もよい群の奏効率が、ほかの群よりどれだけ高いかです。0.15 なら 15 ポイントです。小さいほど、必要な人数が増えます。'] },
  { of: ['selectionDesign.k'], what: ['How many treatments are compared to pick the best one.', '最もよいものを選ぶために、いくつの治療を比べるかです。'] },
  { of: ['selectionDesign.probability'], what: ['How sure you want to be that the truly best arm comes out on top. Not used when the number of patients is given.', '本当に最もよい群が、結果でも 1 位になる確率の目標です。患者数を入れたときは使いません。'], tip: ['0.9.', '0.9。'] },
  { of: on('ifrac', STAGES), what: ['When the data are looked at, as shares of all the data: 0.5 and 1 mean once halfway and once at the end. For survival it is the share of the events. The last one is 1.', 'データを途中で解析する時点を、全体に対する割合で入れます。0.5 と 1 なら、半分の時点と最後の 2 回です。生存時間では出来事の数の割合です。最後は必ず 1 にします。'] },
  { of: on('deltaEb', STAGES), what: ['How hard it is to stop early for success. 0.5: very hard at first, and the last test is almost an ordinary one (O’Brien–Fleming). 0: equally hard at every look (Pocock), which stops earlier but needs more subjects in all.', '有効と判定して早く終える基準の厳しさです。0.5 なら初めはとても厳しく、最後はふつうの検定に近くなります (O’Brien–Fleming)。0 なら毎回同じ厳しさで (Pocock)、早く終わりやすい代わりに全体の人数が増えます。'], tip: ['0.5.', '0.5。'] },
  { of: on('deltaFb', STAGES), what: ['Adds a limit for stopping early because success has become unlikely. 0.5 stops rarely at first, 0 more readily. Empty means no such limit.', '「もう有効とは示せそうにない」と早く終える基準を加えます。0.5 なら初めはめったに止まらず、0 なら止まりやすくなります。空欄なら、この基準は使いません。'], tip: ['leave it empty.', '空欄のまま。'] },
  { of: ['gsdesignBinomial.pooledVariance'], what: ['Works out the scatter from both groups together instead of from each. Choose what the later test will do; the size changes little.', '割合のばらつきを、群ごとではなく両群をまとめて計算します。あとで行う検定に合わせて選びます。人数はあまり変わりません。'], tip: ['off.', 'オフ。'] },
  { of: ['gsdesignBinomial.CPS'], what: ['Raises the size slightly, for a test that treats counts carefully (Fisher’s exact test or a continuity correction).', '人数を少し多めにします。Fisher の正確検定や、連続性の補正をした検定を使うときに合います。'], tip: ['on.', 'オン。'] },
];

const BY_FIELD = new Map(GENERATED_HELP.flatMap((entry) => entry.of.map((field) => [field, entry])));
/** The entry for a setting (`function.setting`), or undefined. */
export const generatedHelpOf = (field) => BY_FIELD.get(field);
