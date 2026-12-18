// rStats.js density (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'density', area: 'descriptive', category: 'describe',
  title: { en: "Kernel density estimate", ja: "カーネル密度推定" },
  terms: { en: ["kernel density","density estimate","bandwidth","Gaussian kernel"], ja: ["カーネル密度","密度推定","バンド幅","ガウスカーネル"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
