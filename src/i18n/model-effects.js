// The words of the results of interactions and curves (analyses/model-effects-output.js).
// [en, ja, zh, ko, es, de, fr, pt-BR]
import { MODEL_LOCALES } from './model-content.js';

export const EFFECT_TEXTS = {
  question: ['Does the effect of {a} depend on {b}?', '{a} の効果は、{b} によって違うか'],
  effect: ['{y}: {measure}', '{y}: {measure}'],
  difference: ['difference', '差'],
  perOne: ['change per 1 of {a}', '{a} が 1 増えるごとの変化'],
  fromTo: ['change from {a} = {from} to {to}', '{a} が {from} から {to} になったときの変化'],
  ofRatio: ['{ratio} ({what})', '{ratio} ({what})'],
  ratioPerOne: ['per 1 of {a}', '{a} が 1 増えるごと'],
  ratioFromTo: ['{a} = {to} against {from}', '{a} が {from} のときと比べた {to} のとき'],
  onLink: ['{what}, {link} scale', '{what} ({link} の尺度)'],
  interactionTest: ['Test of the difference (interaction)', '違いの検定 (交互作用)'],
  test: ['Test of the interaction: F({df1}, {df2}) = {f}.', '交互作用の検定: F({df1}, {df2}) = {f}。'],
  chiTest: ['Test of the interaction: χ²({df1}) = {f}.', '交互作用の検定: χ²({df1}) = {f}。'],
  quartiles: ['{b} is a number: the effect is given at its lower quartile, median and upper quartile.', '{b} は数値なので、第 1 四分位数、中央値、第 3 四分位数での効果を出しています。'],
  notSame: ['A large p value does not show that the effects are the same. Whether they differ is read from this test, not from which interval contains {none}.', 'p 値が大きくても、効果が同じとは言えません。違うかどうかは、区間が {none} を含むかを比べるのでなく、この検定で読みます。'],
  notOverall: ['In the table of coefficients, the coefficient of {a} is not its overall effect in this model.', 'このモデルでは、係数の表にある {a} の係数は、全体の効果ではありません。'],
  ratioOfRatios: ['In the table of coefficients, the row of the combination is a ratio of two of these ratios, not the ratio in one group; the row of {a} alone is not its overall effect.', '係数の表では、組み合わせの行は「比どうしの比」で、条件ごとの比ではありません。{a} だけの行も、全体の効果ではありません。'],
  averaged: ['The model also has a combination of more columns with these two: the values here are averaged over the others.', 'この 2 列を含む、3 列以上の組み合わせもモデルにあります。ここの値は、ほかの列についてならしたものです。'],
  failed: ['There are not enough data for this combination.', 'この組み合わせを計算できるだけのデータがありません。'],
  curve: ['{a} and {y} (curve)', '{a} と {y} の関係 (曲線)'],
  any: ['Is there a relationship?', '関係があるか'],
  bend: ['Does it depart from a straight line?', '直線からずれるか'],
  curveNote: ['The coefficients of a curve cannot be read one by one; read the figure and these tests.', '曲線の係数は 1 つずつ読めません。図とこの検定で読みます。'],
  keepCurve: ['A large p value for the departure is no reason to go back to a straight line.', '「直線からずれるか」の p 値が大きくても、直線に変える理由にはなりません。'],
  effectFigure: ['Effect of {a} by {b}', '{b} ごとの {a} の効果'],
  linesFigure: ['Fitted lines: {a} by {b}', '{b} ごとの {a} との関係'],
  curveFigure: ['Curve: {a}', '{a} との関係 (曲線)'],
  probability: ['Probability: {y}', '確率: {y}'],
  against: ['{y} (against {a} = {value})', '{y} ({a} = {value} を基準)'],
  bandAgainst: ['The line is the effect against {a} = {value}, and the band its {level}% confidence interval; at {value} it has no width by definition.', '線は {a} = {value} と比べた効果、帯はその {level}% 信頼区間です。基準の {value} では、決め方から帯の幅がなくなります。'],
  bandAgainstGroups: ['Each line is the effect against {a} = {value} within its own group, and the band its {level}% confidence interval. Compare how the lines change, not their heights: the difference between the groups themselves is not shown.', '線は、それぞれの条件の中で {a} = {value} と比べた効果、帯はその {level}% 信頼区間です。線どうしは、高さでなく変わり方を比べます (条件そのものの差は、この図には出ていません)。'],
  notParallel: ['The test is about ratios, not about these heights: with equal ratios the lines need not be parallel here.', '検定しているのは比の違いで、この図の高さの差ではありません。比が同じでも、この図の線は平行とは限りません。'],
  typical: ['The heights are those of a person or site in the middle of the repeated ones, not of the average of all.', 'この図の高さは、くり返しのまとまり (人・施設など) のうち、ちょうど真ん中にあたるものの値です。全体の平均ではありません。'],
  band: ['Fitted means with their {level}% confidence intervals; other numbers are held at their mean, and other categories averaged equally.', '線は予測した平均、帯はその {level}% 信頼区間です。ほかの数値の列は平均に固定し、ほかのカテゴリの列は等しい重みで平均しています。'],
};

export const effectText = (locale) => {
  const at = Math.max(0, MODEL_LOCALES.indexOf(locale));
  return (key, values = {}) => (EFFECT_TEXTS[key]?.[at] ?? EFFECT_TEXTS[key]?.[0] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
};
