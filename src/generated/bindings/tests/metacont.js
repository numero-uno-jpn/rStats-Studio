// rStats.js metacont (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metacont', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis of continuous outcomes", ja: "連続アウトカムのメタアナリシス" },
  terms: { en: ["meta-analysis", "continuous outcomes", "mean difference", "standardized mean difference", "Hedges g", "ratio of means"], ja: ["メタアナリシス", "連続アウトカム", "平均差", "標準化平均差", "Hedgesのg", "平均比"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { n1: 'values', m1: 'values', sd1: 'values', n2: 'values', m2: 'values', sd2: 'values', 'options.studlab': 'values' }, example: { data: { dataset: 'meta-continuous-studies' }, columns: { n1: 'n1', m1: 'mean1', sd1: 'sd1', n2: 'n2', m2: 'mean2', sd2: 'sd2', 'options.studlab': 'study_id' } }}],
};
