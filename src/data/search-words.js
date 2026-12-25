// Further words that people type for the analyses most of them look for, beside the names and terms these have already
// (data/analysis-catalogue.js, generated/bindings): how a method is called in each language of the app, and by what it is
// used for. The search reads all languages at once: many people know the English name of a method.
// [en, ja, zh, ko, es, de, fr, pt-BR], several words separated by ` | `.
const WORDS = {
  descriptives: ['descriptive statistics', '記述統計量 | 基本統計量', '描述统计 | 描述性统计', '기술통계', 'estadística descriptiva', 'deskriptive Statistik', 'statistiques descriptives', 'estatística descritiva'],
  frequencies: ['frequencies | percentage', '度数分布表 | 比率', '频数 | 频率 | 百分比', '빈도 | 백분율', 'frecuencias | porcentaje', 'Häufigkeit | Häufigkeiten', 'fréquences | pourcentage', 'frequências | porcentagem'],
  'rs:shapiroTest': ['normality test', '正規性の検定 | 正規性検定', '正态性检验', '정규성 검정', 'prueba de normalidad', 'Test auf Normalverteilung', 'test de normalité', 'teste de normalidade'],
  'rs:cronbachAlpha': ["Cronbach's alpha | internal consistency", 'クロンバックの α | クロンバックのアルファ | 信頼性係数 | 内的整合性', '克朗巴赫系数 | 信度', '크론바흐 알파 | 신뢰도', 'alfa de Cronbach', 'Cronbachs Alpha', 'alpha de Cronbach', 'alfa de Cronbach'],
  ttests: ['paired t test | independent t test', '対応のある t 検定 | 対応のない t 検定 | ウェルチの t 検定 | 平均の差 | 平均の比較', 't 检验 | 配对 t 检验', 't 검정 | 대응표본 t 검정 | 독립표본 t 검정', 'prueba t', 't-Test | gepaarter t-Test', 'test t | test t apparié', 'teste t | teste t pareado'],
  anova: ['one-way anova | one way analysis of variance', '一元配置分散分析 | ANOVA', '方差分析 | 单因素方差分析', '분산분석 | 일원분산분석', 'análisis de varianza | anova de un factor', 'Varianzanalyse | einfaktorielle Varianzanalyse', 'analyse de variance', 'análise de variância | anova de um fator'],
  'rs:aovEz': ['repeated measures anova | two-way anova', '反復測定分散分析 | 二元配置分散分析 | 反復測定', '重复测量方差分析 | 双因素方差分析', '반복측정 분산분석 | 이원분산분석', 'anova de medidas repetidas | anova de dos factores', 'Varianzanalyse mit Messwiederholung | zweifaktorielle Varianzanalyse', 'anova à mesures répétées | anova à deux facteurs', 'anova de medidas repetidas | anova de dois fatores'],
  nonparametric: ['wilcoxon test | mann-whitney u test | kruskal-wallis test', 'ウィルコクソン | ウィルコクソンの順位和検定 | ウィルコクソンの符号付順位検定 | マンホイットニー | マンホイットニーの U 検定 | クラスカルウォリス | クラスカルウォリス検定', '非参数检验 | 秩和检验 | 威尔科克森', '비모수 검정 | 윌콕슨 | 만-위트니 | 크루스칼-월리스', 'prueba no paramétrica | prueba de Wilcoxon', 'nichtparametrischer Test | Rangsummentest', 'test non paramétrique | test de Wilcoxon', 'teste não paramétrico | teste de Wilcoxon'],
  'rs:friedmanTest': ['', 'フリードマン検定 | フリードマン', '弗里德曼检验', '프리드만 검정', 'prueba de Friedman', 'Friedman-Test', 'test de Friedman', 'teste de Friedman'],
  'rs:tukeyTest': ['tukey hsd | post hoc test', 'テューキー | チューキー | テューキーの HSD | 事後検定', '事后检验 | 多重比较', '사후 검정 | 다중 비교 | 투키', 'comparaciones múltiples | prueba de Tukey', 'multiple Vergleiche | Post-hoc-Test | Tukey-Test', 'comparaisons multiples | test de Tukey', 'comparações múltiplas | teste de Tukey'],
  'rs:dunnettTest': ['', 'ダネット | ダネット検定 | ダネットの多重比較 | 対照群との比較', '邓尼特检验', '던넷 검정', 'prueba de Dunnett', 'Dunnett-Test', 'test de Dunnett', 'teste de Dunnett'],
  contingency: ['chi-square test | chi-squared test | fisher exact test | fisher test', 'カイ二乗検定 | カイ 2 乗検定 | フィッシャーの正確検定 | フィッシャーの直接確率検定 | フィッシャーの直接確率法 | フィッシャーの正確確率検定 | 独立性の検定', '卡方检验 | 费希尔精确检验 | 列联表', '카이제곱 검정 | 피셔의 정확 검정 | 교차표', 'prueba de chi-cuadrado | prueba exacta de Fisher', 'Chi-Quadrat-Test | exakter Test nach Fisher | Kreuztabelle', 'test du khi-deux | test exact de Fisher', 'teste qui-quadrado | teste exato de Fisher'],
  'rs:mcnemarTest': ['', 'マクネマー | マクネマー検定', '麦克尼马尔检验', '맥니마 검정', 'prueba de McNemar', 'McNemar-Test', 'test de McNemar', 'teste de McNemar'],
  'rs:binomCI': ['confidence interval of a proportion', '割合の信頼区間 | 比率の信頼区間', '比例的置信区间', '비율의 신뢰구간', 'intervalo de confianza de una proporción', 'Konfidenzintervall eines Anteils', 'intervalle de confiance d’une proportion', 'intervalo de confiança de uma proporção'],
  correlation: ['correlation coefficient', '相関係数 | 相関分析 | ピアソン | スピアマン', '相关系数 | 相关分析', '상관계수 | 상관분석', 'coeficiente de correlación', 'Korrelation | Korrelationskoeffizient', 'coefficient de corrélation', 'coeficiente de correlação'],
  'rs:partialR': ['', '偏相関係数', '偏相关', '편상관', 'correlación parcial', 'partielle Korrelation', 'corrélation partielle', 'correlação parcial'],
  'bland-altman': ['', 'ブランドアルトマン | ブランド・アルトマン分析', '一致性分析', '블랜드-알트만', '', '', '', ''],
  'rs:icc': ['', '級内相関', '组内相关系数', '급내상관계수', 'correlación intraclase', 'Intraklassenkorrelation', 'corrélation intraclasse', 'correlação intraclasse'],
  'rs:kappa2': ['kappa coefficient', 'カッパ | カッパ係数 | κ係数 | 一致度', '卡帕系数', '카파 계수', 'índice kappa', 'Kappa-Koeffizient', 'coefficient kappa', 'índice kappa'],
  'rs:roc': ['', 'ROC 分析 | 診断精度 | カットオフ', 'ROC 曲线', 'ROC 곡선', 'curva ROC', 'ROC-Kurve', 'courbe ROC', 'curva ROC'],
  regression: ['linear regression | multiple regression | multiple linear regression | ols', '線形回帰 | 重回帰 | 重回帰分析 | 単回帰 | 単回帰分析 | 回帰分析', '线性回归 | 多元回归 | 回归分析', '선형 회귀 | 다중회귀 | 회귀분석', 'regresión lineal | regresión múltiple', 'lineare Regression | multiple Regression', 'régression linéaire | régression multiple', 'regressão linear | regressão múltipla'],
  glm: ['odds ratio regression', 'ロジスティック | 二項ロジスティック回帰 | 多重ロジスティック回帰', '逻辑回归 | 广义线性模型', '로지스틱 회귀 | 일반화 선형모형', 'regresión logística | regresión de Poisson', 'logistische Regression | Poisson-Regression', 'régression logistique | régression de Poisson', 'regressão logística | regressão de Poisson'],
  'rs:lmer': ['mixed model | mixed-effects model | multilevel model | hierarchical linear model | repeated measures', '混合モデル | 混合効果モデル | 線形混合効果モデル | マルチレベル | 階層線形モデル | 反復測定', '混合模型 | 混合效应模型 | 多层模型', '혼합모형 | 혼합효과 모형 | 다층모형', 'modelo mixto | modelo de efectos mixtos', 'gemischtes Modell | Mehrebenenmodell', 'modèle mixte | modèle à effets mixtes', 'modelo misto | modelo de efeitos mistos'],
  'rs:emmeans': ['', '調整平均 | 群ごとの平均 | 推定周辺平均', '边际均值', '주변평균', 'medias marginales', 'Randmittel', 'moyennes marginales', 'médias marginais'],
  survival: ['survival analysis | kaplan-meier curve | log-rank test | logrank', '生存時間分析 | 生存分析 | 生存曲線 | カプラン・マイヤー曲線 | ログランク | ログランク検定', '生存分析 | 生存曲线 | 对数秩检验', '생존분석 | 생존곡선 | 로그순위 검정 | 카플란-마이어', 'análisis de supervivencia | prueba log-rank', 'Überlebenszeitanalyse | Log-Rank-Test', 'analyse de survie | test du log-rank', 'análise de sobrevivência | teste log-rank'],
  coxph: ['proportional hazards model', 'コックス回帰 | コックス比例ハザードモデル | 比例ハザードモデル', '考克斯回归 | 比例风险模型', '콕스 회귀 | 비례위험모형', 'regresión de Cox', 'Cox-Regression', 'régression de Cox', 'regressão de Cox'],
  did: ['difference in differences | diff in diff | did | event study | policy evaluation', '差の差 | 差分の差分 | DID | イベントスタディ | 政策評価', '双重差分 | 事件研究', '이중차분 | 사건연구', 'diferencias en diferencias', 'Differenz von Differenzen', 'double différence | différence de différences', 'diferenças em diferenças'],
  propensity: ['propensity score | matching | inverse probability weighting | psm | iptw', '傾向スコア | 傾向スコアマッチング | マッチング | 逆確率重み付け | プロペンシティスコア', '倾向评分 | 倾向得分匹配 | 逆概率加权', '성향점수 | 성향점수매칭 | 역확률가중', 'puntuación de propensión | emparejamiento', 'Propensity-Score | Matching | Gewichtung', 'score de propension | appariement', 'escore de propensão | pareamento'],
  'rs:powerTTest': ['sample size calculation | statistical power', 'サンプルサイズ | サンプルサイズ計算 | 検出力 | 症例数 | 必要症例数 | 例数設計', '样本量 | 样本量计算 | 检验效能', '표본크기 | 표본 수 | 검정력', 'tamaño de la muestra | potencia estadística', 'Stichprobengröße | Fallzahlplanung', 'taille d’échantillon | puissance statistique', 'tamanho da amostra | poder estatístico'],
  'rs:powerPropTest': ['sample size calculation | statistical power', 'サンプルサイズ | サンプルサイズ計算 | 検出力 | 症例数 | 必要症例数 | 例数設計', '样本量 | 样本量计算 | 检验效能', '표본크기 | 표본 수 | 검정력', 'tamaño de la muestra | potencia estadística', 'Stichprobengröße | Fallzahlplanung', 'taille d’échantillon | puissance statistique', 'tamanho da amostra | poder estatístico'],
  multivariate: ['', '因子負荷 | クラスター分析 | 主成分', '主成分分析 | 聚类分析', '주성분분석 | 군집분석', 'análisis de componentes principales | análisis de conglomerados', 'Hauptkomponentenanalyse | Clusteranalyse', 'analyse en composantes principales | classification hiérarchique', 'análise de componentes principais | análise de agrupamentos'],
  'rs:factanal': ['factor analysis', '因子分析 | 探索的因子分析', '因子分析', '요인분석', 'análisis factorial', 'Faktorenanalyse', 'analyse factorielle', 'análise fatorial'],
  'rs:match': ['propensity score', '傾向スコア', '倾向评分', '성향점수', 'puntuación de propensión', 'Propensity-Score', 'score de propension', 'escore de propensão'],
  'rs:weightit': ['iptw | propensity score', '傾向スコア', '倾向评分', '성향점수', 'puntuación de propensión', 'Propensity-Score', 'score de propension', 'escore de propensão'],
  meta: ['', 'メタ分析 | 統合解析', '荟萃分析 | 元分析', '메타분석', 'metaanálisis', 'Metaanalyse', 'méta-analyse', 'metanálise | meta-análise'],
  'meta-subgroup': ['', 'サブグループのメタ分析 | サブグループ分析', '亚组分析', '하위집단 분석', 'análisis de subgrupos', 'Subgruppenanalyse', 'analyse en sous-groupes', 'análise de subgrupos'],
  'meta-cumulative': ['', '累積メタ分析', '累积荟萃分析', '누적 메타분석', '', '', '', ''],
  'network-meta': ['', 'ネットワークメタ分析', '网络荟萃分析', '네트워크 메타분석', '', 'Netzwerk-Metaanalyse', '', ''],
  'quality-control': ['', 'コントロールチャート', '控制图', '관리도', 'gráfico de control', 'Regelkarte', 'carte de contrôle', 'gráfico de controle'],
  arima: ['time series', '時系列 | 時系列分析', '时间序列', '시계열', 'series temporales', 'Zeitreihe | Zeitreihenanalyse', 'séries temporelles', 'séries temporais'],
};

/** Analysis id → these words, of all languages. */
export const SEARCH_WORDS = new Map(Object.entries(WORDS).map(([id, languages]) => [id, languages.flatMap((words) => words.split('|')).map((word) => word.trim()).filter(Boolean)]));
