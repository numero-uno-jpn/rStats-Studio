// rStats.js moderatedMediation (rstats-ui metadata: causal-1.json).
export default {
  fn: 'moderatedMediation',
  area: 'causal',
  category: 'causal',
  title: { en: "Moderated mediation and index of moderated mediation", ja: "調整媒介分析と調整媒介指数" },
  terms: { en: ["moderated mediation", "index of moderated mediation", "conditional indirect effect", "moderator", "causal inference"], ja: ["調整媒介分析", "調整媒介指数", "条件付き間接効果", "調整変数", "因果推論"] },
  overloads: [{ id: 'sig-01', models: { modelM: ['lm', 'glm'], modelY: ['lm', 'glm'] }, columns: { 'options.moderator': 'name', 'options.treat': 'name', 'options.mediator': 'name' } }],
};
