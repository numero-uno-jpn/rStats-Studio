// rStats.js lmer (rstats-ui metadata: mixed-1.json).
import { MIXED_CONTROL } from '../../mixed-control.js';

export default {
  fn: 'lmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Linear mixed-effects model", ja: "線形混合効果モデル" },
  terms: { en: ["LMM", "linear mixed model", "random intercept", "random slope", "lme4"], ja: ["LMM", "線形混合モデル", "ランダム切片", "ランダム傾き", "lme4"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors} + (1 | {group})', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } }, group: { role: 'group', label: { en: 'Repeated within (person, site, …)', ja: 'くり返しのまとまり (同じ人・施設など)' } } } }, columns: { 'options.weights': 'values', 'options.offset': 'values' }, hidden: ['options.contrasts', 'options.subset', ...MIXED_CONTROL], example: { data: { dataset: 'longitudinal-mixed' }, slots: { response: 'outcome', predictors: ['time', 'treatment'], group: 'subject_id' }, columnRoles: { time: 'continuous' } } }],
};
