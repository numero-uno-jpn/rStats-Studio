// rStats.js decompDesign (rstats-ui metadata: tests-1.json).
export default {
  fn: 'decompDesign',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: 'Design decomposition', ja: 'デザイン分解' },
  terms: {
    en: ['design decomposition', 'network meta-analysis', 'within-design', 'between-design', 'Q statistic'],
    ja: ['デザイン分解', 'ネットワークメタ解析', 'デザイン内', 'デザイン間', 'Q 統計量'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { fit: ['netmeta'] },
      example: { data: { builtin: 'network-meta' }, models: { fit: 'netmeta' } },
    },
  ],
};
