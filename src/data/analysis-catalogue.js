export const analysisCatalogue = [
  {
    id: 'describe',
    labelKey: 'categoryDescribe',
    icon: '∑',
    methods: [
      { id: 'descriptives', terms: ['summary', 'mean', 'median', 'standard deviation', 'quartile', 'distribution', '記述統計', '要約', '平均', '中央値', '標準偏差', '分布'] },
      { id: 'frequencies', terms: ['count', 'frequency table', 'categorical', 'proportion', 'missing', '度数', '頻度', 'カテゴリ', '割合', '欠損'] },
    ],
  },
  {
    id: 'compare',
    labelKey: 'categoryCompare',
    icon: '⇄',
    methods: [
      { id: 'groups', terms: ['t test', 'two groups', 'mean difference', 'welch', 'student', 'analysis of variance', 'anova', 'three or more groups', 'f test', 'nonparametric', 'wilcoxon', 'mann-whitney', 'brunner-munzel', 'kruskal-wallis', 'rank sum', 'jonckheere', 'dunnett', 'steel', 'tukey', 'games-howell', 'dunn', 'trend', 'unpaired', 'independent', '2群', '多群', '3群以上', '平均差', '群間比較', '対応のない', 't検定', '分散分析', '一元配置', 'ノンパラメトリック', 'ノンパラ', '順位和', '傾向', '多重比較'] },
      { id: 'repeated', terms: ['paired t test', 'paired', 'repeated measures', 'anova', 'analysis of variance', 'before after', 'nonparametric', 'wilcoxon', 'signed rank', 'sign test', 'friedman', 'page', 'conover', 'nemenyi', 'trend', '対応のある', '前後比較', '反復測定', 't検定', '分散分析', 'ノンパラメトリック', 'ノンパラ', '符号順位', '符号検定', '傾向', '群間比較', '多重比較'] },
      { id: 'one-sample', terms: ['one-sample t test', 't test', 'reference value', 'nonparametric', 'wilcoxon', 'signed rank', 'sign test', '1標本', '1群', '基準値', 't検定', 'ノンパラメトリック', 'ノンパラ', '符号順位', '符号検定'] },
      { id: 'contingency', terms: ['chi-squared', 'chi-square', 'fisher', 'boschloo', 'cochran-armitage', 'proportions', 'cross table', '2x2', 'カイ二乗', 'χ2', 'フィッシャー', '分割表', 'クロス表', '割合の比較', '傾向検定'] },
    ],
  },
  {
    id: 'relationships',
    labelKey: 'categoryRelationships',
    icon: '↗',
    methods: [
      { id: 'correlation', terms: ['pearson', 'spearman', 'association', 'relationship', '相関', '関連', '関係'] },
      { id: 'bland-altman', terms: ['Bland-Altman', 'method comparison', 'agreement analysis', 'limits of agreement', '測定法比較', '一致性', '一致限界', '測定法の一致'] },
    ],
  },
  {
    id: 'models',
    labelKey: 'categoryModels',
    icon: 'ƒ',
    methods: [
      { id: 'regression', terms: ['linear model', 'predict', 'slope', 'least squares', 'estimated marginal means', 'marginal means', 'marginal effects', 'emmeans', 'post-hoc comparisons', 'ordinal logistic regression', 'ordered logit', 'cumulative link model', 'polr', '推定周辺平均', '周辺平均', '事後比較', '順序ロジスティック回帰', '回帰', '予測', '説明変数', '最小二乗'] },
      { id: 'glm', terms: ['generalized linear model', 'logistic regression', 'poisson regression', 'binomial', 'logit', '一般化線形モデル', 'ロジスティック回帰', 'ポアソン回帰'] },
    ],
  },
  {
    id: 'meta-analysis',
    labelKey: 'categoryMeta',
    icon: '◇',
    methods: [
      { id: 'meta', terms: ['meta-analysis', 'meta analysis', 'binary meta-analysis', '2x2 table', 'Mantel-Haenszel', 'Peto', "L'Abbe plot", 'random effects', 'fixed effect', 'forest plot', 'funnel plot', 'メタ解析', 'メタアナリシス', '二値メタ解析', '2×2表', 'Mantel-Haenszel法', 'ラベプロット', 'フォレストプロット'] },
      { id: 'meta-regression', terms: ['meta-regression', 'meta regression', 'moderator analysis', 'study-level moderator', 'メタ回帰', 'メタ回帰分析', 'モデレーター'] },
      { id: 'meta-subgroup', terms: ['subgroup meta-analysis', 'subgroup analysis', 'meta subgroup', 'between subgroup', 'サブグループ解析', 'サブグループメタ解析', '層別メタ解析'] },
      { id: 'publication-bias', terms: ['publication bias', 'funnel plot asymmetry', 'egger test', 'begg test', 'trim and fill', 'trimfill', '出版バイアス', 'ファンネルプロット非対称性', 'Egger検定'] },
      { id: 'meta-influence', terms: ['meta-analysis influence', 'leave-one-out', 'influence diagnostics', 'Baujat plot', 'metainf', 'baujat', '影響度解析', 'leave-one-out解析', 'Baujatプロット'] },
      { id: 'meta-cumulative', terms: ['cumulative meta-analysis', 'cumulative analysis', 'metacum', 'study order', '累積メタ解析', '累積メタアナリシス', 'メタ解析の累積'] },
      { id: 'network-meta', terms: ['network meta-analysis', 'network meta analysis', 'treatment network', 'netmeta', 'network graph', 'ネットワークメタ解析', 'ネットワークメタアナリシス'] },
    ],
  },
  {
    id: 'time-series',
    labelKey: 'categoryTimeSeries',
    icon: '∿',
    methods: [
      { id: 'stationarity', terms: ['stationarity test', 'unit root test', 'differencing order', 'ndiffs', 'nsdiffs', 'KPSS', 'ADF', 'Phillips-Perron', '定常性検定', '単位根検定', '差分次数'] },
      { id: 'decomposition', terms: ['seasonal decomposition', 'STL', 'MSTL', 'trend seasonal remainder', '季節分解', 'トレンド成分', '季節成分', '残差成分'] },
      { id: 'spectral-analysis', terms: ['spectral analysis','periodogram','power spectrum','spectrum','spec.pgram','cpgram','coherence','cross spectrum','スペクトル解析','ピリオドグラム','パワースペクトル','累積ピリオドグラム','コヒーレンス'] },
      { id: 'forecast-comparison', terms: ['forecast model comparison','meanf','rwf','naive','snaive','ses','holt','Holt-Winters','thetaf','stlf','Diebold-Mariano','dmTest','予測モデル比較','時系列予測比較','予測精度比較'] },
      { id: 'tscv', terms: ['rolling-origin cross-validation', 'time series cross-validation', 'forecast accuracy', 'tsCV', '時系列交差検証', 'ローリングオリジン', '予測精度検証'] },
      { id: 'arima', terms: ['ARIMA', 'time series forecasting', 'seasonal ARIMA', 'forecast', '時系列予測', 'ARIMAモデル', '季節ARIMA'] },
      { id: 'ets', terms: ['ETS', 'exponential smoothing', 'state space', 'Holt-Winters', '指数平滑', '指数平滑化', 'Holt-Winters法'] },
    ],
  },
  {
    id: 'survival',
    labelKey: 'categorySurvival',
    icon: '⌛',
    methods: [
      { id: 'survival', terms: ['kaplan meier', 'survival curve', 'censored', 'time to event', '生存時間', 'カプランマイヤー', '打ち切り', 'イベント'] },
      { id: 'coxph', terms: ['cox regression', 'cox proportional hazards', 'hazard ratio', 'coxph', 'Cox回帰', 'ハザード比', '比例ハザード'] },
      { id: 'cuminc', terms: ['competing risks', 'cumulative incidence', 'Gray test', '競合リスク', '累積発生率', 'Gray検定'] },
    ],
  },
  {
    id: 'multivariate',
    labelKey: 'categoryMultivariate',
    icon: '◫',
    methods: [
      { id: 'multivariate', terms: ['principal component analysis', 'PCA', 'hierarchical clustering', 'cluster analysis', 'k-means', 'kmeans', 'k-means clustering', 'kmeans clustering', 'MANOVA', 'multivariate analysis of variance', 'LDA', 'linear discriminant analysis', 'discriminant analysis', 'correspondence analysis', 'simple correspondence analysis', 'multiple correspondence analysis', 'MCA', '多重対応分析', '多重コレスポンデンス分析', 'canonical correlation', 'canonical correlation analysis', '正準相関分析', '正準相関', 'multidimensional scaling', 'classical multidimensional scaling', 'MDS', '多次元尺度構成法', '多维尺度分析', 'CA', '対応分析', 'コレスポンデンス分析', '线性判别分析', '对应分析', '線形判別分析', '判別分析', '多変量分散分析', 'dendrogram', 'biplot', '主成分分析', '階層的クラスター分析', 'クラスタリング', 'k-means法', '樹形図', 'バイプロット'] },
    ],
  },
  {
    id: 'quality',
    labelKey: 'categoryQuality',
    icon: '◉',
    methods: [
      { id: 'quality-control', terms: ['control chart', 'Shewhart', 'CUSUM', 'EWMA', 'process control', '管理図', 'シューハート', '工程管理', '品質管理'] },
    ],
  },
  {
    // Propensity scores, weighting, mediation and moderation (generated analyses; docs/PROPENSITY_SCORE_PLAN.ja.md).
    id: 'causal',
    labelKey: 'categoryCausal',
    icon: '⇢',
    methods: [
      { id: 'propensity', terms: ['propensity score', 'propensity score matching', 'PSM', 'inverse probability weighting', 'IPTW', '傾向スコア', '傾向スコアマッチング', '逆確率重み付け'] },
      { id: 'did', terms: ['difference in differences', 'DID', 'event study', 'parallel trends', '差の差', '差分の差分', 'イベントスタディ'] },
    ],
  },
];
