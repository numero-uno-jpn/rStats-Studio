// rStats.js lmer (rstats-ui metadata: mixed-1.json).
import { MIXED_CONTROL } from '../../mixed-control.js';

export default {
  fn: 'lmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Linear mixed-effects model", ja: "線形混合効果モデル" },
  terms: { en: ["LMM", "linear mixed model", "random intercept", "random slope", "lme4"], ja: ["LMM", "線形混合モデル", "ランダム切片", "ランダム傾き", "lme4"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors} + (1 | {group})', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } }, group: { role: 'group', label: { en: 'Repeated within (person, site, …)', ja: 'くり返しのまとまり (同じ人・施設など)' } } } }, columns: { 'options.weights': 'values', 'options.offset': 'values' }, hidden: ['options.contrasts', 'options.subset', ...MIXED_CONTROL], example: { data: { dataset: 'longitudinal-mixed' }, slots: { response: 'outcome', predictors: ['time', 'treatment'], group: 'subject_id' }, columnRoles: { time: 'continuous' } }, moreExamples: [{ label: { en: 'Does blood pressure fall faster on a new drug than on placebo?', ja: '新しい薬では、プラセボより血圧が早く下がるか', zh: '服用新药时血压是否比服用安慰剂时下降得更快？', ko: '새 약을 쓰면 위약보다 혈압이 더 빨리 내려가는가?', es: '¿Baja la presión arterial más rápido con un fármaco nuevo que con placebo?', de: 'Sinkt der Blutdruck mit einem neuen Medikament schneller als mit Placebo?', fr: 'La tension baisse-t-elle plus vite avec un nouveau médicament qu’avec un placebo ?', 'pt-BR': 'A pressão arterial cai mais rápido com um novo remédio do que com placebo?' }, data: { dataset: 'blood-pressure-follow-up' }, slots: { response: 'systolic', predictors: ['month', 'arm'], group: 'patient' }, formula: 'systolic ~ month + arm + month:arm + (1 | patient)' }] }],
};
