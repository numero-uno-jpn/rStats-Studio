// The words of the results of interactions and curves (analyses/model-effects-output.js).
// [en, ja, zh, ko, es, de, fr, pt-BR]
import { MODEL_LOCALES } from './model-content.js';

export const EFFECT_TEXTS = {
  question: ['Does the effect of {a} depend on {b}?', '{a} の効果は、{b} によって違うか'],
  effect: ['{y}: {measure}', '{y}: {measure}'],
  difference: ['difference', '差'],
  perOne: ['change per 1 of {a}', '{a} が 1 増えるごとの変化'],
  fromTo: ['change from {a} = {from} to {to}', '{a} が {from} から {to} になったときの変化'],
  interactionTest: ['Test of the difference (interaction)', '違いの検定 (交互作用)'],
  test: ['Test of the interaction: F({df1}, {df2}) = {f}.', '交互作用の検定: F({df1}, {df2}) = {f}。'],
  quartiles: ['{b} is a number: the effect is given at its lower quartile, median and upper quartile.', '{b} は数値なので、第 1 四分位数、中央値、第 3 四分位数での効果を出しています。'],
  notSame: ['A large p value does not show that the effects are the same. Whether they differ is read from this test, not from which interval contains 0.', 'p 値が大きくても、効果が同じとは言えません。違うかどうかは、区間が 0 を含むかを比べるのでなく、この検定で読みます。'],
  notOverall: ['In the table of coefficients, the coefficient of {a} is not its overall effect in this model.', 'このモデルでは、係数の表にある {a} の係数は、全体の効果ではありません。'],
  failed: ['There are not enough data for this combination.', 'この組み合わせを計算できるだけのデータがありません。'],
  curve: ['{a} and {y} (curve)', '{a} と {y} の関係 (曲線)'],
  any: ['Is there a relationship?', '関係があるか'],
  bend: ['Does it depart from a straight line?', '直線からずれるか'],
  curveNote: ['The coefficients of a curve cannot be read one by one; read the figure and these tests.', '曲線の係数は 1 つずつ読めません。図とこの検定で読みます。'],
  keepCurve: ['A large p value for the departure is no reason to go back to a straight line.', '「直線からずれるか」の p 値が大きくても、直線に変える理由にはなりません。'],
  effectFigure: ['Effect of {a} by {b}', '{b} ごとの {a} の効果'],
  linesFigure: ['Fitted lines: {a} by {b}', '{b} ごとの {a} との関係'],
  curveFigure: ['Curve: {a}', '{a} との関係 (曲線)'],
  band: ['Fitted means with their {level}% confidence intervals; other numbers are held at their mean, and other categories averaged equally.', '線は予測した平均、帯はその {level}% 信頼区間です。ほかの数値の列は平均に固定し、ほかのカテゴリの列は等しい重みで平均しています。'],
};

export const effectText = (locale) => {
  const at = Math.max(0, MODEL_LOCALES.indexOf(locale));
  return (key, values = {}) => (EFFECT_TEXTS[key]?.[at] ?? EFFECT_TEXTS[key]?.[0] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
};
