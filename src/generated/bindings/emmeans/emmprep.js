// rStats.js emmprep (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'emmprep',
  area: 'emmeans',
  category: 'meta-analysis',
  title: { en: "Prepare a meta-analysis fit for estimated marginal means", ja: "メタ解析モデルの推定周辺平均用変換" },
  terms: { en: ["metafor","meta-analysis","estimated marginal means","moderator model","reference grid"], ja: ["metafor","メタアナリシス","推定周辺平均","モデレーター・モデル","参照グリッド"] },
  fits: true,
  overloads: [{"id":"sig-01","models":{"fit":["rma","rmaMv","rmaGlmm"]}, example: {"data":{"dataset":"meta-analysis-variance-data"},"models":{"fit":"rma"}}}],
};
