// rStats.js processCapability (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'processCapability', area: 'descriptive', category: 'quality',
  title: { en: "Process capability indices", ja: "工程能力指数" },
  terms: { en: ["process capability", "Cp", "Cpk", "Cpm", "specification limits", "quality control"], ja: ["工程能力", "Cp", "Cpk", "Cpm", "規格限界", "品質管理"] },
  overloads: [{ id: 'sig-01', basic: ['options.target'], more: ['options.confidenceLevel'], models: { chart: ['qcc'] }, }],
};
