// "When unsure" for settings with three or more choices whose explanation (the other files) has none: { of, tip: [en, ja] }.
// A `*.setting` holds for every function without an entry of its own. No recommendation is made where there is no ground
// for one: then the setting is left as it is.
import { on } from './on.js';

const LEAVE = ['leave it as it is.', '変えずにそのまま使います。'];
const OUTCOME = ['choose by the kind of outcome: a measurement, yes or no, or a count.', '結果の種類で選びます。測定値か、あり・なしか、回数かです。'];
const EFFECT = [
  'ATT for the average effect in those who received the treatment; ATE for the average effect if the whole target population received it. Neither is the effect in one person.',
  '治療を受けた人での平均の効果を知りたいなら ATT、対象の集団の全員が受けた場合の平均の効果を知りたいなら ATE です。どちらも、一人ひとりの効果ではありません。',
];
export default [
  { of: ['*.alternative'], tip: ['two-sided. One side only when it was decided before seeing the data that only that direction matters.', '両側にします。片側は、一方の向きだけを調べると、データを見る前に決めていたときだけです。'] },
  { of: on('alternative', 'etaSquared epsilonSquared omegaSquared shirleyWilliamsTest'), tip: LEAVE },
  { of: ['*.naAction'], tip: LEAVE },
  { of: on('test', 'add1 drop1'), tip: ['the F test for a linear regression, the likelihood ratio test for yes/no outcomes and counts.', '線形回帰なら F 検定、あり・なしや回数のモデルなら尤度比検定です。'] },
  { of: on('estimand', 'balTab weightit match'), tip: EFFECT },
  { of: on('type', 'betaregPredict'), tip: ['the original scale of the outcome: it is the predicted proportion.', '結果の元の尺度にします。予測した割合がそのまま出ます。'] },
  { of: on('type', 'clmmPredict clmPredict'), tip: ['the probability of the category. The most likely category alone hides how sure the prediction is.', 'カテゴリの確率にします。最もありそうなカテゴリだけでは、予測がどのくらい確かかが分かりません。'] },
  { of: on('input', 'ciCoords coords'), tip: ['the cut-off value. Choose sensitivity or specificity when that is what you want to fix, for example at 0.9.', 'カットオフ値にします。「感度を 0.9 にしたい」のように、感度か特異度を先に決めるときは、それを選びます。'] },
  { of: on('test', 'cohenES'), tip: ['the test you are going to use for the comparison.', '実際に行う予定の検定を選びます。'] },
  { of: on('size', 'cohenES'), tip: ['medium, but only when nothing is known. An effect from earlier studies, or the smallest that matters, is better.', '手がかりがまったくないときだけ「中」にします。先行研究の値や、意味のある最も小さい差から決めるほうが確かです。'] },
  { of: on('type', 'convolve croston'), tip: LEAVE },
  { of: on('method', 'corTest'), tip: ['Pearson when the points lie roughly along a line; Spearman when one keeps rising or falling with the other along a curve. Neither suits a U shape. Look into outliers first.', '点がほぼ直線に沿うなら Pearson、曲線でも増え続けるか減り続けるなら Spearman です。U 字型には、どちらも向きません。外れ値は、先に原因を確かめてください。'] },
  { of: on('type', 'coxphResiduals'), tip: ['scaled Schoenfeld residuals to check proportional hazards, changes in the coefficients to find influential people.', '比例ハザード性を確かめるなら、尺度をそろえた Schoenfeld 残差です。結果を大きく動かす人を探すなら、係数の変化です。'] },
  { of: on('family', 'cvGlmnet glmnet geeglm glmer'), tip: OUTCOME },
  { of: on('distribution', 'distSummary'), tip: ['the normal distribution for measurements, the binomial for a number of successes, the Poisson for a number of events.', '測定値なら正規分布、成功した数なら二項分布、起きた回数ならポアソン分布です。'] },
  { of: on('rotation', 'factanal'), tip: ['promax when the factors may be related, as abilities and symptoms usually are.', '能力や症状のように、因子どうしに関連がありそうならプロマックスにします。'] },
  { of: on('scores', 'factanal'), tip: ['none, unless each person’s value is needed for another analysis.', '1 人ずつの値をほかの分析に使うとき以外は、求めません。'] },
  { of: on('test', 'free1wayConfint free1waySummary'), tip: LEAVE },
  { of: on('what', 'free1wayConfint'), tip: ['the shift. The probability that a value of the second group is larger is easier to explain.', 'まず「群の間のずれ」にします。人に説明するなら「2 番目の群のほうが大きい確率」が分かりやすい値です。'] },
  { of: on('type', 'loglmResiduals'), tip: ['Pearson. Cells beyond about ±2 deserve a closer look; with many cells some go beyond it by chance.', 'Pearson 残差にします。±2 は、詳しく見るマスを選ぶ目安です。マスが多いと、偶然に超えるものも出ます。'] },
  { of: on('direction', 'multiclassRoc'), tip: ['choose it yourself when you know it. The automatic choice follows the data, which can make the area look better.', '分かっているなら自分で選びます。自動ではデータに合わせて決めるので、面積がよく見えることがあります。'] },
  { of: on('lagMethod', 'ocsbTest'), tip: LEAVE },
  { of: on('type', 'powerTTest pwrTTest'), tip: ['two groups for different people, paired for the same people measured twice, one group for a comparison with a fixed value.', '別々の人を比べるなら 2 群、同じ人を 2 回測るなら対応あり、決まった値と比べるなら 1 群です。'] },
  { of: on('interval', 'predict'), tip: ['the confidence interval for the mean of many people, the prediction interval for one new person.', '大勢の平均を知りたいなら信頼区間、新しい 1 人の値を予想するなら予測区間です。'] },
  { of: on('se', 'rqSummary'), tip: LEAVE },
  { of: on('direction', 'step stepAIC'), tip: ['both directions. Whatever is chosen this way needs checking with new data.', '項を足したり除いたりする方法にします。どの方法で選んだモデルも、新しいデータで確かめる必要があります。'] },
  { of: on('rmean', 'survfit'), tip: ['the same limit for all groups, so that they can be compared.', 'どの群も同じ上限にします。群どうしを比べられます。'] },
  { of: on('type', 'survregResiduals'), tip: ['deviance residuals to find people who do not fit, changes in the coefficients to find influential ones.', 'モデルに合わない人を探すなら逸脱度残差、結果を大きく動かす人を探すなら係数の変化です。'] },
  { of: on('ses', 'wilcoxTOST'), tip: LEAVE },
];
