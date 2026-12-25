// ROC curves, diagnostic accuracy, tests of proportions, effect sizes, agreement and method comparison. Checked against the calculation engine.
import { on } from './on.js';

const LEAVE = ['leave it as it is.', '変えずにそのまま使います。'];
const CURVE_RANGE = ['Which axis the range of the partial area refers to.', '面積の範囲を、どちらの軸で指定するかです。'];
const WALD = ['The simplest formula. Too narrow in small groups, and of no width when nobody or everybody has the outcome.', '最も単純な計算式です。人数が少ないと狭すぎ、該当者が 0 人または全員だと幅がなくなります。'];
const EXACT = ['Never covers the true value less often than promised, and so is rather wide. For small numbers and for caution.', '真の値を含む割合が、決めた水準を下回りません。その分、広めになります。人数が少ないときや、慎重に示したいときに使います。'];
const WILSON = ['Works well for small numbers too, and for proportions near 0 or 1.', '人数が少ないときや、割合が 0 や 1 に近いときにも、うまく働きます。'];
const JEFFREYS = ['Based on Bayesian reasoning. Narrower than the exact interval; at times slightly too narrow.', 'ベイズの考え方による区間です。正確な区間より狭く、ときに少し狭すぎることがあります。'];
const MN = ['Compares the data with each possible difference in turn. Reliable in small groups; often used in clinical trials.', '考えられる差を 1 つずつデータと比べて求めます。人数が少なくても信頼でき、臨床試験でよく使われます。'];
const MEE = ['Almost the same as Miettinen–Nurminen, without its small correction for the sample size.', 'Miettinen–Nurminen とほとんど同じ方法で、人数による小さな補正がありません。'];
const DELONG = ['A formula that assumes no shape for the values. Only for the whole area, not for a part of it.', '値の分布の形を仮定しない計算式です。面積の全体にだけ使え、一部の面積には使えません。'];
const BOOTSTRAP = ['Draws the people again many times. Also works for a part of the area.', '人を何度も選び直して求めます。面積の一部にも使えます。'];

