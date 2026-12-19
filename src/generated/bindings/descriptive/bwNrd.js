// rStats.js bwNrd (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'bwNrd', area: 'descriptive', category: 'describe',
  title: { en: "Normal-reference bandwidth (Scott)", ja: "正規参照バンド幅 (Scott)" },
  terms: { en: ["kernel density","bandwidth","Scott rule","normal reference"], ja: ["カーネル密度","バンド幅","Scott則","正規参照"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
