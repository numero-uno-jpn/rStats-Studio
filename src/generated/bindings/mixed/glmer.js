// rStats.js glmer (rstats-ui metadata: mixed-1.json).
import { MIXED_CONTROL } from '../../mixed-control.js';

export default {
  fn: 'glmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Generalized linear mixed-effects model", ja: "一般化線形混合効果モデル" },
  terms: { en: ["GLMM", "generalized linear mixed model", "random effects", "lme4", "binary outcome", "count data"], ja: ["GLMM", "一般化線形混合モデル", "ランダム効果", "lme4", "二値アウトカム", "カウントデータ"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors} + (1 | {group})', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } }, group: { role: 'group', label: { en: 'Repeated within (person, site, …)', ja: 'くり返しのまとまり (同じ人・施設など)' } } } }, columns: { 'options.weights': 'values', 'options.offset': 'values' }, hidden: ['options.contrasts', 'options.subset', ...MIXED_CONTROL], example: { data: { dataset: 'longitudinal-mixed' }, slots: { response: 'event', predictors: ['time', 'treatment'], group: 'subject_id' }, columnRoles: { time: 'continuous', event: 'nominal' }, levels: { event: [0, 1] }, values: { 'options.family': 'binomial', 'options.link': 'logit' } } }],
};
