// Advice and explanations written after the other files (docs/UI_SPECIFICATION.ja.md §67), in English and Japanese only:
// { key: [en, ja] }. The other languages show the English until they are translated; the rows then move to the files of
// their analyses. tests/option-texts.test.js keeps these apart from the texts that must be there in all 8 languages.
export default {
  // Survival
  'field.survivalFun.tip': ['the survival probability. It is what readers expect.', '生存確率にします。読む人が見慣れている図です。'],
  'field.survivalRmean.tip': ['the same limit for all groups, so that they can be compared.', 'どの群も同じ上限にします。群どうしを比べられます。'],

  // Control charts
  'field.qualityQccType.tip': [
    'one measurement at a time: individual values. Several measured together: group means. Good or bad items: the proportion of defectives. Counted flaws: flaws per unit.',
    '1 つずつ測った値なら「個々の測定値」、数個ずつまとめて測ったなら「グループごとの平均」、良品か不良品かなら「不良の割合」、傷などを数えたなら「単位あたりの欠点の数」です。',
  ],

  // Propensity score
  'field.psEstimand.tip': [
    'ATT when the question is whether the treatment helped those who received it; ATE when it is whether everyone should receive it.',
    '「受けた人に効いたか」を知りたいなら ATT、「全員に行うとどうなるか」を知りたいなら ATE です。',
  ],
  'field.psWeightMethod.tip': [
    'the regression model. Try another only when the balance is still poor, before looking at the outcome.',
    '「回帰モデル (標準)」から始めます。それでもバランスが取れないときだけ、アウトカムを見る前にほかを試します。',
  ],
  'field.psWeightLink.tip': ['logit.', '「ロジット」のままにします。'],
  'choice.psWeightLink.logit.note': ['The usual logistic regression.', 'ふつうのロジスティック回帰です。'],
  'choice.psWeightLink.probit.note': ['Based on the normal distribution. The scores are nearly the same as with logit.', '正規分布をもとにした形です。スコアはロジットとほとんど同じになります。'],
  'choice.psWeightLink.cauchit.note': ['The scores approach 0 and 1 more slowly, so a few unusual people influence the model less.', 'スコアが 0 や 1 に近づくのがゆっくりです。少数の変わった人に、モデルが引きずられにくくなります。'],
  'choice.psWeightLink.cloglog.note': ['Not symmetric: the scores approach 0 slowly and 1 quickly.', '左右対称でない形です。スコアは 0 にはゆっくり、1 には速く近づきます。'],
  'field.psOutcomeType.tip': ['do not compare yet. Choose the outcome after the balance is good enough.', '「まだ比べない」のままにし、バランスが取れてからアウトカムを選びます。'],
  'choice.psTrim.0.note': ['The weights are used as they are.', '重みをそのまま使います。'],
  'choice.psTrim.0.01.note': ['The largest 1% of the weights are lowered to the value just below them.', '最も大きい 1% の重みを、そのすぐ下の値まで下げます。'],
  'choice.psTrim.0.02.note': ['The largest 2% of the weights are lowered to the value just below them.', '最も大きい 2% の重みを、そのすぐ下の値まで下げます。'],
  'choice.psTrim.0.05.note': ['The largest 5% of the weights are lowered to the value just below them.', '最も大きい 5% の重みを、そのすぐ下の値まで下げます。'],
  'choice.psTrim.0.1.note': ['The largest 10% of the weights are lowered. This changes the result most.', '最も大きい 10% の重みを下げます。結果がいちばん大きく変わります。'],

  // Several variables together
  'field.multivariateMethod.tip': [
    'to replace many measurements by a few: principal components. To find similar rows: hierarchical clustering. To compare known groups on several outcomes: MANOVA.',
    '多くの測定値を少数にまとめたいなら主成分分析、似た行を見つけたいなら階層的クラスター、分かっている群を複数の結果で比べたいなら MANOVA です。',
  ],
  'field.multivariateKmeansAlgorithm.tip': ['Hartigan–Wong. The groups are usually the same with all of them.', '「Hartigan–Wong」のままにします。ふつうは、どれでも同じグループになります。'],
  'field.multivariateMcaLambda.tip': ['adjusted.', '「調整した慣性」のままにします。'],
  'choice.multivariateMcaLambda.adjusted.note': ['Corrects the share of each axis, which the two other ways show too small.', '各軸の割合を直します。ほかの 2 つでは、割合が小さく出すぎます。'],
  'choice.multivariateMcaLambda.indicator.note': ['Analyses a table with one row per person and 0 or 1 for each category. The shares of the axes come out small.', '1 人 1 行で、カテゴリごとに 0 か 1 を入れた表を分析します。軸の割合は小さめに出ます。'],
  'choice.multivariateMcaLambda.Burt.note': ['Analyses the counts of every pair of columns in one table. The axes are the same as those of the 0/1 table; the scale differs.', '列のすべての組の度数を並べた表を分析します。軸は 0/1 の表と同じで、目盛りが違います。'],
  'choice.cutBy.k.note': ['You say how many groups you want.', 'ほしいグループの数を入れます。'],
  'choice.cutBy.h.note': ['Rows that join below this height of the tree are one group. The number of groups follows.', '樹形図で、この高さより下でつながる行を 1 つのグループにします。グループの数は自動で決まります。'],

  // Generalised linear models
  'field.glmQuasiVariance.tip': [
    'proportions: the same shape as proportions. Counts: proportional to the mean. Positive amounts whose spread grows with their size: the square of the mean.',
    '割合なら「割合と同じ形」、回数なら「平均に比例」、値が大きいほどばらつく正の量なら「平均の 2 乗に比例」です。',
  ],
  'choice.glmQuasiVariance.constant.note': ['The spread does not depend on the mean, as in ordinary regression.', 'ばらつきは平均によりません。ふつうの線形回帰と同じです。'],
  'choice.glmQuasiVariance.mu(1-mu).note': ['Largest around 50% and small near 0% and 100%. For proportions.', '50% のあたりで最も大きく、0% や 100% の近くで小さくなります。割合に使います。'],
  'choice.glmQuasiVariance.mu.note': ['When the mean doubles, so does the variance. For counts.', '平均が 2 倍なら、分散も 2 倍です。回数に使います。'],
  'choice.glmQuasiVariance.mu^2.note': ['The standard deviation is a fixed share of the mean. For costs, times and concentrations.', '標準偏差が、平均に対していつも同じ割合です。費用・時間・濃度などに使います。'],
  'choice.glmQuasiVariance.mu^3.note': ['The spread grows even faster with the mean. Rarely needed.', '平均が大きくなると、ばらつきがさらに速く増えます。使うことはまれです。'],
  'field.standardErrors.tip': [
    'several rows from the same person or site: the one for grouped rows. A spread that differs between rows: HC3. Otherwise the usual ones.',
    '同じ人や施設の行が複数あるなら「まとまりのある行」、ばらつきが行によって違いそうなら「HC3」、どちらでもなければ「通常」です。',
  ],
  'choice.glmConfintTest.LRT.note': ['Compares how well the data fit with and without the effect. The standard way.', '効果があるときとないときの、当てはまりの差から求めます。標準の方法です。'],
  'choice.glmConfintTest.Rao.note': ['Matches the score test. The result is usually close to that of the likelihood ratio.', 'スコア検定に対応する区間です。ふつうは尤度比とほとんど同じです。'],
  'choice.glmAnovaTest.Chisq.note': ['For yes/no outcomes and counts, whose spread is fixed by the distribution.', 'あり・なしや回数のように、ばらつきの大きさが分布で決まっているときに使います。'],
  'choice.glmAnovaTest.Rao.note': ['Another test of the same question. Usually close to the likelihood ratio.', '同じことを別の式で調べます。ふつうは尤度比とほとんど同じです。'],
  'choice.glmAnovaTest.Cp.note': ['Compares models by how well they predict; the smaller the better. It is not a test.', '予測のよさでモデルを比べる値で、小さいほどよいモデルです。検定ではありません。'],
  'choice.glmAnovaTest.none.note': ['Only the deviance and the degrees of freedom are shown.', '逸脱度と自由度だけを出します。'],

  // Robust standard errors in the generated forms (the code is put behind the name)
  'choice.gen.type.HC0': ['Robust, without a correction', 'ロバスト: 補正なし'],
  'choice.gen.type.HC1': ['Robust, corrected for the number of terms', 'ロバスト: 項の数に合わせた補正'],
  'choice.gen.type.HC2': ['Robust, small correction', 'ロバスト: 小さい補正'],
  'choice.gen.type.HC3': ['Robust, careful with small samples', 'ロバスト: 少人数向けの慎重な補正'],
  'choice.gen.type.HC4': ['Robust, for unusual rows', 'ロバスト: かけ離れた行がある場合'],
  'choice.gen.type.HC4m': ['Robust, for unusual rows (modified)', 'ロバスト: かけ離れた行がある場合の改良版'],
  'choice.gen.type.HC5': ['Robust, for very unusual rows', 'ロバスト: 大きくかけ離れた行がある場合'],

  // Tests and estimated means
  'field.frequencyGoodness.tip': ['no test, unless there are shares to compare with that were known before the data.', '比べる相手の割合がデータを見る前から決まっているとき以外は、「検定しない」にします。'],
  'choice.frequencyGoodness.none.note': ['Only the counts and the percentages.', '件数と割合だけを出します。'],
  'choice.frequencyGoodness.equal.note': ['For example, whether births are spread evenly over the days of the week.', '例: 出生が、どの曜日にも同じように起きているか。'],
  'choice.frequencyGoodness.given.note': ['For example, whether the blood groups follow the shares known for the population.', '例: 血液型の割合が、知られている集団の割合と合っているか。'],
  'choice.nonparametricCorrect.2.note': ['As with one term, with one more. Rarely changes the result.', '項が 1 つのときと同じ考え方で、もう 1 つ足します。結果が変わることはまれです。'],
  'choice.nonparametricCorrect.3.note': ['As with one term, with two more. Rarely changes the result.', '項が 1 つのときと同じ考え方で、あと 2 つ足します。結果が変わることはまれです。'],
  'choice.emmAdjust.holm.note': ['Misses fewer differences than Bonferroni and is just as safe. The intervals are those of Bonferroni.', 'Bonferroni と同じだけ安全で、違いの見落としは少なくなります。区間は Bonferroni のものを出します。'],

  // Time series
  'field.arimaIncludeConstant.tip': ['leave it as it is.', '変えずにそのまま使います。'],
  'field.loessDegree.tip': ['leave it as it is.', '変えずにそのまま使います。'],
  'choice.arimaSearchApproximation.auto.note': ['Quick for long series, exact for short ones.', '長い系列では速く、短い系列では正確に計算します。'],
  'choice.arimaSearchApproximation.yes.note': ['Ranks the candidates by a quick calculation. The best model may be missed.', '簡単な計算で候補を順位づけします。最もよいモデルを見落とすことがあります。'],
  'choice.arimaSearchApproximation.no.note': ['Calculates every candidate in full. Slow for long series.', 'すべての候補を正式に計算します。長い系列では時間がかかります。'],
};