export default [
  // The ROC curve
  { of: on('levels', 'roc rocTest'), what: ['The two values of the outcome: first the one without the condition, then the one with it, such as B, M. Left empty, the first two in number or alphabetical order are used. Put values with spaces in brackets and quotes: ["no disease", "disease"].', '結果の列の 2 つの値を、病気などのない方、ある方の順に入れます (例: B, M)。空欄なら、数やアルファベットの順で最初の 2 つを使います。空白を含む値は ["no disease", "disease"] のように、括弧と引用符を付けます。'], tip: ['check the order; the wrong one swaps sensitivity and specificity.', '順番を確かめてください。逆だと、感度と特異度が入れ替わります。'] },
  {
    of: ['roc.direction', 'rocTest.direction'],
    what: ['Whether people with the condition are expected to have higher or lower values. When two curves are compared, it is used only if they are calculated here from columns.', '病気などのある人の値が、高いと考えるか、低いと考えるかを決めます。2 本の曲線の比較では、列からその場で曲線を計算するときだけ使います。'],
    choices: {
      auto: ['Higher if their median is at least that of the others, otherwise lower. A marker that works the wrong way round can go unnoticed.', '該当者の中央値が、ほかの人の中央値以上なら「高い」、そうでなければ「低い」とします。予想と逆向きの検査値でも、気づかないことがあります。'],
      '<': ['A high value speaks for the condition. An area below 0.5 then means that it is the other way round.', '値が高いほど病気などを疑う検査に使います。面積が 0.5 より小さければ、実際は逆向きです。'],
      '>': ['A low value speaks for the condition. An area below 0.5 then means that it is the other way round.', '値が低いほど病気などを疑う検査に使います。面積が 0.5 より小さければ、実際は逆向きです。'],
    },
    tip: ['choose the direction yourself when it is known beforehand.', '向きが前もって分かっているなら、自分で選びます。'],
  },
  {
    of: ['multiclassRoc.direction'],
    what: ['Two classes at a time are compared, and the area is averaged over all pairs. This decides which class of a pair is expected to have the higher values. The later class in the order counts as the case.', '群を 2 つずつ比べ、すべての組の面積を平均します。その組のどちらの群の値が高いと考えるかを決めます。順番が後の群を「該当者」とします。'],
    choices: {
      auto: ['Decided for each pair from the medians. For classes without a natural order.', '組ごとに、中央値から決めます。群に決まった順序がないときに使います。'],
      '<': ['The values are expected to rise from the first class to the last.', '最初の群から最後の群へ、値が高くなると考えるときに使います。'],
      '>': ['The values are expected to fall from the first class to the last.', '最初の群から最後の群へ、値が低くなると考えるときに使います。'],
    },
  },
  { of: ['auc.partialAuc'], what: ['Calculates only the area in this range, not the whole. 1, 0.8 is the part where the specificity (or the sensitivity) is between 0.8 and 1. Empty means the whole area.', '面積の全体ではなく、この範囲だけを求めます。1, 0.8 なら、特異度 (または感度) が 0.8 から 1 の部分です。空欄なら全体を求めます。'], tip: ['leave it empty, unless only a part of the curve matters in practice.', '空欄。実際に使うのが曲線の一部だけのときに指定します。'] },
  { of: on('partialAuc', 'ciAuc rocTest varRoc covRoc'), what: ['Uses only the area in this range. 1, 0.8 is the part where the specificity (or the sensitivity) is between 0.8 and 1. The DeLong method cannot be used with it; the bootstrap can. Empty means the whole area.', 'この範囲の面積だけを使います。1, 0.8 なら、特異度 (または感度) が 0.8 から 1 の部分です。DeLong の方法は使えず、ブートストラップなら使えます。空欄なら全体を使います。'], tip: ['leave it empty, unless only a part of the curve matters in practice.', '空欄。実際に使うのが曲線の一部だけのときに指定します。'] },
  { of: on('focus', 'auc ciAuc rocTest varRoc covRoc'), what: CURVE_RANGE, choices: { specificity: ['For tests that must rarely be positive in healthy people.', '健康な人を誤って陽性にしたくない検査に向きます。'], sensitivity: ['For tests that must rarely miss the disease.', '病気を見逃したくない検査に向きます。'] } },
  { of: on('correct', 'auc ciAuc rocTest varRoc covRoc'), what: ['Rescales the area of a range so that 0.5 is no better than chance and 1 is perfect. Without it, the area can be no larger than the width of the range: 0.2 from 0.8 to 1. Has no effect on the whole area.', '範囲を決めた面積を、0.5 が当てずっぽう、1 が完全になるように直します。直さないと、面積は範囲の幅 (0.8 から 1 なら 0.2) を超えません。面積の全体には影響しません。'], tip: ['on when you report a partial area, and say so.', '一部の面積を報告するときはオン。直したことも書きます。'] },
  // Its uncertainty
  { of: ['ciAuc.method'], what: ['How the confidence interval of the area is worked out.', '面積の信頼区間を、どう求めるかを決めます。'], choices: { delong: DELONG, bootstrap: BOOTSTRAP }, tip: ['DeLong; the bootstrap for a partial area.', 'DeLong。一部の面積ならブートストラップ。'] },
  {
    of: ['varRoc.method', 'covRoc.method'],
    what: ['How the uncertainty of the area is worked out.', '面積のばらつきを、どう見積もるかを決めます。'],
    choices: { delong: DELONG, bootstrap: BOOTSTRAP, obuchowski: ['Assumes that the values, perhaps after a transformation, are normal in both groups. Meant for planning the size of a study. A range can be given only for the specificity.', '両方の群の値が、必要なら変換したうえで、正規分布すると考えます。研究の人数を計画するための方法です。範囲は特異度でだけ指定できます。'] },
    tip: ['DeLong; the bootstrap for a partial area.', 'DeLong。一部の面積ならブートストラップ。'],
  },
  {
    of: ['rocTest.method'],
    what: ['What is compared between the two curves, and how.', '2 本の曲線の、何をどう比べるかを決めます。'],
    choices: {
      delong: ['Compares the whole areas by a formula. The usual choice.', '面積の全体を、計算式で比べます。ふつうはこれです。'],
      bootstrap: ['Compares the areas by drawing the people again many times. Needed for a partial area.', '人を何度も選び直して、面積を比べます。一部の面積を比べるときに必要です。'],
      venkatraman: ['Asks whether the curves differ anywhere, even when their areas are equal, as when they cross. Two-sided only, and not for a partial area.', '面積が同じでも、曲線がどこかで違うかを調べます。曲線が交わるときに役立ちます。両側だけで、一部の面積には使えません。'],
      specificity: ['Compares the sensitivities where both tests have the specificity entered under “Specificity”.', '両方の検査が「特異度」に入れた値になる点で、感度を比べます。'],
      sensitivity: ['Compares the specificities where both tests have the sensitivity entered under “Sensitivity”.', '両方の検査が「感度」に入れた値になる点で、特異度を比べます。'],
    },
    tip: ['DeLong.', 'DeLong。'],
  },
  { of: ['rocTest.specificity'], what: ['Used only with “Sensitivity at a given specificity”: the specificity at which the sensitivities are compared, such as 0.9.', '「決めた特異度での感度」を選んだときだけ使います。感度を比べる点の特異度です (例: 0.9)。'], tip: ['the specificity needed in practice, chosen before seeing the data.', '実際に必要な特異度を、データを見る前に決めます。'] },
  { of: ['rocTest.sensitivity'], what: ['Used only with “Specificity at a given sensitivity”: the sensitivity at which the specificities are compared, such as 0.9.', '「決めた感度での特異度」を選んだときだけ使います。特異度を比べる点の感度です (例: 0.9)。'], tip: ['the sensitivity needed in practice, chosen before seeing the data.', '実際に必要な感度を、データを見る前に決めます。'] },
  { of: ['rocTest.paired'], what: ['On: both tests were done in the same people. If you do not touch it, this is found out from the data. Turning it on for curves of different people gives an error.', 'オンにすると、2 つの検査を同じ人たちに行ったものとして比べます。触らなければ、データから自動で判断します。別の人たちの曲線でオンにするとエラーになります。'], tip: LEAVE },
  { of: on('bootN', 'ciAuc covRoc varRoc'), what: ['Used only with the bootstrap: how often the people are drawn again. More gives steadier results but takes longer.', 'ブートストラップのときだけ使います。人を選び直す回数です。多いほど結果が安定しますが、時間がかかります。'], tip: ['2000.', '2000。'] },
  { of: ['ciCoords.bootN'], what: ['How often the people are drawn again to find the interval. More gives steadier results but takes longer.', '区間を求めるために、人を選び直す回数です。多いほど結果が安定しますが、時間がかかります。'], tip: ['2000.', '2000。'] },
  { of: ['rocTest.bootN'], what: ['How often the people are drawn again or, for whole curves (Venkatraman), the values are exchanged at random. Not used by DeLong. More gives steadier results but takes longer.', '人を選び直す回数です。曲線の全体 (Venkatraman) では、値を無作為に入れ替える回数です。DeLong では使いません。多いほど結果が安定しますが、時間がかかります。'], tip: ['2000.', '2000。'] },
  { of: on('bootStratified', 'ciAuc covRoc rocTest varRoc'), what: ['Used only with the bootstrap: keeps the numbers of people with and without the disease the same in every draw.', 'ブートストラップのときだけ使います。選び直すたびに、病気のある人とない人の人数を元のまま保ちます。'], tip: ['on.', 'オン。'] },
  { of: ['ciCoords.bootStratified'], what: ['Keeps the numbers of people with and without the disease the same in every draw. When off, they vary by chance.', '選び直すたびに、病気のある人とない人の人数を元のまま保ちます。オフだと、人数も偶然で変わります。'], tip: ['on.', 'オン。'] },
  // Points of the curve
  {
    of: ['coords.x'],
    what: ['For which points of the curve the sensitivity, specificity, predictive values and so on are shown. You can also write cut-offs of your own, such as 4, 6.', '感度・特異度・的中率などを、曲線のどの点について出すかを決めます。4, 6 のように、自分でカットオフ値を書くこともできます。'],
    choices: { all: ['One row for each possible cut-off.', '考えられるカットオフ値ごとに 1 行ずつ出します。'], best: ['Only the cut-off that is best by the criterion below. More than one when several are equally good.', '下の基準で最もよいカットオフ値だけを出します。同じくらいよいものが複数あれば、すべて出します。'] },
  },
  {
    of: ['ciCoords.x'],
    what: ['The cut-offs for which the intervals are calculated. You can also write your own, such as 4, 6.', '区間を求めるカットオフ値です。4, 6 のように、自分で書くこともできます。'],
    choices: { best: ['The best cut-off is searched anew in every draw, so the intervals also show how uncertain the choice of the cut-off is.', '選び直すたびに、最もよいカットオフ値を探し直します。カットオフ値の選び方の不確かさも、区間に表れます。'] },
    tip: ['your own cut-off when it is already in use.', 'すでに使われているカットオフ値があれば、その値。'],
  },
  { of: ['coords.input', 'ciCoords.input'], what: ['What the numbers you wrote for the points mean. Has no effect when a choice such as the best cut-off is used instead.', '点の欄に自分で書いた数が、何の値かを決めます。「最もよいカットオフ値」などを選んだときは関係ありません。'], choices: { threshold: ['Values of the marker. Someone exactly at the cut-off counts as positive.', '検査値そのものです。カットオフ値ちょうどの人は陽性とします。'], specificity: ['Specificities from 0 to 1: 0.9 shows the sensitivity when the specificity is 0.9.', '0 から 1 の特異度です。0.9 なら、特異度が 0.9 のときの感度が分かります。'], sensitivity: ['Sensitivities from 0 to 1: 0.9 shows the specificity when the sensitivity is 0.9.', '0 から 1 の感度です。0.9 なら、感度が 0.9 のときの特異度が分かります。'] } },
  { of: ['coords.bestMethod', 'ciCoords.bestMethod'], what: ['What makes a cut-off the best. Used only when the best cut-off is asked for.', '何をもって「最もよいカットオフ値」とするかを決めます。最もよいカットオフ値を求めるときだけ使います。'], choices: { youden: ['The largest sum of sensitivity and specificity. The most common criterion.', '感度と特異度の合計が最大になる点です。最もよく使われます。'], 'closest.topleft': ['The point nearest to a perfect test. Tends to avoid points where one of the two is much lower than the other.', '完全な検査に最も近い点です。感度と特異度の一方だけが大きく下がる点は、選ばれにくくなります。'] }, tip: ['Youden.', 'Youden。'] },
  { of: ['coords.bestWeights', 'ciCoords.bestWeights'], what: ['Two numbers for choosing the best cut-off: how many times worse it is to miss a disease than to raise a false alarm, and the share of people with the disease, such as 5, 0.1. Raising either favours sensitivity over specificity.', '最もよいカットオフ値を選ぶための 2 つの数です。見逃しが誤った陽性の何倍困るか、病気の人の割合、の順に入れます (例: 5, 0.1)。どちらも大きくすると、特異度より感度を重く見ます。'], tip: ['1, 0.5, which weighs the two equally.', '1, 0.5。感度と特異度を同じ重さで見ます。'] },
  { of: ['ciCoords.bestPolicy'], what: ['What happens when several cut-offs are equally good in one of the draws. Used only for the best cut-off.', '選び直した 1 回の中で、同じくらいよいカットオフ値が複数あったときの扱いです。最もよいカットオフ値を求めるときだけ使います。'], choices: { stop: ['Shows an error instead of a result. Common with few people or few different values.', '結果の代わりにエラーを出します。人数や値の種類が少ないと、よく起こります。'], omit: ['Leaves that draw out. The interval then rests on fewer draws.', 'その回を使いません。区間のもとになる回数が減ります。'], random: ['Takes one of them by chance, so that every draw counts.', 'その中から偶然で 1 つを選びます。すべての回を使えます。'] }, tip: ['pick one at random if it stops with an error.', 'エラーで止まったら「無作為に 1 つ選ぶ」。'] },
  { of: ['ciCoords.ret'], what: ['Which measures get an interval, separated by commas. Examples: threshold, sensitivity, specificity, accuracy, ppv, npv (predictive values), lrPos, lrNeg (likelihood ratios). Leave out threshold if you gave specificities or sensitivities.', '区間を求める指標を、コンマで区切って書きます。例: threshold (カットオフ値), sensitivity (感度), specificity (特異度), accuracy (正確度), ppv, npv (的中率), lrPos, lrNeg (尤度比)。特異度や感度で点を指定したときは、threshold を除きます。'] },
  // Smoothing the curve
  {
    of: ['smoothRoc.method'],
    what: ['How the steps of the curve are turned into a smooth line.', '階段状の曲線を、どうやってなめらかにするかを決めます。'],
    choices: {
      binormal: ['Fits the curve that arises when the values are normal in both groups, perhaps after a transformation. The usual choice.', '両方の群の値が、必要なら変換したうえで、正規分布するときの曲線を当てはめます。ふつうはこれです。'],
      density: ['Smooths the distribution of each group without assuming a shape. The curve depends on the bandwidth.', '形を決めずに、群ごとの分布をならします。曲線は帯域幅によって変わります。'],
      fitdistr: ['Fits a distribution of your choice to each group, such as the gamma for skewed positive values.', '選んだ分布を、群ごとに当てはめます。偏りのある正の値なら、ガンマ分布などです。'],
    },
    tip: ['binormal.', '二正規。'],
  },
  { of: ['smoothRoc.n'], what: ['How many points the smooth curve is drawn with. More makes the line finer, not the data more precise.', 'なめらかな曲線を、いくつの点で描くかです。多くすると線が細かくなりますが、データの確かさは変わりません。'], tip: LEAVE },
  { of: ['smoothRoc.bw'], what: ['Only for “Density estimate”: over what distance the values are smoothed, in the unit of the values. A larger number makes the curve smoother and moves it towards the diagonal.', '「密度の推定」のときだけ使います。値をどのくらいの幅でならすかを、値と同じ単位で決めます。大きくすると曲線はなめらかになり、対角線に近づきます。'], choices: { nrd0: ['Calculated from the data. The usual choice.', 'データから計算します。ふつうはこれです。'], nrd: ['Also calculated from the data, but somewhat wider, so the curve is smoother.', '同じくデータから計算しますが、幅が少し広く、よりなめらかになります。'] }, tip: ['Silverman’s rule.', 'Silverman の規則。'] },
  { of: ['smoothRoc.adjust'], what: ['Only for “Density estimate”: multiplies the bandwidth. 2 smooths twice as widely, 0.5 half as widely. With another smoothing method, a change gives an error.', '「密度の推定」のときだけ使います。帯域幅を何倍にするかです。2 なら 2 倍、0.5 なら半分の幅でならします。ほかの平滑化の方法で変えると、エラーになります。'], tip: ['1.', '1。'] },
  {
    of: ['smoothRoc.kernel'],
    what: ['Only for “Density estimate”: the shape in which each value is spread out. It matters far less than the bandwidth. With another smoothing method, a change gives an error.', '「密度の推定」のときだけ使います。1 つ 1 つの値を、どんな形に広げてならすかです。帯域幅に比べて影響はずっと小さいです。ほかの平滑化の方法で変えると、エラーになります。'],
    choices: {
      gaussian: ['Fades out smoothly on both sides. The usual choice.', '両側へなだらかに薄れます。ふつうはこれです。'],
      epanechnikov: ['A rounded hill that ends at a fixed distance.', '丸い山の形で、決まった距離で終わります。'],
      rectangular: ['All values within a fixed distance count the same. Gives the least smooth result.', '決まった距離までの値を、同じ重さで扱います。結果は最も粗くなります。'],
      triangular: ['The weight falls evenly with the distance.', '距離に応じて、重さがまっすぐ減ります。'],
      biweight: ['Like the parabola, but fades out more gently at the ends.', '放物線に似ていますが、端がよりなだらかです。'],
      cosine: ['A wave shape that fades out gently at the ends.', '波の形で、端がなだらかに薄れます。'],
      optcosine: ['The middle part of a cosine wave; almost the same as the parabola.', 'コサインの波の山の部分だけを使います。放物線とほとんど同じ形です。'],
    },
    tip: ['the normal curve.', '正規分布の形。'],
  },
  { of: ['smoothRoc.density'], what: ['Only for “A distribution fitted to each group”: the distribution for both groups. Write normal, logistic, lognormal, exponential, gamma, weibull, cauchy, or, for counts, poisson or geometric. Empty means normal.', '「群ごとに分布を当てはめる」のときだけ使います。両方の群に使う分布を、normal, logistic, lognormal, exponential, gamma, weibull, cauchy、回数なら poisson, geometric から書きます。空欄なら正規分布 (normal) です。'] },
  { of: ['smoothRoc.densityControls'], what: ['A distribution only for the people without the condition, if it should differ from the one in “Density family”. The same words are used.', '病気などのない人にだけ、「分布族」と違う分布を使うときに書きます。使える言葉は同じです。'], tip: ['empty.', '空欄。'] },
  { of: ['smoothRoc.densityCases'], what: ['A distribution only for the people with the condition, if it should differ from the one in “Density family”. The same words are used.', '病気などのある人にだけ、「分布族」と違う分布を使うときに書きます。使える言葉は同じです。'], tip: ['empty.', '空欄。'] },
  // ROC curves over time
  { of: ['timeROC.times'], what: ['The times at which the marker is judged, in the unit of the observed times, such as 12, 24, 36. At each, people who had the event before are compared with those still free of it.', '検査値の力を調べる時点を、観測時間と同じ単位で入れます (例: 12, 24, 36)。各時点で、それより前に出来事が起きた人と、まだ起きていない人を比べます。'], tip: ['times that matter in practice and lie within the follow-up.', '実際に意味のある、追跡期間内の時点。'] },
  { of: ['timeROC.cause'], what: ['The number that stands for the event you study in the column “Event indicator”. 0 means that no event was seen; other numbers are competing events.', '「イベント指示変数」の列で、調べたい出来事を表す番号です。0 は出来事が見られなかった人、ほかの番号は競合する出来事とみなします。'] },
  {
    of: ['timeROC.weighting'],
    what: ['People whose follow-up ended early are made up for by giving more weight to the others. This decides how those weights are found.', '追跡が途中で終わった人の分を、残った人の重みを増やして補います。その重みの求め方を決めます。'],
    choices: {
      marginal: ['Assumes that leaving early has nothing to do with the marker. The only choice that gives standard errors.', '追跡の途中終了が、検査値と関係ないと考えるとき。標準誤差を出せるのは、これだけです。'],
      cox: ['For when leaving early depends on the marker or the added covariates, by a constant hazard ratio.', '途中終了が、検査値や追加した共変量と関係するとき。ハザード比が一定と考えます。'],
      aalen: ['Also for when leaving early depends on them, but their effect may change over time.', '同じく関係するときに使いますが、その影響が時間とともに変わってもかまいません。'],
    },
    tip: ['Kaplan–Meier.', 'カプラン・マイヤー。'],
  },
  { of: ['timeROC.iid'], what: ['On: adds the standard error of each area. Needed for the confidence intervals of the areas and for comparing two markers. Only with the Kaplan–Meier weights.', 'オンにすると、面積の標準誤差を加えます。面積の信頼区間や、2 つの検査値の比較に必要です。重みがカプラン・マイヤーのときだけ使えます。'], tip: ['on.', 'オン。'] },
  { of: ['timeROC.roc'], what: ['On: also gives the points of the curves, the shares of right and of false alarms at each cut-off. Off: only the areas.', 'オンにすると、面積に加えて曲線の点 (カットオフ値ごとの、正しい陽性と誤った陽性の割合) も出します。オフなら面積だけです。'], tip: ['on.', 'オン。'] },
  { of: ['timeROCCompare.adjusted'], what: ['On: adds p values that allow for testing at several times. They are larger, and guard against a difference found by chance at one of the times.', 'オンにすると、複数の時点で検定したことを考えに入れた p 値も出します。元の p 値より大きく、どれかの時点で偶然に差が出る誤りを防ぎます。'], tip: ['on when there is more than one time.', '時点が複数ならオン。'] },
  { of: ['timeROCAucCurve.fp', 'timeROCAucDiff.fp'], what: ['Matters only when there are competing events: whom the people with the event are compared with. 1: those without any event so far. 2: also those who had another event before.', '競合する出来事があるときだけ関係します。調べたい出来事が起きた人を、誰と比べるかです。1 は、まだ何も起きていない人だけ。2 は、別の出来事が先に起きた人も含めます。'], tip: ['2, the usual setting; report which one was used.', 'ふつうの設定の 2。どちらを使ったかも報告します。'] },
  { of: on('nSim', 'timeROCAucCurve timeROCConfint'), what: ['How many random draws are used for the band that covers all times at once. More makes it steadier. The intervals of the single times do not depend on it.', 'すべての時点を同時に含む信頼帯を求めるための、乱数の計算の回数です。多いほど安定します。1 時点ごとの区間は変わりません。'], tip: ['2000.', '2000。'] },
  { of: ['survivalROC.predictTime'], what: ['The time at which the marker is judged, in the unit of the observed times. People with the event by then are compared with those still free of it.', '検査値の力を調べる時点を、観測時間と同じ単位で入れます。その時点までに出来事が起きた人と、まだ起きていない人を比べます。'], tip: ['a time that matters in practice and lies within the follow-up.', '実際に意味のある、追跡期間内の時点。'] },
  { of: ['survivalROC.cutValues'], what: ['The cut-offs at which the curve is calculated; values above a cut-off are positive. Empty: every value in the data. With two or more, the last one only closes the curve, so add one above your largest value.', '曲線を計算するカットオフ値です。これより大きい値を陽性とします。空欄なら、データにあるすべての値を使います。複数入れると、最後の値は曲線を閉じるためだけに使うので、最大値より大きい数を最後に加えます。'], tip: ['empty.', '空欄。'] },
  {
    of: ['survivalROC.method'],
    what: ['How people whose follow-up ended early are taken into account.', '追跡が途中で終わった人を、どう計算に入れるかを決めます。'],
    choices: {
      KM: ['Simple, but the curve can go up and down or leave the range from 0 to 1. Assumes that leaving early has nothing to do with the marker.', '単純ですが、曲線が上下したり、0 から 1 の範囲を出たりすることがあります。追跡の途中終了が、検査値と関係ないと考えます。'],
      NNE: ['Uses the survival of people with similar values, so the curve always rises. Needs “Neighbourhood span” or “Smoothing parameter”.', '値の近い人たちの生存を使うので、曲線は必ず右上がりになります。「近傍の割合」か「平滑化パラメータ」が必要です。'],
    },
    tip: ['nearest neighbours.', '最近傍。'],
  },
  { of: ['survivalROC.span'], what: ['For nearest neighbours: what share of all people, on each side, counts as similar to a person. 0.1 means 10%. A larger share smooths more.', '最近傍で使います。全体の何割の人を、上下それぞれの側で「値の近い人」とみなすかです。0.1 なら 10% です。大きいほど、なめらかになります。'], tip: ['about 0.1 for 100 people, and less for more people.', '100 人なら 0.1 くらい。人数が多ければ小さくします。'] },
  { of: ['survivalROC.lambda'], what: ['Another way to say who counts as similar, by a distance in the unit of the marker: people up to about 27 times this number away. Not used when “Neighbourhood span” is filled in.', '「値の近い人」を、検査値と同じ単位の距離で決める方法です。この数の約 27 倍までの人を含みます。「近傍の割合」を入れたときは使いません。'], tip: ['leave it empty and use “Neighbourhood span”.', '空欄にして「近傍の割合」を使います。'] },
  { of: ['survivalROC.window'], what: ['Used with “Neighbourhood span”: on which side of a person’s value the similar people are taken.', '「近傍の割合」と一緒に使います。その人の値のどちら側から、値の近い人を取るかを決めます。'], choices: { symmetric: ['People with slightly lower and slightly higher values.', '値が少し低い人と、少し高い人の両方を使います。'], asymmetric: ['Only people with the same or higher values. Rarely needed.', '値が同じか、高い人だけを使います。使う場面は多くありません。'] }, tip: ['both sides.', '両側。'] },
  // Diagnostic accuracy
  { of: ['diagnosticTests.method'], what: ['How the intervals of the sensitivity, specificity, predictive values and other proportions are worked out. The likelihood ratios do not change.', '感度・特異度・的中率などの割合の区間を、どう求めるかを決めます。尤度比の区間は変わりません。'], choices: { exact: EXACT, wilson: WILSON, jeffreys: JEFFREYS }, tip: ['exact, or Wilson.', '正確な計算か、Wilson。'] },
  { of: ['diagnosticTests.prevalence'], what: ['The share of people with the disease where the test will be used: 0.01 for 1%. Adds the predictive values to be expected there. Useful when the study chose its numbers of sick and healthy people itself.', '検査を使う場面での、病気の人の割合です。1% なら 0.01 と入れます。そこで見込まれる的中率も出します。病気の人とない人の人数を、研究側で決めて集めたときに役立ちます。'] },
  // One proportion, two proportions
  { of: ['binomCI.x'], what: ['The number of people with the outcome, such as those who were cured.', '該当した人数です (例: 治った人の数)。'] },
  { of: ['binomCI.n'], what: ['The number of all people, with and without the outcome.', '該当した人もしなかった人も含めた、全体の人数です。'] },
  { of: on('x1', 'binomDiffCI binomDiffEquivalenceTest'), what: ['The number of people in group 1 with the outcome. The difference is the proportion in group 1 minus that in group 2.', '群 1 で該当した人数です。差は「群 1 の割合 − 群 2 の割合」です。'] },
  { of: ['binomRatioCI.x1'], what: ['The number of people in group 1 with the outcome. The ratio is the proportion in group 1 divided by that in group 2.', '群 1 で該当した人数です。比は「群 1 の割合 ÷ 群 2 の割合」です。'] },
  { of: on('n1', 'binomDiffCI binomDiffEquivalenceTest binomRatioCI'), what: ['The number of all people in group 1, with and without the outcome.', '該当した人もしなかった人も含めた、群 1 全体の人数です。'] },
  { of: on('x2', 'binomDiffCI binomDiffEquivalenceTest binomRatioCI'), what: ['The number of people in group 2 with the outcome. Group 2 is the one compared against, such as the control group.', '群 2 で該当した人数です。群 2 は、対照群など、比べる基準になる群です。'] },
  { of: on('n2', 'binomDiffCI binomDiffEquivalenceTest binomRatioCI'), what: ['The number of all people in group 2, with and without the outcome.', '該当した人もしなかった人も含めた、群 2 全体の人数です。'] },
  {
    of: ['binomCI.method'],
    what: ['How the interval of the proportion is worked out. The proportion itself does not change.', '割合の区間を、どう求めるかを決めます。割合そのものは変わりません。'],
    choices: {
      wilson: WILSON,
      wald: WALD,
      wilsoncc: ['Wilson’s interval made wider for caution.', 'Wilson の区間を、慎重に広くしたものです。'],
      'agresti-coull': ['Centred like Wilson’s interval and never narrower. Easy to calculate by hand.', '中心は Wilson の区間と同じで、それより狭くはなりません。手計算しやすい方法です。'],
      jeffreys: JEFFREYS,
      'clopper-pearson': EXACT,
      midp: ['Like the exact interval, but less cautious and so narrower.', '正確な区間の慎重すぎる点を和らげ、狭くしたものです。'],
    },
    tip: ['Wilson; Clopper–Pearson where an exact interval is asked for.', 'Wilson。正確な区間を求められたら Clopper–Pearson。'],
  },
  {
    of: ['binomDiffCI.method'],
    what: ['How the interval of the difference is worked out. The difference itself does not change.', '差の区間を、どう求めるかを決めます。差そのものは変わりません。'],
    choices: {
      ac: ['Adds one person with and one without the outcome to each group before calculating. Good for small groups; rather wide when both proportions are near 0 or 1.', '各群に、該当する人としない人を 1 人ずつ加えてから計算します。人数が少ないときに向きます。両方の割合が 0 や 1 に近いと、広めになります。'],
      wald: WALD,
      score: ['Combines the Wilson intervals of the two proportions. Reliable in small groups and easy to explain.', '2 つの割合の Wilson の区間を組み合わせます。人数が少なくても信頼でき、説明もしやすい方法です。'],
      mn: MN,
      mee: MEE,
    },
    tip: ['any but Wald; name the method in the paper.', 'Wald 以外。論文には方法の名前を書きます。'],
  },
  {
    of: ['binomRatioCI.method'],
    what: ['How the interval of the ratio is worked out. The ratio itself does not change.', '比の区間を、どう求めるかを決めます。比そのものは変わりません。'],
    choices: { 'katz.log': ['The usual interval of a risk ratio. When a group has nobody with the outcome, 0.5 is put in its place.', 'リスク比でふつうに使われる区間です。該当者が 0 人の群は、0.5 人とみなして計算します。'], koopman: ['Better when few people have the outcome, and needs no replacement for 0.', '該当者が少ないときに向きます。0 人の群も、置き換えずに計算できます。'] },
    tip: ['Katz; Koopman with few people with the outcome.', 'Katz。該当者が少なければ Koopman。'],
  },
  { of: on('sides', 'binomCI binomDiffCI binomRatioCI'), what: ['Which ends the interval has.', '区間に、上と下のどちらの端を付けるかを決めます。'], choices: { 'two.sided': ['Both ends. The usual choice.', '両方の端を求めます。ふつうはこれです。'], left: ['Only the lower end, to show that the value is at least that large. The other end is the largest possible value.', '下の端だけを求めます。「少なくともこれ以上」と示すときに使います。もう一方は、取りうる最大の値になります。'], right: ['Only the upper end, to show that the value is at most that large. The other end is the smallest possible value.', '上の端だけを求めます。「多くてもこれ以下」と示すときに使います。もう一方は、取りうる最小の値になります。'] }, tip: ['two-sided.', '両側。'] },
  { of: ['binomDiffEquivalenceTest.margin'], what: ['The largest difference between the proportions that would still count as the same: 0.1 for 10 percentage points in either direction.', '「同じとみなしてよい」割合の差の上限です。0.1 なら、どちらの向きにも 10 ポイントまでを同等とします。'], tip: ['decide it before the study, from what matters to patients.', '研究の前に、患者にとって意味のある差から決めます。'] },
  { of: ['binomDiffEquivalenceTest.alpha'], what: ['The largest acceptable chance of wrongly calling the groups equivalent, for each of the two one-sided tests. The interval shown matches it: 0.05 goes with a 90% interval.', '本当は同等でないのに「同等」と判定してしまう確率の上限で、2 つの片側検定のそれぞれに使います。表示される区間もこれに合わせ、0.05 なら 90% 信頼区間です。'], tip: ['0.05.', '0.05。'] },
  { of: ['binomDiffEquivalenceTest.method'], what: ['How the uncertainty of the difference is worked out for the test and its interval.', '検定と区間で、差のばらつきをどう見積もるかを決めます。'], choices: { mn: MN, mee: MEE, wald: WALD }, tip: ['Miettinen–Nurminen.', 'Miettinen–Nurminen。'] },
  { of: ['propTest.p'], what: ['The proportion to test against. One group: a value such as 0.3; 0.5 if unchanged. Several groups: one value for each, such as 0.3, 0.5; if unchanged, it is tested whether all groups are equal.', '比べる相手の割合です。1 群なら 0.3 のように入れます。変えなければ 0.5 です。複数の群なら 0.3, 0.5 のように群の数だけ入れます。変えなければ、すべての群の割合が等しいかを調べます。'] },
  { of: on('correct', 'propTest pairwisePropTest mcnemarTest'), what: ['Allows for the fact that counts are whole numbers, which makes the p value larger. A single test of more than two groups or categories is calculated without it.', '人数が整数であることを考えに入れて計算し、p 値が大きくなります。3 つ以上の群やカテゴリを 1 度に調べる検定では、補正しません。'], tip: ['on, the cautious choice; report whether it was used.', '慎重なオン。使ったかどうかも報告します。'] },
  { of: ['pairwisePropTest.pAdjustMethod'], what: ['Every two groups are compared, and with many comparisons some differences appear by chance. This decides how the p values are raised to allow for that.', '群を 2 つずつ、すべての組で比べます。比較が多いと、偶然の差も出やすくなります。それを防ぐために p 値を大きくする方法を決めます。'], tip: ['Holm.', 'Holm。'] },
  // Tables
  { of: ['gTest.correct'], what: ['Whether the test is made more cautious. With small numbers, the uncorrected p value can be too small.', '検定を慎重にする補正をするかを決めます。人数が少ないと、補正しない p 値は小さすぎることがあります。'], choices: { none: ['For large numbers.', '人数が十分に多いときに使います。'], williams: ['A mild correction for small samples, for tables of any size.', '人数が少ないときの、ゆるやかな補正です。どの大きさの表にも使えます。'], yates: ['A stronger correction. Only for 2 × 2 tables or two counts; other tables give an error.', 'より強い補正です。2 × 2 の表か、2 つの度数にだけ使えます。ほかの表ではエラーになります。'] }, tip: ['Williams for small numbers.', '人数が少なければ Williams。'] },
  { of: ['gTest.p'], what: ['The share expected in each category, in the order of the counts, such as 0.2, 0.3, 0.5. Empty means equal shares. Not used for a table with several rows and columns.', '各カテゴリに見込む割合を、度数と同じ順に入れます (例: 0.2, 0.3, 0.5)。空欄なら、どれも同じ割合とします。行と列のある表では使いません。'] },
  { of: ['gTest.rescaleP'], what: ['On: the expected shares need not add up to 1. You can enter ratios such as 2, 3, 5. Off: a sum other than 1 gives an error.', 'オンにすると、期待確率の合計が 1 でなくてもかまいません。2, 3, 5 のような比で入れられます。オフのとき、合計が 1 でなければエラーになります。'] },
  { of: ['lblTest.rowScores', 'lblTest.colScores'], what: ['A number for each category, in order, that says how far apart they are. For doses of 10, 20 and 50 mg enter 10, 20, 50. Empty: 1, 2, 3 and so on, equally far apart. Only the ratios of the distances matter.', '各カテゴリがどのくらい離れているかを表す数を、順に入れます。用量が 10, 20, 50 mg なら 10, 20, 50 です。空欄なら 1, 2, 3 …と、等間隔にします。結果を左右するのは、間隔の比だけです。'], tip: ['empty, unless the categories stand for amounts.', '空欄。カテゴリが量を表すときだけ入れます。'] },
  { of: ['boschlooTest.tsmethod'], what: ['Used only for the two-sided test: how both directions are counted in the p value.', '両側検定のときだけ使います。両方の向きを、p 値にどう数えるかを決めます。'], choices: { square: ['Adds the tables on either side that are as unlikely as yours by Fisher’s test. The usual choice.', 'Fisher の検定で見て、手元の表と同じかそれより起こりにくい表を、両側から足します。ふつうはこれです。'], central: ['Doubles the one-sided p value, so that the result always agrees with the one-sided test at half the level.', '片側の p 値を 2 倍にします。水準を半分にした片側検定と、結論が必ず一致します。'] }, tip: LEAVE },
  {
    of: ['oddsRatio.method'],
    what: ['How the odds ratio and its interval are worked out. The p values do not change.', 'オッズ比とその区間を、どう求めるかを決めます。p 値は変わりません。'],
    choices: {
      midp: ['For small numbers. Less cautious than Fisher, and so usually narrower. The ratio differs slightly from the one calculated by hand.', '人数が少ないときに向きます。Fisher ほど慎重すぎず、ふつうは狭くなります。オッズ比は、手計算の値と少し違います。'],
      fisher: ['Goes with Fisher’s exact test. Cautious and wide. The ratio differs slightly from the one calculated by hand.', 'Fisher の正確検定に対応します。慎重で、広めの区間です。オッズ比は、手計算の値と少し違います。'],
      wald: ['The ratio as calculated by hand, with the usual formula. For large numbers; gives no proper interval when a cell is 0.', '手計算と同じオッズ比に、よく使われる計算式で区間を付けます。人数が多いときに向きます。0 のマスがあると、区間を正しく出せません。'],
      score: ['The ratio as calculated by hand, with an interval that also works when a cell is 0.', '手計算と同じオッズ比です。0 のマスがあっても区間を出せます。'],
    },
    tip: ['Mid-p for small numbers, Wald for large ones.', '人数が少なければ Mid-p、多ければ Wald。'],
  },
  { of: ['pWeightedChisq.q0'], what: ['The value to look up. The result is the probability that the weighted sum is this large or smaller; 1 minus it is the p value.', '確率を求めたい値です。結果は、重み付きの和が「この値以下」になる確率です。1 からそれを引くと p 値になります。'] },
  { of: ['pWeightedChisq.lambda0'], what: ['The weights of the sum, such as 1, 2, 0.5. Each multiplies its own independent chi-squared value with 1 degree of freedom. None may be negative.', '和をとるときの重みです (例: 1, 2, 0.5)。それぞれを、自由度 1 の独立なカイ二乗の値に掛けます。負の数は使えません。'] },
  // Effect sizes
  { of: on('ci', 'cohensD epsilonSquared etaSquared hedgesG omegaSquared'), what: ['How sure the interval should be: 0.95 for a 95% interval, which would contain the true value in about 95 of 100 repeated studies. A higher value makes it wider.', '区間をどのくらい確かなものにするかです。0.95 なら 95% 信頼区間で、同じ研究を 100 回繰り返したとき、約 95 回の区間が真の値を含みます。高くすると、区間は広くなります。'], tip: ['0.95.', '0.95。'] },
  { of: ['cohensD.adjust'], what: ['Cohen’s d comes out a little too large in small samples. On: corrects this and gives Hedges’ g, which is slightly smaller.', '人数が少ないと、Cohen の d は少し大きめに出ます。オンにするとそれを直し、少し小さい Hedges の g を出します。'], tip: ['on for small samples; report it as Hedges’ g.', '人数が少なければオン。Hedges の g として報告します。'] },
  { of: on('mu', 'cohensD hedgesG'), what: ['The value from which the effect is measured: it is subtracted from the difference (first minus second), or from the mean when there is only one sample.', '効果を測る出発点です。差 (1 つ目 − 2 つ目) から、この値を引きます。標本が 1 つだけなら、平均から引きます。'], tip: ['0 for two samples; the reference value for one.', '2 標本なら 0。1 標本なら、比べたい基準の値。'] },
  { of: on('paired', 'cohensD hedgesG'), what: ['On: the two columns are measurements of the same people. The mean of the differences (first minus second) is divided by the standard deviation of those differences, so the result is not comparable with that of separate groups.', 'オンにすると、2 つの列を同じ人の測定とみなします。差 (1 つ目 − 2 つ目) の平均を、差の標準偏差で割ります。別々の群から求めた値とは比べられません。'], tip: ['on for before and after, off for separate groups.', '前後の比較ならオン、別々の群ならオフ。'] },
  { of: on('pooledSd', 'cohensD hedgesG'), what: ['By what the difference of two separate groups is divided. On: the standard deviation common to both, where the larger group counts more. Off: the square root of the mean of the two variances, for groups that scatter differently.', '別々の 2 群の差を、何で割るかを決めます。オンなら、両群に共通の標準偏差で、人数の多い群を重く見ます。オフなら、2 つの分散の平均の平方根で、ばらつきの違う群に向きます。'], tip: ['on.', 'オン。'] },
  { of: on('partial', 'etaSquared epsilonSquared omegaSquared'), what: ['On: the effect of a factor compared only with itself and the unexplained variation; the other factors are set aside. Off: its share of all the variation, which is smaller. The same when there is only one factor.', 'オンなら、ほかの要因の分を除き、その要因と説明できないばらつきだけで効果の大きさを求めます。オフなら、ばらつき全体に占める割合で、より小さくなります。要因が 1 つなら、どちらも同じです。'], tip: ['on, and report it as partial.', 'オン。「偏」の効果量として報告します。'] },
  { of: ['etaSquared.generalized'], what: ['Gives an effect size that can be compared between study designs. Name the factors that were only observed, such as sex, in this form: ["sex"]. Write [] when you assigned all of them. Empty means that it is not used.', '研究デザインが違っても比べられる効果量を求めます。性別のように、割り付けずに観察しただけの要因を ["sex"] の形で書きます。すべて割り付けた要因なら [] と書きます。空欄なら使いません。'], tip: ['empty, unless you compare different designs.', '空欄。違うデザインの研究と比べるときに使います。'] },
  // Agreement between raters
  {
    of: ['icc.model'],
    what: ['Who rated whom. It decides whether the differences between raters can be told apart from chance.', '誰が誰を評価したかです。評価者による違いを、偶然のばらつきと分けられるかが決まります。'],
    choices: { oneway: ['Each subject was rated by other people. Differences between raters count as error, and “Agreement type” has no effect.', '対象ごとに、別の人が評価したとき。評価者による違いも誤差に含みます。「一致の種類」は関係しなくなります。'], twoway: ['The same people rated every subject. The usual design.', '同じ人たちが、全員を評価したとき。よくある形です。'] },
    tip: ['the same raters for all subjects, if that is how it was done.', '実際に同じ人が全員を評価したなら「全員を同じ評価者が評価する」。'],
  },
  { of: ['icc.type'], what: ['Used only when the same raters rated all subjects: whether a rater who always scores higher counts as a disagreement.', '同じ評価者が全員を評価したときだけ使います。いつも高めに付ける評価者がいることを、不一致とみなすかを決めます。'], choices: { consistency: ['It does not count: raters who differ by a constant amount agree perfectly.', '不一致とみなしません。いつも同じだけ差のある評価者どうしは、完全に一致とします。'], agreement: ['It counts. For when the scores themselves are used, so that the raters must be interchangeable.', '不一致とみなします。点数そのものを使うので、評価者が入れ替わっても困らないかを知りたいときに選びます。'] }, tip: ['agreement.', '一致。'] },
  { of: ['icc.unit'], what: ['Whether the reliability is that of one rating or of the mean of several. Choose by how the scores are used in practice, not by the higher result.', '1 回の評価の信頼性か、何人かの平均の信頼性かを決めます。値の高い方ではなく、実際の使い方で選びます。'], choices: { single: ['In practice, one person will rate.', '実際には 1 人が評価するときに選びます。'], average: ['In practice, the mean of as many raters as in this data is used. Gives a higher value.', '実際にも、このデータと同じ人数の平均を使うときに選びます。値は高くなります。'] }, tip: ['one rater.', '評価者 1 人。'] },
  { of: ['icc.r0'], what: ['The test asks whether the reliability is higher than this value. The coefficient and its interval do not change.', '信頼性がこの値より高いかを検定します。係数とその区間は変わりません。'], tip: ['0, or the lowest reliability that would be acceptable, such as 0.6.', '0。または、最低限必要な信頼性 (例: 0.6)。'] },
  { of: ['ICC.alpha'], what: ['Sets the width of the intervals the other way round: 0.05 gives 95% intervals. When you change it, it is used instead of “Confidence level”.', '区間の広さを、信頼水準とは逆の数で決めます。0.05 なら 95% 信頼区間です。変えると、「信頼水準」の代わりに使われます。'], tip: ['leave it as it is and use “Confidence level”.', '変えずに「信頼水準」を使います。'] },
  { of: ['ICC.lmer'], what: ['On: estimates the scatter of subjects and raters so that it cannot be negative; missing ratings are allowed. Off: the classical analysis of variance, in which the coefficients can be negative and no rating may be missing.', 'オンなら、対象と評価者のばらつきを、負にならない方法で見積もります。評価が欠けていても計算できます。オフなら従来の分散分析で、係数が負になることがあり、欠けた評価があると計算できません。'], tip: ['on.', 'オン。'] },
  {
    of: ['kappa2.weight'],
    what: ['Whether near misses count as partial agreement. The weights are only for categories with an order; check that order under “Rating category order”.', '惜しい違いを、部分的な一致とみなすかを決めます。重みは、順序のあるカテゴリにだけ使います。順序は「評定カテゴリの順序」で確かめます。'],
    choices: { unweighted: ['Every difference counts the same. For categories without an order, such as types of a disease.', 'どの違いも同じ重さで数えます。病型のように、順序のないカテゴリに使います。'], equal: ['A difference of two steps counts twice as much as one of one step.', '2 段階の違いを、1 段階の違いの 2 倍に数えます。'], squared: ['A difference of two steps counts four times as much as one of one step, so large differences weigh heavily.', '2 段階の違いを、1 段階の違いの 4 倍に数えます。大きな違いを重く見ます。'] },
    tip: ['none without an order; quadratic for ordered grades. Report which was used.', '順序がなければ重みなし、順序のある等級なら 2 乗。使った重みも報告します。'],
  },
  { of: ['kappamFleiss.exact'], what: ['On: takes into account how often each rater uses each category (Conger). For the same raters throughout; with two raters it equals Cohen’s kappa. No p value is given then.', 'オンにすると、評価者ごとの各カテゴリの使いやすさも考えに入れます (Conger)。同じ評価者が全員を評価したときに使います。評価者が 2 人なら Cohen の κ と同じです。p 値は出ません。'], tip: ['off, the usual Fleiss’ kappa.', 'オフ。ふつうの Fleiss の κ になります。'] },
  // Comparison of two methods of measurement
  { of: on('two', 'blandAltman blandAltmanRegression blandAltmanRepeated'), what: ['How many standard deviations the limits of agreement lie from the mean difference. At 1.96 about 95% of the differences are expected between them. A larger number moves them apart.', '一致の限界を、差の平均から標準偏差の何倍の所に引くかです。1.96 なら、差の約 95% が限界の間に入ると見込まれます。大きくすると、限界が広がります。'], tip: ['1.96.', '1.96。'] },
  { of: on('mode', 'blandAltman blandAltmanRegression blandAltmanRepeated'), what: ['Which way round the difference is taken. 1: first method minus second. 2: second minus first. Only the sign changes.', '差をどちらの向きに取るかです。1 なら「1 番目の方法 − 2 番目の方法」、2 なら「2 番目 − 1 番目」です。変わるのは符号だけです。'], tip: ['the new method minus the reference, so that a positive value means that the new one reads higher.', '「新しい方法 − 基準の方法」。正なら、新しい方法が高めに出ると読めます。'] },
  { of: ['blandAltman.ciMethod'], what: ['How the intervals of the two limits of agreement are worked out. The limits themselves do not change.', '2 本の一致の限界の信頼区間を、どう求めるかを決めます。限界そのものは変わりません。'], choices: { package: ['The formula of Bland and Altman (1986). Slightly too narrow with few pairs.', 'Bland と Altman (1986) の計算式です。組の数が少ないと、少し狭すぎます。'], exact: ['Exact when the differences are normal. Better with few pairs.', '差が正規分布するときに正確です。組の数が少ないときに向きます。'] }, tip: ['exact with few pairs.', '組の数が少なければ「正確」。'] },
  { of: ['blandAltmanRepeated.trueValue'], what: ['Whether the quantity in a subject changed between the repeated measurements. It decides whether the two methods are compared pair by pair.', '繰り返し測る間に、その人の本当の値が変わったかどうかです。2 つの方法を、1 組ずつ比べるかどうかが決まります。'], choices: { varying: ['For values such as blood pressure over the day. Both methods must have measured at the same moments, one pair in each row.', '1 日の血圧のように変わる値に使います。同じ時に両方の方法で測り、1 行に 1 組が入っている必要があります。'], constant: ['For repeated measurements of something that stays the same, such as one blood sample. The measurements of the two methods need not belong together.', '1 つの血液検体のように、変わらないものを繰り返し測ったときに使います。2 つの方法の測定が、組になっている必要はありません。'] } },
  { of: ['blandAltmanRepeated.method'], what: ['Matters only when the value changes between occasions. The limits are the same with either when every subject has the same number of pairs.', '真の値が「測るたびに変わる」のときだけ関係します。全員の組の数が同じなら、限界はどちらでも同じです。'], choices: { anova: ['Every pair counts the same. Gives no confidence intervals of the limits.', 'どの組も同じ重さで数えます。限界の信頼区間は出ません。'], zou: ['Every subject counts the same, however many pairs they have. Also gives confidence intervals of the limits.', '組の数にかかわらず、どの人も同じ重さで数えます。限界の信頼区間も出ます。'] }, tip: ['Zou, for the intervals.', '信頼区間の出る Zou。'] },
  {
    of: ['mcreg.methodReg'],
    what: ['How the line between the reference method and the test method is fitted. A slope of 1 and an intercept of 0 mean that they agree.', '基準法と検査法の関係を表す直線を、どう引くかを決めます。傾きが 1、切片が 0 なら、2 つは一致しています。'],
    choices: {
      PaBa: ['Both methods may have errors, and outliers matter little. The usual choice in laboratory medicine. No negative values.', '両方の方法に誤差があってもよく、外れ値の影響も受けにくい方法です。臨床検査でよく使われます。負の値は使えません。'],
      LinReg: ['Assumes that the reference method has no error. Otherwise the slope comes out too small.', '基準法に誤差がないと考えます。実際には誤差があると、傾きが小さめに出ます。'],
      WLinReg: ['Also assumes a reference without error, for errors of the test method that grow with the value. No values of 0.', '同じく基準法に誤差がないと考え、検査法の誤差が値とともに大きくなるときに使います。0 の値は使えません。'],
      Deming: ['Both methods have errors of constant size, whose ratio is entered under “Error variance ratio”. Sensitive to outliers.', '両方の方法に、一定の大きさの誤差があるとき。その比を「誤差分散の比」に入れます。外れ値の影響を受けやすい方法です。'],
      WDeming: ['Like Deming, for errors that grow with the value. All values must be positive.', 'Deming に似ていますが、誤差が値とともに大きくなるときに使います。すべて正の値でなければなりません。'],
      PaBaLarge: ['A faster approximation of Passing–Bablok for thousands of pairs.', 'Passing–Bablok を速く計算する近似で、組の数が数千あるときに使います。'],
      PBequi: ['Also works when the two methods have different units, and with negative values.', '2 つの方法の単位が違っても使えます。負の値も使えます。'],
      TS: ['Assumes that the reference method has no error, but is little affected by outliers. Negative values are allowed.', '基準法に誤差がないと考えますが、外れ値の影響は受けにくい方法です。負の値も使えます。'],
    },
    tip: ['Passing–Bablok, or Deming when the errors of both methods are known.', 'Passing–Bablok。両方の誤差が分かっていれば Deming。'],
  },
  {
    of: ['mcreg.methodCi'],
    what: ['How the intervals of the slope and the intercept are worked out.', '傾きと切片の信頼区間を、どう求めるかを決めます。'],
    choices: {
      analytical: ['Quick, and the same every time. Not available for weighted Deming.', 'すぐに計算でき、いつも同じ結果です。重み付き Deming では使えません。'],
      jackknife: ['Leaves out one pair at a time and sees how the line changes. Uses no random numbers.', '1 組ずつ除いて、直線の変わり方を見ます。乱数は使いません。'],
      bootstrap: ['Draws the pairs again many times. Assumes little about the errors.', '組を何度も選び直して求めます。誤差についての仮定がほとんど要りません。'],
      nestedbootstrap: ['Draws again within each draw. Takes much longer; needed for the bootstrap t interval with most methods.', '選び直した中で、さらに選び直します。時間はかなりかかります。多くの回帰法で、ブートストラップ t 法に必要です。'],
    },
    tip: ['the formula; the jackknife for weighted Deming.', '計算式。重み付き Deming ならジャックナイフ。'],
  },
  {
    of: ['mcreg.methodBootstrapCi'],
    what: ['Used only with a bootstrap: how the interval is read from the results of the draws.', 'ブートストラップのときだけ使います。選び直した結果から、区間をどう読み取るかを決めます。'],
    choices: {
      quantile: ['Takes the middle part of the results, for example 95% of them. The usual choice.', '結果の真ん中の部分 (例: 95%) をそのまま区間にします。ふつうはこれです。'],
      Student: ['Estimate plus or minus a multiple of the standard deviation of the results. Always symmetric.', '推定値の両側に、結果の標準偏差の何倍かの幅を取ります。必ず左右対称です。'],
      BCa: ['Like the percentiles, but corrects for bias and skewness.', 'パーセンタイル法に、偏りとゆがみの補正を加えたものです。'],
      tBoot: ['Also allows for the uncertainty of each draw. With a simple bootstrap only for Deming and the two least squares methods; otherwise choose the nested bootstrap.', '選び直した 1 回ごとの不確かさも考えに入れます。ふつうのブートストラップでは、Deming と 2 つの最小二乗法でだけ使えます。ほかは「入れ子のブートストラップ」を選びます。'],
    },
    tip: ['percentile.', 'パーセンタイル法。'],
  },
  { of: ['mcreg.errorRatio'], what: ['Used only for the two Deming methods: the variance of the measurement error of the reference method divided by that of the test method. If the standard deviation of the reference is twice as large, enter 4.', '2 つの Deming の方法でだけ使います。測定誤差の分散の比で、「基準法 ÷ 検査法」です。基準法の誤差の標準偏差が 2 倍なら、4 を入れます。'], tip: ['1 when both are equally precise; otherwise from repeated measurements.', '精度が同じくらいなら 1。違うなら、繰り返し測定から求めます。'] },
  { of: ['mcreg.slopeMeasure'], what: ['Used only for the Passing–Bablok methods and Theil–Sen. The slope is the middle one of many; when two are in the middle, this decides how they are averaged. It matters only when these two differ clearly.', 'Passing–Bablok の各方法と Theil–Sen でだけ使います。傾きは、多くの傾きの真ん中の値です。真ん中が 2 つあるとき、その平均の取り方を決めます。2 つがはっきり違うときだけ影響します。'], choices: { radian: ['Averages the angles of the two lines.', '2 本の直線の角度を平均します。'], tangent: ['Averages the two slopes themselves.', '2 つの傾きの値を、そのまま平均します。'] }, tip: LEAVE },
  { of: ['mcreg.nsamples'], what: ['Used only with a bootstrap: how often the pairs are drawn again. More gives steadier intervals but takes longer.', 'ブートストラップのときだけ使います。組を選び直す回数です。多いほど区間が安定しますが、時間がかかります。'], tip: ['999 or more.', '999 以上。'] },
  { of: ['mcreg.nnested'], what: ['Used only with the nested bootstrap: how often the pairs are drawn again within each draw. The time grows in proportion.', '「入れ子のブートストラップ」のときだけ使います。選び直した 1 回ごとに、さらに選び直す回数です。計算の時間も比例して増えます。'], tip: LEAVE },
  { of: ['mcreg.rngSeed'], what: ['Used only with a bootstrap: the starting point of the random numbers. The same number gives the same intervals again.', 'ブートストラップのときだけ使います。乱数の出発点を決める番号です。同じ番号なら、もう一度計算しても同じ区間になります。'], tip: ['any whole number; write it down with the result.', '好きな整数を入れ、結果と一緒に書き残します。'] },
  { of: ['mcreg.threshold'], what: ['Used only for weighted Deming, which approaches the line step by step: it stops when slope and intercept both change by less than this. For very small measured values, make it smaller.', '重み付き Deming でだけ使います。直線に少しずつ近づける計算を、傾きと切片の変化がどちらもこの値より小さくなったら終えます。測定値がとても小さいときは、小さくします。'], tip: LEAVE },
  { of: ['mcreg.nBins'], what: ['Used only for “Passing–Bablok for large data”: into how many steps the slopes are sorted. More steps come closer to the ordinary Passing–Bablok result.', '「Passing–Bablok (大きいデータ用)」でだけ使います。傾きを、いくつの段階に分けて数えるかです。多いほど、ふつうの Passing–Bablok の結果に近づきます。'], tip: LEAVE },
];
