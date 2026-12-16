# Statistical glossary / 用語集

この表をヘルプ文・ツールチップの共通表記基準とする。既存の UI 文言と rStats.js の結果表示が異なる場合は、既存 UI の訳語を優先し、結果表示側の表記を括弧内に記録する。既存の辞書自体は変更しない。

| Concept | en | ja | zh | ko | es | de | fr | pt-BR |
|---|---|---|---|---|---|---|---|---|
| Sample | Sample | 標本 | 样本 | 표본 | Muestra | Stichprobe | Échantillon | Amostra |
| Sample size | Sample size | 標本数 | 样本量 | 표본 수 | Tamaño de muestra | Stichprobengröße | Taille de l’échantillon | Tamanho da amostra |
| Observation | Observation | 観測値 | 观测值 | 관측값 | Observación | Beobachtung | Observation | Observação |
| Variable | Variable | 変数 | 变量 | 변수 | Variable | Variable | Variable | Variável |
| Numeric variable | Numeric variable | 数値変数 | 数值变量 | 수치 변수 | Variable numérica | Numerische Variable | Variable numérique | Variável numérica |
| Categorical variable | Categorical variable | カテゴリ変数 | 分类变量 | 범주형 변수 | Variable categórica | Kategoriale Variable | Variable catégorielle | Variável categórica |
| Factor | Factor | 因子 | 因子 | 요인 | Factor | Faktor | Facteur | Fator |
| Level | Level | 水準 | 水平 | 수준 | Nivel | Ausprägung | Modalité | Nível |
| Missing value | Missing value | 欠損値 | 缺失值 | 결측값 | Valor ausente | Fehlender Wert | Valeur manquante | Valor ausente |
| Mean | Mean | 平均値 | 均值 | 평균 | Media | Mittelwert | Moyenne | Média |
| Median | Median | 中央値 | 中位数 | 중앙값 | Mediana | Median | Médiane | Mediana |
| Standard deviation | Standard deviation | 標準偏差 | 标准差 | 표준편차 | Desviación estándar | Standardabweichung | Écart-type | Desvio padrão |
| Variance | Variance | 分散 | 方差 | 분산 | Varianza | Varianz | Variance | Variância |
| Standard error | Standard error | 標準誤差 | 标准误 | 표준오차 | Error estándar | Standardfehler | Erreur standard | Erro padrão |
| Confidence interval | Confidence interval | 信頼区間 | 置信区间 | 신뢰구간 | Intervalo de confianza | Konfidenzintervall | Intervalle de confiance | Intervalo de confiança |
| Effect size | Effect size | 効果量 | 效应量 | 효과크기 | Tamaño del efecto | Effektstärke | Taille d’effet | Tamanho do efeito |
| Test statistic | Test statistic | 検定統計量 | 检验统计量 | 검정통계량 | Estadístico de prueba | Teststatistik | Statistique de test | Estatística de teste |
| Degrees of freedom | Degrees of freedom | 自由度 | 自由度 | 자유도 | Grados de libertad | Freiheitsgrade | Degrés de liberté | Graus de liberdade |
| p-value | p-value | p値† | p 值 | p값 | Valor p | p-Wert | Valeur p | Valor de p |
| Null hypothesis | Null hypothesis | 帰無仮説 | 零假设 | 귀무가설 | Hipótesis nula | Nullhypothese | Hypothèse nulle | Hipótese nula |
| Alternative hypothesis | Alternative hypothesis | 対立仮説 | 备择假设 | 대립가설 | Hipótesis alternativa | Alternativhypothese | Hypothèse alternative | Hipótese alternativa |
| Correlation | Correlation | 相関 | 相关 | 상관 | Correlación | Korrelation | Corrélation | Correlação |
| Regression | Regression | 回帰 | 回归 | 회귀 | Regresión | Regression | Régression | Regressão |
| Residual | Residual | 残差 | 残差 | 잔차 | Residuo | Residuum | Résidu | Resíduo |
| Model | Model | モデル | 模型 | 모형 | Modelo | Modell | Modèle | Modelo |
| Goodness of fit | Goodness of fit | 適合度 | 拟合优度 | 적합도 | Bondad de ajuste | Anpassungsgüte | Qualité d’ajustement | Qualidade do ajuste |
| Hazard | Hazard | ハザード | 风险率 | 위험률 | Riesgo instantáneo | Hazardrate | Taux de risque | Taxa de risco |
| Survival probability | Survival probability | 生存確率 | 生存概率 | 생존확률 | Probabilidad de supervivencia | Überlebenswahrscheinlichkeit | Probabilité de survie | Probabilidade de sobrevida |
| Censoring | Censoring | 打ち切り | 删失 | 검열 | Censura | Zensierung | Censure | Censura |
| Competing risks | Competing risks | 競合リスク | 竞争风险 | 경쟁 위험 | Riesgos competitivos | Konkurrierende Risiken | Risques concurrents | Riscos competitivos |
| Meta-analysis | Meta-analysis | メタ解析 | 荟萃分析 | 메타분석 | Metaanálisis | Metaanalyse | Méta-analyse | Metanálise |
| Heterogeneity | Heterogeneity | 異質性 | 异质性 | 이질성 | Heterogeneidad | Heterogenität | Hétérogénéité | Heterogeneidade |
| Forecast | Forecast | 予測 | 预测 | 예측 | Pronóstico | Prognose | Prévision | Previsão |
| Stationarity | Stationarity | 定常性 | 平稳性 | 정상성 | Estacionariedad | Stationarität | Stationnarité | Estacionariedade |

## Existing terminology differences / 既存訳語との相違

- **p-value**: rStats.js の日本語結果表示は「p 値」、Studio の既存 UI は「p値」を使う。新規ヘルプでは既存 UI に合わせて「p値」を採用する (†)。
- **Observation count**: rStats.js の日本語結果表示では `nobs` を「観測数」とする。Studio の既存 UI には「使用した観測数」などの表記があるため、新規ヘルプでは文脈に応じて「観測数」を使う。
- **Missing value**: UI では「欠損」、結果では「欠損値」も使われる。概念名は「欠損値」とし、文中では自然な形で「欠損」とする。
- **Categorical variable**: 既存画面には「カテゴリ」「因子」の両方がある。「カテゴリ変数」は尺度・データ型の説明に、「因子」はモデル内の統計的な扱いに用いる。