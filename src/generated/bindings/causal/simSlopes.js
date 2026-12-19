// rStats.js simSlopes (rstats-ui metadata: causal-1.json).
export default {
  fn: 'simSlopes',
  area: 'causal',
  category: 'causal',
  title: { en: "Simple slopes of an interaction model", ja: "交互作用モデルの単純傾斜" },
  terms: { en: ["simple slopes", "interaction", "moderation", "Johnson Neyman", "conditional effects"], ja: ["単純傾斜", "交互作用", "調整効果", "Johnson–Neyman", "条件付き効果"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm', 'glm'] }, columns: { 'options.pred': 'name', 'options.modx': 'name' }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' }, columns: { 'options.pred': 'bill_length_mm', 'options.modx': 'bill_depth_mm' }, values: { 'options.modxValues': 'mean-plus-minus', 'options.johnsonNeyman': true, 'options.jnAlpha': 0.05, 'options.ciWidth': 0.95 } } }],
};
