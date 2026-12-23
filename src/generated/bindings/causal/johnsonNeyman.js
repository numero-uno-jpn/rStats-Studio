// rStats.js johnsonNeyman (rstats-ui metadata: causal-1.json).
export default {
  fn: 'johnsonNeyman',
  area: 'causal',
  category: 'causal',
  title: { en: "Johnson–Neyman significance intervals for an interaction", ja: "交互作用の Johnson–Neyman 有意区間" },
  terms: { en: ["Johnson Neyman", "moderation", "interaction", "simple slopes", "significance region"], ja: ["Johnson–Neyman", "調整効果", "交互作用", "単純傾斜", "有意領域"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm', 'glm'] }, columns: { 'options.pred': 'name', 'options.modx': 'name' }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' }, modelFormulas: { fit: 'body_mass_g ~ flipper_length_mm * bill_depth_mm' }, columns: { 'options.pred': 'flipper_length_mm', 'options.modx': 'bill_depth_mm' }, values: { 'options.alpha': 0.05 } } }],
};
