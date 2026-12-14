import { apiAreas } from '../data/rstats-api-catalogue.js';
import { getApiSignature } from '../data/rstats-api-signatures.js';

const aliases = Object.freeze({
  tTest: ['t test','student t test','welch test','paired t test','two sample t test','one sample t test','t検定','対応のあるt検定','2群t検定'],
  onewayTest: ['one way anova','analysis of variance','一元配置分散分析','分散分析'],
  aov: ['anova','analysis of variance','分散分析'],
  wilcoxTest: ['wilcoxon','mann whitney','rank sum test','順位和検定','ウィルコクソン検定'],
  kruskalTest: ['kruskal wallis','クラスカル・ウォリス検定'],
  chisqTest: ['chi square test','chi squared test','contingency table test','カイ二乗検定','クロス集計'],
  fisherTest: ['fisher exact test','フィッシャー正確検定'],
  corTest: ['correlation test','pearson correlation','spearman correlation','相関検定','相関係数'],
  lm: ['linear regression','ordinary least squares','simple regression','重回帰','線形回帰','最小二乗法'],
  glm: ['generalized linear model','logistic regression','poisson regression','一般化線形モデル','ロジスティック回帰','ポアソン回帰'],
  polr: ['ordinal logistic regression','ordered logit','順序ロジスティック回帰','順序回帰'],
  lmer: ['linear mixed model','linear mixed effects','線形混合モデル','混合効果モデル'],
  glmer: ['generalized linear mixed model','generalized mixed effects','一般化線形混合モデル'],
  survfit: ['kaplan meier','survival curve','生存曲線','カプランマイヤー'],
  coxph: ['cox regression','cox proportional hazards','hazard ratio','比例ハザードモデル','ハザード比','Cox回帰'],
  rma: ['meta analysis','meta-analysis','メタ解析','メタアナリシス'],
  metagen: ['generic inverse variance meta analysis','メタ解析'],
  metabin: ['binary outcome meta analysis','二値アウトカムのメタ解析'],
  netmeta: ['network meta analysis','ネットワークメタ解析','ネットワークメタアナリシス'],
  pwrTTest: ['power analysis','sample size','検出力','サンプルサイズ'],
  powerTTest: ['power analysis','sample size','検出力','サンプルサイズ'],
  prcomp: ['principal component analysis','pca','主成分分析'],
  hclust: ['hierarchical clustering','階層的クラスタリング','樹形図'],
  kmeans: ['k means clustering','cluster analysis','k-means','クラスター分析','クラスタリング'],
  ca: ['correspondence analysis','対応分析','コレスポンデンス分析'],
  cmdscale: ['multidimensional scaling','classical multidimensional scaling','mds','多次元尺度構成法'],
  arima: ['arima forecasting','time series model','時系列予測','自己回帰和分移動平均'],
  ets: ['exponential smoothing','state space forecasting','指数平滑','指数平滑化'],
  roc: ['roc curve','receiver operating characteristic','diagnostic accuracy','診断精度','ROC曲線'],
  blandAltman: ['method comparison','agreement analysis','limits of agreement','測定法比較','一致限界'],
  qcc: ['control chart','quality control chart','管理図','品質管理'],
});

function normalize(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function addOptionFields(parts, fields = []) {
  for (const field of fields) {
    parts.push(field.key, field.type, field.sourceType, field.description, ...(field.values || []), ...(field.suggestions || []));
    addOptionFields(parts, field.children || []);
  }
}
const searchTextCache = new Map();
function methodSearchText(area, name) {
  const key = area.id + '/' + name;
  if (searchTextCache.has(key)) return searchTextCache.get(key);
  const record = getApiSignature(area.id, name);
  const parts = [area.id, area.label, name, ...(aliases[name] || [])];
  for (const signature of record?.signatures || []) {
    parts.push(signature.signature, signature.description, signature.doc);
    for (const parameter of signature.params || []) parts.push(parameter.name, parameter.type, parameter.description);
    addOptionFields(parts, signature.optionFields || []);
  }
  const text = normalize(parts.filter(Boolean).join(' '));
  searchTextCache.set(key, text);
  return text;
}

/** Search names, declaration/JSDoc text, parameter and option fields, plus curated research synonyms. */
export function filterApiAreas(query = '', areas = apiAreas) {
  const term = normalize(query);
  if (!term) return areas.map((area) => ({ ...area, names: [...area.names] }));
  return areas.map((area) => ({
    ...area,
    names: area.names.filter((name) => methodSearchText(area, name).includes(term)),
  })).filter((area) => area.names.length > 0);
}
