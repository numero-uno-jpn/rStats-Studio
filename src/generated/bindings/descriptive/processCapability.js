// rStats.js processCapability (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'processCapability', area: 'descriptive', category: 'quality',
  title: { en: "Process capability indices", ja: "工程能力指数" },
  terms: { en: ["process capability", "Cp", "Cpk", "Cpm", "specification limits", "quality control"], ja: ["工程能力", "Cp", "Cpk", "Cpm", "規格限界", "品質管理"] },
  overloads: [{ id: 'sig-01', basic: ['options.target'], more: ['options.confidenceLevel'], models: { chart: ['qcc'] }, example: { data: { dataset: 'bottle-samples' }, models: { chart: { fn: 'qcc', overload: 'subgroups', columns: { data: ['bottle_1', 'bottle_2', 'bottle_3', 'bottle_4', 'bottle_5'] }, values: { 'options.type': 'xbar' } } }, values: { specLimits: [492, 508], 'options.target': 500 } } }],
};
