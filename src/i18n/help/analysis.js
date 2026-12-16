// Multilingual analysis guidance. Each analysis receives the same five sections in every locale.
const ids = {
  descriptives:'descriptive', frequencies:'descriptive', ttests:'comparison', anova:'comparison', nonparametric:'comparison',
  correlation:'association', regression:'association', glm:'association', survival:'survival', coxph:'survival', cuminc:'survival',
  'bland-altman':'agreement', meta:'meta', 'meta-cumulative':'meta', 'meta-influence':'meta', 'meta-regression':'meta',
  'meta-subgroup':'meta', 'network-meta':'meta', 'publication-bias':'meta', arima:'timeseries', decomposition:'timeseries',
  ets:'timeseries', 'forecast-comparison':'timeseries', 'spectral-analysis':'timeseries', stationarity:'timeseries', tscv:'timeseries',
  multivariate:'multivariate', 'quality-control':'quality',
};
const titles = {
 en:{descriptives:'Descriptive statistics',frequencies:'Frequencies',ttests:'t-tests',anova:'Analysis of variance (ANOVA)',nonparametric:'Nonparametric comparisons',correlation:'Correlation',regression:'Regression',glm:'Generalized linear model (GLM)',survival:'Survival analysis',coxph:'Cox proportional-hazards model',cuminc:'Cumulative incidence with competing risks','bland-altman':'Bland–Altman analysis',meta:'Meta-analysis','meta-cumulative':'Cumulative meta-analysis','meta-influence':'Influence analysis','meta-regression':'Meta-regression','meta-subgroup':'Subgroup meta-analysis','network-meta':'Network meta-analysis','publication-bias':'Publication-bias assessment',arima:'ARIMA forecasting',decomposition:'Time-series decomposition',ets:'Exponential smoothing (ETS)','forecast-comparison':'Forecast comparison','spectral-analysis':'Spectral analysis',stationarity:'Stationarity tests',tscv:'Time-series cross-validation',multivariate:'Multivariate analysis','quality-control':'Statistical process control'},
 ja:{descriptives:'記述統計',frequencies:'度数集計',ttests:'t検定',anova:'分散分析 (ANOVA)',nonparametric:'ノンパラメトリック比較',correlation:'相関分析',regression:'回帰分析',glm:'一般化線形モデル (GLM)',survival:'生存時間解析',coxph:'Cox比例ハザードモデル',cuminc:'競合リスク下の累積発生率','bland-altman':'Bland–Altman分析',meta:'メタ解析','meta-cumulative':'累積メタ解析','meta-influence':'影響度分析','meta-regression':'メタ回帰','meta-subgroup':'サブグループメタ解析','network-meta':'ネットワークメタ解析','publication-bias':'出版バイアスの評価',arima:'ARIMA予測',decomposition:'時系列分解',ets:'指数平滑法 (ETS)','forecast-comparison':'予測モデルの比較','spectral-analysis':'スペクトル解析',stationarity:'定常性の検定',tscv:'時系列交差検証',multivariate:'多変量解析','quality-control':'統計的工程管理'},
 zh:{descriptives:'描述性统计',frequencies:'频数统计',ttests:'t 检验',anova:'方差分析 (ANOVA)',nonparametric:'非参数比较',correlation:'相关分析',regression:'回归分析',glm:'广义线性模型 (GLM)',survival:'生存分析',coxph:'Cox 比例风险模型',cuminc:'竞争风险下的累积发生率','bland-altman':'Bland–Altman 分析',meta:'荟萃分析','meta-cumulative':'累积荟萃分析','meta-influence':'影响分析','meta-regression':'荟萃回归','meta-subgroup':'亚组荟萃分析','network-meta':'网状荟萃分析','publication-bias':'发表偏倚评估',arima:'ARIMA 预测',decomposition:'时间序列分解',ets:'指数平滑 (ETS)','forecast-comparison':'预测模型比较','spectral-analysis':'谱分析',stationarity:'平稳性检验',tscv:'时间序列交叉验证',multivariate:'多变量分析','quality-control':'统计过程控制'},
 ko:{descriptives:'기술통계',frequencies:'빈도 분석',ttests:'t 검정',anova:'분산분석 (ANOVA)',nonparametric:'비모수 비교',correlation:'상관분석',regression:'회귀분석',glm:'일반화 선형 모형 (GLM)',survival:'생존분석',coxph:'Cox 비례위험 모형',cuminc:'경쟁 위험 누적발생률','bland-altman':'Bland–Altman 분석',meta:'메타분석','meta-cumulative':'누적 메타분석','meta-influence':'영향도 분석','meta-regression':'메타회귀','meta-subgroup':'하위그룹 메타분석','network-meta':'네트워크 메타분석','publication-bias':'출판 편향 평가',arima:'ARIMA 예측',decomposition:'시계열 분해',ets:'지수평활 (ETS)','forecast-comparison':'예측 모형 비교','spectral-analysis':'스펙트럼 분석',stationarity:'정상성 검정',tscv:'시계열 교차검증',multivariate:'다변량 분석','quality-control':'통계적 공정 관리'},
 es:{descriptives:'Estadística descriptiva',frequencies:'Frecuencias',ttests:'Pruebas t',anova:'Análisis de varianza (ANOVA)',nonparametric:'Comparaciones no paramétricas',correlation:'Correlación',regression:'Regresión',glm:'Modelo lineal generalizado (GLM)',survival:'Análisis de supervivencia',coxph:'Modelo de riesgos proporcionales de Cox',cuminc:'Incidencia acumulada con riesgos competitivos','bland-altman':'Análisis de Bland–Altman',meta:'Metaanálisis','meta-cumulative':'Metaanálisis acumulativo','meta-influence':'Análisis de influencia','meta-regression':'Metarregresión','meta-subgroup':'Metaanálisis por subgrupos','network-meta':'Metaanálisis en red','publication-bias':'Evaluación del sesgo de publicación',arima:'Pronóstico ARIMA',decomposition:'Descomposición de series temporales',ets:'Suavizado exponencial (ETS)','forecast-comparison':'Comparación de pronósticos','spectral-analysis':'Análisis espectral',stationarity:'Pruebas de estacionariedad',tscv:'Validación cruzada temporal',multivariate:'Análisis multivariante','quality-control':'Control estadístico de procesos'},
 de:{descriptives:'Deskriptive Statistik',frequencies:'Häufigkeiten',ttests:'t-Tests',anova:'Varianzanalyse (ANOVA)',nonparametric:'Nichtparametrische Vergleiche',correlation:'Korrelation',regression:'Regression',glm:'Generalisierte lineare Modelle (GLM)',survival:'Überlebenszeitanalyse',coxph:'Cox-Proportional-Hazards-Modell',cuminc:'Kumulative Inzidenz bei konkurrierenden Risiken','bland-altman':'Bland–Altman-Analyse',meta:'Metaanalyse','meta-cumulative':'Kumulative Metaanalyse','meta-influence':'Einflussanalyse','meta-regression':'Metaregression','meta-subgroup':'Subgruppen-Metaanalyse','network-meta':'Netzwerk-Metaanalyse','publication-bias':'Bewertung von Publikationsbias',arima:'ARIMA-Prognose',decomposition:'Zeitreihenzerlegung',ets:'Exponentielle Glättung (ETS)','forecast-comparison':'Prognosevergleich','spectral-analysis':'Spektralanalyse',stationarity:'Stationaritätstests',tscv:'Zeitreihen-Kreuzvalidierung',multivariate:'Multivariate Analyse','quality-control':'Statistische Prozesskontrolle'},
 fr:{descriptives:'Statistiques descriptives',frequencies:'Fréquences',ttests:'Tests t',anova:'Analyse de variance (ANOVA)',nonparametric:'Comparaisons non paramétriques',correlation:'Corrélation',regression:'Régression',glm:'Modèle linéaire généralisé (GLM)',survival:'Analyse de survie',coxph:'Modèle de Cox à risques proportionnels',cuminc:'Incidence cumulée avec risques concurrents','bland-altman':'Analyse de Bland–Altman',meta:'Méta-analyse','meta-cumulative':'Méta-analyse cumulative','meta-influence':'Analyse d’influence','meta-regression':'Méta-régression','meta-subgroup':'Méta-analyse en sous-groupes','network-meta':'Méta-analyse en réseau','publication-bias':'Évaluation du biais de publication',arima:'Prévision ARIMA',decomposition:'Décomposition de séries temporelles',ets:'Lissage exponentiel (ETS)','forecast-comparison':'Comparaison de prévisions','spectral-analysis':'Analyse spectrale',stationarity:'Tests de stationnarité',tscv:'Validation croisée temporelle',multivariate:'Analyse multivariée','quality-control':'Maîtrise statistique des procédés'},
 'pt-BR':{descriptives:'Estatística descritiva',frequencies:'Frequências',ttests:'Testes t',anova:'Análise de variância (ANOVA)',nonparametric:'Comparações não paramétricas',correlation:'Correlação',regression:'Regressão',glm:'Modelo linear generalizado (GLM)',survival:'Análise de sobrevida',coxph:'Modelo de riscos proporcionais de Cox',cuminc:'Incidência acumulada com riscos competitivos','bland-altman':'Análise de Bland–Altman',meta:'Metanálise','meta-cumulative':'Metanálise cumulativa','meta-influence':'Análise de influência','meta-regression':'Metarregressão','meta-subgroup':'Metanálise por subgrupos','network-meta':'Metanálise em rede','publication-bias':'Avaliação de viés de publicação',arima:'Previsão ARIMA',decomposition:'Decomposição de séries temporais',ets:'Suavização exponencial (ETS)','forecast-comparison':'Comparação de previsões','spectral-analysis':'Análise espectral',stationarity:'Testes de estacionariedade',tscv:'Validação cruzada temporal',multivariate:'Análise multivariada','quality-control':'Controle estatístico de processos'}
};
const sections = {
 en:{label:'About this analysis',use:'Purpose',data:'Required data',assumptions:'Assumptions',reading:'Reading the results',cautions:'Limitations'},
 ja:{label:'この解析について',use:'何に使うか',data:'必要なデータ',assumptions:'前提',reading:'結果の読み方',cautions:'注意点'},
 zh:{label:'关于此分析',use:'用途',data:'所需数据',assumptions:'前提条件',reading:'结果解读',cautions:'注意事项'},
 ko:{label:'이 분석 정보',use:'사용 목적',data:'필요한 데이터',assumptions:'전제 조건',reading:'결과 해석',cautions:'주의 사항'},
 es:{label:'Acerca de este análisis',use:'Para qué sirve',data:'Datos necesarios',assumptions:'Supuestos',reading:'Cómo interpretar los resultados',cautions:'Limitaciones'},
 de:{label:'Über diese Analyse',use:'Verwendungszweck',data:'Benötigte Daten',assumptions:'Voraussetzungen',reading:'Ergebnisse interpretieren',cautions:'Hinweise'},
 fr:{label:'À propos de cette analyse',use:'Utilité',data:'Données nécessaires',assumptions:'Hypothèses',reading:'Interprétation des résultats',cautions:'Points de vigilance'},
 'pt-BR':{label:'Sobre esta análise',use:'Finalidade',data:'Dados necessários',assumptions:'Pressupostos',reading:'Interpretação dos resultados',cautions:'Cuidados'}
};
const categoryText = {
 en:{
 descriptive:['Describe a variable’s distribution or summarize the counts of its observed categories.','Use one numeric variable for descriptive summaries, or one categorical variable for frequency counts.','Check the measurement scale, missing-value definition and whether observations are independent.','Read the sample size together with the mean or median, spread and distribution; for categories, inspect counts before percentages.','Summaries describe the observed data and do not establish population properties or explain why values are missing.'],
 comparison:['Compare a numeric outcome across a reference value, two groups or several groups.','Use a numeric outcome and, when applicable, a categorical grouping variable; paired designs require correctly matched measurements.','The sampling design must match the independent or paired choice. Check distributional shape, variance assumptions and independence as appropriate.','Consider the estimated difference, confidence interval and group sizes alongside the test statistic and p-value.','A small p-value does not establish practical importance. Post-hoc comparisons and multiplicity adjustments must match the planned question.'],
 association:['Quantify relationships or model an outcome using one or more predictors.','Correlation uses two numeric variables. Regression and generalized linear models need an outcome plus numeric and/or categorical predictors; the outcome scale determines the model family.','Check functional form, independence, influential observations, collinearity and model-specific distribution or link assumptions.','Interpret coefficients on the model’s scale, with uncertainty intervals and diagnostics; distinguish association from prediction and causation.','Model fit does not validate the design. Avoid causal claims without a suitable design and assumptions; check convergence and extrapolation.'],
 survival:['Estimate time-to-event outcomes, compare groups or model covariate effects when follow-up may be censored.','Use a non-negative time variable and an event-status variable; competing-risk analyses also need event-cause codes. Grouping or predictor variables depend on the selected method.','Check time origin, event coding, independent censoring and the method-specific assumptions, including proportional hazards for Cox models.','Read survival or cumulative-incidence estimates with confidence intervals and numbers at risk; interpret hazard ratios as relative rates, not risk differences.','Do not treat competing events as ordinary censoring. Censoring and follow-up patterns can materially affect interpretation.'],
 agreement:['Assess agreement between two measurement methods by examining paired differences.','Use two numeric measurements taken on the same subjects or items, with one row per matched pair.','Pairs must be correctly matched and measurements should be comparable; assess whether bias and variability change across the measurement range.','Inspect mean bias and limits of agreement with their uncertainty, and judge them against a prespecified acceptable difference.','Correlation measures association, not agreement. Do not use the limits without considering the measurement scale and clinical or practical context.'],
 meta:['Combine results across studies, examine heterogeneity, explore moderators or assess robustness and small-study effects.','Provide study-level effect estimates with standard errors or confidence intervals, or the required arm-level event and sample-size data. Additional moderators or treatment identifiers depend on the analysis.','Studies and effect estimates must be independent as specified by the method. Check effect direction, compatible measures, within-study uncertainty and network connectivity where relevant.','Read the pooled estimate with its confidence interval, heterogeneity measures and prediction interval when available; inspect influence and subgroup results as exploratory.','A pooled result does not remove bias in the included studies. Small-study or funnel-plot patterns do not prove publication bias; avoid overinterpreting sparse subgroups.'],
 timeseries:['Describe temporal structure, test stationarity, decompose a series or compare and generate forecasts.','Use a numeric outcome in its true time order and specify the observation frequency; predictors may be needed for some forecasting models.','Observations must be correctly ordered and the sampling interval understood. Check missing periods, structural changes, seasonality and model residuals.','Compare forecasts on held-out periods using the reported error measures and intervals; interpret components and spectral peaks in their time-frequency context.','Random shuffling breaks time order. Good in-sample fit does not guarantee future accuracy; forecast uncertainty generally increases with horizon.'],
 multivariate:['Explore patterns across several variables or analyze multivariate outcomes and relationships.','Use multiple numeric variables for distance-, component- or model-based methods; some methods instead require categorical contingency tables or a grouping variable.','Check scaling, missingness, sample size relative to dimension, collinearity and the distance or covariance assumptions used by the method.','Interpret components, distances, loadings, group separation or model tests together with explained variation and stability.','Exploratory patterns depend on scaling and sample composition. A visual separation is not proof of distinct populations or causal structure.'],
 quality:['Monitor process stability or assess process capability against specification limits.','Use a numeric process measurement in its collection order; subgroup size, sample size, target and specification limits are required for some charts or capability indices.','The process and sampling scheme should be defined; check rational subgrouping, measurement consistency and distribution assumptions for capability analysis.','First assess control-chart signals and stability; interpret capability indices only for a sufficiently stable process and alongside specification limits.','Control limits describe process behaviour, not customer specifications. Capability indices are misleading when the process is unstable or data are unsuitable.']
 },
 ja:{
 descriptive:['変数の分布や要約統計量、カテゴリの度数を確認します。','要約には数値変数を1列、度数集計にはカテゴリ変数を1列使います。','尺度、欠損値の定義、観測値の独立性を確認してください。','標本数とともに平均値または中央値、ばらつき、分布を確認します。カテゴリでは割合だけでなく度数も見ます。','観測データの記述であり、母集団の性質や欠損が生じた理由を確定するものではありません。'],
 comparison:['基準値と平均、または2群・多群の数値アウトカムを比較します。','数値アウトカムと、必要に応じてカテゴリの群変数を使います。対応ありのデザインでは測定値の対応関係が必要です。','独立群か対応ありかは研究デザインに合わせます。分布、等分散の仮定、独立性を手法に応じて確認してください。','検定統計量やp値だけでなく、差の推定値、信頼区間、各群の標本数を確認します。','p値が小さくても実務上・臨床上重要とは限りません。事後比較と多重性の調整は研究上の問いに合わせます。'],
 association:['変数間の関連を評価したり、説明変数からアウトカムをモデル化したりします。','相関には数値変数2列が必要です。回帰・一般化線形モデルにはアウトカムと数値またはカテゴリの説明変数が必要で、アウトカムの尺度に応じてモデルを選びます。','関数形、独立性、影響の大きい観測値、多重共線性、分布族・リンク関数などモデル固有の仮定を確認します。','係数はモデルの尺度に沿って解釈し、信頼区間と診断結果も確認します。関連、予測、因果を区別してください。','適合度が良くても研究デザインの妥当性は保証されません。適切なデザインと仮定なしに因果関係を主張せず、収束や外挿にも注意します。'],
 survival:['追跡中の打ち切りを考慮してイベントまでの時間を推定し、群間比較や共変量の影響を評価します。','非負の時間変数とイベント状態変数が必要です。競合リスク解析ではイベント原因のコードも必要です。','時間の起点、イベントの符号化、独立打ち切りを確認します。Coxモデルでは比例ハザード性も確認してください。','生存率・累積発生率は信頼区間やリスク集合の人数とともに読みます。ハザード比はリスク差ではなく相対的な発生率です。','競合イベントを通常の打ち切りとして扱わないでください。打ち切りや追跡状況は解釈に大きく影響します。'],
 agreement:['同じ対象を測定した2つの方法の差から、測定値の一致性を評価します。','同じ対象について得た2列の数値測定値を使い、1行が1組の対応データになるようにします。','測定値の対応が正しく、比較可能であることが必要です。測定範囲によって偏りやばらつきが変わらないか確認します。','平均バイアスと一致限界、その不確実性を確認し、事前に決めた許容差と照らして判断します。','相関は関連の指標であり、一致性の指標ではありません。測定尺度や臨床・実務上の文脈を踏まえて解釈します。'],
 meta:['複数研究の結果を統合し、研究間の異質性、効果修飾因子、頑健性や小規模研究効果を調べます。','研究ごとの効果量と標準誤差または信頼区間を使います。方法によっては群ごとのイベント数・標本数、モデレーター、治療の識別情報が必要です。','手法が想定する研究間・効果量間の独立性を確認します。効果の向き、尺度の互換性、研究内の不確実性、ネットワークの連結性を点検します。','統合効果と信頼区間に加え、異質性指標や利用可能な場合は予測区間を確認します。影響度・サブグループの結果は探索的に扱います。','統合しても個々の研究のバイアスは解消されません。ファンネルプロットや小規模研究効果だけで出版バイアスを断定せず、少数のサブグループを過大解釈しないでください。'],
 timeseries:['時間的な変化を要約し、定常性を検定し、時系列を分解し、予測モデルを比較・作成します。','時間順に並んだ数値変数を使い、観測頻度を指定します。予測手法によっては説明変数も必要です。','観測順と間隔が正しいことを確認します。欠測期間、構造変化、季節性、モデル残差も点検してください。','予測は保留期間の誤差指標と予測区間で比較します。分解成分やスペクトルのピークは時間・周波数の文脈で読みます。','時系列の順序を無作為に並べ替えてはいけません。過去データへの適合が将来の精度を保証するものではなく、予測期間が長いほど不確実性は通常大きくなります。'],
 multivariate:['複数の変数にまたがるパターンを探索し、多変量アウトカムや変数間の関係を分析します。','距離・成分・モデルに基づく手法では複数の数値変数を使います。手法によってはカテゴリの分割表や群変数を使います。','尺度の違い、欠損、次元に対する標本数、多重共線性、距離や共分散の仮定を確認してください。','成分、距離、負荷量、群の分離、モデル検定を、説明された変動や結果の安定性と合わせて解釈します。','探索的なパターンは尺度や標本構成に左右されます。図上の分離だけで母集団の違いや因果構造を証明することはできません。'],
 quality:['工程の安定性を監視し、規格限界に対する工程能力を評価します。','時間順の数値測定値を使います。管理図や工程能力指数によっては群サイズ、標本数、目標値、規格限界も必要です。','工程とサンプリング方法を定義します。合理的な群分け、測定の一貫性、工程能力分析の分布仮定を確認してください。','まず管理図のシグナルと安定性を確認します。工程能力指数は工程が十分安定している場合に規格限界と合わせて解釈します。','管理限界は工程の挙動を表し、顧客の規格限界とは異なります。工程が不安定、またはデータが不適切な場合、工程能力指数は誤解を招きます。']
 },
 zh:{
 descriptive:['描述变量分布、汇总统计量或类别频数。','描述统计使用一个数值变量；频数统计使用一个分类变量。','请检查测量尺度、缺失值定义以及观测是否独立。','结合样本量查看均值或中位数、离散程度和分布；类别数据应同时检查频数和比例。','这些结果描述的是已观察数据，不能确定总体性质或缺失产生的原因。'],
 comparison:['比较均值与参考值，或比较两组及多组的数值结局。','需要数值结局变量，并可使用分类分组变量；配对设计必须正确匹配测量值。','独立或配对的选择必须符合研究设计，并按方法检查分布、方差假设和独立性。','除检验统计量和 p 值外，还要查看差异估计、置信区间及各组样本量。','较小的 p 值不代表实际意义重要。事后比较和多重性校正应与研究问题相符。'],
 association:['量化变量之间的关系，或使用预测变量建立结局模型。','相关分析需要两个数值变量；回归和广义线性模型需要结局及数值或分类预测变量，模型族取决于结局尺度。','检查函数形式、独立性、影响点、共线性以及模型特定的分布和链接假设。','结合不确定性区间和诊断结果解释模型尺度上的系数，并区分关联、预测和因果。','模型拟合良好并不能证明研究设计有效。没有合适设计和假设时不要作因果解释，并检查收敛和外推。'],
 survival:['在可能存在删失的随访中估计事件时间、比较组别或建模协变量效应。','需要非负时间变量和事件状态变量；竞争风险分析还需要事件原因代码。','检查时间起点、事件编码、独立删失，以及方法特定假设；Cox 模型还需检查比例风险假设。','结合置信区间和风险集人数查看生存率或累积发生率；风险比表示相对发生率，不是风险差。','不要把竞争事件当作普通删失。删失和随访模式会明显影响解释。'],
 agreement:['通过同一对象的两种测量值之差评估测量方法的一致性。','需要同一对象的两列数值测量值，每行代表一对匹配测量。','配对必须正确且测量可比；检查偏倚和变异是否随测量范围变化。','查看平均偏倚和一致性界限及其不确定性，并与预先规定的可接受差异比较。','相关性衡量关联而非一致性。解释时须考虑测量尺度和实际应用背景。'],
 meta:['合并多项研究结果，检查异质性、调节变量、稳健性或小样本研究效应。','提供研究层面的效应估计及标准误或置信区间；部分方法还需要各组事件数、样本量、调节变量或治疗标识。','检查方法要求的研究间独立性、效应方向、测量兼容性、研究内不确定性及网络连通性。','结合合并估计、置信区间、异质性指标和可用时的预测区间解读；影响度及亚组结果应视为探索性。','合并结果不会消除纳入研究的偏倚。漏斗图或小样本效应不能单独证明发表偏倚；谨慎解读稀疏亚组。'],
 timeseries:['描述时间结构、检验平稳性、分解序列或比较并生成预测。','使用按真实时间顺序排列的数值变量，并指定观测频率；某些预测模型还需要预测变量。','确认时间顺序和采样间隔，检查缺失时段、结构变化、季节性及模型残差。','使用留出时段的误差指标和预测区间比较预测；结合时间和频率背景解释分解成分与谱峰。','随机打乱会破坏时间顺序。样本内拟合良好不保证未来准确，预测期越长不确定性通常越大。'],
 multivariate:['探索多个变量的模式，或分析多变量结局和变量间关系。','距离、成分或模型方法通常需要多个数值变量；部分方法需要分类列联表或分组变量。','检查尺度、缺失、相对于维度的样本量、共线性以及距离或协方差假设。','结合解释变异和稳定性解读成分、距离、载荷、组间分离或模型检验。','探索模式受尺度和样本构成影响。图形上的分离不能证明总体不同或因果结构。'],
 quality:['监测过程稳定性，或根据规格限评估过程能力。','使用按采集顺序排列的数值测量；部分控制图或能力指数还需要子组大小、样本量、目标值和规格限。','明确过程和抽样方案，检查合理子组、测量一致性及能力分析的分布假设。','先检查控制图信号和过程稳定性；仅在过程足够稳定时结合规格限解释能力指数。','控制限描述过程行为，不等同于产品规格限。过程不稳定或数据不适用时，能力指数可能误导。']
 },
 ko:{
 descriptive:['변수의 분포와 요약 통계 또는 범주 빈도를 확인합니다.','기술 요약에는 수치 변수 하나를, 빈도표에는 범주형 변수 하나를 사용합니다.','측정 척도, 결측값 정의, 관측값의 독립성을 확인하세요.','표본 수와 함께 평균 또는 중앙값, 산포와 분포를 확인하고 범주형 자료는 빈도와 비율을 함께 봅니다.','관측된 자료를 요약하는 결과이며 모집단의 특성이나 결측 원인을 확정하지 않습니다.'],
 comparison:['평균을 기준값과 비교하거나 두 집단 또는 여러 집단의 수치 결과를 비교합니다.','수치 결과 변수와 필요한 경우 범주형 집단 변수가 필요합니다. 대응 설계에서는 측정값의 짝이 정확해야 합니다.','독립 또는 대응 선택은 연구 설계와 일치해야 하며 분포, 등분산 가정과 독립성을 확인하세요.','검정통계량과 p값뿐 아니라 차이 추정치, 신뢰구간, 집단별 표본 수를 확인하세요.','작은 p값이 실질적 중요성을 뜻하지는 않습니다. 사후 비교와 다중성 보정은 연구 질문에 맞춰야 합니다.'],
 association:['변수 간 관계를 정량화하거나 예측변수로 결과를 모형화합니다.','상관에는 수치 변수 두 개가 필요합니다. 회귀 및 일반화 선형 모형에는 결과와 수치형 또는 범주형 예측변수가 필요합니다.','함수 형태, 독립성, 영향 관측값, 다중공선성 및 모형별 분포·연결 함수 가정을 확인하세요.','불확실성 구간과 진단을 함께 보고 모형 척도에서 계수를 해석하며 연관, 예측, 인과를 구분하세요.','적합도가 좋다고 설계가 타당한 것은 아닙니다. 적절한 설계와 가정 없이 인과를 주장하지 말고 수렴과 외삽을 확인하세요.'],
 survival:['검열이 있을 수 있는 추적 자료에서 사건 시간을 추정하고 집단을 비교하거나 공변량 효과를 모형화합니다.','음수가 아닌 시간 변수와 사건 상태 변수가 필요합니다. 경쟁 위험 분석에는 사건 원인 코드도 필요합니다.','시간의 시작점, 사건 코딩, 독립 검열 및 방법별 가정을 확인하세요. Cox 모형에서는 비례위험 가정도 확인합니다.','신뢰구간과 위험집단 수를 함께 보며 생존율 또는 누적발생률을 해석하세요. 위험비는 위험 차이가 아니라 상대 발생률입니다.','경쟁 사건을 일반 검열로 취급하지 마세요. 검열과 추적 양상은 해석에 큰 영향을 줍니다.'],
 agreement:['동일 대상에서 얻은 두 측정 방법의 차이를 통해 일치도를 평가합니다.','동일 대상의 수치 측정값 두 열이 필요하며 각 행은 하나의 짝을 나타냅니다.','짝이 정확하고 측정값이 비교 가능해야 합니다. 측정 범위에 따라 편향과 변동이 달라지는지 확인하세요.','평균 편향과 일치 한계 및 불확실성을 확인하고 사전에 정한 허용 차이와 비교합니다.','상관은 연관성을 측정할 뿐 일치도를 측정하지 않습니다. 측정 척도와 실제 맥락을 고려하세요.'],
 meta:['여러 연구 결과를 통합하고 이질성, 조절변수, 견고성 또는 소규모 연구 효과를 살펴봅니다.','연구별 효과 추정치와 표준오차 또는 신뢰구간이 필요합니다. 방법에 따라 군별 사건 수·표본 수, 조절변수 또는 치료 식별 정보가 필요합니다.','방법이 요구하는 연구 간 독립성, 효과 방향, 측정 호환성, 연구 내 불확실성과 네트워크 연결성을 확인하세요.','통합 추정치와 신뢰구간, 이질성 지표 및 가능한 경우 예측구간을 함께 봅니다. 영향도와 하위그룹 결과는 탐색적으로 다룹니다.','통합해도 개별 연구의 편향은 없어지지 않습니다. 깔때기 그림이나 소규모 연구 효과만으로 출판 편향을 단정하지 마세요.'],
 timeseries:['시간 구조를 요약하고 정상성을 검정하거나 시계열을 분해하고 예측을 비교·생성합니다.','실제 시간 순서의 수치 변수와 관측 빈도가 필요하며 일부 예측 모형에는 예측변수도 필요합니다.','시간 순서와 간격, 누락된 기간, 구조 변화, 계절성 및 모형 잔차를 확인하세요.','보류 기간의 오차 지표와 예측구간으로 예측을 비교하고 분해 성분과 스펙트럼 피크를 시간·주파수 맥락에서 해석하세요.','시간 순서를 무작위로 섞으면 안 됩니다. 표본 내 적합이 미래 정확도를 보장하지 않으며 예측 기간이 길수록 불확실성이 커집니다.'],
 multivariate:['여러 변수의 패턴을 탐색하거나 다변량 결과와 변수 간 관계를 분석합니다.','거리·성분·모형 기반 방법에는 여러 수치 변수가 필요하며 일부 방법은 범주형 분할표나 집단 변수를 요구합니다.','척도, 결측, 차원 대비 표본 수, 다중공선성 및 거리·공분산 가정을 확인하세요.','설명된 변동과 안정성을 함께 고려하여 성분, 거리, 적재량, 집단 분리 또는 모형 검정을 해석합니다.','탐색 패턴은 척도와 표본 구성에 좌우됩니다. 시각적 분리만으로 모집단 차이나 인과 구조를 입증할 수 없습니다.'],
 quality:['공정 안정성을 감시하거나 규격 한계에 대한 공정 능력을 평가합니다.','수집 순서의 수치 측정값이 필요합니다. 일부 관리도와 능력 지수에는 부분군 크기, 표본 수, 목표값과 규격 한계도 필요합니다.','공정과 표본추출 방식을 정의하고 합리적 부분군, 측정 일관성 및 능력 분석의 분포 가정을 확인하세요.','먼저 관리도 신호와 안정성을 확인하고 공정이 충분히 안정적일 때 규격 한계와 함께 능력 지수를 해석하세요.','관리 한계는 공정의 행동을 나타내며 규격 한계와 다릅니다. 공정이 불안정하면 능력 지수는 오해를 일으킵니다.']
 },
 es:{
 descriptive:['Describe la distribución de una variable, sus estadísticos resumen o las frecuencias de sus categorías.','Use una variable numérica para los resúmenes o una variable categórica para las frecuencias.','Compruebe la escala de medida, la definición de valores ausentes y la independencia de las observaciones.','Considere el tamaño de muestra junto con la media o mediana, la dispersión y la distribución; revise también los recuentos y porcentajes.','Los resúmenes describen los datos observados y no determinan las propiedades poblacionales ni la causa de los valores ausentes.'],
 comparison:['Compara una media con un valor de referencia o resultados numéricos entre dos o más grupos.','Necesita un resultado numérico y, cuando corresponda, una variable categórica de grupo; los diseños emparejados requieren pares correctos.','La elección entre grupos independientes y emparejados debe seguir el diseño. Revise distribución, varianzas e independencia según el método.','Considere la diferencia estimada, el intervalo de confianza y los tamaños de grupo junto con el estadístico y el valor p.','Un valor p pequeño no implica importancia práctica. Las comparaciones posteriores y los ajustes por multiplicidad deben responder a la pregunta prevista.'],
 association:['Cuantifica relaciones entre variables o modela un resultado mediante predictores.','La correlación requiere dos variables numéricas. La regresión y los modelos lineales generalizados requieren un resultado y predictores numéricos o categóricos.','Revise la forma funcional, independencia, observaciones influyentes, colinealidad y supuestos específicos del modelo.','Interprete los coeficientes en la escala del modelo junto con intervalos de incertidumbre y diagnósticos; distinga asociación, predicción y causalidad.','Un buen ajuste no valida el diseño. Evite afirmaciones causales sin un diseño y supuestos adecuados; revise convergencia y extrapolación.'],
 survival:['Estima tiempos hasta un evento, compara grupos o modela covariables cuando puede haber censura.','Use una variable de tiempo no negativa y otra de estado del evento; los riesgos competitivos requieren códigos de causa.','Compruebe el origen del tiempo, la codificación del evento, la censura independiente y los supuestos específicos del método.','Lea las estimaciones con intervalos de confianza y números en riesgo; las razones de riesgos son tasas relativas, no diferencias de riesgo.','No trate los eventos competitivos como censura ordinaria. Los patrones de seguimiento y censura afectan la interpretación.'],
 agreement:['Evalúa la concordancia entre dos métodos de medición mediante sus diferencias emparejadas.','Use dos mediciones numéricas del mismo sujeto o elemento, con una fila por par.','Los pares deben estar correctamente emparejados y las mediciones ser comparables; compruebe cambios de sesgo según el rango.','Revise el sesgo medio y los límites de concordancia con su incertidumbre y compárelos con una diferencia aceptable predefinida.','La correlación mide asociación, no concordancia. Considere la escala y el contexto práctico o clínico.'],
 meta:['Combina resultados de estudios y examina heterogeneidad, moderadores, robustez o efectos de estudios pequeños.','Aporte estimaciones de efecto por estudio con errores estándar o intervalos; algunos métodos requieren datos por brazo, moderadores o identificadores de tratamiento.','Compruebe independencia, dirección del efecto, compatibilidad de medidas, incertidumbre dentro de estudios y conectividad de la red cuando corresponda.','Interprete el efecto combinado con su intervalo, medidas de heterogeneidad y, si existe, intervalo de predicción; los análisis de influencia y subgrupos son exploratorios.','La combinación no elimina el sesgo de los estudios incluidos. Un embudo o efectos de estudios pequeños no prueban por sí solos sesgo de publicación.'],
 timeseries:['Describe la estructura temporal, prueba estacionariedad, descompone una serie o compara y genera pronósticos.','Use una variable numérica en su orden temporal real e indique la frecuencia; algunos modelos requieren predictores.','Compruebe el orden y los intervalos, periodos ausentes, cambios estructurales, estacionalidad y residuos.','Compare pronósticos en periodos reservados con métricas de error e intervalos; interprete componentes y picos espectrales en contexto.','Mezclar aleatoriamente destruye el orden temporal. Un buen ajuste histórico no garantiza precisión futura y la incertidumbre suele crecer con el horizonte.'],
 multivariate:['Explora patrones entre varias variables o analiza resultados y relaciones multivariantes.','Use varias variables numéricas para métodos de distancia, componentes o modelos; otros métodos requieren tablas de contingencia o grupos.','Revise escalas, datos ausentes, tamaño muestral frente a dimensión, colinealidad y supuestos de distancia o covarianza.','Interprete componentes, distancias, cargas, separación de grupos o pruebas junto con la variación explicada y la estabilidad.','Los patrones dependen de la escala y la muestra. La separación visual no demuestra poblaciones distintas ni causalidad.'],
 quality:['Supervisa la estabilidad del proceso o evalúa su capacidad frente a límites de especificación.','Use mediciones numéricas en orden de recogida; algunos gráficos requieren tamaño de subgrupo, tamaño muestral, objetivo y límites.','Defina el proceso y el muestreo; revise subgrupos racionales, consistencia de medición y supuestos de distribución.','Evalúe primero las señales y la estabilidad; interprete índices de capacidad solo si el proceso es suficientemente estable.','Los límites de control describen el proceso, no las especificaciones. Los índices pueden inducir a error si el proceso es inestable.']
 },
 de:{
 descriptive:['Beschreibt die Verteilung einer Variable, Kennwerte oder Häufigkeiten ihrer Kategorien.','Für Kennwerte wird eine numerische Variable benötigt, für Häufigkeiten eine kategoriale Variable.','Prüfen Sie Messskala, Definition fehlender Werte und Unabhängigkeit der Beobachtungen.','Betrachten Sie Stichprobengröße, Mittelwert oder Median, Streuung und Verteilung gemeinsam; prüfen Sie bei Kategorien auch absolute Häufigkeiten.','Die Kennwerte beschreiben beobachtete Daten und belegen weder Populationseigenschaften noch Ursachen fehlender Werte.'],
 comparison:['Vergleicht einen Mittelwert mit einem Referenzwert oder numerische Ergebnisse zwischen Gruppen.','Benötigt wird ein numerisches Ergebnis und gegebenenfalls eine kategoriale Gruppierungsvariable; gepaarte Designs benötigen korrekte Paare.','Die Wahl zwischen unabhängigen und gepaarten Gruppen muss zum Design passen. Prüfen Sie Verteilung, Varianzannahmen und Unabhängigkeit.','Berücksichtigen Sie geschätzte Differenz, Konfidenzintervall und Gruppengrößen neben Teststatistik und p-Wert.','Ein kleiner p-Wert bedeutet keine praktische Relevanz. Post-hoc-Vergleiche und Korrekturen müssen zur Fragestellung passen.'],
 association:['Quantifiziert Beziehungen oder modelliert ein Ergebnis anhand von Prädiktoren.','Korrelation benötigt zwei numerische Variablen. Regression und GLM benötigen ein Ergebnis sowie numerische und/oder kategoriale Prädiktoren.','Prüfen Sie Funktionsform, Unabhängigkeit, einflussreiche Beobachtungen, Kollinearität und modellspezifische Annahmen.','Interpretieren Sie Koeffizienten auf der ModellsSkala zusammen mit Unsicherheitsintervallen und Diagnostik; unterscheiden Sie Zusammenhang, Prognose und Kausalität.','Gute Anpassung bestätigt nicht das Studiendesign. Vermeiden Sie Kausalaussagen ohne geeignetes Design und prüfen Sie Konvergenz sowie Extrapolation.'],
 survival:['Schätzt Ereigniszeiten, vergleicht Gruppen oder modelliert Kovariateneffekte bei möglicher Zensierung.','Benötigt werden eine nichtnegative Zeitvariable und ein Ereignisstatus; bei konkurrierenden Risiken zusätzlich Ereignisursachen.','Prüfen Sie Zeitursprung, Ereigniscodierung, unabhängige Zensierung und methodenspezifische Annahmen, beim Cox-Modell die Proportionalität.','Lesen Sie Schätzungen mit Konfidenzintervallen und Zahlen unter Risiko; Hazard Ratios sind relative Raten, keine Risikodifferenzen.','Konkurrierende Ereignisse sind keine gewöhnliche Zensierung. Zensierung und Nachbeobachtung beeinflussen die Interpretation.'],
 agreement:['Bewertet die Übereinstimmung zweier Messmethoden anhand gepaarter Differenzen.','Benötigt werden zwei numerische Messungen derselben Einheiten, eine Zeile pro Messpaar.','Paare müssen korrekt zugeordnet und Messungen vergleichbar sein; prüfen Sie Bias und Streuung über den Messbereich.','Prüfen Sie mittleren Bias und Übereinstimmungsgrenzen samt Unsicherheit und vergleichen Sie diese mit einer vorab festgelegten Toleranz.','Korrelation misst Zusammenhang, nicht Übereinstimmung. Berücksichtigen Sie Messskala und Anwendungskontext.'],
 meta:['Fasst Studienergebnisse zusammen und untersucht Heterogenität, Moderatoren, Robustheit oder Small-Study-Effekte.','Benötigt werden studienbezogene Effektschätzer mit Standardfehlern oder Intervallen; je nach Methode auch Arm-Daten, Moderatoren oder Behandlungskennungen.','Prüfen Sie Unabhängigkeit, Effektrichtung, Vergleichbarkeit der Maße, Unsicherheit innerhalb der Studien und gegebenenfalls Netzwerkkonnektivität.','Lesen Sie den gepoolten Effekt mit Intervall, Heterogenitätsmaßen und ggf. Vorhersageintervall; Einfluss- und Subgruppenanalysen sind explorativ.','Pooling beseitigt Verzerrungen der Einzelstudien nicht. Funnel-Muster beweisen keinen Publikationsbias; dünn besetzte Subgruppen vorsichtig deuten.'],
 timeseries:['Beschreibt zeitliche Strukturen, prüft Stationarität, zerlegt Reihen oder vergleicht und erstellt Prognosen.','Benötigt wird eine numerische Variable in tatsächlicher Zeitreihenfolge mit angegebener Frequenz; manche Modelle benötigen Prädiktoren.','Prüfen Sie Reihenfolge, Abstände, fehlende Perioden, Strukturbrüche, Saisonalität und Residuen.','Vergleichen Sie Prognosen anhand zurückgehaltener Zeiträume, Fehlermaßen und Intervallen; deuten Sie Komponenten im zeitlichen Kontext.','Zufälliges Mischen zerstört die Zeitordnung. Gute Anpassung in der Vergangenheit garantiert keine Prognosegüte.'],
 multivariate:['Erkundet Muster über mehrere Variablen oder analysiert multivariate Ergebnisse und Beziehungen.','Für Distanz-, Komponenten- oder Modellverfahren sind mehrere numerische Variablen nötig; andere Verfahren benötigen Kontingenztafeln oder Gruppen.','Prüfen Sie Skalierung, fehlende Werte, Stichprobengröße relativ zur Dimension, Kollinearität und Distanz- bzw. Kovarianzannahmen.','Deuten Sie Komponenten, Distanzen, Ladungen, Gruppentrennung und Tests zusammen mit erklärter Variation und Stabilität.','Explorative Muster hängen von Skalierung und Stichprobe ab. Visuelle Trennung beweist keine Populationstrennung oder Kausalität.'],
 quality:['Überwacht Prozessstabilität oder bewertet Prozessfähigkeit anhand von Spezifikationsgrenzen.','Benötigt werden numerische Messwerte in Erfassungsreihenfolge; einige Karten benötigen Untergruppengröße, Stichprobenumfang, Ziel- und Spezifikationsgrenzen.','Definieren Sie Prozess und Stichprobenplan; prüfen Sie rationale Untergruppen, Messkonsistenz und Verteilungsannahmen.','Prüfen Sie zuerst Signale und Stabilität; Prozessfähigkeitsindizes nur bei ausreichend stabilem Prozess deuten.','Regelgrenzen beschreiben Prozessverhalten, nicht Spezifikationen. Bei instabilem Prozess sind Fähigkeitsindizes irreführend.']
 },
 fr:{
 descriptive:['Décrit la distribution d’une variable, ses statistiques résumées ou les fréquences de ses catégories.','Utilisez une variable numérique pour les résumés ou une variable catégorielle pour les fréquences.','Vérifiez l’échelle de mesure, la définition des valeurs manquantes et l’indépendance des observations.','Examinez la taille de l’échantillon, la moyenne ou médiane, la dispersion et la distribution ; pour les catégories, vérifiez aussi les effectifs.','Ces résumés décrivent les données observées et ne déterminent ni les propriétés de la population ni les causes des valeurs manquantes.'],
 comparison:['Compare une moyenne à une valeur de référence ou des résultats numériques entre groupes.','Il faut un résultat numérique et, le cas échéant, une variable de groupe catégorielle ; les plans appariés exigent des paires correctes.','Le choix indépendant/apparié doit suivre le plan d’étude. Vérifiez distribution, variances et indépendance selon la méthode.','Considérez la différence estimée, l’intervalle de confiance et les effectifs avec la statistique de test et la valeur p.','Une petite valeur p ne signifie pas une importance pratique. Les comparaisons post hoc et corrections doivent correspondre à la question.'],
 association:['Quantifie les relations ou modélise un résultat à partir de prédicteurs.','La corrélation nécessite deux variables numériques. La régression et le GLM nécessitent un résultat et des prédicteurs numériques ou catégoriels.','Vérifiez la forme fonctionnelle, l’indépendance, les observations influentes, la colinéarité et les hypothèses propres au modèle.','Interprétez les coefficients sur l’échelle du modèle avec les intervalles d’incertitude et les diagnostics ; distinguez association, prédiction et causalité.','Un bon ajustement ne valide pas le plan d’étude. Évitez les conclusions causales sans plan adapté et vérifiez convergence et extrapolation.'],
 survival:['Estime les délais avant événement, compare des groupes ou modélise les covariables en présence possible de censure.','Utilisez une variable de temps non négative et un statut d’événement ; les risques concurrents nécessitent aussi des codes de cause.','Vérifiez l’origine du temps, le codage de l’événement, la censure indépendante et les hypothèses propres à la méthode.','Lisez les estimations avec intervalles de confiance et effectifs à risque ; les rapports de risques sont des taux relatifs, pas des différences de risque.','Ne traitez pas les événements concurrents comme une censure ordinaire. Les profils de suivi et de censure influencent l’interprétation.'],
 agreement:['Évalue l’accord entre deux méthodes de mesure à partir des différences appariées.','Utilisez deux mesures numériques du même sujet ou objet, une ligne par paire.','Les paires doivent être correctes et les mesures comparables ; vérifiez les variations du biais selon l’étendue des mesures.','Examinez le biais moyen et les limites d’accord avec leur incertitude, puis comparez-les à une tolérance définie à l’avance.','La corrélation mesure une association, pas un accord. Tenez compte de l’échelle et du contexte pratique ou clinique.'],
 meta:['Combine les résultats d’études et examine l’hétérogénéité, les modérateurs, la robustesse ou les effets des petites études.','Fournissez les effets par étude avec erreurs-types ou intervalles ; certaines méthodes exigent les données par bras, des modérateurs ou les identifiants de traitement.','Vérifiez indépendance, direction des effets, compatibilité des mesures, incertitude intra-étude et connexité du réseau si nécessaire.','Lisez l’effet combiné avec son intervalle, les mesures d’hétérogénéité et, si disponible, l’intervalle de prédiction ; les analyses d’influence et de sous-groupes sont exploratoires.','La combinaison ne supprime pas les biais des études. Un graphique en entonnoir ne prouve pas à lui seul un biais de publication.'],
 timeseries:['Décrit la structure temporelle, teste la stationnarité, décompose une série ou compare et produit des prévisions.','Utilisez une variable numérique dans son ordre temporel réel et indiquez la fréquence ; certains modèles nécessitent des prédicteurs.','Vérifiez l’ordre, les intervalles, les périodes manquantes, les ruptures, la saisonnalité et les résidus.','Comparez les prévisions sur des périodes réservées avec les erreurs et intervalles ; interprétez les composantes dans leur contexte temporel.','Un mélange aléatoire détruit l’ordre temporel. Un bon ajustement passé ne garantit pas la précision future.'],
 multivariate:['Explore les motifs de plusieurs variables ou analyse des résultats et relations multivariés.','Les méthodes de distance, de composantes ou de modèle utilisent plusieurs variables numériques ; d’autres nécessitent des tableaux de contingence ou des groupes.','Vérifiez échelles, données manquantes, taille d’échantillon par rapport à la dimension, colinéarité et hypothèses de distance ou covariance.','Interprétez composantes, distances, charges, séparation des groupes et tests avec la variance expliquée et la stabilité.','Les motifs exploratoires dépendent de l’échelle et de l’échantillon. Une séparation visuelle ne prouve ni populations distinctes ni causalité.'],
 quality:['Surveille la stabilité du processus ou évalue sa capabilité par rapport aux limites de spécification.','Utilisez des mesures numériques dans l’ordre de collecte ; certains graphiques nécessitent taille de sous-groupe, effectif, cible et limites.','Définissez le processus et l’échantillonnage ; vérifiez sous-groupes rationnels, cohérence des mesures et hypothèses de distribution.','Examinez d’abord les signaux et la stabilité ; interprétez les indices de capabilité seulement si le processus est suffisamment stable.','Les limites de contrôle décrivent le processus, pas les spécifications. Les indices sont trompeurs si le processus est instable.']
 },
 'pt-BR':{
 descriptive:['Descreve a distribuição de uma variável, suas estatísticas-resumo ou as frequências de suas categorias.','Use uma variável numérica para resumos ou uma variável categórica para frequências.','Verifique a escala de medida, a definição de valores ausentes e a independência das observações.','Considere o tamanho da amostra junto com média ou mediana, dispersão e distribuição; para categorias, confira também as contagens.','Os resumos descrevem os dados observados e não determinam propriedades populacionais nem as causas dos valores ausentes.'],
 comparison:['Compara uma média com um valor de referência ou resultados numéricos entre grupos.','É necessário um desfecho numérico e, quando aplicável, uma variável categórica de grupo; delineamentos pareados exigem pares corretos.','A escolha entre grupos independentes e pareados deve seguir o delineamento. Verifique distribuição, variâncias e independência conforme o método.','Considere a diferença estimada, o intervalo de confiança e os tamanhos dos grupos junto com a estatística e o valor de p.','Um valor de p pequeno não implica importância prática. Comparações pós-teste e ajustes de multiplicidade devem corresponder à pergunta.'],
 association:['Quantifica relações entre variáveis ou modela um desfecho com preditores.','Correlação requer duas variáveis numéricas. Regressão e GLM precisam de desfecho e preditores numéricos e/ou categóricos.','Verifique forma funcional, independência, observações influentes, colinearidade e pressupostos específicos do modelo.','Interprete coeficientes na escala do modelo com intervalos de incerteza e diagnósticos; diferencie associação, previsão e causalidade.','Bom ajuste não valida o delineamento. Evite afirmações causais sem desenho e pressupostos adequados; verifique convergência e extrapolação.'],
 survival:['Estima tempos até eventos, compara grupos ou modela efeitos de covariáveis quando pode haver censura.','Use uma variável de tempo não negativa e uma variável de estado do evento; riscos competitivos também exigem códigos de causa.','Verifique origem do tempo, codificação do evento, censura independente e pressupostos do método; no Cox, confira riscos proporcionais.','Leia estimativas com intervalos de confiança e números em risco; razões de risco são taxas relativas, não diferenças de risco.','Não trate eventos competitivos como censura comum. Padrões de censura e acompanhamento afetam a interpretação.'],
 agreement:['Avalia a concordância entre dois métodos de medição pelas diferenças pareadas.','Use duas medidas numéricas do mesmo sujeito ou item, com uma linha por par.','Os pares devem estar corretos e as medidas serem comparáveis; verifique mudanças de viés ao longo da faixa.','Examine viés médio e limites de concordância com sua incerteza e compare-os com uma diferença aceitável predefinida.','Correlação mede associação, não concordância. Considere a escala e o contexto prático ou clínico.'],
 meta:['Combina resultados de estudos e examina heterogeneidade, moderadores, robustez ou efeitos de estudos pequenos.','Forneça estimativas por estudo com erros-padrão ou intervalos; alguns métodos exigem dados por braço, moderadores ou identificadores de tratamento.','Verifique independência, direção do efeito, compatibilidade das medidas, incerteza dentro dos estudos e conectividade da rede quando aplicável.','Leia o efeito combinado com intervalo, medidas de heterogeneidade e, se disponível, intervalo de predição; análises de influência e subgrupos são exploratórias.','A combinação não elimina vieses dos estudos. Um gráfico de funil não comprova sozinho viés de publicação; tenha cautela com subgrupos pequenos.'],
 timeseries:['Descreve a estrutura temporal, testa estacionariedade, decompõe séries ou compara e gera previsões.','Use uma variável numérica na ordem temporal real e informe a frequência; alguns modelos exigem preditores.','Verifique ordem, intervalos, períodos ausentes, mudanças estruturais, sazonalidade e resíduos.','Compare previsões em períodos reservados com métricas de erro e intervalos; interprete componentes no contexto temporal.','Embaralhar aleatoriamente destrói a ordem temporal. Bom ajuste passado não garante precisão futura.'],
 multivariate:['Explora padrões entre várias variáveis ou analisa desfechos e relações multivariadas.','Métodos de distância, componentes ou modelos usam várias variáveis numéricas; outros exigem tabelas de contingência ou grupos.','Verifique escalas, dados ausentes, tamanho amostral em relação à dimensão, colinearidade e pressupostos de distância ou covariância.','Interprete componentes, distâncias, cargas, separação de grupos e testes junto com variância explicada e estabilidade.','Padrões exploratórios dependem da escala e da amostra. Separação visual não prova populações distintas nem causalidade.'],
 quality:['Monitora a estabilidade do processo ou avalia a capacidade frente aos limites de especificação.','Use medidas numéricas na ordem de coleta; alguns gráficos exigem tamanho de subgrupo, tamanho amostral, alvo e limites.','Defina o processo e a amostragem; verifique subgrupos racionais, consistência de medição e pressupostos de distribuição.','Avalie primeiro os sinais e a estabilidade; interprete índices de capacidade somente se o processo estiver suficientemente estável.','Limites de controle descrevem o processo, não as especificações. Índices podem enganar quando o processo é instável.']
 }
};
const methodUse = {
  "en": {
    "descriptives": "Summarizes the centre, spread, shape and possible outliers of a numeric variable, with normality and outlier checks.",
    "frequencies": "Counts each observed category and reports its share of the valid observations, respecting the defined level order.",
    "ttests": "Tests a mean against a reference, compares two independent groups, or tests paired measurements, according to the selected design.",
    "anova": "Compares a numeric outcome across three or more groups and can follow the overall test with pairwise post-hoc comparisons.",
    "nonparametric": "Compares two groups with a rank-based test or three or more groups with a rank-based omnibus test, with optional pairwise follow-up.",
    "correlation": "Measures the direction and strength of a two-variable relationship using Pearson, Spearman or Kendall correlation.",
    "regression": "Estimates a numeric outcome from predictors with linear regression, or models an ordered categorical outcome with ordinal logistic regression.",
    "glm": "Models a numeric response using a selected distribution family and link function, such as binomial, Poisson or Gamma.",
    "survival": "Estimates survival curves over follow-up time and can compare groups while accounting for right-censored observations.",
    "coxph": "Estimates covariate associations with event hazard using a Cox model, with hazard ratios and proportional-hazards diagnostics.",
    "cuminc": "Estimates cause-specific cumulative incidence when other event types can prevent the event of interest, and can compare groups.",
    "bland-altman": "Quantifies agreement between two measurement methods using paired differences, mean bias and limits of agreement.",
    "meta": "Pools study-level effect estimates and standard errors, or derives effects from binary study-arm counts, using a meta-analytic model.",
    "meta-cumulative": "Adds studies in a specified order and shows how the pooled estimate and its uncertainty change after each addition.",
    "meta-influence": "Repeats the meta-analysis while omitting one study at a time to show how individual studies affect the pooled result.",
    "meta-regression": "Relates study effect estimates to a numeric study-level moderator to assess whether the moderator explains variation between studies.",
    "meta-subgroup": "Pools study effects separately within categories of a subgroup variable and compares the subgroup estimates.",
    "network-meta": "Combines direct and indirect treatment comparisons across a treatment network to estimate relative treatment effects.",
    "publication-bias": "Assesses small-study effects with selected asymmetry tests and can add a trim-and-fill sensitivity analysis.",
    "arima": "Fits an ARIMA or seasonal ARIMA model, manually or automatically, and forecasts future values with prediction intervals.",
    "decomposition": "Separates a time series into trend, seasonal and remainder components using STL or MSTL decomposition.",
    "ets": "Fits an error-trend-seasonal exponential-smoothing model and forecasts future values from its estimated components.",
    "forecast-comparison": "Evaluates several forecasting methods on rolling forecast origins and compares their errors and relative performance.",
    "spectral-analysis": "Examines periodic structure through a periodogram or autoregressive spectrum, optionally for several numeric series.",
    "stationarity": "Applies KPSS, ADF or Phillips–Perron tests and estimates ordinary or seasonal differencing needed for stationarity.",
    "tscv": "Compares forecasting models by repeatedly fitting them to earlier windows and evaluating predictions on later observations.",
    "multivariate": "Runs the selected multivariate method, including component, clustering, classification, multivariate testing or correspondence methods.",
    "quality-control": "Builds Shewhart, CUSUM or EWMA control charts and, when specified, evaluates process capability against specification limits."
  },
  "ja": {
    "descriptives": "数値変数の中心、ばらつき、分布の形、外れ値を要約し、正規性や外れ値の検討も行います。",
    "frequencies": "カテゴリごとの件数と有効観測数に対する割合を集計します。水準の定義順も反映します。",
    "ttests": "選択した設計に応じて、平均と基準値、独立した2群、または対応のある測定値を比較します。",
    "anova": "3群以上の数値結果を比較し、全体の検定に続けて群間の多重比較も行えます。",
    "nonparametric": "2群には順位に基づく検定、3群以上には順位に基づく全体検定を使い、必要に応じて群間比較を行います。",
    "correlation": "Pearson、Spearman、Kendallの方法で、2変数の関係の方向と強さを評価します。",
    "regression": "線形回帰で数値結果を予測するか、順序ロジスティック回帰で順序カテゴリの結果をモデル化します。",
    "glm": "二項、Poisson、Gammaなど、選択した分布とリンク関数を使って数値結果をモデル化します。",
    "survival": "右打ち切りを考慮しながら追跡時間に沿った生存曲線を推定し、群間比較も行えます。",
    "coxph": "Coxモデルで共変量とイベント発生ハザードの関係を推定し、ハザード比と比例ハザード性を確認します。",
    "cuminc": "対象イベントより先に別のイベントが起こり得る状況で累積発生率を推定し、群間比較も行います。",
    "bland-altman": "対応のある2つの測定値の差から、平均的な偏りと一致限界を評価します。",
    "meta": "研究ごとの効果量と標準誤差、または二値データの群別件数から効果を求め、研究結果を統合します。",
    "meta-cumulative": "研究を指定した順序で1件ずつ加え、統合効果とその不確実性がどう変わるかを示します。",
    "meta-influence": "研究を1件ずつ除外してメタ解析を繰り返し、各研究が統合結果に与える影響を調べます。",
    "meta-regression": "研究ごとの効果量と数値の研究レベル要因の関係を調べ、その要因が研究間の違いを説明するか評価します。",
    "meta-subgroup": "サブグループごとに研究結果を統合し、グループ間で推定値を比較します。",
    "network-meta": "治療ネットワーク内の直接比較と間接比較を統合し、治療間の相対効果を推定します。",
    "publication-bias": "非対称性の検定で小規模研究効果を調べ、必要に応じてtrim-and-fillによる感度分析を行います。",
    "arima": "ARIMAまたは季節ARIMAモデルを手動・自動で当てはめ、予測区間とともに将来値を予測します。",
    "decomposition": "時系列をトレンド、季節成分、残差に分けるため、STLまたはMSTL分解を行います。",
    "ets": "誤差・トレンド・季節性の指数平滑モデルを当てはめ、その成分から将来値を予測します。",
    "forecast-comparison": "予測起点を順に移動しながら複数の予測方法を評価し、予測誤差と相対的な性能を比較します。",
    "spectral-analysis": "ピリオドグラムまたは自己回帰スペクトルを使って周期構造を調べ、複数の数値系列も扱えます。",
    "stationarity": "KPSS、ADF、Phillips–Perron検定を行い、定常化に必要な通常差分・季節差分の次数を推定します。",
    "tscv": "過去の観測だけでモデルを繰り返し学習し、その後の期間の予測を評価してモデルを比較します。",
    "multivariate": "主成分分析、クラスタリング、分類、多変量検定、対応分析など、選択した多変量手法を実行します。",
    "quality-control": "Shewhart、CUSUM、EWMA管理図を作成し、指定があれば規格限界に対する工程能力も評価します。"
  },
  "zh": {
    "descriptives": "汇总数值变量的中心、离散程度、分布形态和潜在离群值，并提供正态性与离群值检查。",
    "frequencies": "统计各类别的频数及其占有效观测的比例，并遵循已定义的类别顺序。",
    "ttests": "根据所选设计，检验均值与参考值、比较两个独立组，或比较配对测量值。",
    "anova": "比较三个或更多组的数值结局，并可在总体检验后进行组间事后比较。",
    "nonparametric": "两组时使用基于秩的检验，三组及以上时使用基于秩的总体检验，并可继续进行两两比较。",
    "correlation": "使用 Pearson、Spearman 或 Kendall 方法衡量两个变量关系的方向和强度。",
    "regression": "使用线性回归估计数值结局，或使用有序逻辑回归建模有序分类结局。",
    "glm": "使用所选分布族和连接函数建模数值响应，例如二项、Poisson 或 Gamma 分布。",
    "survival": "在考虑右删失的情况下估计随访时间内的生存曲线，并可比较不同组。",
    "coxph": "使用 Cox 模型估计协变量与事件风险率的关系，并检查风险比和比例风险假设。",
    "cuminc": "当其他事件可能阻止目标事件发生时估计累积发生率，并可比较不同组。",
    "bland-altman": "根据同一对象的两种配对测量之差，评估平均偏倚和一致性界限。",
    "meta": "汇总研究层面的效应量和标准误，或根据二分类研究组数据计算效应并进行荟萃分析。",
    "meta-cumulative": "按指定顺序逐项加入研究，观察合并效应及其不确定性如何变化。",
    "meta-influence": "每次排除一项研究并重新进行荟萃分析，以评估单项研究对合并结果的影响。",
    "meta-regression": "分析研究效应量与数值型研究层面调节变量的关系，评估其能否解释研究间差异。",
    "meta-subgroup": "按亚组分别合并研究结果，并比较各亚组的估计值。",
    "network-meta": "整合治疗网络中的直接和间接比较，估计不同治疗之间的相对效应。",
    "publication-bias": "使用所选不对称性检验评估小样本研究效应，并可进行剪补法敏感性分析。",
    "arima": "手动或自动拟合 ARIMA 或季节性 ARIMA 模型，并给出未来预测及预测区间。",
    "decomposition": "使用 STL 或 MSTL 将时间序列分解为趋势、季节和余项成分。",
    "ets": "拟合误差、趋势和季节指数平滑模型，并根据估计成分预测未来值。",
    "forecast-comparison": "通过滚动预测起点评估多种预测方法，并比较预测误差及相对表现。",
    "spectral-analysis": "使用周期图或自回归谱分析周期结构，也可同时分析多个数值序列。",
    "stationarity": "执行 KPSS、ADF 或 Phillips–Perron 检验，并估计达到平稳所需的常规和季节差分次数。",
    "tscv": "反复使用较早时间窗口拟合模型，并在较晚观测上评估预测，以比较模型表现。",
    "multivariate": "执行所选多变量方法，包括成分分析、聚类、分类、多变量检验或对应分析。",
    "quality-control": "建立 Shewhart、CUSUM 或 EWMA 控制图，并可根据规格限评估过程能力。"
  },
  "ko": {
    "descriptives": "수치 변수의 중심, 산포, 분포 형태와 잠재적 이상치를 요약하고 정규성 및 이상치 검토를 제공합니다.",
    "frequencies": "범주별 빈도와 유효 관측치 중 비율을 집계하며 정의된 수준 순서를 반영합니다.",
    "ttests": "선택한 설계에 따라 평균과 기준값, 독립된 두 집단 또는 짝지어진 측정값을 비교합니다.",
    "anova": "세 집단 이상의 수치 결과를 비교하고 전체 검정 뒤에 사후 쌍별 비교를 수행할 수 있습니다.",
    "nonparametric": "두 집단에는 순위 기반 검정을, 세 집단 이상에는 순위 기반 전체 검정을 사용하고 필요하면 쌍별 비교를 합니다.",
    "correlation": "Pearson, Spearman 또는 Kendall 방법으로 두 변수 관계의 방향과 강도를 측정합니다.",
    "regression": "선형 회귀로 수치 결과를 추정하거나 순서형 로지스틱 회귀로 순서 범주 결과를 모델링합니다.",
    "glm": "이항, Poisson, Gamma 등 선택한 분포군과 연결 함수를 사용해 수치 반응을 모델링합니다.",
    "survival": "우측 검열을 고려해 추적 시간에 따른 생존 곡선을 추정하고 집단을 비교할 수 있습니다.",
    "coxph": "Cox 모형으로 공변량과 사건 위험률의 관계를 추정하고 위험비와 비례위험 가정을 점검합니다.",
    "cuminc": "관심 사건 전에 다른 사건이 발생할 수 있는 상황에서 누적발생률을 추정하고 집단을 비교합니다.",
    "bland-altman": "동일 대상에서 얻은 두 측정값의 짝지어진 차이로 평균 편향과 일치 한계를 평가합니다.",
    "meta": "연구별 효과 추정치와 표준오차 또는 이분형 연구군 자료로 효과를 산출해 통합합니다.",
    "meta-cumulative": "지정한 순서대로 연구를 하나씩 추가하면서 통합 추정치와 불확실성의 변화를 보여줍니다.",
    "meta-influence": "연구를 하나씩 제외해 메타분석을 반복하고 개별 연구가 통합 결과에 미치는 영향을 살펴봅니다.",
    "meta-regression": "연구별 효과와 수치형 연구 수준 조절변수의 관계를 분석해 연구 간 차이를 설명하는지 평가합니다.",
    "meta-subgroup": "하위집단별로 연구 결과를 통합하고 각 하위집단의 추정치를 비교합니다.",
    "network-meta": "치료 네트워크의 직접 및 간접 비교를 통합해 치료 간 상대 효과를 추정합니다.",
    "publication-bias": "선택한 비대칭성 검정으로 소규모 연구 효과를 평가하고 필요하면 trim-and-fill 민감도 분석을 수행합니다.",
    "arima": "ARIMA 또는 계절 ARIMA 모형을 수동이나 자동으로 적합하고 예측구간과 함께 미래 값을 예측합니다.",
    "decomposition": "STL 또는 MSTL 분해로 시계열을 추세, 계절 및 잔차 성분으로 나눕니다.",
    "ets": "오차·추세·계절 지수평활 모형을 적합하고 추정된 성분으로 미래 값을 예측합니다.",
    "forecast-comparison": "이동 예측 시작점을 사용해 여러 예측 방법을 평가하고 예측 오차와 상대 성능을 비교합니다.",
    "spectral-analysis": "주기도 또는 자기회귀 스펙트럼으로 주기 구조를 분석하며 여러 수치 시계열을 함께 다룰 수 있습니다.",
    "stationarity": "KPSS, ADF 또는 Phillips–Perron 검정을 수행하고 정상성 확보에 필요한 일반 및 계절 차분 차수를 추정합니다.",
    "tscv": "이전 관측 구간으로 모델을 반복 적합하고 이후 관측값에서 예측을 평가해 모델을 비교합니다.",
    "multivariate": "주성분, 군집화, 분류, 다변량 검정 또는 대응분석 등 선택한 다변량 방법을 실행합니다.",
    "quality-control": "Shewhart, CUSUM 또는 EWMA 관리도를 만들고 지정한 경우 규격 한계에 대한 공정 능력을 평가합니다."
  },
  "es": {
    "descriptives": "Resume el centro, la dispersión, la forma de la distribución y posibles valores atípicos de una variable numérica, con comprobaciones de normalidad y atípicos.",
    "frequencies": "Cuenta cada categoría observada y calcula su proporción entre las observaciones válidas, respetando el orden de niveles definido.",
    "ttests": "Según el diseño elegido, contrasta una media con un valor de referencia, compara dos grupos independientes o mediciones emparejadas.",
    "anova": "Compara un resultado numérico entre tres o más grupos y permite comparaciones post hoc por pares tras la prueba global.",
    "nonparametric": "Compara dos grupos con una prueba basada en rangos o tres o más con una prueba global basada en rangos, con comparaciones posteriores opcionales.",
    "correlation": "Mide la dirección y la intensidad de la relación entre dos variables mediante correlación de Pearson, Spearman o Kendall.",
    "regression": "Estima un resultado numérico mediante regresión lineal o modela un resultado categórico ordenado con regresión logística ordinal.",
    "glm": "Modela una respuesta numérica con la familia de distribución y la función de enlace elegidas, como binomial, Poisson o Gamma.",
    "survival": "Estima curvas de supervivencia durante el seguimiento y permite comparar grupos teniendo en cuenta la censura por la derecha.",
    "coxph": "Estima la asociación de covariables con la tasa de riesgo mediante Cox y presenta razones de riesgos y diagnósticos de riesgos proporcionales.",
    "cuminc": "Estima la incidencia acumulada cuando otros eventos pueden impedir el evento de interés y permite comparar grupos.",
    "bland-altman": "Evalúa la concordancia entre dos métodos mediante diferencias emparejadas, sesgo medio y límites de concordancia.",
    "meta": "Combina estimaciones de efecto y errores estándar por estudio, o calcula efectos a partir de recuentos binarios por brazo.",
    "meta-cumulative": "Añade estudios en un orden especificado y muestra cómo cambian la estimación combinada y su incertidumbre tras cada incorporación.",
    "meta-influence": "Repite el metaanálisis excluyendo un estudio cada vez para mostrar cuánto influye cada estudio en el resultado combinado.",
    "meta-regression": "Relaciona los efectos de los estudios con un moderador numérico a nivel de estudio para evaluar diferencias entre estudios.",
    "meta-subgroup": "Combina los efectos por separado dentro de cada subgrupo y compara las estimaciones entre subgrupos.",
    "network-meta": "Combina comparaciones directas e indirectas de una red de tratamientos para estimar efectos relativos entre tratamientos.",
    "publication-bias": "Evalúa efectos de estudios pequeños mediante pruebas de asimetría y puede añadir un análisis de sensibilidad trim-and-fill.",
    "arima": "Ajusta un modelo ARIMA o ARIMA estacional, manual o automáticamente, y pronostica valores futuros con intervalos.",
    "decomposition": "Descompone una serie temporal en tendencia, estacionalidad y residuo mediante STL o MSTL.",
    "ets": "Ajusta un modelo de suavizado exponencial de error, tendencia y estacionalidad y pronostica a partir de sus componentes.",
    "forecast-comparison": "Evalúa varios métodos en orígenes de pronóstico móviles y compara sus errores y rendimiento relativo.",
    "spectral-analysis": "Examina estructuras periódicas mediante un periodograma o espectro autorregresivo, opcionalmente para varias series numéricas.",
    "stationarity": "Aplica pruebas KPSS, ADF o Phillips–Perron y estima las diferencias ordinarias o estacionales necesarias para la estacionariedad.",
    "tscv": "Compara modelos reajustándolos repetidamente con ventanas anteriores y evaluando las predicciones en observaciones posteriores.",
    "multivariate": "Ejecuta el método multivariante elegido, incluidos componentes, agrupación, clasificación, pruebas multivariantes o correspondencias.",
    "quality-control": "Construye gráficos Shewhart, CUSUM o EWMA y, si se especifica, evalúa la capacidad frente a límites de especificación."
  },
  "de": {
    "descriptives": "Fasst Lage, Streuung, Verteilungsform und mögliche Ausreißer einer numerischen Variable zusammen und prüft Normalität und Ausreißer.",
    "frequencies": "Zählt jede beobachtete Kategorie und berechnet ihren Anteil an den gültigen Beobachtungen unter Beachtung der festgelegten Reihenfolge.",
    "ttests": "Prüft je nach gewähltem Design einen Mittelwert gegen einen Referenzwert, vergleicht zwei unabhängige Gruppen oder gepaarte Messungen.",
    "anova": "Vergleicht ein numerisches Ergebnis über mindestens drei Gruppen und ermöglicht anschließende paarweise Post-hoc-Vergleiche.",
    "nonparametric": "Vergleicht zwei Gruppen mit einem rangbasierten Test oder mindestens drei Gruppen mit einem rangbasierten Gesamttest und optionalen Paarvergleichen.",
    "correlation": "Misst Richtung und Stärke des Zusammenhangs zweier Variablen mit Pearson-, Spearman- oder Kendall-Korrelation.",
    "regression": "Schätzt ein numerisches Ergebnis mit linearer Regression oder modelliert eine geordnete kategoriale Zielgröße mit ordinaler logistischer Regression.",
    "glm": "Modelliert eine numerische Antwort mit der gewählten Verteilungsfamilie und Linkfunktion, etwa Binomial, Poisson oder Gamma.",
    "survival": "Schätzt Überlebenskurven über die Nachbeobachtungszeit und kann Gruppen unter Berücksichtigung rechtszensierter Beobachtungen vergleichen.",
    "coxph": "Schätzt Kovariateneffekte auf die Ereignisrate mit einem Cox-Modell und prüft Hazard Ratios sowie die Proportional-Hazards-Annahme.",
    "cuminc": "Schätzt die kumulative Inzidenz, wenn andere Ereignisse das interessierende Ereignis verhindern können, und vergleicht Gruppen.",
    "bland-altman": "Bewertet die Übereinstimmung zweier Messmethoden anhand gepaarter Differenzen, mittlerer Verzerrung und Übereinstimmungsgrenzen.",
    "meta": "Fasst studienbezogene Effektschätzer und Standardfehler zusammen oder berechnet Effekte aus binären Armzahlen.",
    "meta-cumulative": "Fügt Studien in einer festgelegten Reihenfolge hinzu und zeigt die Veränderung des gepoolten Effekts und seiner Unsicherheit.",
    "meta-influence": "Berechnet die Metaanalyse wiederholt unter Ausschluss jeweils einer Studie und zeigt deren Einfluss auf das Gesamtergebnis.",
    "meta-regression": "Untersucht den Zusammenhang zwischen Studieneffekt und numerischem Moderator auf Studienebene, um Unterschiede zwischen Studien zu erklären.",
    "meta-subgroup": "Fasst Effekte getrennt nach Untergruppen zusammen und vergleicht die Schätzungen zwischen diesen Gruppen.",
    "network-meta": "Kombiniert direkte und indirekte Vergleiche in einem Behandlungsnetzwerk, um relative Behandlungseffekte zu schätzen.",
    "publication-bias": "Prüft Small-Study-Effekte mit ausgewählten Asymmetrietests und kann eine Trim-and-Fill-Sensitivitätsanalyse ergänzen.",
    "arima": "Schätzt ein ARIMA- oder saisonales ARIMA-Modell manuell oder automatisch und erstellt Prognosen mit Prognoseintervallen.",
    "decomposition": "Zerlegt eine Zeitreihe mit STL oder MSTL in Trend-, Saison- und Restkomponenten.",
    "ets": "Passt ein exponentielles Glättungsmodell für Fehler, Trend und Saison an und prognostiziert aus den geschätzten Komponenten.",
    "forecast-comparison": "Bewertet mehrere Prognoseverfahren über rollierende Prognoseursprünge und vergleicht Fehler und relative Leistung.",
    "spectral-analysis": "Untersucht periodische Strukturen mit Periodogramm oder autoregressivem Spektrum, optional für mehrere numerische Reihen.",
    "stationarity": "Führt KPSS-, ADF- oder Phillips-Perron-Tests durch und schätzt nötige gewöhnliche oder saisonale Differenzen für Stationarität.",
    "tscv": "Vergleicht Prognosemodelle, indem sie wiederholt auf früheren Zeitfenstern trainiert und auf späteren Beobachtungen bewertet werden.",
    "multivariate": "Führt das gewählte multivariate Verfahren aus, etwa Komponenten-, Cluster-, Klassifikations-, multivariate Test- oder Korrespondenzanalyse.",
    "quality-control": "Erstellt Shewhart-, CUSUM- oder EWMA-Regelkarten und bewertet bei Bedarf die Prozessfähigkeit anhand von Spezifikationsgrenzen."
  },
  "fr": {
    "descriptives": "Résume le centre, la dispersion, la forme de la distribution et les valeurs atypiques possibles d’une variable numérique, avec des contrôles de normalité.",
    "frequencies": "Compte chaque catégorie observée et calcule sa part parmi les observations valides, en respectant l’ordre des modalités défini.",
    "ttests": "Selon le plan choisi, compare une moyenne à une valeur de référence, deux groupes indépendants ou des mesures appariées.",
    "anova": "Compare un résultat numérique entre au moins trois groupes et permet des comparaisons post hoc par paires après le test global.",
    "nonparametric": "Compare deux groupes par un test fondé sur les rangs ou au moins trois groupes par un test global fondé sur les rangs, avec comparaisons facultatives.",
    "correlation": "Mesure la direction et l’intensité de la relation entre deux variables par corrélation de Pearson, Spearman ou Kendall.",
    "regression": "Estime un résultat numérique par régression linéaire ou modélise un résultat catégoriel ordonné par régression logistique ordinale.",
    "glm": "Modélise une réponse numérique avec la famille de distribution et la fonction de lien choisies, comme binomiale, Poisson ou Gamma.",
    "survival": "Estime des courbes de survie au cours du suivi et compare des groupes en tenant compte de la censure à droite.",
    "coxph": "Estime l’association des covariables au risque instantané avec un modèle de Cox et examine les rapports de risques et leur proportionnalité.",
    "cuminc": "Estime l’incidence cumulée lorsque d’autres événements peuvent empêcher l’événement étudié et permet de comparer les groupes.",
    "bland-altman": "Évalue l’accord entre deux méthodes à partir des différences appariées, du biais moyen et des limites d’accord.",
    "meta": "Combine les effets et erreurs-types par étude, ou calcule les effets à partir des effectifs binaires de chaque bras.",
    "meta-cumulative": "Ajoute les études dans un ordre défini et montre l’évolution de l’estimation combinée et de son incertitude à chaque ajout.",
    "meta-influence": "Répète la méta-analyse en retirant une étude à la fois pour mesurer l’influence de chaque étude sur le résultat global.",
    "meta-regression": "Relie les effets des études à un modérateur numérique au niveau de l’étude pour évaluer les différences entre études.",
    "meta-subgroup": "Combine séparément les effets dans chaque sous-groupe et compare les estimations entre sous-groupes.",
    "network-meta": "Combine les comparaisons directes et indirectes d’un réseau de traitements pour estimer les effets relatifs.",
    "publication-bias": "Évalue les effets des petites études par des tests d’asymétrie et peut ajouter une analyse de sensibilité trim-and-fill.",
    "arima": "Ajuste un modèle ARIMA ou ARIMA saisonnier, manuellement ou automatiquement, et prévoit les valeurs futures avec intervalles.",
    "decomposition": "Décompose une série temporelle en tendance, saisonnalité et résidu au moyen de STL ou MSTL.",
    "ets": "Ajuste un modèle de lissage exponentiel des erreurs, de la tendance et de la saisonnalité, puis prévoit à partir de ses composantes.",
    "forecast-comparison": "Évalue plusieurs méthodes sur des origines de prévision glissantes et compare leurs erreurs et leurs performances relatives.",
    "spectral-analysis": "Examine les structures périodiques par périodogramme ou spectre autorégressif, éventuellement pour plusieurs séries numériques.",
    "stationarity": "Applique les tests KPSS, ADF ou Phillips–Perron et estime les différenciations ordinaires ou saisonnières nécessaires à la stationnarité.",
    "tscv": "Compare des modèles en les réajustant sur des fenêtres passées et en évaluant les prévisions sur les observations suivantes.",
    "multivariate": "Exécute la méthode multivariée choisie : composantes, classification, regroupement, tests multivariés ou analyse des correspondances.",
    "quality-control": "Construit des cartes Shewhart, CUSUM ou EWMA et évalue, si demandé, la capabilité par rapport aux limites de spécification."
  },
  "pt-BR": {
    "descriptives": "Resume centro, dispersão, forma da distribuição e possíveis valores atípicos de uma variável numérica, com verificações de normalidade e outliers.",
    "frequencies": "Conta cada categoria observada e calcula sua proporção entre as observações válidas, respeitando a ordem de níveis definida.",
    "ttests": "Conforme o delineamento escolhido, testa uma média contra um valor de referência, compara dois grupos independentes ou medidas pareadas.",
    "anova": "Compara um desfecho numérico entre três ou mais grupos e permite comparações pós-teste entre pares após o teste global.",
    "nonparametric": "Compara dois grupos com um teste baseado em postos ou três ou mais com um teste global baseado em postos, com comparações adicionais opcionais.",
    "correlation": "Mede a direção e a intensidade da relação entre duas variáveis usando correlação de Pearson, Spearman ou Kendall.",
    "regression": "Estima um desfecho numérico por regressão linear ou modela um desfecho categórico ordenado por regressão logística ordinal.",
    "glm": "Modela uma resposta numérica com a família de distribuição e a função de ligação escolhidas, como binomial, Poisson ou Gamma.",
    "survival": "Estima curvas de sobrevida ao longo do acompanhamento e pode comparar grupos considerando observações censuradas à direita.",
    "coxph": "Estima a associação de covariáveis com a taxa de risco usando Cox e verifica razões de risco e a hipótese de riscos proporcionais.",
    "cuminc": "Estima a incidência acumulada quando outros eventos podem impedir o evento de interesse e permite comparar grupos.",
    "bland-altman": "Avalia a concordância entre dois métodos de medição por diferenças pareadas, viés médio e limites de concordância.",
    "meta": "Combina estimativas de efeito e erros-padrão por estudo ou calcula efeitos a partir de contagens binárias por braço.",
    "meta-cumulative": "Adiciona estudos em uma ordem definida e mostra como a estimativa combinada e sua incerteza mudam a cada inclusão.",
    "meta-influence": "Repete a metanálise removendo um estudo por vez para mostrar a influência de cada estudo no resultado combinado.",
    "meta-regression": "Relaciona os efeitos dos estudos a um moderador numérico no nível do estudo para avaliar diferenças entre estudos.",
    "meta-subgroup": "Combina os efeitos separadamente dentro de cada subgrupo e compara as estimativas entre subgrupos.",
    "network-meta": "Combina comparações diretas e indiretas em uma rede de tratamentos para estimar efeitos relativos entre tratamentos.",
    "publication-bias": "Avalia efeitos de estudos pequenos com testes de assimetria e pode acrescentar uma análise de sensibilidade trim-and-fill.",
    "arima": "Ajusta um modelo ARIMA ou ARIMA sazonal, manual ou automaticamente, e prevê valores futuros com intervalos de previsão.",
    "decomposition": "Decompõe uma série temporal em tendência, sazonalidade e componente residual usando STL ou MSTL.",
    "ets": "Ajusta um modelo de suavização exponencial de erro, tendência e sazonalidade e prevê valores futuros a partir dos componentes estimados.",
    "forecast-comparison": "Avalia vários métodos em origens móveis de previsão e compara erros e desempenho relativo.",
    "spectral-analysis": "Examina estruturas periódicas por periodograma ou espectro autorregressivo, opcionalmente para várias séries numéricas.",
    "stationarity": "Aplica testes KPSS, ADF ou Phillips–Perron e estima as diferenças comuns ou sazonais necessárias para estacionariedade.",
    "tscv": "Compara modelos ajustando-os repetidamente em janelas anteriores e avaliando previsões em observações posteriores.",
    "multivariate": "Executa o método multivariado escolhido, incluindo componentes, agrupamento, classificação, testes multivariados ou correspondência.",
    "quality-control": "Cria gráficos Shewhart, CUSUM ou EWMA e, quando especificado, avalia a capacidade do processo frente aos limites de especificação."
  }
};
const methodSectionOverrides = {
  "en": {
    "ttests": {
      "data": "Use one numeric outcome. One-sample mode needs a reference mean; independent mode needs a categorical group with exactly two levels; paired mode needs a second numeric measure matched row by row.",
      "assumptions": "Independent mode requires independent observations and checks the selected equal-variance or Welch approach. Paired mode analyses within-pair differences; one-sample mode assumes independent observations and an approximately normal sampling distribution of the mean or differences."
    },
    "coxph": {
      "data": "Use follow-up time, an event indicator with a clearly selected event value, and one or more numeric or categorical predictors. Optional strata can define separate baseline hazard groups.",
      "assumptions": "Censoring should be independent of event risk conditional on the model, observations should be independent unless robust handling is justified, and predictor effects are assumed proportional over time unless the model is extended."
    },
    "cuminc": {
      "data": "Use non-negative follow-up time and a categorical event-status variable that distinguishes censoring from each event cause. Optional grouping and stratification variables must be categorical.",
      "assumptions": "Censoring should be independent of event occurrence. Competing event causes must be coded separately from censoring; a competing event is not ordinary loss to follow-up."
    }
  },
  "ja": {
    "ttests": {
      "data": "数値の結果変数を使います。1標本では基準平均、独立2群ではちょうど2水準のカテゴリ変数、対応ありでは行ごとに対応づけた2つ目の数値変数が必要です。",
      "assumptions": "独立2群では観測値の独立性を確認し、等分散を仮定する方法かWelch法かを選びます。対応ありではペア内の差を解析し、1標本では観測値の独立性と平均または差の標本分布を確認します。"
    },
    "coxph": {
      "data": "追跡時間、イベントの有無を示す変数と、1つ以上の数値またはカテゴリの説明変数を使います。層別変数を指定すると、層ごとに基準ハザードを分けられます。",
      "assumptions": "モデルで条件づけた後の打ち切りはイベントリスクと独立であること、観測対象が独立であることが基本です。拡張モデルを使わない場合、説明変数の効果は時間を通じて一定と仮定します。"
    },
    "cuminc": {
      "data": "0以上の追跡時間と、打ち切りおよびイベントの種類を区別できるカテゴリ変数を使います。群別比較や層別にはカテゴリ変数を追加できます。",
      "assumptions": "打ち切りはイベント発生と独立であることが基本です。競合するイベントの種類は打ち切りと区別して記録し、競合イベントを通常の追跡中断として扱わないでください。"
    }
  },
  "zh": {
    "ttests": {
      "data": "使用一个数值结局变量。单样本模式需要参考均值；独立组模式需要恰好两个水平的分类分组变量；配对模式需要逐行匹配的第二个数值测量。",
      "assumptions": "独立组模式要求观测相互独立，并根据选择检查等方差假设或 Welch 方法。配对模式分析配对差值；单样本模式要求观测独立，并关注均值或差值的抽样分布。"
    },
    "coxph": {
      "data": "需要随访时间、明确指定事件值的事件状态变量，以及一个或多个数值或分类预测变量。可选分层变量用于允许不同组具有不同的基线风险。",
      "assumptions": "在模型条件下，删失应与事件风险独立；观测通常应相互独立。除非使用扩展模型，预测变量的效应被假定随时间保持比例。"
    },
    "cuminc": {
      "data": "需要非负随访时间，以及能区分删失和不同事件原因的分类状态变量。可选的分组和分层变量应为分类变量。",
      "assumptions": "删失应与事件发生独立。不同竞争事件必须与删失分别编码；竞争事件不能当作普通失访或删失。"
    }
  },
  "ko": {
    "ttests": {
      "data": "수치형 결과 변수 하나를 사용합니다. 일표본은 기준 평균이 필요하고, 독립 두 집단은 수준이 정확히 두 개인 범주형 집단 변수, 대응 표본은 행별로 짝지어진 두 번째 수치 측정값이 필요합니다.",
      "assumptions": "독립 두 집단에서는 관측값의 독립성을 확인하고 등분산 가정 또는 Welch 방법을 선택합니다. 대응 표본은 쌍 내 차이를 분석하며, 일표본은 관측값의 독립성과 평균 또는 차이의 표본분포를 고려합니다."
    },
    "coxph": {
      "data": "추적 시간, 명확히 지정한 사건 값을 가진 사건 상태 변수, 하나 이상의 수치형 또는 범주형 예측 변수가 필요합니다. 선택적 층화 변수는 층마다 기준 위험을 다르게 허용합니다.",
      "assumptions": "모형에 조건부인 검열은 사건 위험과 독립이어야 하며 관측은 독립이어야 합니다. 확장 모형을 사용하지 않는 경우 예측 변수의 효과가 시간에 따라 비례한다고 가정합니다."
    },
    "cuminc": {
      "data": "0 이상의 추적 시간과 검열 및 각 사건 원인을 구분하는 범주형 상태 변수가 필요합니다. 선택적 그룹 및 층화 변수도 범주형이어야 합니다.",
      "assumptions": "검열은 사건 발생과 독립이어야 합니다. 경쟁 사건의 원인은 검열과 별도로 코딩해야 하며 경쟁 사건을 일반적인 추적 중단으로 취급하면 안 됩니다."
    }
  },
  "es": {
    "ttests": {
      "data": "Use un resultado numérico. El modo de una muestra requiere una media de referencia; el modo independiente, un grupo categórico con exactamente dos niveles; el modo emparejado, una segunda medida numérica emparejada por fila.",
      "assumptions": "En grupos independientes, las observaciones deben ser independientes y se aplica el supuesto de varianzas iguales o el método de Welch seleccionado. El modo emparejado analiza diferencias dentro de cada par; el de una muestra requiere observaciones independientes."
    },
    "coxph": {
      "data": "Use el tiempo de seguimiento, un indicador de evento con el valor de evento seleccionado explícitamente y uno o más predictores numéricos o categóricos. Las variables de estrato permiten líneas de riesgo basal separadas.",
      "assumptions": "La censura debe ser independiente del riesgo del evento condicionada al modelo, y las observaciones deben ser independientes. Sin una extensión del modelo, se supone que los efectos de los predictores son proporcionales en el tiempo."
    },
    "cuminc": {
      "data": "Use un tiempo de seguimiento no negativo y una variable categórica de estado que distinga la censura de cada causa de evento. Las variables opcionales de grupo y estrato deben ser categóricas.",
      "assumptions": "La censura debe ser independiente de la ocurrencia del evento. Las causas de eventos competitivos deben codificarse por separado de la censura; un evento competitivo no es una censura ordinaria."
    }
  },
  "de": {
    "ttests": {
      "data": "Verwenden Sie eine numerische Zielvariable. Der Ein-Stichproben-Modus benötigt einen Referenzmittelwert, der unabhängige Modus eine Gruppierungsvariable mit genau zwei Stufen und der gepaarte Modus eine zeilenweise zugeordnete zweite numerische Messung.",
      "assumptions": "Bei unabhängigen Gruppen müssen Beobachtungen unabhängig sein; je nach Auswahl gilt gleiche Varianz oder die Welch-Methode. Der gepaarte Modus analysiert Differenzen innerhalb der Paare; beim Ein-Stichproben-Modus sind unabhängige Beobachtungen erforderlich."
    },
    "coxph": {
      "data": "Benötigt werden Nachbeobachtungszeit, ein Ereignisindikator mit eindeutig gewähltem Ereigniswert und numerische oder kategoriale Prädiktoren. Optionale Strata erlauben unterschiedliche Basis-Hazards.",
      "assumptions": "Die Zensierung sollte bedingt auf das Modell unabhängig vom Ereignisrisiko sein; Beobachtungen sollten unabhängig sein. Ohne Modellerweiterung wird ein über die Zeit proportionales Prädiktorverhältnis angenommen."
    },
    "cuminc": {
      "data": "Verwenden Sie eine nichtnegative Nachbeobachtungszeit und eine kategoriale Statusvariable, die Zensierung und Ereignisursachen unterscheidet. Optionale Gruppen- und Strata-Variablen müssen kategorial sein.",
      "assumptions": "Die Zensierung sollte unabhängig vom Ereigniseintritt sein. Konkurrierende Ereignisursachen müssen getrennt von Zensierung codiert werden; ein konkurrierendes Ereignis ist keine gewöhnliche Zensierung."
    }
  },
  "fr": {
    "ttests": {
      "data": "Utilisez un résultat numérique. Le mode à un échantillon exige une moyenne de référence ; le mode indépendant, un groupe catégoriel à exactement deux modalités ; le mode apparié, une seconde mesure numérique appariée ligne par ligne.",
      "assumptions": "Pour les groupes indépendants, les observations doivent être indépendantes et l’approche choisie suppose des variances égales ou utilise Welch. Le mode apparié analyse les différences au sein des paires ; le mode à un échantillon suppose des observations indépendantes."
    },
    "coxph": {
      "data": "Utilisez le temps de suivi, un indicateur d’événement avec une valeur d’événement explicitement choisie et un ou plusieurs prédicteurs numériques ou catégoriels. Des strates facultatives autorisent des risques de base distincts.",
      "assumptions": "La censure doit être indépendante du risque d’événement conditionnellement au modèle, et les observations doivent être indépendantes. Sans extension du modèle, les effets des prédicteurs sont supposés proportionnels dans le temps."
    },
    "cuminc": {
      "data": "Utilisez un temps de suivi non négatif et une variable catégorielle d’état distinguant la censure de chaque cause d’événement. Les variables facultatives de groupe et de strate doivent être catégorielles.",
      "assumptions": "La censure doit être indépendante de la survenue de l’événement. Les causes concurrentes doivent être codées séparément de la censure ; un événement concurrent n’est pas une censure ordinaire."
    }
  },
  "pt-BR": {
    "ttests": {
      "data": "Use um desfecho numérico. O modo de uma amostra exige uma média de referência; o modo independente exige uma variável de grupo categórica com exatamente dois níveis; o modo pareado exige uma segunda medida numérica pareada por linha.",
      "assumptions": "No modo independente, as observações devem ser independentes e aplica-se a hipótese de variâncias iguais ou o método de Welch selecionado. O modo pareado analisa diferenças dentro dos pares; o modo de uma amostra requer observações independentes."
    },
    "coxph": {
      "data": "Use o tempo de acompanhamento, um indicador de evento com o valor do evento explicitamente escolhido e um ou mais preditores numéricos ou categóricos. Estratos opcionais permitem riscos basais distintos.",
      "assumptions": "A censura deve ser independente do risco do evento condicionada ao modelo, e as observações devem ser independentes. Sem uma extensão do modelo, presume-se que os efeitos dos preditores sejam proporcionais ao longo do tempo."
    },
    "cuminc": {
      "data": "Use tempo de acompanhamento não negativo e uma variável categórica de estado que diferencie censura e cada causa de evento. As variáveis opcionais de grupo e estrato devem ser categóricas.",
      "assumptions": "A censura deve ser independente da ocorrência do evento. As causas de eventos competitivos devem ser codificadas separadamente da censura; um evento competitivo não é uma censura comum."
    }
  }
};
const methodReadingOverrides = {
  "en": {
    "meta-cumulative": "Read the cumulative estimate and interval after each added study; changes depend on the study order, so inspect the order variable and note where the estimate stabilizes or shifts.",
    "meta-influence": "Compare the pooled estimate and interval after omitting each study. A large shift identifies a study that strongly influences the result, not necessarily a study that should be excluded."
  },
  "ja": {
    "meta-cumulative": "研究を1件加えるごとの統合推定値と信頼区間を読みます。結果は研究の追加順に左右されるため、順序の定義と、推定値が安定または変化する箇所を確認してください。",
    "meta-influence": "研究を1件ずつ除いたときの統合推定値と信頼区間を比較します。大きな変化は結果への影響が強い研究を示しますが、その研究を除外すべきという意味ではありません。"
  },
  "zh": {
    "meta-cumulative": "查看每加入一项研究后的合并估计值及区间。结果取决于研究顺序，因此应检查顺序变量，并留意估计值稳定或发生变化的位置。",
    "meta-influence": "比较每次排除一项研究后的合并估计值及区间。变化较大表示该研究对结果影响较强，但不代表应将其排除。"
  },
  "ko": {
    "meta-cumulative": "연구를 하나씩 추가할 때마다 통합 추정치와 구간을 확인합니다. 결과는 연구 순서에 따라 달라지므로 순서 변수를 확인하고 추정치가 안정되거나 변하는 지점을 살펴보세요.",
    "meta-influence": "연구를 하나씩 제외했을 때의 통합 추정치와 구간을 비교합니다. 큰 변화는 해당 연구의 영향이 크다는 뜻이지, 그 연구를 제외해야 한다는 뜻은 아닙니다."
  },
  "es": {
    "meta-cumulative": "Lea la estimación combinada y su intervalo después de añadir cada estudio. El resultado depende del orden; revise la variable de orden y dónde la estimación se estabiliza o cambia.",
    "meta-influence": "Compare la estimación combinada y su intervalo al omitir cada estudio. Un cambio grande indica una influencia importante, no que el estudio deba excluirse."
  },
  "de": {
    "meta-cumulative": "Lesen Sie den gepoolten Schätzer und sein Intervall nach jeder hinzugefügten Studie. Das Ergebnis hängt von der Reihenfolge ab; prüfen Sie die Ordnungsvariable und Stellen, an denen sich der Schätzer stabilisiert oder verändert.",
    "meta-influence": "Vergleichen Sie den gepoolten Schätzer und sein Intervall, wenn jeweils eine Studie weggelassen wird. Eine große Änderung zeigt starken Einfluss, bedeutet aber nicht, dass die Studie ausgeschlossen werden sollte."
  },
  "fr": {
    "meta-cumulative": "Lisez l’estimation combinée et son intervalle après l’ajout de chaque étude. Le résultat dépend de l’ordre ; vérifiez la variable d’ordre et les moments où l’estimation se stabilise ou change.",
    "meta-influence": "Comparez l’estimation combinée et son intervalle après retrait de chaque étude. Une variation importante indique une forte influence, mais ne signifie pas que l’étude doit être exclue."
  },
  "pt-BR": {
    "meta-cumulative": "Leia a estimativa combinada e seu intervalo após adicionar cada estudo. O resultado depende da ordem; confira a variável de ordenação e os pontos em que a estimativa se estabiliza ou muda.",
    "meta-influence": "Compare a estimativa combinada e seu intervalo ao retirar um estudo por vez. Uma grande mudança indica forte influência do estudo, mas não significa que ele deva ser excluído."
  }
};
const methodReadingExtras = {
  "en": {
    "ttests": "For a one-sample test, read the estimated mean difference; for independent or paired tests, read the difference between the two means. Use the confidence interval to judge the range of differences compatible with the data."
  },
  "ja": {
    "ttests": "1標本では基準値との差、独立2群・対応ありでは2つの平均の差を確認します。信頼区間から、データと整合する差の範囲も読み取ってください。"
  },
  "zh": {
    "ttests": "单样本检验查看均值与参考值之差；独立组或配对检验查看两组均值之差。结合置信区间判断与数据相容的差异范围。"
  },
  "ko": {
    "ttests": "일표본 검정에서는 평균과 기준값의 차이를, 독립 또는 대응 검정에서는 두 평균의 차이를 확인합니다. 신뢰구간으로 자료와 양립하는 차이의 범위도 살펴보세요."
  },
  "es": {
    "ttests": "En una muestra, interprete la diferencia entre la media y el valor de referencia; en pruebas independientes o emparejadas, la diferencia entre las dos medias. Consulte el intervalo de confianza para valorar la incertidumbre."
  },
  "de": {
    "ttests": "Beim Ein-Stichproben-Test lesen Sie die Differenz zum Referenzwert, bei unabhängigen oder gepaarten Tests die Differenz der beiden Mittelwerte. Das Konfidenzintervall zeigt den mit den Daten vereinbaren Bereich."
  },
  "fr": {
    "ttests": "Pour un échantillon, lisez l’écart entre la moyenne et la référence ; pour les tests indépendants ou appariés, l’écart entre les deux moyennes. L’intervalle de confiance décrit les valeurs compatibles avec les données."
  },
  "pt-BR": {
    "ttests": "No teste de uma amostra, interprete a diferença entre a média e o valor de referência; nos testes independentes ou pareados, a diferença entre as duas médias. Use o intervalo de confiança para avaliar a incerteza."
  }
};
const methodCautionOverrides = {
  "en": {
    "ttests": "A t-test is not a test for three or more groups. Check whether observations are paired, whether missing pairs were removed, and whether the selected variance method fits the design.",
    "coxph": "A Cox model estimates hazard associations, not cumulative incidence or absolute risk. With competing events, define the event of interest and interpret the cause-specific hazard accordingly."
  },
  "ja": {
    "ttests": "t検定は3群以上を比較する方法ではありません。対応の有無、欠損ペアの除外、選択した分散の扱いが研究デザインに合っているか確認してください。",
    "coxph": "Coxモデルが推定するのはハザードとの関連であり、累積発生率や絶対リスクではありません。競合イベントがある場合は対象イベントを明確にし、原因別ハザードとして解釈してください。"
  },
  "zh": {
    "ttests": "t 检验不适用于三个或更多组的比较。请确认观测是否配对、缺失配对如何处理，以及所选方差方法是否符合研究设计。",
    "coxph": "Cox 模型估计的是风险率关联，而不是累积发生率或绝对风险。存在竞争事件时，应明确目标事件，并按原因特异风险率解释结果。"
  },
  "ko": {
    "ttests": "t 검정은 세 집단 이상을 비교하는 방법이 아닙니다. 관측값의 대응 여부, 결측 쌍의 제외 및 선택한 분산 방법이 설계에 맞는지 확인하세요.",
    "coxph": "Cox 모형은 위험률과의 연관성을 추정하며 누적발생률이나 절대 위험을 추정하지 않습니다. 경쟁 사건이 있으면 관심 사건을 명확히 하고 원인별 위험률로 해석하세요."
  },
  "es": {
    "ttests": "La prueba t no compara tres grupos o más. Compruebe el emparejamiento, el tratamiento de pares incompletos y que el método de varianza elegido corresponda al diseño.",
    "coxph": "El modelo de Cox estima asociaciones con la tasa de riesgo, no incidencia acumulada ni riesgo absoluto. Si hay eventos competitivos, defina el evento de interés e interprete el riesgo específico por causa."
  },
  "de": {
    "ttests": "Ein t-Test vergleicht nicht drei oder mehr Gruppen. Prüfen Sie Paarung, Umgang mit fehlenden Paaren und ob das gewählte Varianzverfahren zum Design passt.",
    "coxph": "Ein Cox-Modell schätzt Zusammenhänge mit der Hazard-Rate, nicht kumulative Inzidenz oder absolutes Risiko. Bei konkurrierenden Ereignissen muss das interessierende Ereignis klar definiert und die ursachenspezifische Hazard interpretiert werden."
  },
  "fr": {
    "ttests": "Le test t ne compare pas trois groupes ou plus. Vérifiez l’appariement, le traitement des paires manquantes et l’adéquation de la méthode de variance au plan.",
    "coxph": "Le modèle de Cox estime des associations avec le risque instantané, pas l’incidence cumulée ni le risque absolu. En présence d’événements concurrents, définissez l’événement étudié et interprétez le risque spécifique à sa cause."
  },
  "pt-BR": {
    "ttests": "O teste t não compara três grupos ou mais. Verifique o pareamento, o tratamento de pares ausentes e se o método de variância escolhido corresponde ao delineamento.",
    "coxph": "O modelo de Cox estima associações com a taxa de risco, não incidência acumulada nem risco absoluto. Com eventos competitivos, defina o evento de interesse e interprete o risco específico por causa."
  }
};
export const analysisHelp = Object.fromEntries(Object.entries(sections).map(([locale, labels]) => {
 const text = categoryText[locale];
 const entries = Object.fromEntries(Object.entries(ids).map(([id, category]) => {
   const [use, data, assumptions, reading, cautions] = text[category];
   const override = methodSectionOverrides[locale][id] || {};
   return [id, { use: methodUse[locale][id], data: override.data || data, assumptions: override.assumptions || assumptions, reading: methodReadingOverrides[locale][id] || methodReadingExtras[locale][id] || reading, cautions: methodCautionOverrides[locale][id] || cautions }];
 }));
 return [locale, { label: labels.label, sections: labels, ...entries }];
}));
export const analysisHelpIds = Object.keys(ids);
