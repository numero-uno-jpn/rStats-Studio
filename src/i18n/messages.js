export const supportedLocales = [
  { code:'en', label:'English' }, { code:'ja', label:'日本語' }, { code:'zh', label:'简体中文' }, { code:'ko', label:'한국어' },
  { code:'es', label:'Español' }, { code:'de', label:'Deutsch' }, { code:'fr', label:'Français' }, { code:'pt-BR', label:'Português (Brasil)' },
];
const en = {
  workspace:'WORKSPACE',project:'PROJECT',rows:'rows',saved:'Saved in this browser',data:'Data',variables:'Variables',analyses:'ANALYSES',history:'HISTORY',noHistory:'No analyses yet',staleShort:'outdated',download:'Download result',predictor:'Predictor',category:'Category',count:'Count',percent:'Percent',oneWayAnova:'One-way analysis of variance',wilcoxonRankSum:'Wilcoxon rank-sum test',kruskalWallis:'Kruskal–Wallis test',descriptives:'Descriptives',ttests:'T-tests',anova:'ANOVA',nonparametric:'Nonparametric',correlation:'Correlation',regression:'Regression',frequencies:'Frequencies',
  dataTitle:'Data worksheet',dataSubtitle:'Inspect, edit and prepare your research data.',analysisTitle:'Analysis workspace',analysisSubtitle:'Configure an analysis and review reproducible results.',
  summaryError:'Could not calculate the column summary.',chartTitle:'Create a chart',chartType:'Chart type',histogram:'Histogram',barChart:'Bar chart',boxplot:'Box plot',scatterplot:'Scatter plot',lineChart:'Line chart',densityPlot:'Density',ecdfPlot:'Empirical CDF',qqPlot:'Normal Q–Q',density:'Density',cumulativeProbability:'Cumulative probability',theoreticalQuantile:'Theoretical quantile',chartNeedsTwoObservations:'At least two non-missing numeric observations are required.',xAxis:'X variable',yAxis:'Y variable',xScale:'X scale',showLinearFit:'Show linear fit and confidence band',allObservations:'All observations',rocPlot:'ROC curve',acfPlot:'Autocorrelation (ACF)',pacfPlot:'Partial autocorrelation (PACF)',ccfPlot:'Cross-correlation (CCF)',categorySurvival:'Time-to-event',survival:'Survival analysis',survivalNeedsTimeStatus:'Select numeric time and status variables.',survivalStatusBinary:'The status variable must contain only 0 (censored) or 1 (event).',survivalTime:'Time variable',survivalStatus:'Event status (0/1)',survivalGroup:'Stratify by',survivalFunction:'Curve transformation',survivalProbability:'Survival probability',cumulativeIncidence:'Cumulative event probability',cumulativeHazard:'Cumulative hazard',cloglog:'Complementary log-log',survivalSummary:'Survival fit summary',stratum:'Stratum',records:'Records',events:'Events',medianLower:'Median lower CI',medianUpper:'Median upper CI',restrictedMean:'Restricted mean',survivalCurve:'Kaplan–Meier survival curve',coxph:'Cox proportional hazards',coxPredictors:'Covariates',buildFormula:'Build formula from selections',formula:'Model formula',coxFormulaHint:'Use the v1, v2… aliases listed below when editing the formula directly.',formulaAliases:'Variable aliases',ties:'Tied event times',confidenceLevel:'Confidence level',robustVariance:'Use robust (sandwich) variance',coxFormulaRequired:'Enter a Cox model formula.',coxConfLevelInvalid:'Confidence level must be between 0 and 1.',hazardRatio:'Hazard ratio',lowerCI:'Lower 95% CI',upperCI:'Upper 95% CI',coxForestPlot:'Cox hazard-ratio forest plot',coxSummary:'Cox model summary',coefficient:'Coefficient',coxNeedsPredictor:'Select at least one covariate for the Cox model.',referenceLevel:'Reference',censorMarksHint:'Plus marks indicate censored observations.',riskTable:'Number at risk',seriesX:'First numeric series',seriesY:'Second numeric series',crossCorrelation:'Cross-correlation',crossCovariance:'Cross-covariance',ccfType:'CCF statistic',lag:'Lag',seriesVariable:'Numeric series',lagMax:'Maximum lag',automatic:'Automatic',acfType:'ACF statistic',autocovariance:'Autocovariance',observationsUsed:'Observations used',missingFail:'Error on missing values',missingPairwise:'Pairwise omission',timeOrderHint:'The current worksheet row order is treated as time order. Missing values follow the selected policy.',rocOutcome:'Binary outcome',rocPredictor:'Numeric predictor',positiveClass:'Case (positive) level',rocDirection:'Direction',directionAuto:'Automatic',casesHigher:'Cases have higher values',casesLower:'Cases have lower values',rocNeedsBinaryOutcome:'ROC analysis requires exactly two observed outcome levels.',rocNeedsPredictor:'Select a binary outcome and a numeric predictor.',falsePositiveRate:'1 − Specificity',sensitivity:'Sensitivity',auc:'AUC',yScale:'Y scale',scaleLinear:'Linear',scaleLog:'Logarithmic',scaleSqrt:'Square root',scaleSymlog:'Symmetric log',chartLogScalePositive:'The {axis} logarithmic scale requires values greater than zero.',groupBy:'Group by',none:'None',downloadChart:'Download SVG',chartHint:'Charts update with your data. Rows with missing chart values are omitted.',chartNeedsNumericX:'Choose a numeric variable for this chart.',chartNeedsX:'Choose a variable for the bar chart.',chartNeedsGroupAndY:'Choose a grouping variable and numeric Y variable.',chartNeedsTwoNumeric:'Choose two different numeric variables.',columnSummary:'Column summary',selectionSummary:'Selected range summary',selectedRows:'Rows selected:',calculating:'Calculating…',unique:'Unique values',selectNumericSummary:'Select a numeric variable to see descriptive statistics',searchAnalyses:'Find an analysis by name or question',noAnalysisMatches:'No matching analyses.',categoryDescribe:'Describe data',categoryCompare:'Compare groups',categoryRelationships:'Relationships',categoryModels:'Prediction and models',excelSheet:'Excel sheet',importData:'Import data',exportCsv:'Export CSV',addRow:'Add row',addColumn:'Add variable',saveLocal:'Save locally',saved:'Saved in this browser',options:'Analysis options',output:'Results',dependent:'Outcome variable',group:'Grouping variable',variable:'Variable',variableName:'Variable name',deleteVariable:'Delete variable',deleteVariableConfirm:'Delete variable',duplicateName:'Variable names must be unique.',reservedName:'This variable name is reserved.',datasetInvalid:'The dataset contains invalid values or variable metadata. Check types, names, and row IDs.',method:'Method',welch:'Welch (recommended)',student:'Student (equal variances)',run:'Run analysis',copy:'Copy results',ready:'Ready to analyse',noResult:'Choose an analysis and select its variables to begin.',
  sampleNotice:'Demonstration data only. Do not enter identifiable patient information.',privacy:'Data is processed in this browser. No dataset is sent to an application server.',
  inspector:'INSPECTOR',selectedVariable:'Selected variable',type:'Data type',role:'Measurement level',label:'Label',continuous:'Continuous',nominal:'Nominal',ordinal:'Ordinal',id:'Identifier',numeric:'Numeric',integer:'Integer',factor:'Categorical',text:'Text',missing:'Missing values',noSelection:'Select a variable in the worksheet.',
  resultWarning:'Statistical outputs remain prototypes until independently validated.',diagnosticsTitle:'Model diagnostics',diagnosticsHint:'Diagnostic values are calculated by rStats.js and rendered with Observable Plot.',diagnosticResidualsFitted:'Residuals vs fitted',diagnosticQQ:'Normal Q–Q plot',diagnosticScaleLocation:'Scale–location',diagnosticLeverage:'Residuals vs leverage',fitted:'Fitted values',residual:'Residuals',theoreticalQuantile:'Theoretical quantiles',standardizedResidual:'Standardized residuals',sqrtAbsStandardizedResidual:'√ |standardized residual|',leverage:'Leverage',n:'N',mean:'Mean',sd:'SD',median:'Median',min:'Minimum',max:'Maximum',statistic:'Statistic',df:'Degrees of freedom',p:'p-value',
  noNumeric:'Select a numeric variable.',needTwoGroups:'This analysis requires exactly two groups.',comingSoon:'This analysis module is being migrated and has not yet been enabled.',importError:'Could not read this data file.',stale:'Dataset changed — rerun this analysis.',language:'Language',menu:'Open navigation',importPreview:'Preview imported data',cancel:'Cancel',confirm:'Import data',invalidInteger:'Some values are not integers.',invalidNumber:'Some values are not numeric.',
};
const ja = {
  workspace:'ワークスペース',project:'プロジェクト',rows:'行',saved:'このブラウザに保存済み',data:'データ',variables:'変数',analyses:'統計解析',history:'解析履歴',noHistory:'解析履歴はありません',staleShort:'古い結果',download:'結果をダウンロード',predictor:'説明変数',category:'カテゴリ',count:'件数',percent:'割合',oneWayAnova:'一元配置分散分析',wilcoxonRankSum:'Wilcoxon順位和検定',kruskalWallis:'Kruskal–Wallis検定',descriptives:'記述統計',ttests:'t検定',anova:'分散分析',nonparametric:'ノンパラメトリック',correlation:'相関',regression:'回帰分析',frequencies:'度数分布',
  dataTitle:'データワークシート',dataSubtitle:'研究データの確認・編集・準備を行います。',analysisTitle:'解析ワークスペース',analysisSubtitle:'解析条件を設定し、再現可能な結果を確認します。',
  summaryError:'列の統計量を計算できませんでした。',chartTitle:'グラフを作成',chartType:'グラフの種類',histogram:'ヒストグラム',barChart:'棒グラフ',boxplot:'箱ひげ図',scatterplot:'散布図',lineChart:'折れ線グラフ',densityPlot:'密度曲線',ecdfPlot:'経験累積分布関数',qqPlot:'正規 Q–Q プロット',density:'密度',cumulativeProbability:'累積確率',theoreticalQuantile:'理論分位点',chartNeedsTwoObservations:'欠損でない数値データが2件以上必要です。',xAxis:'X変数',yAxis:'Y変数',xScale:'X軸スケール',showLinearFit:'回帰直線と信頼帯を表示',allObservations:'全観測値',rocPlot:'ROC曲線',acfPlot:'自己相関（ACF）',pacfPlot:'偏自己相関（PACF）',ccfPlot:'相互相関（CCF）',categorySurvival:'生存時間',survival:'生存時間解析',survivalNeedsTimeStatus:'数値の時間変数と状態変数を選択してください。',survivalStatusBinary:'状態変数には0（打ち切り）または1（イベント）のみ指定できます。',survivalTime:'時間変数',survivalStatus:'イベント状態（0/1）',survivalGroup:'層別変数',survivalFunction:'曲線の変換',survivalProbability:'生存確率',cumulativeIncidence:'累積イベント確率',cumulativeHazard:'累積ハザード',cloglog:'相補対数対数',survivalSummary:'生存時間解析の要約',stratum:'層',records:'対象数',events:'イベント数',medianLower:'中央値の下側信頼限界',medianUpper:'中央値の上側信頼限界',restrictedMean:'制限平均生存時間',survivalCurve:'Kaplan–Meier生存曲線',coxph:'Cox比例ハザード回帰',coxPredictors:'共変量',buildFormula:'選択内容から式を作成',formula:'モデル式',coxFormulaHint:'式を直接編集する場合は、下に表示される v1、v2… の別名を使用してください。',formulaAliases:'変数の別名',ties:'同順位イベント時刻の処理',confidenceLevel:'信頼水準',robustVariance:'ロバスト（サンドイッチ）分散を使用',coxFormulaRequired:'Coxモデルの式を入力してください。',coxConfLevelInvalid:'信頼水準は0より大きく1未満で指定してください。',hazardRatio:'ハザード比',lowerCI:'95%信頼区間 下限',upperCI:'95%信頼区間 上限',coxForestPlot:'Coxハザード比フォレストプロット',coxSummary:'Cox回帰の要約',coefficient:'回帰係数',coxNeedsPredictor:'Coxモデルの共変量を1つ以上選択してください。',referenceLevel:'参照',censorMarksHint:'＋印は打ち切り観測を示します。',riskTable:'リスク集合',seriesX:'第1数値系列',seriesY:'第2数値系列',crossCorrelation:'相互相関',crossCovariance:'相互共分散',ccfType:'CCFの統計量',lag:'ラグ',seriesVariable:'数値系列',lagMax:'最大ラグ',automatic:'自動',acfType:'ACFの統計量',autocovariance:'自己共分散',observationsUsed:'使用した観測数',missingFail:'欠損値があればエラー',missingPairwise:'ペアごとに欠損を除外',timeOrderHint:'現在のワークシートの行順を時系列の順序として扱います。欠損値の扱いは選択した設定に従います。',rocOutcome:'二値アウトカム',rocPredictor:'数値予測変数',positiveClass:'陽性（ケース）水準',rocDirection:'方向',directionAuto:'自動',casesHigher:'ケースの値が高い',casesLower:'ケースの値が低い',rocNeedsBinaryOutcome:'ROC解析には、実際に観測されたアウトカム水準がちょうど2つ必要です。',rocNeedsPredictor:'二値アウトカムと数値予測変数を選択してください。',falsePositiveRate:'1 − 特異度',sensitivity:'感度',auc:'AUC',yScale:'Y軸スケール',scaleLinear:'線形',scaleLog:'対数',scaleSqrt:'平方根',scaleSymlog:'対称対数',chartLogScalePositive:'{axis}の対数スケールには0より大きい値が必要です。',groupBy:'群分け',none:'なし',downloadChart:'SVGを保存',chartHint:'データの変更に合わせてグラフを更新します。必要な値が欠損している行は除外します。',chartNeedsNumericX:'このグラフに使う数値変数を選択してください。',chartNeedsX:'棒グラフに使う変数を選択してください。',chartNeedsGroupAndY:'群分け変数と数値のY変数を選択してください。',chartNeedsTwoNumeric:'異なる2つの数値変数を選択してください。',columnSummary:'列の基礎統計量',selectionSummary:'選択範囲の基礎統計量',selectedRows:'選択行数：',calculating:'計算中…',unique:'ユニーク数',selectNumericSummary:'記述統計量を見るには数値変数を選択してください',searchAnalyses:'解析名・目的から探す',noAnalysisMatches:'該当する解析がありません。',categoryDescribe:'データの要約',categoryCompare:'群間比較',categoryRelationships:'関連を調べる',categoryModels:'予測・モデル',excelSheet:'Excelシート',importData:'データを読み込む',exportCsv:'CSV書き出し',addRow:'行を追加',addColumn:'変数を追加',saveLocal:'ローカル保存',saved:'このブラウザに保存済み',options:'解析オプション',output:'解析結果',dependent:'目的変数',group:'群分け変数',variable:'変数',variableName:'変数名',deleteVariable:'変数を削除',deleteVariableConfirm:'次の変数を削除しますか？',duplicateName:'変数名は重複できません。',reservedName:'この変数名は予約されています。',datasetInvalid:'データまたは変数の設定に不整合があります。型、名前、行IDを確認してください。',method:'方法',welch:'Welch（推奨）',student:'Student（等分散）',run:'解析を実行',copy:'結果をコピー',ready:'解析の準備ができました',noResult:'解析と変数を選択してください。',
  sampleNotice:'デモ用データです。患者を特定できる情報を入力しないでください。',privacy:'データはブラウザ内で処理され、アプリケーションサーバーには送信されません。',
  inspector:'インスペクター',selectedVariable:'選択中の変数',type:'データ型',role:'尺度水準',label:'ラベル',continuous:'連続',nominal:'名義',ordinal:'順序',id:'識別子',numeric:'数値',integer:'整数',factor:'カテゴリ',text:'文字列',missing:'欠損値',noSelection:'ワークシートで変数を選択してください。',
  resultWarning:'統計出力は独立した検証が完了するまで試作段階です。',diagnosticsTitle:'回帰モデルの診断',diagnosticsHint:'診断用データは rStats.js で計算し、Observable Plot で描画します。',diagnosticResidualsFitted:'残差 vs 予測値',diagnosticQQ:'正規 Q–Q プロット',diagnosticScaleLocation:'スケール–位置',diagnosticLeverage:'残差 vs レバレッジ',fitted:'予測値',residual:'残差',theoreticalQuantile:'理論分位点',standardizedResidual:'標準化残差',sqrtAbsStandardizedResidual:'√ |標準化残差|',leverage:'レバレッジ',n:'件数',mean:'平均',sd:'標準偏差',median:'中央値',min:'最小値',max:'最大値',statistic:'統計量',df:'自由度',p:'p値',
  noNumeric:'数値変数を選択してください。',needTwoGroups:'この解析には2群が必要です。',comingSoon:'この解析モジュールは移行中で、まだ有効化されていません。',importError:'データファイルを読み込めませんでした。',stale:'データが変更されました。解析を再実行してください。',language:'言語',menu:'ナビゲーションを開く',importPreview:'読み込みデータのプレビュー',cancel:'キャンセル',confirm:'データを取り込む',invalidInteger:'整数ではない値が含まれています。',invalidNumber:'数値ではない値が含まれています。',
};
const translations = {
  en, ja,
  zh:{...en,workspace:'工作区',project:'项目',rows:'行',saved:'已保存在此浏览器',data:'数据',variables:'变量',analyses:'统计分析',history:'分析历史',noHistory:'暂无分析记录',staleShort:'已过期',download:'下载结果',predictor:'预测变量',category:'类别',count:'计数',percent:'百分比',oneWayAnova:'单因素方差分析',wilcoxonRankSum:'Wilcoxon秩和检验',kruskalWallis:'Kruskal-Wallis检验',descriptives:'描述统计',ttests:'t 检验',anova:'方差分析',nonparametric:'非参数检验',correlation:'相关分析',regression:'回归分析',frequencies:'频数',dataTitle:'数据工作表',dataSubtitle:'检查、编辑和准备研究数据。',analysisTitle:'分析工作区',analysisSubtitle:'配置分析并查看可复现的结果。',summaryError:'无法计算列摘要统计。',chartTitle:'创建图表',chartType:'图表类型',histogram:'直方图',barChart:'条形图',boxplot:'箱线图',scatterplot:'散点图',lineChart:'折线图',densityPlot:'密度图',ecdfPlot:'经验累积分布函数',qqPlot:'正态 Q–Q 图',density:'密度',cumulativeProbability:'累积概率',theoreticalQuantile:'理论分位数',chartNeedsTwoObservations:'至少需要两个非缺失数值观测。',xAxis:'X 变量',yAxis:'Y 变量',xScale:'X 轴刻度',showLinearFit:'显示线性拟合和置信带',allObservations:'全部观测值',rocPlot:'ROC 曲线',acfPlot:'自相关（ACF）',pacfPlot:'偏自相关（PACF）',ccfPlot:'互相关（CCF）',categorySurvival:'生存时间',survival:'生存分析',survivalNeedsTimeStatus:'请选择数值型时间变量和状态变量。',survivalStatusBinary:'状态变量只能包含0（删失）或1（事件）。',survivalTime:'时间变量',survivalStatus:'事件状态（0/1）',survivalGroup:'分层变量',survivalFunction:'曲线变换',survivalProbability:'生存概率',cumulativeIncidence:'累积事件概率',cumulativeHazard:'累积风险',cloglog:'互补对数对数',survivalSummary:'生存分析摘要',stratum:'层',records:'记录数',events:'事件数',medianLower:'中位数下限',medianUpper:'中位数上限',restrictedMean:'限制平均生存时间',survivalCurve:'Kaplan–Meier 生存曲线',coxph:'Cox 比例风险模型',coxPredictors:'协变量',buildFormula:'根据所选变量生成公式',formula:'模型公式',coxFormulaHint:'直接编辑公式时，请使用下方列出的 v1、v2… 别名。',formulaAliases:'变量别名',ties:'并列事件时间处理',confidenceLevel:'置信水平',robustVariance:'使用稳健（夹心）方差',coxFormulaRequired:'请输入 Cox 模型公式。',coxConfLevelInvalid:'置信水平必须介于0和1之间。',hazardRatio:'风险比',lowerCI:'95%置信区间下限',upperCI:'95%置信区间上限',coxForestPlot:'Cox 风险比森林图',coxSummary:'Cox 模型摘要',coefficient:'回归系数',coxNeedsPredictor:'请至少为 Cox 模型选择一个协变量。',referenceLevel:'参照',censorMarksHint:'加号标记表示删失观测。',riskTable:'风险集人数',seriesX:'第一个数值序列',seriesY:'第二个数值序列',crossCorrelation:'互相关',crossCovariance:'互协方差',ccfType:'CCF 统计量',lag:'滞后',seriesVariable:'数值序列',lagMax:'最大滞后',automatic:'自动',acfType:'ACF 统计量',autocovariance:'自协方差',observationsUsed:'使用的观测数',missingFail:'存在缺失值时报错',missingPairwise:'按配对省略缺失值',timeOrderHint:'当前工作表的行顺序将被视为时间顺序。缺失值按所选策略处理。',rocOutcome:'二元结局',rocPredictor:'数值预测变量',positiveClass:'病例（阳性）水平',rocDirection:'方向',directionAuto:'自动',casesHigher:'病例值较高',casesLower:'病例值较低',rocNeedsBinaryOutcome:'ROC 分析要求恰好有两个实际观测到的结局水平。',rocNeedsPredictor:'请选择二元结局和数值预测变量。',falsePositiveRate:'1 − 特异度',sensitivity:'灵敏度',auc:'AUC',yScale:'Y 轴刻度',scaleLinear:'线性',scaleLog:'对数',scaleSqrt:'平方根',scaleSymlog:'对称对数',chartLogScalePositive:'{axis} 的对数刻度要求数值大于零。',groupBy:'分组',none:'无',downloadChart:'下载 SVG',chartHint:'数据更改时图表会更新。缺失图表值的行将被排除。',chartNeedsNumericX:'请选择用于此图表的数值变量。',chartNeedsX:'请选择条形图变量。',chartNeedsGroupAndY:'请选择分组变量和数值 Y 变量。',chartNeedsTwoNumeric:'请选择两个不同的数值变量。',columnSummary:'列摘要统计',calculating:'正在计算…',unique:'唯一值',selectNumericSummary:'选择数值变量以查看描述统计',searchAnalyses:'按名称或研究问题查找分析',noAnalysisMatches:'没有匹配的分析。',categoryDescribe:'描述数据',categoryCompare:'组间比较',categoryRelationships:'变量关系',categoryModels:'预测与模型',excelSheet:'Excel 工作表',importData:'导入数据',exportCsv:'导出 CSV',addRow:'添加行',addColumn:'添加变量',saveLocal:'本地保存',options:'分析选项',output:'结果',dependent:'因变量',group:'分组变量',variable:'变量',variableName:'变量名称',deleteVariable:'删除变量',deleteVariableConfirm:'确定删除此变量吗？',duplicateName:'变量名称必须唯一。',reservedName:'此变量名称为系统保留名称。',datasetInvalid:'数据或变量设置无效，请检查类型、名称和行 ID。',method:'方法',run:'运行分析',copy:'复制结果',ready:'准备分析',noResult:'请选择分析和变量。',sampleNotice:'仅供演示。请勿输入可识别患者身份的信息。',privacy:'数据仅在浏览器中处理，不会发送到应用服务器。',inspector:'属性检查器',selectedVariable:'选中的变量',type:'数据类型',role:'测量水平',label:'标签',continuous:'连续',nominal:'名义',ordinal:'有序',id:'标识符',numeric:'数值',integer:'整数',factor:'分类',text:'文本',missing:'缺失值',noSelection:'请在工作表中选择变量。',n:'样本量',mean:'均值',sd:'标准差',median:'中位数',min:'最小值',max:'最大值',statistic:'统计量',df:'自由度',p:'p 值',noNumeric:'请选择数值变量。',needTwoGroups:'此分析需要两个组。',comingSoon:'该分析模块正在迁移，尚未启用。',importError:'无法读取数据文件。',stale:'数据已更改，请重新运行分析。',language:'语言',menu:'打开导航',importPreview:'预览导入数据',cancel:'取消',confirm:'导入数据',invalidInteger:'包含非整数值。',invalidNumber:'包含非数值内容。'},
  ko:{...en,workspace:'작업 공간',project:'프로젝트',rows:'행',saved:'이 브라우저에 저장됨',data:'데이터',variables:'변수',analyses:'통계 분석',history:'분석 기록',noHistory:'분석 기록이 없습니다',staleShort:'오래된 결과',download:'결과 다운로드',predictor:'예측 변수',category:'범주',count:'개수',percent:'백분율',oneWayAnova:'일원분산분석',wilcoxonRankSum:'Wilcoxon 순위합 검정',kruskalWallis:'Kruskal–Wallis 검정',descriptives:'기술통계',ttests:'t 검정',anova:'분산분석',nonparametric:'비모수 검정',correlation:'상관분석',regression:'회귀분석',frequencies:'빈도',dataTitle:'데이터 워크시트',dataSubtitle:'연구 데이터를 확인하고 편집합니다.',analysisTitle:'분석 작업 공간',analysisSubtitle:'분석을 설정하고 결과를 확인합니다.',summaryError:'열 요약 통계를 계산할 수 없습니다.',chartTitle:'차트 만들기',chartType:'차트 유형',histogram:'히스토그램',barChart:'막대그래프',boxplot:'상자그림',scatterplot:'산점도',lineChart:'선 그래프',densityPlot:'밀도 그래프',ecdfPlot:'경험적 누적분포함수',qqPlot:'정규 Q–Q 그림',density:'밀도',cumulativeProbability:'누적 확률',theoreticalQuantile:'이론적 분위수',chartNeedsTwoObservations:'결측이 아닌 수치 관측값이 두 개 이상 필요합니다.',xAxis:'X 변수',yAxis:'Y 변수',xScale:'X축 척도',showLinearFit:'선형 적합선과 신뢰구간 표시',allObservations:'전체 관측값',rocPlot:'ROC 곡선',acfPlot:'자기상관(ACF)',pacfPlot:'편자기상관(PACF)',ccfPlot:'교차상관(CCF)',categorySurvival:'생존 시간',survival:'생존 분석',survivalNeedsTimeStatus:'수치형 시간 변수와 상태 변수를 선택하세요.',survivalStatusBinary:'상태 변수에는 0(중도절단) 또는 1(사건)만 포함되어야 합니다.',survivalTime:'시간 변수',survivalStatus:'사건 상태(0/1)',survivalGroup:'층화 변수',survivalFunction:'곡선 변환',survivalProbability:'생존 확률',cumulativeIncidence:'누적 사건 확률',cumulativeHazard:'누적 위험',cloglog:'상보 로그-로그',survivalSummary:'생존 분석 요약',stratum:'층',records:'관측 수',events:'사건 수',medianLower:'중앙값 하한',medianUpper:'중앙값 상한',restrictedMean:'제한 평균 생존 시간',survivalCurve:'Kaplan–Meier 생존 곡선',coxph:'Cox 비례위험 회귀',coxPredictors:'공변량',buildFormula:'선택 항목으로 수식 만들기',formula:'모형 수식',coxFormulaHint:'수식을 직접 편집할 때 아래에 표시된 v1, v2… 별칭을 사용하세요.',formulaAliases:'변수 별칭',ties:'동일 사건 시간 처리',confidenceLevel:'신뢰수준',robustVariance:'강건(샌드위치) 분산 사용',coxFormulaRequired:'Cox 모형 수식을 입력하세요.',coxConfLevelInvalid:'신뢰수준은 0과 1 사이여야 합니다.',hazardRatio:'위험비',lowerCI:'95% 신뢰구간 하한',upperCI:'95% 신뢰구간 상한',coxForestPlot:'Cox 위험비 포레스트 플롯',coxSummary:'Cox 모형 요약',coefficient:'회귀계수',coxNeedsPredictor:'Cox 모형에 공변량을 하나 이상 선택하세요.',referenceLevel:'참조',censorMarksHint:'＋ 표시는 중도절단 관측값입니다.',riskTable:'위험 집합',seriesX:'첫 번째 수치형 시계열',seriesY:'두 번째 수치형 시계열',crossCorrelation:'교차상관',crossCovariance:'교차공분산',ccfType:'CCF 통계량',lag:'시차',seriesVariable:'수치형 시계열',lagMax:'최대 시차',automatic:'자동',acfType:'ACF 통계량',autocovariance:'자기공분산',observationsUsed:'사용된 관측값',missingFail:'결측값이 있으면 오류',missingPairwise:'쌍별 결측 제외',timeOrderHint:'현재 워크시트의 행 순서를 시간 순서로 취급합니다. 결측값은 선택한 정책에 따라 처리됩니다.',rocOutcome:'이진 결과',rocPredictor:'수치형 예측 변수',positiveClass:'사례(양성) 수준',rocDirection:'방향',directionAuto:'자동',casesHigher:'사례 값이 더 큼',casesLower:'사례 값이 더 작음',rocNeedsBinaryOutcome:'ROC 분석에는 실제로 관측된 결과 수준이 정확히 두 개 필요합니다.',rocNeedsPredictor:'이진 결과와 수치형 예측 변수를 선택하세요.',falsePositiveRate:'1 − 특이도',sensitivity:'민감도',auc:'AUC',yScale:'Y축 척도',scaleLinear:'선형',scaleLog:'로그',scaleSqrt:'제곱근',scaleSymlog:'대칭 로그',chartLogScalePositive:'{axis} 로그 척도에는 0보다 큰 값이 필요합니다.',groupBy:'그룹화',none:'없음',downloadChart:'SVG 다운로드',chartHint:'데이터가 바뀌면 차트가 업데이트됩니다. 차트 값이 결측인 행은 제외됩니다.',chartNeedsNumericX:'이 차트에 사용할 수치형 변수를 선택하세요.',chartNeedsX:'막대그래프에 사용할 변수를 선택하세요.',chartNeedsGroupAndY:'그룹 변수와 수치형 Y 변수를 선택하세요.',chartNeedsTwoNumeric:'서로 다른 두 수치형 변수를 선택하세요.',columnSummary:'열 요약 통계',calculating:'계산 중…',unique:'고유값',selectNumericSummary:'기술통계를 보려면 수치형 변수를 선택하세요',searchAnalyses:'이름 또는 연구 질문으로 분석 찾기',noAnalysisMatches:'일치하는 분석이 없습니다.',categoryDescribe:'데이터 요약',categoryCompare:'그룹 비교',categoryRelationships:'관계 분석',categoryModels:'예측 및 모델',excelSheet:'Excel 시트',importData:'데이터 가져오기',exportCsv:'CSV 내보내기',addRow:'행 추가',addColumn:'변수 추가',saveLocal:'로컬 저장',options:'분석 옵션',output:'결과',dependent:'종속 변수',group:'그룹 변수',variable:'변수',variableName:'변수 이름',deleteVariable:'변수 삭제',deleteVariableConfirm:'이 변수를 삭제하시겠습니까?',duplicateName:'변수 이름은 중복될 수 없습니다.',reservedName:'예약된 변수 이름입니다.',datasetInvalid:'데이터 또는 변수 설정이 올바르지 않습니다. 유형, 이름 및 행 ID를 확인하세요.',method:'방법',run:'분석 실행',copy:'결과 복사',ready:'분석 준비 완료',noResult:'분석과 변수를 선택하세요.',sampleNotice:'데모 데이터입니다. 환자를 식별할 수 있는 정보를 입력하지 마세요.',privacy:'데이터는 브라우저에서 처리되며 서버로 전송되지 않습니다.',inspector:'속성 검사기',selectedVariable:'선택한 변수',type:'데이터 유형',role:'측정 수준',label:'레이블',continuous:'연속형',nominal:'명목형',ordinal:'순서형',id:'식별자',numeric:'수치형',integer:'정수',factor:'범주형',text:'텍스트',missing:'결측값',noSelection:'워크시트에서 변수를 선택하세요.',n:'표본 수',mean:'평균',sd:'표준편차',median:'중앙값',min:'최솟값',max:'최댓값',statistic:'통계량',df:'자유도',p:'p 값',noNumeric:'수치형 변수를 선택하세요.',needTwoGroups:'이 분석에는 두 그룹이 필요합니다.',comingSoon:'분석 모듈을 이전 중이며 아직 활성화되지 않았습니다.',importError:'데이터 파일을 읽을 수 없습니다.',stale:'데이터가 변경되었습니다. 다시 실행하세요.',language:'언어',menu:'탐색 열기',importPreview:'가져온 데이터 미리보기',cancel:'취소',confirm:'데이터 가져오기',invalidInteger:'정수가 아닌 값이 포함되어 있습니다.',invalidNumber:'숫자가 아닌 값이 포함되어 있습니다.'},
  es:{...en,workspace:'ESPACIO DE TRABAJO',project:'PROYECTO',rows:'filas',saved:'Guardado en este navegador',data:'Datos',variables:'Variables',analyses:'ANÁLISIS',history:'HISTORIAL',noHistory:'Aún no hay análisis',staleShort:'obsoleto',download:'Descargar resultado',predictor:'Predictor',category:'Categoría',count:'Recuento',percent:'Porcentaje',oneWayAnova:'ANOVA de un factor',wilcoxonRankSum:'Prueba de suma de rangos de Wilcoxon',kruskalWallis:'Prueba de Kruskal-Wallis',descriptives:'Descriptivos',ttests:'Pruebas t',anova:'ANOVA',nonparametric:'No paramétricas',correlation:'Correlación',regression:'Regresión',frequencies:'Frecuencias',dataTitle:'Hoja de datos',dataSubtitle:'Revise, edite y prepare los datos de investigación.',analysisTitle:'Espacio de análisis',analysisSubtitle:'Configure el análisis y revise resultados reproducibles.',summaryError:'No se pudo calcular el resumen de la columna.',chartTitle:'Crear un gráfico',chartType:'Tipo de gráfico',histogram:'Histograma',barChart:'Gráfico de barras',boxplot:'Diagrama de caja',scatterplot:'Dispersión',lineChart:'Gráfico de líneas',densityPlot:'Densidad',ecdfPlot:'CDF empírica',qqPlot:'Gráfico Q–Q normal',density:'Densidad',cumulativeProbability:'Probabilidad acumulada',theoreticalQuantile:'Cuantil teórico',chartNeedsTwoObservations:'Se requieren al menos dos observaciones numéricas no ausentes.',xAxis:'Variable X',yAxis:'Variable Y',xScale:'Escala X',showLinearFit:'Mostrar ajuste lineal e intervalo de confianza',allObservations:'Todas las observaciones',rocPlot:'Curva ROC',acfPlot:'Autocorrelación (ACF)',pacfPlot:'Autocorrelación parcial (PACF)',ccfPlot:'Correlación cruzada (CCF)',categorySurvival:'Tiempo hasta el evento',survival:'Análisis de supervivencia',survivalNeedsTimeStatus:'Seleccione variables numéricas de tiempo y estado.',survivalStatusBinary:'La variable de estado solo puede contener 0 (censurado) o 1 (evento).',survivalTime:'Variable de tiempo',survivalStatus:'Estado del evento (0/1)',survivalGroup:'Estratificar por',survivalFunction:'Transformación de la curva',survivalProbability:'Probabilidad de supervivencia',cumulativeIncidence:'Probabilidad acumulada del evento',cumulativeHazard:'Riesgo acumulado',cloglog:'Log-log complementario',survivalSummary:'Resumen del ajuste de supervivencia',stratum:'Estrato',records:'Registros',events:'Eventos',medianLower:'IC inferior de la mediana',medianUpper:'IC superior de la mediana',restrictedMean:'Media restringida',survivalCurve:'Curva de supervivencia de Kaplan–Meier',coxph:'Riesgos proporcionales de Cox',coxPredictors:'Covariables',buildFormula:'Crear fórmula desde las selecciones',formula:'Fórmula del modelo',coxFormulaHint:'Use los alias v1, v2… que aparecen abajo al editar la fórmula directamente.',formulaAliases:'Alias de variables',ties:'Empates en tiempos de evento',confidenceLevel:'Nivel de confianza',robustVariance:'Usar varianza robusta (sándwich)',coxFormulaRequired:'Introduzca una fórmula del modelo de Cox.',coxConfLevelInvalid:'El nivel de confianza debe estar entre 0 y 1.',hazardRatio:'Razón de riesgos',lowerCI:'Límite inferior del IC del 95 %',upperCI:'Límite superior del IC del 95 %',coxForestPlot:'Gráfico de bosque de razones de riesgos de Cox',coxSummary:'Resumen del modelo de Cox',coefficient:'Coeficiente',coxNeedsPredictor:'Seleccione al menos una covariable para el modelo de Cox.',referenceLevel:'Referencia',censorMarksHint:'Las marcas + indican observaciones censuradas.',riskTable:'Número en riesgo',seriesX:'Primera serie numérica',seriesY:'Segunda serie numérica',crossCorrelation:'Correlación cruzada',crossCovariance:'Covarianza cruzada',ccfType:'Estadístico CCF',lag:'Retardo',seriesVariable:'Serie numérica',lagMax:'Retardo máximo',automatic:'Automático',acfType:'Estadístico ACF',autocovariance:'Autocovarianza',observationsUsed:'Observaciones utilizadas',missingFail:'Error si hay valores ausentes',missingPairwise:'Omisión por pares',timeOrderHint:'El orden actual de las filas de la hoja se considera el orden temporal. Los valores ausentes siguen la política seleccionada.',rocOutcome:'Resultado binario',rocPredictor:'Predictor numérico',positiveClass:'Nivel de caso (positivo)',rocDirection:'Dirección',directionAuto:'Automática',casesHigher:'Los casos tienen valores mayores',casesLower:'Los casos tienen valores menores',rocNeedsBinaryOutcome:'El análisis ROC requiere exactamente dos niveles de resultado observados.',rocNeedsPredictor:'Seleccione un resultado binario y un predictor numérico.',falsePositiveRate:'1 − Especificidad',sensitivity:'Sensibilidad',auc:'AUC',yScale:'Escala Y',scaleLinear:'Lineal',scaleLog:'Logarítmica',scaleSqrt:'Raíz cuadrada',scaleSymlog:'Logarítmica simétrica',chartLogScalePositive:'La escala logarítmica de {axis} requiere valores mayores que cero.',groupBy:'Agrupar por',none:'Ninguno',downloadChart:'Descargar SVG',chartHint:'Los gráficos se actualizan con los datos. Se omiten las filas con valores ausentes.',chartNeedsNumericX:'Elija una variable numérica para este gráfico.',chartNeedsX:'Elija una variable para el gráfico de barras.',chartNeedsGroupAndY:'Elija una variable de grupo y una variable Y numérica.',chartNeedsTwoNumeric:'Elija dos variables numéricas distintas.',columnSummary:'Resumen de columna',calculating:'Calculando…',unique:'Valores únicos',selectNumericSummary:'Seleccione una variable numérica para ver estadísticas descriptivas',searchAnalyses:'Buscar por nombre o pregunta',noAnalysisMatches:'No hay análisis coincidentes.',categoryDescribe:'Describir datos',categoryCompare:'Comparar grupos',categoryRelationships:'Relaciones',categoryModels:'Predicción y modelos',excelSheet:'Hoja de Excel',importData:'Importar datos',exportCsv:'Exportar CSV',addRow:'Añadir fila',addColumn:'Añadir variable',saveLocal:'Guardar localmente',options:'Opciones de análisis',output:'Resultados',dependent:'Variable dependiente',group:'Variable de grupo',variable:'Variable',variableName:'Nombre de variable',deleteVariable:'Eliminar variable',deleteVariableConfirm:'¿Eliminar esta variable?',duplicateName:'Los nombres de variables deben ser únicos.',reservedName:'Este nombre de variable está reservado.',datasetInvalid:'El conjunto de datos contiene valores o metadatos no válidos. Revise tipos, nombres e identificadores de fila.',method:'Método',run:'Ejecutar análisis',copy:'Copiar resultados',ready:'Listo para analizar',noResult:'Elija un análisis y seleccione sus variables.',sampleNotice:'Solo datos de demostración. No introduzca información identificable de pacientes.',privacy:'Los datos se procesan en este navegador. No se envían a un servidor.',inspector:'INSPECTOR',selectedVariable:'Variable seleccionada',type:'Tipo de dato',role:'Nivel de medición',label:'Etiqueta',continuous:'Continuo',nominal:'Nominal',ordinal:'Ordinal',id:'Identificador',numeric:'Numérico',integer:'Entero',factor:'Categórico',text:'Texto',missing:'Valores ausentes',noSelection:'Seleccione una variable en la hoja.',n:'N',mean:'Media',sd:'Desviación estándar',median:'Mediana',min:'Mínimo',max:'Máximo',statistic:'Estadístico',df:'Grados de libertad',p:'Valor p',noNumeric:'Seleccione una variable numérica.',needTwoGroups:'Este análisis requiere exactamente dos grupos.',comingSoon:'Este módulo está en migración y aún no está habilitado.',importError:'No se pudo leer el archivo de datos.',stale:'Los datos han cambiado; vuelva a ejecutar el análisis.',language:'Idioma',menu:'Abrir navegación',importPreview:'Vista previa de los datos',cancel:'Cancelar',confirm:'Importar datos',invalidInteger:'Hay valores que no son enteros.',invalidNumber:'Hay valores que no son numéricos.'},
  de:{...en,workspace:'ARBEITSBEREICH',project:'PROJEKT',rows:'Zeilen',saved:'In diesem Browser gespeichert',data:'Daten',variables:'Variablen',analyses:'ANALYSEN',history:'VERLAUF',noHistory:'Noch keine Analysen',staleShort:'veraltet',download:'Ergebnis herunterladen',predictor:'Prädiktor',category:'Kategorie',count:'Anzahl',percent:'Prozent',oneWayAnova:'Einfaktorielle Varianzanalyse',wilcoxonRankSum:'Wilcoxon-Rangsummentest',kruskalWallis:'Kruskal-Wallis-Test',descriptives:'Deskriptive Statistik',ttests:'t-Tests',anova:'ANOVA',nonparametric:'Nichtparametrisch',correlation:'Korrelation',regression:'Regression',frequencies:'Häufigkeiten',dataTitle:'Datenarbeitsblatt',dataSubtitle:'Forschungsdaten prüfen, bearbeiten und vorbereiten.',analysisTitle:'Analysebereich',analysisSubtitle:'Analyse konfigurieren und reproduzierbare Ergebnisse prüfen.',summaryError:'Die Spaltenstatistik konnte nicht berechnet werden.',chartTitle:'Diagramm erstellen',chartType:'Diagrammtyp',histogram:'Histogramm',barChart:'Balkendiagramm',boxplot:'Boxplot',scatterplot:'Streudiagramm',lineChart:'Liniendiagramm',densityPlot:'Dichte',ecdfPlot:'Empirische Verteilungsfunktion',qqPlot:'Normaler Q-Q-Plot',density:'Dichte',cumulativeProbability:'Kumulative Wahrscheinlichkeit',theoreticalQuantile:'Theoretisches Quantil',chartNeedsTwoObservations:'Mindestens zwei nicht fehlende numerische Beobachtungen sind erforderlich.',xAxis:'X-Variable',yAxis:'Y-Variable',xScale:'X-Achse',showLinearFit:'Lineare Anpassung und Konfidenzband anzeigen',allObservations:'Alle Beobachtungen',rocPlot:'ROC-Kurve',acfPlot:'Autokorrelation (ACF)',pacfPlot:'Partielle Autokorrelation (PACF)',ccfPlot:'Kreuzkorrelation (CCF)',categorySurvival:'Ereigniszeitanalyse',survival:'Überlebenszeitanalyse',survivalNeedsTimeStatus:'Wählen Sie numerische Zeit- und Statusvariablen aus.',survivalStatusBinary:'Die Statusvariable darf nur 0 (zensiert) oder 1 (Ereignis) enthalten.',survivalTime:'Zeitvariable',survivalStatus:'Ereignisstatus (0/1)',survivalGroup:'Stratifizieren nach',survivalFunction:'Kurventransformation',survivalProbability:'Überlebenswahrscheinlichkeit',cumulativeIncidence:'Kumulative Ereigniswahrscheinlichkeit',cumulativeHazard:'Kumulative Hazardrate',cloglog:'Komplementärer Log-Log',survivalSummary:'Zusammenfassung der Überlebenszeitanalyse',stratum:'Stratum',records:'Datensätze',events:'Ereignisse',medianLower:'Untere Median-Konfidenzgrenze',medianUpper:'Obere Median-Konfidenzgrenze',restrictedMean:'Eingeschränkte mittlere Überlebenszeit',survivalCurve:'Kaplan-Meier-Überlebenskurve',coxph:'Cox-Proportional-Hazards-Modell',coxPredictors:'Kovariaten',buildFormula:'Formel aus Auswahl erstellen',formula:'Modellformel',coxFormulaHint:'Verwenden Sie beim direkten Bearbeiten der Formel die unten aufgeführten Aliase v1, v2…',formulaAliases:'Variablen-Aliase',ties:'Bindungen bei Ereigniszeiten',confidenceLevel:'Konfidenzniveau',robustVariance:'Robuste (Sandwich-)Varianz verwenden',coxFormulaRequired:'Geben Sie eine Cox-Modellformel ein.',coxConfLevelInvalid:'Das Konfidenzniveau muss zwischen 0 und 1 liegen.',hazardRatio:'Hazard Ratio',lowerCI:'Untere 95%-KI-Grenze',upperCI:'Obere 95%-KI-Grenze',coxForestPlot:'Forest-Plot der Cox-Hazard-Ratios',coxSummary:'Cox-Modellzusammenfassung',coefficient:'Koeffizient',coxNeedsPredictor:'Wählen Sie mindestens eine Kovariate für das Cox-Modell aus.',referenceLevel:'Referenz',censorMarksHint:'Pluszeichen kennzeichnen zensierte Beobachtungen.',riskTable:'Anzahl unter Risiko',seriesX:'Erste numerische Zeitreihe',seriesY:'Zweite numerische Zeitreihe',crossCorrelation:'Kreuzkorrelation',crossCovariance:'Kreuzkovarianz',ccfType:'CCF-Statistik',lag:'Lag',seriesVariable:'Numerische Zeitreihe',lagMax:'Maximaler Lag',automatic:'Automatisch',acfType:'ACF-Statistik',autocovariance:'Autokovarianz',observationsUsed:'Verwendete Beobachtungen',missingFail:'Fehler bei fehlenden Werten',missingPairwise:'Paarweiser Ausschluss',timeOrderHint:'Die aktuelle Zeilenreihenfolge des Arbeitsblatts gilt als Zeitreihenfolge. Fehlende Werte werden gemäß der gewählten Richtlinie behandelt.',rocOutcome:'Binäres Ergebnis',rocPredictor:'Numerischer Prädiktor',positiveClass:'Fallstufe (positiv)',rocDirection:'Richtung',directionAuto:'Automatisch',casesHigher:'Fälle haben höhere Werte',casesLower:'Fälle haben niedrigere Werte',rocNeedsBinaryOutcome:'Die ROC-Analyse erfordert genau zwei beobachtete Ergebnisstufen.',rocNeedsPredictor:'Wählen Sie ein binäres Ergebnis und einen numerischen Prädiktor.',falsePositiveRate:'1 − Spezifität',sensitivity:'Sensitivität',auc:'AUC',yScale:'Y-Achse',scaleLinear:'Linear',scaleLog:'Logarithmisch',scaleSqrt:'Quadratwurzel',scaleSymlog:'Symmetrisch logarithmisch',chartLogScalePositive:'Die logarithmische {axis}-Skala erfordert Werte größer als null.',groupBy:'Gruppieren nach',none:'Keine',downloadChart:'SVG herunterladen',chartHint:'Diagramme werden bei Datenänderungen aktualisiert. Zeilen mit fehlenden Diagrammwerten werden ausgelassen.',chartNeedsNumericX:'Wählen Sie eine numerische Variable für dieses Diagramm.',chartNeedsX:'Wählen Sie eine Variable für das Balkendiagramm.',chartNeedsGroupAndY:'Wählen Sie eine Gruppenvariable und eine numerische Y-Variable.',chartNeedsTwoNumeric:'Wählen Sie zwei verschiedene numerische Variablen.',columnSummary:'Spaltenübersicht',calculating:'Wird berechnet…',unique:'Eindeutige Werte',selectNumericSummary:'Wählen Sie eine numerische Variable für deskriptive Statistiken',searchAnalyses:'Nach Name oder Fragestellung suchen',noAnalysisMatches:'Keine passenden Analysen.',categoryDescribe:'Daten beschreiben',categoryCompare:'Gruppen vergleichen',categoryRelationships:'Zusammenhänge',categoryModels:'Vorhersage und Modelle',excelSheet:'Excel-Blatt',importData:'Daten importieren',exportCsv:'CSV exportieren',addRow:'Zeile hinzufügen',addColumn:'Variable hinzufügen',saveLocal:'Lokal speichern',options:'Analyseoptionen',output:'Ergebnisse',dependent:'Abhängige Variable',group:'Gruppenvariable',variable:'Variable',variableName:'Variablenname',deleteVariable:'Variable löschen',deleteVariableConfirm:'Diese Variable löschen?',duplicateName:'Variablennamen müssen eindeutig sein.',reservedName:'Dieser Variablenname ist reserviert.',datasetInvalid:'Der Datensatz enthält ungültige Werte oder Metadaten. Prüfen Sie Typen, Namen und Zeilen-IDs.',method:'Methode',run:'Analyse ausführen',copy:'Ergebnisse kopieren',ready:'Analyse bereit',noResult:'Wählen Sie eine Analyse und die Variablen.',sampleNotice:'Nur Beispieldaten. Keine identifizierenden Patientendaten eingeben.',privacy:'Daten werden in diesem Browser verarbeitet und nicht an einen Server gesendet.',inspector:'INSPEKTOR',selectedVariable:'Ausgewählte Variable',type:'Datentyp',role:'Messniveau',label:'Beschriftung',continuous:'Kontinuierlich',nominal:'Nominal',ordinal:'Ordinal',id:'Kennung',numeric:'Numerisch',integer:'Ganzzahl',factor:'Kategorial',text:'Text',missing:'Fehlende Werte',noSelection:'Variable im Arbeitsblatt auswählen.',n:'N',mean:'Mittelwert',sd:'Standardabweichung',median:'Median',min:'Minimum',max:'Maximum',statistic:'Statistik',df:'Freiheitsgrade',p:'p-Wert',noNumeric:'Numerische Variable auswählen.',needTwoGroups:'Diese Analyse erfordert genau zwei Gruppen.',comingSoon:'Dieses Analysemodul wird migriert und ist noch nicht aktiviert.',importError:'Datendatei konnte nicht gelesen werden.',stale:'Daten geändert — Analyse erneut ausführen.',language:'Sprache',menu:'Navigation öffnen',importPreview:'Importierte Daten prüfen',cancel:'Abbrechen',confirm:'Daten importieren',invalidInteger:'Einige Werte sind keine Ganzzahlen.',invalidNumber:'Einige Werte sind nicht numerisch.'},
  fr:{...en,workspace:'ESPACE DE TRAVAIL',project:'PROJET',rows:'lignes',saved:'Enregistré dans ce navigateur',data:'Données',variables:'Variables',analyses:'ANALYSES',history:'HISTORIQUE',noHistory:'Aucune analyse pour le moment',staleShort:'obsolète',download:'Télécharger le résultat',predictor:'Prédicteur',category:'Catégorie',count:'Effectif',percent:'Pourcentage',oneWayAnova:'ANOVA à un facteur',wilcoxonRankSum:'Test de rangs de Wilcoxon',kruskalWallis:'Test de Kruskal-Wallis',descriptives:'Descriptives',ttests:'Tests t',anova:'ANOVA',nonparametric:'Non paramétriques',correlation:'Corrélation',regression:'Régression',frequencies:'Fréquences',dataTitle:'Feuille de données',dataSubtitle:'Consulter, modifier et préparer les données de recherche.',analysisTitle:'Espace d’analyse',analysisSubtitle:'Configurer une analyse et examiner des résultats reproductibles.',summaryError:'Impossible de calculer le résumé de la colonne.',chartTitle:'Créer un graphique',chartType:'Type de graphique',histogram:'Histogramme',barChart:'Diagramme en barres',boxplot:'Boîte à moustaches',scatterplot:'Nuage de points',lineChart:'Courbe',densityPlot:'Densité',ecdfPlot:'Fonction de répartition empirique',qqPlot:'Graphique Q–Q normal',density:'Densité',cumulativeProbability:'Probabilité cumulée',theoreticalQuantile:'Quantile théorique',chartNeedsTwoObservations:'Au moins deux observations numériques non manquantes sont nécessaires.',xAxis:'Variable X',yAxis:'Variable Y',xScale:'Échelle X',showLinearFit:'Afficher l’ajustement linéaire et la bande de confiance',allObservations:'Toutes les observations',rocPlot:'Courbe ROC',acfPlot:'Autocorrélation (ACF)',pacfPlot:'Autocorrélation partielle (PACF)',ccfPlot:'Corrélation croisée (CCF)',categorySurvival:'Temps jusqu’à l’événement',survival:'Analyse de survie',survivalNeedsTimeStatus:'Sélectionnez des variables numériques de temps et de statut.',survivalStatusBinary:'La variable de statut ne doit contenir que 0 (censuré) ou 1 (événement).',survivalTime:'Variable de temps',survivalStatus:'Statut de l’événement (0/1)',survivalGroup:'Stratifier par',survivalFunction:'Transformation de la courbe',survivalProbability:'Probabilité de survie',cumulativeIncidence:'Probabilité cumulée de l’événement',cumulativeHazard:'Risque cumulé',cloglog:'Log-log complémentaire',survivalSummary:'Résumé de l’ajustement de survie',stratum:'Strate',records:'Enregistrements',events:'Événements',medianLower:'IC inférieur de la médiane',medianUpper:'IC supérieur de la médiane',restrictedMean:'Moyenne restreinte',survivalCurve:'Courbe de survie de Kaplan–Meier',coxph:'Risques proportionnels de Cox',coxPredictors:'Covariables',buildFormula:'Construire la formule à partir des sélections',formula:'Formule du modèle',coxFormulaHint:'Utilisez les alias v1, v2… affichés ci-dessous pour modifier directement la formule.',formulaAliases:'Alias des variables',ties:'Ex æquo des temps d’événement',confidenceLevel:'Niveau de confiance',robustVariance:'Utiliser une variance robuste (sandwich)',coxFormulaRequired:'Saisissez une formule de modèle de Cox.',coxConfLevelInvalid:'Le niveau de confiance doit être compris entre 0 et 1.',hazardRatio:'Rapport de risques',lowerCI:'Borne inférieure de l’IC à 95 %',upperCI:'Borne supérieure de l’IC à 95 %',coxForestPlot:'Forest plot des rapports de risques de Cox',coxSummary:'Résumé du modèle de Cox',coefficient:'Coefficient',coxNeedsPredictor:'Sélectionnez au moins une covariable pour le modèle de Cox.',referenceLevel:'Référence',censorMarksHint:'Les marques + indiquent les observations censurées.',riskTable:'Nombre à risque',seriesX:'Première série numérique',seriesY:'Deuxième série numérique',crossCorrelation:'Corrélation croisée',crossCovariance:'Covariance croisée',ccfType:'Statistique CCF',lag:'Retard',seriesVariable:'Série numérique',lagMax:'Retard maximal',automatic:'Automatique',acfType:'Statistique ACF',autocovariance:'Autocovariance',observationsUsed:'Observations utilisées',missingFail:'Erreur en présence de valeurs manquantes',missingPairwise:'Exclusion par paires',timeOrderHint:'L’ordre actuel des lignes de la feuille est considéré comme l’ordre temporel. Les valeurs manquantes suivent la politique sélectionnée.',rocOutcome:'Résultat binaire',rocPredictor:'Prédicteur numérique',positiveClass:'Niveau des cas (positif)',rocDirection:'Direction',directionAuto:'Automatique',casesHigher:'Les cas ont des valeurs plus élevées',casesLower:'Les cas ont des valeurs plus faibles',rocNeedsBinaryOutcome:'L’analyse ROC nécessite exactement deux niveaux de résultat observés.',rocNeedsPredictor:'Sélectionnez un résultat binaire et un prédicteur numérique.',falsePositiveRate:'1 − Spécificité',sensitivity:'Sensibilité',auc:'AUC',yScale:'Échelle Y',scaleLinear:'Linéaire',scaleLog:'Logarithmique',scaleSqrt:'Racine carrée',scaleSymlog:'Logarithmique symétrique',chartLogScalePositive:'L’échelle logarithmique de {axis} nécessite des valeurs supérieures à zéro.',groupBy:'Grouper par',none:'Aucun',downloadChart:'Télécharger SVG',chartHint:'Les graphiques se mettent à jour avec les données. Les lignes avec des valeurs manquantes sont omises.',chartNeedsNumericX:'Choisissez une variable numérique pour ce graphique.',chartNeedsX:'Choisissez une variable pour le diagramme en barres.',chartNeedsGroupAndY:'Choisissez une variable de groupe et une variable Y numérique.',chartNeedsTwoNumeric:'Choisissez deux variables numériques différentes.',columnSummary:'Résumé de colonne',calculating:'Calcul en cours…',unique:'Valeurs uniques',selectNumericSummary:'Sélectionnez une variable numérique pour afficher les statistiques descriptives',searchAnalyses:'Rechercher par nom ou question',noAnalysisMatches:'Aucune analyse correspondante.',categoryDescribe:'Décrire les données',categoryCompare:'Comparer les groupes',categoryRelationships:'Relations',categoryModels:'Prédiction et modèles',excelSheet:'Feuille Excel',importData:'Importer des données',exportCsv:'Exporter CSV',addRow:'Ajouter une ligne',addColumn:'Ajouter une variable',saveLocal:'Enregistrer localement',options:'Options d’analyse',output:'Résultats',dependent:'Variable dépendante',group:'Variable de groupe',variable:'Variable',variableName:'Nom de variable',deleteVariable:'Supprimer la variable',deleteVariableConfirm:'Supprimer cette variable ?',duplicateName:'Les noms de variables doivent être uniques.',reservedName:'Ce nom de variable est réservé.',datasetInvalid:'Le jeu de données contient des valeurs ou métadonnées invalides. Vérifiez les types, noms et identifiants de lignes.',method:'Méthode',run:'Exécuter l’analyse',copy:'Copier les résultats',ready:'Prêt à analyser',noResult:'Choisissez une analyse et ses variables.',sampleNotice:'Données de démonstration. N’entrez aucune donnée patient identifiable.',privacy:'Les données sont traitées dans ce navigateur et ne sont pas envoyées à un serveur.',inspector:'INSPECTEUR',selectedVariable:'Variable sélectionnée',type:'Type de données',role:'Niveau de mesure',label:'Libellé',continuous:'Continu',nominal:'Nominal',ordinal:'Ordinal',id:'Identifiant',numeric:'Numérique',integer:'Entier',factor:'Catégoriel',text:'Texte',missing:'Valeurs manquantes',noSelection:'Sélectionnez une variable dans la feuille.',n:'N',mean:'Moyenne',sd:'Écart-type',median:'Médiane',min:'Minimum',max:'Maximum',statistic:'Statistique',df:'Degrés de liberté',p:'Valeur p',noNumeric:'Sélectionnez une variable numérique.',needTwoGroups:'Cette analyse nécessite exactement deux groupes.',comingSoon:'Ce module est en cours de migration et n’est pas encore activé.',importError:'Impossible de lire ce fichier de données.',stale:'Les données ont changé — relancez cette analyse.',language:'Langue',menu:'Ouvrir la navigation',importPreview:'Aperçu des données importées',cancel:'Annuler',confirm:'Importer les données',invalidInteger:'Certaines valeurs ne sont pas des entiers.',invalidNumber:'Certaines valeurs ne sont pas numériques.'},
  'pt-BR':{...en,workspace:'ESPAÇO DE TRABALHO',project:'PROJETO',rows:'linhas',saved:'Salvo neste navegador',data:'Dados',variables:'Variáveis',analyses:'ANÁLISES',history:'HISTÓRICO',noHistory:'Ainda não há análises',staleShort:'desatualizado',download:'Baixar resultado',predictor:'Preditor',category:'Categoria',count:'Contagem',percent:'Percentual',oneWayAnova:'ANOVA de um fator',wilcoxonRankSum:'Teste de soma de postos de Wilcoxon',kruskalWallis:'Teste de Kruskal-Wallis',descriptives:'Descritiva',ttests:'Testes t',anova:'ANOVA',nonparametric:'Não paramétricos',correlation:'Correlação',regression:'Regressão',frequencies:'Frequências',dataTitle:'Planilha de dados',dataSubtitle:'Inspecione, edite e prepare os dados da pesquisa.',analysisTitle:'Área de análise',analysisSubtitle:'Configure a análise e examine resultados reproduzíveis.',summaryError:'Não foi possível calcular o resumo da coluna.',chartTitle:'Criar gráfico',chartType:'Tipo de gráfico',histogram:'Histograma',barChart:'Gráfico de barras',boxplot:'Boxplot',scatterplot:'Dispersão',lineChart:'Gráfico de linhas',densityPlot:'Densidade',ecdfPlot:'CDF empírica',qqPlot:'Gráfico Q–Q normal',density:'Densidade',cumulativeProbability:'Probabilidade acumulada',theoreticalQuantile:'Quantil teórico',chartNeedsTwoObservations:'São necessárias pelo menos duas observações numéricas não ausentes.',xAxis:'Variável X',yAxis:'Variável Y',xScale:'Escala X',showLinearFit:'Mostrar ajuste linear e faixa de confiança',allObservations:'Todas as observações',rocPlot:'Curva ROC',acfPlot:'Autocorrelação (ACF)',pacfPlot:'Autocorrelação parcial (PACF)',ccfPlot:'Correlação cruzada (CCF)',categorySurvival:'Tempo até o evento',survival:'Análise de sobrevivência',survivalNeedsTimeStatus:'Selecione variáveis numéricas de tempo e estado.',survivalStatusBinary:'A variável de estado deve conter apenas 0 (censurado) ou 1 (evento).',survivalTime:'Variável de tempo',survivalStatus:'Estado do evento (0/1)',survivalGroup:'Estratificar por',survivalFunction:'Transformação da curva',survivalProbability:'Probabilidade de sobrevivência',cumulativeIncidence:'Probabilidade acumulada do evento',cumulativeHazard:'Risco acumulado',cloglog:'Log-log complementar',survivalSummary:'Resumo do ajuste de sobrevivência',stratum:'Estrato',records:'Registros',events:'Eventos',medianLower:'IC inferior da mediana',medianUpper:'IC superior da mediana',restrictedMean:'Média restrita',survivalCurve:'Curva de sobrevivência de Kaplan–Meier',coxph:'Riscos proporcionais de Cox',coxPredictors:'Covariáveis',buildFormula:'Criar fórmula a partir das seleções',formula:'Fórmula do modelo',coxFormulaHint:'Use os aliases v1, v2… listados abaixo ao editar a fórmula diretamente.',formulaAliases:'Aliases de variáveis',ties:'Empates nos tempos dos eventos',confidenceLevel:'Nível de confiança',robustVariance:'Usar variância robusta (sanduíche)',coxFormulaRequired:'Insira uma fórmula do modelo de Cox.',coxConfLevelInvalid:'O nível de confiança deve estar entre 0 e 1.',hazardRatio:'Razão de riscos',lowerCI:'Limite inferior do IC de 95%',upperCI:'Limite superior do IC de 95%',coxForestPlot:'Gráfico de floresta das razões de risco de Cox',coxSummary:'Resumo do modelo de Cox',coefficient:'Coeficiente',coxNeedsPredictor:'Selecione pelo menos uma covariável para o modelo de Cox.',referenceLevel:'Referência',censorMarksHint:'As marcas + indicam observações censuradas.',riskTable:'Número sob risco',seriesX:'Primeira série numérica',seriesY:'Segunda série numérica',crossCorrelation:'Correlação cruzada',crossCovariance:'Covariância cruzada',ccfType:'Estatística CCF',lag:'Defasagem',seriesVariable:'Série numérica',lagMax:'Defasagem máxima',automatic:'Automático',acfType:'Estatística ACF',autocovariance:'Autocovariância',observationsUsed:'Observações utilizadas',missingFail:'Erro quando houver valores ausentes',missingPairwise:'Exclusão por pares',timeOrderHint:'A ordem atual das linhas da planilha é considerada a ordem temporal. Os valores ausentes seguem a política selecionada.',rocOutcome:'Desfecho binário',rocPredictor:'Preditor numérico',positiveClass:'Nível dos casos (positivo)',rocDirection:'Direção',directionAuto:'Automática',casesHigher:'Os casos têm valores maiores',casesLower:'Os casos têm valores menores',rocNeedsBinaryOutcome:'A análise ROC exige exatamente dois níveis de desfecho observados.',rocNeedsPredictor:'Selecione um desfecho binário e um preditor numérico.',falsePositiveRate:'1 − Especificidade',sensitivity:'Sensibilidade',auc:'AUC',yScale:'Escala Y',scaleLinear:'Linear',scaleLog:'Logarítmica',scaleSqrt:'Raiz quadrada',scaleSymlog:'Logarítmica simétrica',chartLogScalePositive:'A escala logarítmica de {axis} requer valores maiores que zero.',groupBy:'Agrupar por',none:'Nenhum',downloadChart:'Baixar SVG',chartHint:'Os gráficos são atualizados com os dados. Linhas com valores ausentes são omitidas.',chartNeedsNumericX:'Escolha uma variável numérica para este gráfico.',chartNeedsX:'Escolha uma variável para o gráfico de barras.',chartNeedsGroupAndY:'Escolha uma variável de grupo e uma variável Y numérica.',chartNeedsTwoNumeric:'Escolha duas variáveis numéricas diferentes.',columnSummary:'Resumo da coluna',calculating:'Calculando…',unique:'Valores únicos',selectNumericSummary:'Selecione uma variável numérica para ver as estatísticas descritivas',searchAnalyses:'Buscar por nome ou pergunta',noAnalysisMatches:'Nenhuma análise correspondente.',categoryDescribe:'Descrever dados',categoryCompare:'Comparar grupos',categoryRelationships:'Relações',categoryModels:'Previsão e modelos',excelSheet:'Planilha do Excel',importData:'Importar dados',exportCsv:'Exportar CSV',addRow:'Adicionar linha',addColumn:'Adicionar variável',saveLocal:'Salvar localmente',options:'Opções de análise',output:'Resultados',dependent:'Variável dependente',group:'Variável de grupo',variable:'Variável',variableName:'Nome da variável',deleteVariable:'Excluir variável',deleteVariableConfirm:'Excluir esta variável?',duplicateName:'Os nomes das variáveis devem ser exclusivos.',reservedName:'Este nome de variável é reservado.',datasetInvalid:'O conjunto de dados contém valores ou metadados inválidos. Verifique tipos, nomes e IDs das linhas.',method:'Método',run:'Executar análise',copy:'Copiar resultados',ready:'Pronto para analisar',noResult:'Escolha uma análise e selecione as variáveis.',sampleNotice:'Apenas dados de demonstração. Não insira informações identificáveis de pacientes.',privacy:'Os dados são processados neste navegador e não são enviados a um servidor.',inspector:'INSPETOR',selectedVariable:'Variável selecionada',type:'Tipo de dado',role:'Nível de medida',label:'Rótulo',continuous:'Contínua',nominal:'Nominal',ordinal:'Ordinal',id:'Identificador',numeric:'Numérica',integer:'Inteiro',factor:'Categórica',text:'Texto',missing:'Valores ausentes',noSelection:'Selecione uma variável na planilha.',n:'N',mean:'Média',sd:'Desvio-padrão',median:'Mediana',min:'Mínimo',max:'Máximo',statistic:'Estatística',df:'Graus de liberdade',p:'Valor p',noNumeric:'Selecione uma variável numérica.',needTwoGroups:'Esta análise requer exatamente dois grupos.',comingSoon:'Este módulo está sendo migrado e ainda não foi habilitado.',importError:'Não foi possível ler este arquivo de dados.',stale:'Os dados mudaram — execute a análise novamente.',language:'Idioma',menu:'Abrir navegação',importPreview:'Pré-visualizar dados importados',cancel:'Cancelar',confirm:'Importar dados',invalidInteger:'Há valores que não são inteiros.',invalidNumber:'Há valores que não são numéricos.'},
};

const apiNavigation = {
  en: { apiLab:'API Lab', apiLabSubtitle:'Explore the complete rStats.js API with guided inputs and direct function calls.' },
  ja: { apiLab:'API ワークベンチ', apiLabSubtitle:'GUI設定と関数呼び出しで、rStats.jsの公開APIを探索します。' },
  zh: { apiLab:'API 工作台', apiLabSubtitle:'通过图形设置和直接函数调用探索 rStats.js API。' },
  ko: { apiLab:'API 작업대', apiLabSubtitle:'GUI 설정과 직접 함수 호출로 rStats.js API를 탐색합니다.' },
  es: { apiLab:'Banco de trabajo API', apiLabSubtitle:'Explore la API de rStats.js con controles gráficos y llamadas directas.' },
  de: { apiLab:'API-Arbeitsbereich', apiLabSubtitle:'Erkunden Sie die rStats.js-API mit GUI-Eingaben und direkten Funktionsaufrufen.' },
  fr: { apiLab:'Espace de travail API', apiLabSubtitle:'Explorez l’API rStats.js avec des contrôles graphiques et des appels directs.' },
  'pt-BR': { apiLab:'Área de trabalho API', apiLabSubtitle:'Explore a API rStats.js com controles gráficos e chamadas diretas.' },
};
for (const [code, labels] of Object.entries(apiNavigation)) Object.assign(translations[code], labels);


const phDiagnosticsTranslations = {
  en: { phDiagnosticsTitle:'Proportional-hazards assumption', phDiagnosticsHint:'Scaled Schoenfeld residuals are plotted against transformed event time. The table reports the score test for each model term and the global test.', phDiagnosticsUnavailable:'Proportional-hazards diagnostics are unavailable:', phTransformedTime:'Transformed event time', phScaledSchoenfeld:'Scaled Schoenfeld residual', phResidualPlot:'Scaled Schoenfeld residual plot', term:'Term', chiSquare:'Chi-square', global:'Global', phDiagnosticsInterpretation:'A small p-value suggests evidence against the proportional-hazards assumption. Assess the residual pattern and clinical context; do not use the test alone.' },
  ja: { phDiagnosticsTitle:'比例ハザード性の診断', phDiagnosticsHint:'スケーリング済みSchoenfeld残差を変換イベント時刻に対して表示します。表には各モデル項および全体のスコア検定を示します。', phDiagnosticsUnavailable:'比例ハザード性の診断を実行できませんでした：', phTransformedTime:'変換イベント時刻', phScaledSchoenfeld:'スケーリング済みSchoenfeld残差', phResidualPlot:'Schoenfeld残差プロット', term:'項', chiSquare:'カイ二乗', global:'全体', phDiagnosticsInterpretation:'小さいp値は比例ハザード性に反する証拠を示唆します。残差パターンと臨床的背景を併せて評価し、この検定だけで判断しないでください。' },
  zh: { phDiagnosticsTitle:'比例风险假设诊断', phDiagnosticsHint:'显示缩放 Schoenfeld 残差与变换事件时间的关系。表格列出各模型项及全局得分检验。', phDiagnosticsUnavailable:'无法进行比例风险诊断：', phTransformedTime:'变换后的事件时间', phScaledSchoenfeld:'缩放 Schoenfeld 残差', phResidualPlot:'Schoenfeld 残差图', term:'模型项', chiSquare:'卡方', global:'全局', phDiagnosticsInterpretation:'较小的 p 值提示可能不符合比例风险假设。请结合残差模式和临床背景评估，不应仅凭此检验作出判断。' },
  ko: { phDiagnosticsTitle:'비례위험 가정 진단', phDiagnosticsHint:'스케일링된 Schoenfeld 잔차를 변환된 사건 시간에 대해 표시합니다. 표에는 각 모형 항과 전체 점수 검정이 포함됩니다.', phDiagnosticsUnavailable:'비례위험 진단을 수행할 수 없습니다:', phTransformedTime:'변환된 사건 시간', phScaledSchoenfeld:'스케일링된 Schoenfeld 잔차', phResidualPlot:'Schoenfeld 잔차 그림', term:'항', chiSquare:'카이제곱', global:'전체', phDiagnosticsInterpretation:'작은 p값은 비례위험 가정에 반하는 증거를 시사합니다. 잔차 패턴과 임상적 맥락을 함께 평가하고 이 검정만으로 판단하지 마십시오.' },
  es: { phDiagnosticsTitle:'Diagnóstico del supuesto de riesgos proporcionales', phDiagnosticsHint:'Los residuos de Schoenfeld escalados se representan frente al tiempo de evento transformado. La tabla muestra la prueba de puntuación por término y global.', phDiagnosticsUnavailable:'No se pudo realizar el diagnóstico de riesgos proporcionales:', phTransformedTime:'Tiempo de evento transformado', phScaledSchoenfeld:'Residuo de Schoenfeld escalado', phResidualPlot:'Gráfico de residuos de Schoenfeld', term:'Término', chiSquare:'Chi-cuadrado', global:'Global', phDiagnosticsInterpretation:'Un valor p pequeño sugiere evidencia contra el supuesto de riesgos proporcionales. Evalúe el patrón residual y el contexto clínico; no se base solo en esta prueba.' },
  de: { phDiagnosticsTitle:'Diagnose der Proportional-Hazards-Annahme', phDiagnosticsHint:'Skalierte Schoenfeld-Residuen werden gegen die transformierte Ereigniszeit aufgetragen. Die Tabelle zeigt den Score-Test je Modellterm und global.', phDiagnosticsUnavailable:'Die Diagnose der Proportional-Hazards-Annahme ist nicht verfügbar:', phTransformedTime:'Transformierte Ereigniszeit', phScaledSchoenfeld:'Skaliertes Schoenfeld-Residuum', phResidualPlot:'Schoenfeld-Residuenplot', term:'Term', chiSquare:'Chi-Quadrat', global:'Global', phDiagnosticsInterpretation:'Ein kleiner p-Wert deutet auf Evidenz gegen die Proportional-Hazards-Annahme hin. Bewerten Sie Residuenmuster und klinischen Kontext; verlassen Sie sich nicht allein auf diesen Test.' },
  fr: { phDiagnosticsTitle:'Diagnostic de l’hypothèse des risques proportionnels', phDiagnosticsHint:'Les résidus de Schoenfeld standardisés sont représentés selon le temps d’événement transformé. Le tableau présente le test du score par terme et global.', phDiagnosticsUnavailable:'Le diagnostic des risques proportionnels est indisponible :', phTransformedTime:'Temps d’événement transformé', phScaledSchoenfeld:'Résidu de Schoenfeld standardisé', phResidualPlot:'Graphique des résidus de Schoenfeld', term:'Terme', chiSquare:'Khi-deux', global:'Global', phDiagnosticsInterpretation:'Une petite valeur p suggère un écart à l’hypothèse des risques proportionnels. Examinez le profil des résidus et le contexte clinique ; ne vous fondez pas uniquement sur ce test.' },
  'pt-BR': { phDiagnosticsTitle:'Diagnóstico da suposição de riscos proporcionais', phDiagnosticsHint:'Os resíduos de Schoenfeld escalonados são exibidos em relação ao tempo de evento transformado. A tabela apresenta o teste de escore por termo e global.', phDiagnosticsUnavailable:'O diagnóstico de riscos proporcionais não está disponível:', phTransformedTime:'Tempo de evento transformado', phScaledSchoenfeld:'Resíduo de Schoenfeld escalonado', phResidualPlot:'Gráfico de resíduos de Schoenfeld', term:'Termo', chiSquare:'Qui-quadrado', global:'Global', phDiagnosticsInterpretation:'Um valor de p pequeno sugere evidência contra a suposição de riscos proporcionais. Avalie o padrão dos resíduos e o contexto clínico; não se baseie apenas neste teste.' },
};
for (const [code, labels] of Object.entries(phDiagnosticsTranslations)) Object.assign(translations[code], labels);


const glmTranslations = {
  en: { glm:'Generalized linear model', glmResponse:'Response variable', glmPredictors:'Predictor variables', glmFamily:'Family', glmLink:'Link function', glmBuildFormula:'Build formula from selections', glmFormulaHint:'Edit the formula directly if needed. Use the variable aliases shown below.', glmBinaryRequired:'Binomial responses in this guided workflow must contain only 0 and 1.', glmCountRequired:'Poisson responses must be non-negative integer counts.', glmPositiveRequired:'Gamma and inverse Gaussian responses must be strictly positive.', glmCoefficients:'Model coefficients', glmFitted:'Fitted values', glmWorkingResidual:'Working residuals', glmResidualPlot:'Working residuals vs fitted values', glmWorkingResidualHint:'Working residuals are returned by the fitted rStats.js GLM object; points with non-finite values are omitted.', estimate:'Estimate', stdError:'Std. error', deviance:'Residual deviance', nullDeviance:'Null deviance', dfResidual:'Residual df', aic:'AIC', iterations:'Iterations', converged:'Converged', yes:'Yes', no:'No', row:'Row' },
  ja: { glm:'一般化線形モデル', glmResponse:'目的変数', glmPredictors:'説明変数', glmFamily:'分布族', glmLink:'リンク関数', glmBuildFormula:'選択内容から式を作成', glmFormulaHint:'必要に応じて式を直接編集できます。下に表示される変数の別名を使用してください。', glmBinaryRequired:'このGUIでの二項分布の目的変数は0と1のみを含む必要があります。', glmCountRequired:'Poisson分布の目的変数は0以上の整数カウントである必要があります。', glmPositiveRequired:'Gamma分布および逆ガウス分布の目的変数は正の値である必要があります。', glmCoefficients:'モデル係数', glmFitted:'予測値', glmWorkingResidual:'作業残差', glmResidualPlot:'作業残差 vs 予測値', glmWorkingResidualHint:'rStats.jsのGLMモデルが返す作業残差を表示します。有限値でない点は除外されます。', estimate:'推定値', stdError:'標準誤差', deviance:'残差逸脱度', nullDeviance:'帰無モデルの逸脱度', dfResidual:'残差自由度', aic:'AIC', iterations:'反復回数', converged:'収束', yes:'はい', no:'いいえ', row:'行' },
  zh: { glm:'广义线性模型', glmResponse:'响应变量', glmPredictors:'预测变量', glmFamily:'分布族', glmLink:'连接函数', glmBuildFormula:'根据所选变量生成公式', glmFormulaHint:'如有需要可直接编辑公式。请使用下方显示的变量别名。', glmBinaryRequired:'此引导界面的二项响应变量只能包含 0 和 1。', glmCountRequired:'Poisson 响应变量必须为非负整数计数。', glmPositiveRequired:'Gamma 和逆高斯响应变量必须严格大于零。', glmCoefficients:'模型系数', glmFitted:'拟合值', glmWorkingResidual:'工作残差', glmResidualPlot:'工作残差与拟合值', glmWorkingResidualHint:'显示 rStats.js GLM 拟合对象返回的工作残差；非有限值会被省略。', estimate:'估计值', stdError:'标准误', deviance:'残差偏差', nullDeviance:'零模型偏差', dfResidual:'残差自由度', aic:'AIC', iterations:'迭代次数', converged:'已收敛', yes:'是', no:'否', row:'行' },
  ko: { glm:'일반화 선형 모형', glmResponse:'반응 변수', glmPredictors:'예측 변수', glmFamily:'분포족', glmLink:'연결 함수', glmBuildFormula:'선택 항목으로 수식 만들기', glmFormulaHint:'필요하면 수식을 직접 편집할 수 있습니다. 아래 변수 별칭을 사용하세요.', glmBinaryRequired:'이 안내 UI의 이항 반응 변수에는 0과 1만 포함되어야 합니다.', glmCountRequired:'포아송 반응 변수는 0 이상의 정수 계수여야 합니다.', glmPositiveRequired:'감마 및 역가우스 반응 변수는 반드시 양수여야 합니다.', glmCoefficients:'모형 계수', glmFitted:'적합값', glmWorkingResidual:'작업 잔차', glmResidualPlot:'작업 잔차 대 적합값', glmWorkingResidualHint:'rStats.js GLM 적합 객체가 반환한 작업 잔차를 표시하며 유한하지 않은 점은 제외됩니다.', estimate:'추정값', stdError:'표준오차', deviance:'잔차 이탈도', nullDeviance:'귀무 이탈도', dfResidual:'잔차 자유도', aic:'AIC', iterations:'반복 횟수', converged:'수렴', yes:'예', no:'아니요', row:'행' },
  es: { glm:'Modelo lineal generalizado', glmResponse:'Variable de respuesta', glmPredictors:'Variables predictoras', glmFamily:'Familia', glmLink:'Función de enlace', glmBuildFormula:'Crear fórmula a partir de las selecciones', glmFormulaHint:'Puede editar la fórmula directamente. Use los alias de variables que aparecen abajo.', glmBinaryRequired:'En este flujo guiado, la respuesta binomial solo puede contener 0 y 1.', glmCountRequired:'La respuesta Poisson debe contener recuentos enteros no negativos.', glmPositiveRequired:'Las respuestas Gamma e inversa gaussiana deben ser estrictamente positivas.', glmCoefficients:'Coeficientes del modelo', glmFitted:'Valores ajustados', glmWorkingResidual:'Residuos de trabajo', glmResidualPlot:'Residuos de trabajo frente a valores ajustados', glmWorkingResidualHint:'Se muestran los residuos de trabajo devueltos por el ajuste GLM de rStats.js; se omiten los puntos no finitos.', estimate:'Estimación', stdError:'Error estándar', deviance:'Desviancia residual', nullDeviance:'Desviancia nula', dfResidual:'gl residuales', aic:'AIC', iterations:'Iteraciones', converged:'Convergió', yes:'Sí', no:'No', row:'Fila' },
  de: { glm:'Verallgemeinertes lineares Modell', glmResponse:'Antwortvariable', glmPredictors:'Prädiktorvariablen', glmFamily:'Verteilungsfamilie', glmLink:'Linkfunktion', glmBuildFormula:'Formel aus Auswahl erstellen', glmFormulaHint:'Die Formel kann direkt bearbeitet werden. Verwenden Sie die unten angezeigten Variablen-Aliase.', glmBinaryRequired:'Binäre Antworten dürfen in diesem geführten Ablauf nur 0 und 1 enthalten.', glmCountRequired:'Poisson-Antworten müssen nichtnegative ganzzahlige Zählwerte sein.', glmPositiveRequired:'Gamma- und inverse-Gauß-Antworten müssen strikt positiv sein.', glmCoefficients:'Modellkoeffizienten', glmFitted:'Angepasste Werte', glmWorkingResidual:'Arbeitsresiduen', glmResidualPlot:'Arbeitsresiduen gegen angepasste Werte', glmWorkingResidualHint:'Angezeigt werden die vom rStats.js-GLM-Fit gelieferten Arbeitsresiduen; nicht endliche Punkte werden ausgelassen.', estimate:'Schätzwert', stdError:'Standardfehler', deviance:'Residuenabweichung', nullDeviance:'Nullabweichung', dfResidual:'Residuen-Freiheitsgrade', aic:'AIC', iterations:'Iterationen', converged:'Konvergiert', yes:'Ja', no:'Nein', row:'Zeile' },
  fr: { glm:'Modèle linéaire généralisé', glmResponse:'Variable réponse', glmPredictors:'Variables explicatives', glmFamily:'Famille', glmLink:'Fonction de lien', glmBuildFormula:'Construire la formule à partir des sélections', glmFormulaHint:'Modifiez directement la formule si nécessaire. Utilisez les alias affichés ci-dessous.', glmBinaryRequired:'Dans ce parcours guidé, la réponse binomiale doit contenir uniquement 0 et 1.', glmCountRequired:'La réponse de Poisson doit être un dénombrement entier non négatif.', glmPositiveRequired:'Les réponses Gamma et gaussienne inverse doivent être strictement positives.', glmCoefficients:'Coefficients du modèle', glmFitted:'Valeurs ajustées', glmWorkingResidual:'Résidus de travail', glmResidualPlot:'Résidus de travail selon les valeurs ajustées', glmWorkingResidualHint:'Affiche les résidus de travail renvoyés par l’ajustement GLM de rStats.js ; les points non finis sont omis.', estimate:'Estimation', stdError:'Erreur standard', deviance:'Déviance résiduelle', nullDeviance:'Déviance nulle', dfResidual:'ddl résiduels', aic:'AIC', iterations:'Itérations', converged:'Convergence', yes:'Oui', no:'Non', row:'Ligne' },
  'pt-BR': { glm:'Modelo linear generalizado', glmResponse:'Variável resposta', glmPredictors:'Variáveis preditoras', glmFamily:'Família', glmLink:'Função de ligação', glmBuildFormula:'Criar fórmula a partir das seleções', glmFormulaHint:'Edite a fórmula diretamente se necessário. Use os aliases de variáveis exibidos abaixo.', glmBinaryRequired:'Neste fluxo guiado, a resposta binomial deve conter somente 0 e 1.', glmCountRequired:'A resposta de Poisson deve conter contagens inteiras não negativas.', glmPositiveRequired:'As respostas Gamma e gaussiana inversa devem ser estritamente positivas.', glmCoefficients:'Coeficientes do modelo', glmFitted:'Valores ajustados', glmWorkingResidual:'Resíduos de trabalho', glmResidualPlot:'Resíduos de trabalho versus valores ajustados', glmWorkingResidualHint:'Exibe os resíduos de trabalho retornados pelo ajuste GLM do rStats.js; pontos não finitos são omitidos.', estimate:'Estimativa', stdError:'Erro padrão', deviance:'Desvio residual', nullDeviance:'Desvio nulo', dfResidual:'GL residual', aic:'AIC', iterations:'Iterações', converged:'Convergência', yes:'Sim', no:'Não', row:'Linha' },
};
for (const [code, labels] of Object.entries(glmTranslations)) Object.assign(translations[code], labels);


const glmFormulaRequiredTranslations = {
  en: { glmFormulaRequired:'Enter a generalized linear model formula.' },
  ja: { glmFormulaRequired:'一般化線形モデルの式を入力してください。' },
  zh: { glmFormulaRequired:'请输入广义线性模型公式。' },
  ko: { glmFormulaRequired:'일반화 선형 모형 수식을 입력하세요.' },
  es: { glmFormulaRequired:'Introduzca una fórmula de modelo lineal generalizado.' },
  de: { glmFormulaRequired:'Geben Sie eine Formel für das verallgemeinerte lineare Modell ein.' },
  fr: { glmFormulaRequired:'Saisissez une formule de modèle linéaire généralisé.' },
  'pt-BR': { glmFormulaRequired:'Insira uma fórmula de modelo linear generalizado.' },
};
for (const [code, labels] of Object.entries(glmFormulaRequiredTranslations)) Object.assign(translations[code], labels);


const metaTranslations = {
  en: { meta:'Meta-analysis', metaEffectVariable:'Effect estimate', metaSeVariable:'Standard error', metaStudyLabel:'Study label', metaTauMethod:'Between-study variance estimator', metaRandomCiMethod:'Random-effects confidence interval', metaConfidence:'Confidence level', metaExponentiate:'Exponentiate estimates (e.g. odds ratio / hazard ratio)', metaPredictionInterval:'Show prediction interval', metaLoadExample:'Load synthetic study example', metaMissingHint:'Rows missing an effect estimate or standard error are omitted together. For ratio measures, enter log-transformed effects and optionally exponentiate the forest plot.', metaNeedsTwoStudies:'At least two studies with finite effect estimates and standard errors are required.', metaNegativeSe:'Standard errors must be non-negative.', metaNoPositiveSe:'At least one study must have a standard error greater than zero.', metaPooledEstimates:'Pooled estimates', metaCommon:'Common-effect model', metaRandom:'Random-effects model', metaPrediction:'Prediction interval', metaEffectScale:'Effect estimate', metaRatioScale:'Exponentiated effect measure', metaForestPlot:'Forest plot', metaFunnelPlot:'Funnel plot', metaStandardError:'Standard error', metaFunnelHint:'The funnel plot remains on the original effect-estimate scale. Its vertical axis is standard error (smaller values at the top).', model:'Model', studies:'Studies', tauSquared:'Between-study variance (τ²)', iSquared:'I²', cochranQ:'Cochran’s Q', heterogeneityP:'Heterogeneity p-value', tauMethod:'τ² estimator', randomCiMethod:'Random-effects CI', study:'Study', weight:'Weight' },
  ja: { meta:'メタ解析', metaEffectVariable:'効果量', metaSeVariable:'標準誤差', metaStudyLabel:'研究名', metaTauMethod:'研究間分散の推定法', metaRandomCiMethod:'ランダム効果の信頼区間', metaConfidence:'信頼水準', metaExponentiate:'効果量を指数変換する（オッズ比・ハザード比など）', metaPredictionInterval:'予測区間を表示', metaLoadExample:'合成研究データを読み込む', metaMissingHint:'効果量または標準誤差が欠損した行はペアで除外します。比の指標では対数変換した効果量を入力し、必要に応じてフォレストプロットを指数変換してください。', metaNeedsTwoStudies:'有限の効果量と標準誤差を持つ研究が2件以上必要です。', metaNegativeSe:'標準誤差は0以上でなければなりません。', metaNoPositiveSe:'標準誤差が0より大きい研究が少なくとも1件必要です。', metaPooledEstimates:'統合推定値', metaCommon:'共通効果モデル', metaRandom:'ランダム効果モデル', metaPrediction:'予測区間', metaEffectScale:'効果量', metaRatioScale:'指数変換した効果指標', metaForestPlot:'フォレストプロット', metaFunnelPlot:'ファンネルプロット', metaStandardError:'標準誤差', metaFunnelHint:'ファンネルプロットは元の効果量スケールで表示します。縦軸は標準誤差で、上ほど小さい値です。', model:'モデル', studies:'研究数', tauSquared:'研究間分散（τ²）', iSquared:'I²', cochranQ:'CochranのQ', heterogeneityP:'異質性のp値', tauMethod:'τ²推定法', randomCiMethod:'ランダム効果CI', study:'研究', weight:'重み' },
  zh: { meta:'Meta 分析', metaEffectVariable:'效应量', metaSeVariable:'标准误', metaStudyLabel:'研究标签', metaTauMethod:'研究间方差估计方法', metaRandomCiMethod:'随机效应置信区间', metaConfidence:'置信水平', metaExponentiate:'对效应量取指数（例如 OR / HR）', metaPredictionInterval:'显示预测区间', metaLoadExample:'载入合成研究示例', metaMissingHint:'效应量或标准误缺失的行将成对剔除。比值指标应输入对数效应量，并可选择在森林图中取指数。', metaNeedsTwoStudies:'至少需要两项效应量和标准误均为有限值的研究。', metaNegativeSe:'标准误必须非负。', metaNoPositiveSe:'至少有一项研究的标准误必须大于零。', metaPooledEstimates:'合并估计', metaCommon:'共同效应模型', metaRandom:'随机效应模型', metaPrediction:'预测区间', metaEffectScale:'效应量', metaRatioScale:'指数转换后的效应指标', metaForestPlot:'森林图', metaFunnelPlot:'漏斗图', metaStandardError:'标准误', metaFunnelHint:'漏斗图保持原始效应量尺度；纵轴为标准误，较小值位于上方。', model:'模型', studies:'研究数', tauSquared:'研究间方差（τ²）', iSquared:'I²', cochranQ:'Cochran Q', heterogeneityP:'异质性 p 值', tauMethod:'τ² 估计方法', randomCiMethod:'随机效应置信区间', study:'研究', weight:'权重' },
  ko: { meta:'메타분석', metaEffectVariable:'효과 추정치', metaSeVariable:'표준오차', metaStudyLabel:'연구 레이블', metaTauMethod:'연구 간 분산 추정법', metaRandomCiMethod:'랜덤효과 신뢰구간', metaConfidence:'신뢰수준', metaExponentiate:'효과 추정치를 지수 변환(예: OR / HR)', metaPredictionInterval:'예측구간 표시', metaLoadExample:'합성 연구 예제 불러오기', metaMissingHint:'효과 추정치 또는 표준오차가 누락된 행은 함께 제외됩니다. 비율 지표는 로그 변환 효과를 입력하고 필요하면 포리스트 그림을 지수 변환하십시오.', metaNeedsTwoStudies:'유한한 효과 추정치와 표준오차를 가진 연구가 최소 2개 필요합니다.', metaNegativeSe:'표준오차는 음수가 될 수 없습니다.', metaNoPositiveSe:'표준오차가 0보다 큰 연구가 하나 이상 필요합니다.', metaPooledEstimates:'통합 추정치', metaCommon:'공통효과 모형', metaRandom:'랜덤효과 모형', metaPrediction:'예측구간', metaEffectScale:'효과 추정치', metaRatioScale:'지수 변환 효과 지표', metaForestPlot:'포리스트 그림', metaFunnelPlot:'퍼널 그림', metaStandardError:'표준오차', metaFunnelHint:'퍼널 그림은 원래 효과 추정치 척도를 유지합니다. 세로축은 표준오차이며 위쪽일수록 값이 작습니다.', model:'모형', studies:'연구 수', tauSquared:'연구 간 분산(τ²)', iSquared:'I²', cochranQ:'Cochran Q', heterogeneityP:'이질성 p값', tauMethod:'τ² 추정법', randomCiMethod:'랜덤효과 CI', study:'연구', weight:'가중치' },
  es: { meta:'Metaanálisis', metaEffectVariable:'Estimación del efecto', metaSeVariable:'Error estándar', metaStudyLabel:'Etiqueta del estudio', metaTauMethod:'Estimador de varianza entre estudios', metaRandomCiMethod:'Intervalo de confianza de efectos aleatorios', metaConfidence:'Nivel de confianza', metaExponentiate:'Exponentiar las estimaciones (p. ej., OR / HR)', metaPredictionInterval:'Mostrar intervalo de predicción', metaLoadExample:'Cargar ejemplo sintético de estudios', metaMissingHint:'Las filas sin estimación del efecto o error estándar se omiten conjuntamente. Para medidas de razón, introduzca efectos logarítmicos y, opcionalmente, exponentie el gráfico de bosque.', metaNeedsTwoStudies:'Se requieren al menos dos estudios con estimaciones y errores estándar finitos.', metaNegativeSe:'Los errores estándar deben ser no negativos.', metaNoPositiveSe:'Al menos un estudio debe tener un error estándar mayor que cero.', metaPooledEstimates:'Estimaciones combinadas', metaCommon:'Modelo de efecto común', metaRandom:'Modelo de efectos aleatorios', metaPrediction:'Intervalo de predicción', metaEffectScale:'Estimación del efecto', metaRatioScale:'Medida del efecto exponentiada', metaForestPlot:'Gráfico de bosque', metaFunnelPlot:'Gráfico de embudo', metaStandardError:'Error estándar', metaFunnelHint:'El gráfico de embudo conserva la escala original del efecto. El eje vertical es el error estándar (valores menores arriba).', model:'Modelo', studies:'Estudios', tauSquared:'Varianza entre estudios (τ²)', iSquared:'I²', cochranQ:'Q de Cochran', heterogeneityP:'Valor p de heterogeneidad', tauMethod:'Estimador de τ²', randomCiMethod:'IC de efectos aleatorios', study:'Estudio', weight:'Peso' },
  de: { meta:'Metaanalyse', metaEffectVariable:'Effektschätzer', metaSeVariable:'Standardfehler', metaStudyLabel:'Studienbezeichnung', metaTauMethod:'Schätzer der Zwischenstudienvarianz', metaRandomCiMethod:'Konfidenzintervall für zufällige Effekte', metaConfidence:'Konfidenzniveau', metaExponentiate:'Schätzer exponentieren (z. B. OR / HR)', metaPredictionInterval:'Prädiktionsintervall anzeigen', metaLoadExample:'Synthetisches Studienbeispiel laden', metaMissingHint:'Zeilen ohne Effektschätzer oder Standardfehler werden gemeinsam ausgelassen. Für Verhältniskennzahlen logarithmierte Effekte eingeben und den Forest-Plot bei Bedarf exponentieren.', metaNeedsTwoStudies:'Mindestens zwei Studien mit endlichen Effektschätzern und Standardfehlern sind erforderlich.', metaNegativeSe:'Standardfehler müssen nichtnegativ sein.', metaNoPositiveSe:'Mindestens eine Studie muss einen Standardfehler größer null haben.', metaPooledEstimates:'Gepoolte Schätzungen', metaCommon:'Modell mit gemeinsamem Effekt', metaRandom:'Modell mit zufälligen Effekten', metaPrediction:'Prädiktionsintervall', metaEffectScale:'Effektschätzer', metaRatioScale:'Exponentierte Effektgröße', metaForestPlot:'Forest-Plot', metaFunnelPlot:'Funnel-Plot', metaStandardError:'Standardfehler', metaFunnelHint:'Der Funnel-Plot bleibt auf der ursprünglichen Effektskala. Die vertikale Achse zeigt den Standardfehler (kleinere Werte oben).', model:'Modell', studies:'Studien', tauSquared:'Zwischenstudienvarianz (τ²)', iSquared:'I²', cochranQ:'Cochrans Q', heterogeneityP:'Heterogenitäts-p-Wert', tauMethod:'τ²-Schätzer', randomCiMethod:'KI für zufällige Effekte', study:'Studie', weight:'Gewicht' },
  fr: { meta:'Méta-analyse', metaEffectVariable:'Estimation de l’effet', metaSeVariable:'Erreur standard', metaStudyLabel:'Libellé de l’étude', metaTauMethod:'Estimateur de la variance inter-études', metaRandomCiMethod:'Intervalle de confiance à effets aléatoires', metaConfidence:'Niveau de confiance', metaExponentiate:'Exponentier les estimations (p. ex. OR / HR)', metaPredictionInterval:'Afficher l’intervalle de prédiction', metaLoadExample:'Charger un exemple synthétique d’études', metaMissingHint:'Les lignes sans estimation de l’effet ou erreur standard sont exclues ensemble. Pour les rapports, saisissez les effets logarithmiques et exponentiez éventuellement le forest plot.', metaNeedsTwoStudies:'Au moins deux études avec estimations et erreurs standards finies sont nécessaires.', metaNegativeSe:'Les erreurs standards doivent être positives ou nulles.', metaNoPositiveSe:'Au moins une étude doit avoir une erreur standard supérieure à zéro.', metaPooledEstimates:'Estimations combinées', metaCommon:'Modèle à effet commun', metaRandom:'Modèle à effets aléatoires', metaPrediction:'Intervalle de prédiction', metaEffectScale:'Estimation de l’effet', metaRatioScale:'Mesure d’effet exponentiée', metaForestPlot:'Forest plot', metaFunnelPlot:'Funnel plot', metaStandardError:'Erreur standard', metaFunnelHint:'Le funnel plot conserve l’échelle originale de l’effet. L’axe vertical représente l’erreur standard (valeurs plus faibles en haut).', model:'Modèle', studies:'Études', tauSquared:'Variance inter-études (τ²)', iSquared:'I²', cochranQ:'Q de Cochran', heterogeneityP:'Valeur p d’hétérogénéité', tauMethod:'Estimateur de τ²', randomCiMethod:'IC à effets aléatoires', study:'Étude', weight:'Poids' },
  'pt-BR': { meta:'Meta-análise', metaEffectVariable:'Estimativa do efeito', metaSeVariable:'Erro padrão', metaStudyLabel:'Identificação do estudo', metaTauMethod:'Estimador da variância entre estudos', metaRandomCiMethod:'Intervalo de confiança de efeitos aleatórios', metaConfidence:'Nível de confiança', metaExponentiate:'Exponentiar as estimativas (por exemplo, OR / HR)', metaPredictionInterval:'Exibir intervalo de predição', metaLoadExample:'Carregar exemplo sintético de estudos', metaMissingHint:'Linhas sem estimativa do efeito ou erro padrão são omitidas em conjunto. Para medidas de razão, informe efeitos em escala logarítmica e, opcionalmente, exponentie o forest plot.', metaNeedsTwoStudies:'São necessários pelo menos dois estudos com estimativas e erros padrão finitos.', metaNegativeSe:'Os erros padrão devem ser não negativos.', metaNoPositiveSe:'Pelo menos um estudo deve ter erro padrão maior que zero.', metaPooledEstimates:'Estimativas combinadas', metaCommon:'Modelo de efeito comum', metaRandom:'Modelo de efeitos aleatórios', metaPrediction:'Intervalo de predição', metaEffectScale:'Estimativa do efeito', metaRatioScale:'Medida de efeito exponentiada', metaForestPlot:'Gráfico de floresta', metaFunnelPlot:'Gráfico de funil', metaStandardError:'Erro padrão', metaFunnelHint:'O gráfico de funil permanece na escala original do efeito. O eixo vertical representa o erro padrão (valores menores no topo).', model:'Modelo', studies:'Estudos', tauSquared:'Variância entre estudos (τ²)', iSquared:'I²', cochranQ:'Q de Cochran', heterogeneityP:'Valor p de heterogeneidade', tauMethod:'Estimador de τ²', randomCiMethod:'IC de efeitos aleatórios', study:'Estudo', weight:'Peso' },
};
for (const [code, labels] of Object.entries(metaTranslations)) Object.assign(translations[code], labels);


const metaConfidenceInvalidTranslations = {
  en: { metaConfidenceInvalid:'The confidence level must be greater than 0 and less than 1.' },
  ja: { metaConfidenceInvalid:'信頼水準は0より大きく1未満で指定してください。' },
  zh: { metaConfidenceInvalid:'置信水平必须大于 0 且小于 1。' },
  ko: { metaConfidenceInvalid:'신뢰수준은 0보다 크고 1보다 작아야 합니다.' },
  es: { metaConfidenceInvalid:'El nivel de confianza debe ser mayor que 0 y menor que 1.' },
  de: { metaConfidenceInvalid:'Das Konfidenzniveau muss größer als 0 und kleiner als 1 sein.' },
  fr: { metaConfidenceInvalid:'Le niveau de confiance doit être supérieur à 0 et inférieur à 1.' },
  'pt-BR': { metaConfidenceInvalid:'O nível de confiança deve ser maior que 0 e menor que 1.' },
};
for (const [code, labels] of Object.entries(metaConfidenceInvalidTranslations)) Object.assign(translations[code], labels);


const metaTauCiTranslations = {
  en: { metaTauCiMethod:'Between-study variance interval method', tauSquaredCI:'τ² confidence interval' },
  ja: { metaTauCiMethod:'研究間分散の信頼区間法', tauSquaredCI:'τ²の信頼区間' },
  zh: { metaTauCiMethod:'研究间方差区间方法', tauSquaredCI:'τ² 置信区间' },
  ko: { metaTauCiMethod:'연구 간 분산 구간 방법', tauSquaredCI:'τ² 신뢰구간' },
  es: { metaTauCiMethod:'Método del intervalo de varianza entre estudios', tauSquaredCI:'Intervalo de confianza de τ²' },
  de: { metaTauCiMethod:'Intervallmethode der Zwischenstudienvarianz', tauSquaredCI:'τ²-Konfidenzintervall' },
  fr: { metaTauCiMethod:'Méthode de l’intervalle de variance inter-études', tauSquaredCI:'Intervalle de confiance de τ²' },
  'pt-BR': { metaTauCiMethod:'Método do intervalo da variância entre estudos', tauSquaredCI:'Intervalo de confiança de τ²' },
};
for (const [code, labels] of Object.entries(metaTauCiTranslations)) Object.assign(translations[code], labels);


const networkMetaTranslations = {
  en: { 'network-meta':'Network meta-analysis', networkTreatment1Variable:'Treatment 1', networkTreatment2Variable:'Treatment 2', networkStudyLabel:'Study label', networkReferenceGroup:'Reference treatment', networkConfidence:'Confidence level', networkExponentiate:'Exponentiate log effects (e.g. odds ratios / hazard ratios)', networkLoadExample:'Load synthetic treatment network', networkMissingHint:'Each row is a treatment contrast with an effect estimate and standard error. Contrasts from the same multi-arm study must share the same study label. Rows with missing effect or standard error are omitted.', networkNeedsTwoContrasts:'At least two valid treatment contrasts are required.', networkPositiveSe:'Standard errors must be strictly positive.', networkDifferentTreatments:'Each contrast must compare two different treatments.', networkNeedsThreeTreatments:'A network meta-analysis requires at least three treatments.', networkReferenceInvalid:'Choose a reference treatment present in the network.', networkGraph:'Treatment network graph', networkGraphHint:'Nodes represent treatments; edge thickness reflects the number of studies comparing the pair.', networkComparisons:'Network estimates versus the reference treatment', networkReference:'Reference treatment', versus:'versus', comparisons:'Contrasts', treatments:'Treatments', withinDesignQ:'Within-design heterogeneity Q', betweenDesignQ:'Between-design inconsistency Q' },
  ja: { 'network-meta':'ネットワークメタ解析', networkTreatment1Variable:'治療1', networkTreatment2Variable:'治療2', networkStudyLabel:'研究名', networkReferenceGroup:'基準治療', networkConfidence:'信頼水準', networkExponentiate:'対数効果量を指数変換する（オッズ比・ハザード比など）', networkLoadExample:'合成治療ネットワークを読み込む', networkMissingHint:'各行は治療間比較の効果量と標準誤差です。同じ多群試験の比較には同じ研究名を指定してください。効果量または標準誤差が欠損した行は除外します。', networkNeedsTwoContrasts:'有効な治療間比較が2件以上必要です。', networkPositiveSe:'標準誤差は正の値でなければなりません。', networkDifferentTreatments:'各比較では異なる2つの治療を指定してください。', networkNeedsThreeTreatments:'ネットワークメタ解析には3種類以上の治療が必要です。', networkReferenceInvalid:'ネットワークに含まれる基準治療を選択してください。', networkGraph:'治療ネットワーク図', networkGraphHint:'ノードは治療を表し、辺の太さはその2治療を比較した研究数を表します。', networkComparisons:'基準治療に対するネットワーク推定値', networkReference:'基準治療', versus:'対', comparisons:'比較数', treatments:'治療数', withinDesignQ:'デザイン内異質性Q', betweenDesignQ:'デザイン間不整合Q' },
  zh: { 'network-meta':'网络 Meta 分析', networkTreatment1Variable:'治疗 1', networkTreatment2Variable:'治疗 2', networkStudyLabel:'研究标签', networkReferenceGroup:'参照治疗', networkConfidence:'置信水平', networkExponentiate:'对数效应取指数（例如 OR / HR）', networkLoadExample:'载入合成治疗网络', networkMissingHint:'每行代表一项治疗对比及其效应量和标准误。同一多臂研究的对比必须使用相同研究标签。效应量或标准误缺失的行将被剔除。', networkNeedsTwoContrasts:'至少需要两个有效治疗对比。', networkPositiveSe:'标准误必须严格大于零。', networkDifferentTreatments:'每项对比必须涉及两种不同治疗。', networkNeedsThreeTreatments:'网络 Meta 分析至少需要三种治疗。', networkReferenceInvalid:'请选择网络中存在的参照治疗。', networkGraph:'治疗网络图', networkGraphHint:'节点代表治疗；边的粗细表示比较该治疗对的研究数量。', networkComparisons:'相对于参照治疗的网络估计', networkReference:'参照治疗', versus:'对比', comparisons:'对比数', treatments:'治疗数', withinDesignQ:'设计内异质性 Q', betweenDesignQ:'设计间不一致性 Q' },
  ko: { 'network-meta':'네트워크 메타분석', networkTreatment1Variable:'치료 1', networkTreatment2Variable:'치료 2', networkStudyLabel:'연구 레이블', networkReferenceGroup:'기준 치료', networkConfidence:'신뢰수준', networkExponentiate:'로그 효과를 지수 변환(예: OR / HR)', networkLoadExample:'합성 치료 네트워크 불러오기', networkMissingHint:'각 행은 효과 추정치와 표준오차가 있는 치료 간 비교입니다. 동일한 다군 연구의 비교에는 같은 연구 레이블을 사용해야 합니다. 효과 또는 표준오차가 누락된 행은 제외됩니다.', networkNeedsTwoContrasts:'유효한 치료 간 비교가 최소 2개 필요합니다.', networkPositiveSe:'표준오차는 반드시 양수여야 합니다.', networkDifferentTreatments:'각 비교는 서로 다른 두 치료를 포함해야 합니다.', networkNeedsThreeTreatments:'네트워크 메타분석에는 최소 세 가지 치료가 필요합니다.', networkReferenceInvalid:'네트워크에 포함된 기준 치료를 선택하세요.', networkGraph:'치료 네트워크 그래프', networkGraphHint:'노드는 치료를 나타내며, 간선의 굵기는 해당 치료 쌍을 비교한 연구 수를 나타냅니다.', networkComparisons:'기준 치료 대비 네트워크 추정치', networkReference:'기준 치료', versus:'대비', comparisons:'비교 수', treatments:'치료 수', withinDesignQ:'설계 내 이질성 Q', betweenDesignQ:'설계 간 불일치 Q' },
  es: { 'network-meta':'Metaanálisis en red', networkTreatment1Variable:'Tratamiento 1', networkTreatment2Variable:'Tratamiento 2', networkStudyLabel:'Etiqueta del estudio', networkReferenceGroup:'Tratamiento de referencia', networkConfidence:'Nivel de confianza', networkExponentiate:'Exponentiar efectos logarítmicos (p. ej., OR / HR)', networkLoadExample:'Cargar red sintética de tratamientos', networkMissingHint:'Cada fila representa una comparación de tratamientos con estimación del efecto y error estándar. Las comparaciones del mismo estudio multi-brazo deben compartir la etiqueta del estudio. Se omiten las filas con datos ausentes.', networkNeedsTwoContrasts:'Se requieren al menos dos comparaciones válidas.', networkPositiveSe:'Los errores estándar deben ser estrictamente positivos.', networkDifferentTreatments:'Cada comparación debe incluir dos tratamientos distintos.', networkNeedsThreeTreatments:'El metaanálisis en red requiere al menos tres tratamientos.', networkReferenceInvalid:'Elija un tratamiento de referencia presente en la red.', networkGraph:'Grafo de la red de tratamientos', networkGraphHint:'Los nodos representan tratamientos; el grosor de las aristas refleja el número de estudios que comparan cada par.', networkComparisons:'Estimaciones de la red frente al tratamiento de referencia', networkReference:'Tratamiento de referencia', versus:'frente a', comparisons:'Comparaciones', treatments:'Tratamientos', withinDesignQ:'Q de heterogeneidad dentro del diseño', betweenDesignQ:'Q de inconsistencia entre diseños' },
  de: { 'network-meta':'Netzwerk-Metaanalyse', networkTreatment1Variable:'Behandlung 1', networkTreatment2Variable:'Behandlung 2', networkStudyLabel:'Studienbezeichnung', networkReferenceGroup:'Referenzbehandlung', networkConfidence:'Konfidenzniveau', networkExponentiate:'Logarithmierte Effekte exponentieren (z. B. OR / HR)', networkLoadExample:'Synthetisches Behandlungsnetz laden', networkMissingHint:'Jede Zeile ist ein Behandlungsvergleich mit Effektschätzer und Standardfehler. Vergleiche derselben Mehrarmstudie müssen dieselbe Studienbezeichnung verwenden. Zeilen mit fehlenden Effekten oder Standardfehlern werden ausgelassen.', networkNeedsTwoContrasts:'Mindestens zwei gültige Behandlungsvergleiche sind erforderlich.', networkPositiveSe:'Standardfehler müssen strikt positiv sein.', networkDifferentTreatments:'Jeder Vergleich muss zwei verschiedene Behandlungen enthalten.', networkNeedsThreeTreatments:'Eine Netzwerk-Metaanalyse benötigt mindestens drei Behandlungen.', networkReferenceInvalid:'Wählen Sie eine im Netzwerk vorhandene Referenzbehandlung.', networkGraph:'Behandlungsnetzwerk', networkGraphHint:'Knoten stellen Behandlungen dar; die Kantendicke entspricht der Zahl der Studien, die das Paar vergleichen.', networkComparisons:'Netzwerkschätzungen gegenüber der Referenzbehandlung', networkReference:'Referenzbehandlung', versus:'gegenüber', comparisons:'Vergleiche', treatments:'Behandlungen', withinDesignQ:'Heterogenität innerhalb des Designs Q', betweenDesignQ:'Inkonsistenz zwischen Designs Q' },
  fr: { 'network-meta':'Méta-analyse en réseau', networkTreatment1Variable:'Traitement 1', networkTreatment2Variable:'Traitement 2', networkStudyLabel:'Libellé de l’étude', networkReferenceGroup:'Traitement de référence', networkConfidence:'Niveau de confiance', networkExponentiate:'Exponentier les effets logarithmiques (p. ex. OR / HR)', networkLoadExample:'Charger un réseau synthétique de traitements', networkMissingHint:'Chaque ligne représente une comparaison de traitements avec estimation de l’effet et erreur standard. Les comparaisons d’une même étude multi-bras doivent partager le même libellé. Les lignes avec données manquantes sont exclues.', networkNeedsTwoContrasts:'Au moins deux comparaisons valides sont nécessaires.', networkPositiveSe:'Les erreurs standards doivent être strictement positives.', networkDifferentTreatments:'Chaque comparaison doit inclure deux traitements différents.', networkNeedsThreeTreatments:'Une méta-analyse en réseau nécessite au moins trois traitements.', networkReferenceInvalid:'Choisissez un traitement de référence présent dans le réseau.', networkGraph:'Graphe du réseau de traitements', networkGraphHint:'Les nœuds représentent les traitements ; l’épaisseur des arêtes reflète le nombre d’études comparant chaque paire.', networkComparisons:'Estimations du réseau par rapport au traitement de référence', networkReference:'Traitement de référence', versus:'par rapport à', comparisons:'Comparaisons', treatments:'Traitements', withinDesignQ:'Q d’hétérogénéité intra-plan', betweenDesignQ:'Q d’incohérence inter-plans' },
  'pt-BR': { 'network-meta':'Meta-análise em rede', networkTreatment1Variable:'Tratamento 1', networkTreatment2Variable:'Tratamento 2', networkStudyLabel:'Identificação do estudo', networkReferenceGroup:'Tratamento de referência', networkConfidence:'Nível de confiança', networkExponentiate:'Exponentiar efeitos logarítmicos (por exemplo, OR / HR)', networkLoadExample:'Carregar rede sintética de tratamentos', networkMissingHint:'Cada linha representa uma comparação de tratamentos com estimativa de efeito e erro padrão. Comparações do mesmo estudo multi-braço devem compartilhar a identificação do estudo. Linhas com dados ausentes são omitidas.', networkNeedsTwoContrasts:'São necessárias pelo menos duas comparações válidas.', networkPositiveSe:'Os erros padrão devem ser estritamente positivos.', networkDifferentTreatments:'Cada comparação deve envolver dois tratamentos diferentes.', networkNeedsThreeTreatments:'Uma meta-análise em rede requer pelo menos três tratamentos.', networkReferenceInvalid:'Escolha um tratamento de referência presente na rede.', networkGraph:'Grafo da rede de tratamentos', networkGraphHint:'Os nós representam tratamentos; a espessura das arestas reflete o número de estudos que comparam cada par.', networkComparisons:'Estimativas da rede em relação ao tratamento de referência', networkReference:'Tratamento de referência', versus:'versus', comparisons:'Comparações', treatments:'Tratamentos', withinDesignQ:'Q de heterogeneidade dentro do desenho', betweenDesignQ:'Q de inconsistência entre desenhos' },
};
for (const [code, labels] of Object.entries(networkMetaTranslations)) Object.assign(translations[code], labels);


const networkMetaValidationTranslations = {
  en: { networkTreatmentMissing:'Every retained contrast must specify both treatments.', networkDisconnected:'The treatment network is disconnected; connect all treatments through study comparisons.' },
  ja: { networkTreatmentMissing:'解析に含める各比較では、2つの治療を指定してください。', networkDisconnected:'治療ネットワークが連結していません。研究間比較を通じてすべての治療を接続してください。' },
  zh: { networkTreatmentMissing:'每项纳入分析的对比都必须指定两种治疗。', networkDisconnected:'治疗网络不连通；请通过研究比较连接所有治疗。' },
  ko: { networkTreatmentMissing:'분석에 포함되는 각 비교에는 두 치료가 모두 지정되어야 합니다.', networkDisconnected:'치료 네트워크가 연결되어 있지 않습니다. 연구 비교를 통해 모든 치료를 연결하세요.' },
  es: { networkTreatmentMissing:'Cada comparación incluida debe especificar ambos tratamientos.', networkDisconnected:'La red de tratamientos no está conectada; conecte todos los tratamientos mediante comparaciones de estudios.' },
  de: { networkTreatmentMissing:'Für jeden berücksichtigten Vergleich müssen beide Behandlungen angegeben sein.', networkDisconnected:'Das Behandlungsnetz ist nicht zusammenhängend; verbinden Sie alle Behandlungen über Studienvergleiche.' },
  fr: { networkTreatmentMissing:'Chaque comparaison retenue doit préciser les deux traitements.', networkDisconnected:'Le réseau de traitements est déconnecté ; reliez tous les traitements par des comparaisons d’études.' },
  'pt-BR': { networkTreatmentMissing:'Cada comparação incluída deve especificar os dois tratamentos.', networkDisconnected:'A rede de tratamentos está desconectada; conecte todos os tratamentos por meio das comparações dos estudos.' },
};
for (const [code, labels] of Object.entries(networkMetaValidationTranslations)) Object.assign(translations[code], labels);


const networkStudyMissingTranslations = {
  en: { networkStudyMissing:'A study label is missing. Supply a label for every retained contrast, especially when a study has multiple arms.' },
  ja: { networkStudyMissing:'研究名が欠損しています。特に多群試験では、解析対象のすべての比較に研究名を入力してください。' },
  zh: { networkStudyMissing:'研究标签缺失。请为所有纳入的对比提供标签，尤其是多臂研究。' },
  ko: { networkStudyMissing:'연구 레이블이 누락되었습니다. 특히 다군 연구에서는 포함된 모든 비교에 연구 레이블을 입력하세요.' },
  es: { networkStudyMissing:'Falta una etiqueta de estudio. Proporcione una etiqueta para cada comparación incluida, especialmente en estudios multi-brazo.' },
  de: { networkStudyMissing:'Eine Studienbezeichnung fehlt. Geben Sie für jeden berücksichtigten Vergleich eine Bezeichnung an, insbesondere bei Mehrarmstudien.' },
  fr: { networkStudyMissing:'Un libellé d’étude est manquant. Fournissez un libellé pour chaque comparaison retenue, en particulier pour les études multi-bras.' },
  'pt-BR': { networkStudyMissing:'Falta a identificação de um estudo. Informe uma identificação para cada comparação incluída, especialmente em estudos multi-braço.' },
};
for (const [code, labels] of Object.entries(networkStudyMissingTranslations)) Object.assign(translations[code], labels);


const networkDiagnosticsTranslations = {
  en: {
    networkRankingTitle:'Treatment ranking (P-scores)', networkRankingHint:'Higher P-scores indicate a greater probability of being among the better treatments under the selected direction.', networkPScore:'P-score', networkRankingDirection:'Which effect direction is desirable?', networkLowerDesirable:'Lower effects are desirable', networkHigherDesirable:'Higher effects are desirable', networkSplitTitle:'Direct versus indirect evidence', networkSplitHint:'Node-splitting compares direct and indirect evidence. The p-value tests their difference; interpret it alongside the estimates and uncertainty.', networkDirect:'Direct', networkIndirect:'Indirect', networkDifference:'Difference (95% CI)', networkDirectProportion:'Direct evidence proportion', networkLeagueTitle:'League table (log-effect scale)', networkLeagueHint:'Lower triangle: network estimates; upper triangle: direct estimates. Values remain on the log-effect scale, irrespective of the exponentiation setting above.', networkLeagueRow:'Treatment', networkComparisonHeading:'Comparison', networkPValue:'p-value', networkRank:'Rank'
  },
  ja: {
    networkRankingTitle:'治療順位（P-score）', networkRankingHint:'P-scoreが高いほど、指定した効果の方向で良好な治療である確率が高いことを示します。', networkPScore:'P-score', networkRankingDirection:'望ましい効果の方向', networkLowerDesirable:'効果量が小さいほど望ましい', networkHigherDesirable:'効果量が大きいほど望ましい', networkSplitTitle:'直接エビデンスと間接エビデンスの比較', networkSplitHint:'Node-splittingで直接エビデンスと間接エビデンスを比較します。p値は両者の差を検定します。推定値と不確実性も併せて解釈してください。', networkDirect:'直接', networkIndirect:'間接', networkDifference:'差（95%信頼区間）', networkDirectProportion:'直接エビデンスの割合', networkLeagueTitle:'リーグテーブル（対数効果量）', networkLeagueHint:'下三角はネットワーク推定値、上三角は直接推定値です。上の指数変換設定にかかわらず、対数効果量で表示します。', networkLeagueRow:'治療', networkComparisonHeading:'比較', networkPValue:'p値', networkRank:'順位'
  },
  zh: {
    networkRankingTitle:'治疗排序（P-score）', networkRankingHint:'P-score 越高，表示在所选效应方向下该治疗属于较优治疗的概率越高。', networkPScore:'P-score', networkRankingDirection:'哪种效应方向更理想？', networkLowerDesirable:'效应值越低越理想', networkHigherDesirable:'效应值越高越理想', networkSplitTitle:'直接证据与间接证据', networkSplitHint:'节点分裂比较直接证据和间接证据。p 值检验两者差异；请结合估计值和不确定性解读。', networkDirect:'直接', networkIndirect:'间接', networkDifference:'差异（95% CI）', networkDirectProportion:'直接证据比例', networkLeagueTitle:'联赛表（对数效应尺度）', networkLeagueHint:'下三角为网络估计值，上三角为直接估计值。无论上方指数转换设置如何，均显示对数效应值。', networkLeagueRow:'治疗', networkComparisonHeading:'比较', networkPValue:'p 值', networkRank:'排名'
  },
  ko: {
    networkRankingTitle:'치료 순위(P-score)', networkRankingHint:'P-score가 높을수록 선택한 효과 방향에서 더 나은 치료일 가능성이 높습니다.', networkPScore:'P-score', networkRankingDirection:'어떤 효과 방향이 바람직합니까?', networkLowerDesirable:'효과값이 낮을수록 바람직함', networkHigherDesirable:'효과값이 높을수록 바람직함', networkSplitTitle:'직접 근거와 간접 근거 비교', networkSplitHint:'노드 분할은 직접 근거와 간접 근거를 비교합니다. p값은 두 추정치의 차이를 검정하며, 추정치와 불확실성도 함께 해석하세요.', networkDirect:'직접', networkIndirect:'간접', networkDifference:'차이(95% CI)', networkDirectProportion:'직접 근거 비율', networkLeagueTitle:'리그 테이블(로그 효과 척도)', networkLeagueHint:'아래쪽 삼각형은 네트워크 추정치, 위쪽 삼각형은 직접 추정치입니다. 위의 지수 변환 설정과 관계없이 로그 효과 척도로 표시합니다.', networkLeagueRow:'치료', networkComparisonHeading:'비교', networkPValue:'p값', networkRank:'순위'
  },
  es: {
    networkRankingTitle:'Clasificación de tratamientos (P-scores)', networkRankingHint:'Un P-score mayor indica una mayor probabilidad de que el tratamiento esté entre los mejores según la dirección elegida.', networkPScore:'P-score', networkRankingDirection:'¿Qué dirección del efecto es deseable?', networkLowerDesirable:'Se prefieren efectos menores', networkHigherDesirable:'Se prefieren efectos mayores', networkSplitTitle:'Evidencia directa e indirecta', networkSplitHint:'El análisis de división de nodos compara la evidencia directa e indirecta. El valor p contrasta su diferencia; interprete también las estimaciones y su incertidumbre.', networkDirect:'Directa', networkIndirect:'Indirecta', networkDifference:'Diferencia (IC del 95%)', networkDirectProportion:'Proporción de evidencia directa', networkLeagueTitle:'Tabla de comparaciones (escala logarítmica)', networkLeagueHint:'Triángulo inferior: estimaciones de la red; superior: estimaciones directas. Se muestran en escala logarítmica independientemente de la transformación exponencial.', networkLeagueRow:'Tratamiento', networkComparisonHeading:'Comparación', networkPValue:'valor p', networkRank:'Rango'
  },
  de: {
    networkRankingTitle:'Behandlungsrangfolge (P-Scores)', networkRankingHint:'Höhere P-Scores bedeuten eine höhere Wahrscheinlichkeit, dass eine Behandlung gemäß der gewählten Effektrichtung zu den besseren gehört.', networkPScore:'P-Score', networkRankingDirection:'Welche Effektrichtung ist erwünscht?', networkLowerDesirable:'Niedrigere Effekte sind erwünscht', networkHigherDesirable:'Höhere Effekte sind erwünscht', networkSplitTitle:'Direkte und indirekte Evidenz', networkSplitHint:'Node-Splitting vergleicht direkte und indirekte Evidenz. Der p-Wert prüft deren Differenz; Schätzwerte und Unsicherheit sind ebenfalls zu berücksichtigen.', networkDirect:'Direkt', networkIndirect:'Indirekt', networkDifference:'Differenz (95%-KI)', networkDirectProportion:'Anteil direkter Evidenz', networkLeagueTitle:'Vergleichstabelle (Log-Effekt-Skala)', networkLeagueHint:'Unteres Dreieck: Netzwerkschätzungen; oberes Dreieck: direkte Schätzungen. Die Werte bleiben unabhängig von der Exponentierung auf der Log-Effekt-Skala.', networkLeagueRow:'Behandlung', networkComparisonHeading:'Vergleich', networkPValue:'p-Wert', networkRank:'Rang'
  },
  fr: {
    networkRankingTitle:'Classement des traitements (P-scores)', networkRankingHint:'Un P-score élevé indique une probabilité plus grande que le traitement soit parmi les meilleurs selon la direction choisie.', networkPScore:'P-score', networkRankingDirection:'Quelle direction de l’effet est souhaitable ?', networkLowerDesirable:'Les effets plus faibles sont préférables', networkHigherDesirable:'Les effets plus élevés sont préférables', networkSplitTitle:'Données directes et indirectes', networkSplitHint:'Le node-splitting compare les données directes et indirectes. La valeur p teste leur différence ; interprétez-la avec les estimations et leur incertitude.', networkDirect:'Direct', networkIndirect:'Indirect', networkDifference:'Différence (IC à 95 %)', networkDirectProportion:'Proportion de données directes', networkLeagueTitle:'Tableau des comparaisons (échelle logarithmique)', networkLeagueHint:'Triangle inférieur : estimations du réseau ; triangle supérieur : estimations directes. Les valeurs restent sur l’échelle logarithmique, quel que soit le réglage d’exponentiation.', networkLeagueRow:'Traitement', networkComparisonHeading:'Comparaison', networkPValue:'valeur p', networkRank:'Rang'
  },
  'pt-BR': {
    networkRankingTitle:'Classificação dos tratamentos (P-scores)', networkRankingHint:'P-scores maiores indicam maior probabilidade de o tratamento estar entre os melhores na direção de efeito selecionada.', networkPScore:'P-score', networkRankingDirection:'Qual direção do efeito é desejável?', networkLowerDesirable:'Efeitos menores são desejáveis', networkHigherDesirable:'Efeitos maiores são desejáveis', networkSplitTitle:'Evidências diretas e indiretas', networkSplitHint:'A divisão de nós compara evidências diretas e indiretas. O valor p testa a diferença entre elas; interprete também as estimativas e a incerteza.', networkDirect:'Direta', networkIndirect:'Indireta', networkDifference:'Diferença (IC de 95%)', networkDirectProportion:'Proporção de evidência direta', networkLeagueTitle:'Tabela de comparações (escala logarítmica)', networkLeagueHint:'Triângulo inferior: estimativas da rede; superior: estimativas diretas. Os valores permanecem na escala logarítmica, independentemente da exponenciação.', networkLeagueRow:'Tratamento', networkComparisonHeading:'Comparação', networkPValue:'valor p', networkRank:'Classificação'
  },
};
for (const [code, labels] of Object.entries(networkDiagnosticsTranslations)) Object.assign(translations[code], labels);


const metaRegressionTranslations = {
  en: {
    'meta-regression':'Meta-regression', metaRegressionCoefficients:'Moderator model coefficients', metaRegressionModerator:'Study-level moderator', metaRegressionDiagnostics:'Residual heterogeneity and moderator test', metaResidualHeterogeneity:'Residual heterogeneity', metaModeratorTest:'Omnibus moderator test', metaR2:'Heterogeneity explained (R²)', metaRegressionR2Hint:'R² is the percentage of the between-study heterogeneity accounted for by the moderator; it is not the proportion of outcome variance explained in individual patients.', metaRegressionHint:'Fits a random-effects meta-regression with one continuous study-level moderator. Studies missing the effect, standard error, or moderator are omitted together. Categorical and multiple moderators are available in the API Workbench.', metaRegressionLoadExample:'Load synthetic meta-regression example', metaRegExponentiate:'Exponentiate coefficients and confidence intervals (for log ratio effects)', metaRegressionNumericRequired:'Choose distinct numeric effect, standard-error, and moderator variables.', metaRegressionNeedsThreeStudies:'At least three complete studies are required to estimate a moderator and residual heterogeneity.', metaRegressionPositiveSe:'Every included study must have a strictly positive standard error.', metaRegressionModeratorVaries:'The moderator must contain at least two distinct values.', intercept:'Intercept', term:'Term', estimate:'Estimate', standardError:'SE', zStatistic:'z', lowerCI:'Lower 95% CI', upperCI:'Upper 95% CI', p:'p'
  },
  ja: {
    'meta-regression':'メタ回帰', metaRegressionCoefficients:'回帰係数', metaRegressionModerator:'研究レベルのモデレーター', metaRegressionDiagnostics:'残差異質性とモデレーター検定', metaResidualHeterogeneity:'残差異質性', metaModeratorTest:'モデレーターの包括検定', metaR2:'異質性の説明率（R²）', metaRegressionR2Hint:'R²はモデレーターによって説明される研究間異質性の割合です。個々の患者のアウトカム分散の説明率ではありません。', metaRegressionHint:'研究レベルの連続変数を1つ用いたランダム効果メタ回帰です。効果量・標準誤差・モデレーターのいずれかが欠損した研究はまとめて除外します。カテゴリ変数や複数のモデレーターはAPIワークベンチで指定できます。', metaRegressionLoadExample:'合成メタ回帰データを読み込む', metaRegExponentiate:'係数と信頼区間を指数変換する（対数比効果量の場合）', metaRegressionNumericRequired:'効果量、標準誤差、モデレーターに、それぞれ異なる数値変数を選択してください。', metaRegressionNeedsThreeStudies:'モデレーターと残差異質性を推定するには、欠損のない研究が3件以上必要です。', metaRegressionPositiveSe:'解析に含める研究の標準誤差はすべて正の値でなければなりません。', metaRegressionModeratorVaries:'モデレーターには少なくとも2種類の異なる値が必要です。', intercept:'切片', term:'項', estimate:'推定値', standardError:'標準誤差', zStatistic:'z値', lowerCI:'95%信頼区間下限', upperCI:'95%信頼区間上限', p:'p値'
  },
  zh: {
    'meta-regression':'Meta 回归', metaRegressionCoefficients:'调节变量模型系数', metaRegressionModerator:'研究层面调节变量', metaRegressionDiagnostics:'残余异质性与调节变量检验', metaResidualHeterogeneity:'残余异质性', metaModeratorTest:'调节变量总体检验', metaR2:'异质性解释比例（R²）', metaRegressionR2Hint:'R² 表示调节变量解释的研究间异质性比例，并非个体患者结局方差的解释比例。', metaRegressionHint:'使用一个连续研究层面调节变量拟合随机效应 Meta 回归。效应量、标准误或调节变量缺失的研究将同时剔除。分类变量和多个调节变量可在 API 工作台中指定。', metaRegressionLoadExample:'载入合成 Meta 回归示例', metaRegExponentiate:'对系数和置信区间取指数（适用于对数比值效应）', metaRegressionNumericRequired:'请选择互不相同的数值效应量、标准误和调节变量。', metaRegressionNeedsThreeStudies:'估计调节变量和残余异质性至少需要三个完整研究。', metaRegressionPositiveSe:'每项纳入研究的标准误必须严格大于零。', metaRegressionModeratorVaries:'调节变量至少需要两个不同取值。', intercept:'截距', term:'项', estimate:'估计值', standardError:'标准误', zStatistic:'z 值', lowerCI:'95% CI 下限', upperCI:'95% CI 上限', p:'p 值'
  },
  ko: {
    'meta-regression':'메타 회귀', metaRegressionCoefficients:'조절변수 모형 계수', metaRegressionModerator:'연구 수준 조절변수', metaRegressionDiagnostics:'잔차 이질성과 조절변수 검정', metaResidualHeterogeneity:'잔차 이질성', metaModeratorTest:'조절변수 전체 검정', metaR2:'설명된 이질성 비율(R²)', metaRegressionR2Hint:'R²는 조절변수가 설명하는 연구 간 이질성의 비율이며, 개별 환자의 결과 분산 설명률이 아닙니다.', metaRegressionHint:'하나의 연속형 연구 수준 조절변수를 사용한 무작위효과 메타 회귀입니다. 효과, 표준오차 또는 조절변수가 누락된 연구는 함께 제외됩니다. 범주형 및 다중 조절변수는 API 워크벤치에서 지정할 수 있습니다.', metaRegressionLoadExample:'합성 메타 회귀 예제 불러오기', metaRegExponentiate:'계수와 신뢰구간을 지수 변환(로그 비율 효과량인 경우)', metaRegressionNumericRequired:'서로 다른 숫자형 효과량, 표준오차 및 조절변수를 선택하세요.', metaRegressionNeedsThreeStudies:'조절변수와 잔차 이질성을 추정하려면 완전한 연구가 최소 3개 필요합니다.', metaRegressionPositiveSe:'포함되는 모든 연구의 표준오차는 양수여야 합니다.', metaRegressionModeratorVaries:'조절변수에는 서로 다른 값이 최소 두 개 있어야 합니다.', intercept:'절편', term:'항', estimate:'추정값', standardError:'표준오차', zStatistic:'z 통계량', lowerCI:'95% CI 하한', upperCI:'95% CI 상한', p:'p값'
  },
  es: {
    'meta-regression':'Metarregresión', metaRegressionCoefficients:'Coeficientes del modelo de moderadores', metaRegressionModerator:'Moderador a nivel de estudio', metaRegressionDiagnostics:'Heterogeneidad residual y prueba del moderador', metaResidualHeterogeneity:'Heterogeneidad residual', metaModeratorTest:'Prueba global del moderador', metaR2:'Heterogeneidad explicada (R²)', metaRegressionR2Hint:'R² es el porcentaje de heterogeneidad entre estudios explicado por el moderador; no es la proporción de varianza del resultado explicada en pacientes individuales.', metaRegressionHint:'Ajusta una metarregresión de efectos aleatorios con un moderador continuo a nivel de estudio. Se excluyen conjuntamente los estudios sin efecto, error estándar o moderador. Los moderadores categóricos y múltiples están disponibles en el banco de trabajo de API.', metaRegressionLoadExample:'Cargar ejemplo sintético de metarregresión', metaRegExponentiate:'Exponentiar coeficientes e intervalos (para efectos logarítmicos de razón)', metaRegressionNumericRequired:'Seleccione variables numéricas distintas para efecto, error estándar y moderador.', metaRegressionNeedsThreeStudies:'Se necesitan al menos tres estudios completos para estimar el moderador y la heterogeneidad residual.', metaRegressionPositiveSe:'Todos los estudios incluidos deben tener un error estándar estrictamente positivo.', metaRegressionModeratorVaries:'El moderador debe contener al menos dos valores distintos.', intercept:'Intercepto', term:'Término', estimate:'Estimación', standardError:'Error estándar', zStatistic:'z', lowerCI:'Límite inferior IC 95%', upperCI:'Límite superior IC 95%', p:'p'
  },
  de: {
    'meta-regression':'Meta-Regression', metaRegressionCoefficients:'Koeffizienten des Moderatormodells', metaRegressionModerator:'Moderator auf Studienebene', metaRegressionDiagnostics:'Residuale Heterogenität und Moderatortest', metaResidualHeterogeneity:'Residuale Heterogenität', metaModeratorTest:'Omnibus-Test des Moderators', metaR2:'Erklärte Heterogenität (R²)', metaRegressionR2Hint:'R² ist der Anteil der Heterogenität zwischen Studien, der durch den Moderator erklärt wird; es ist nicht der erklärte Anteil der Ergebnisvarianz einzelner Patienten.', metaRegressionHint:'Schätzt eine Random-Effects-Meta-Regression mit einem stetigen Moderator auf Studienebene. Studien mit fehlendem Effekt, Standardfehler oder Moderator werden gemeinsam ausgeschlossen. Kategoriale und mehrere Moderatoren sind im API-Workbench verfügbar.', metaRegressionLoadExample:'Synthetisches Meta-Regressionsbeispiel laden', metaRegExponentiate:'Koeffizienten und Konfidenzintervalle exponentieren (bei logarithmierten Verhältnis-Effekten)', metaRegressionNumericRequired:'Wählen Sie unterschiedliche numerische Variablen für Effekt, Standardfehler und Moderator.', metaRegressionNeedsThreeStudies:'Mindestens drei vollständige Studien sind erforderlich, um Moderator und residuelle Heterogenität zu schätzen.', metaRegressionPositiveSe:'Jede eingeschlossene Studie muss einen strikt positiven Standardfehler haben.', metaRegressionModeratorVaries:'Der Moderator muss mindestens zwei unterschiedliche Werte enthalten.', intercept:'Achsenabschnitt', term:'Term', estimate:'Schätzer', standardError:'Standardfehler', zStatistic:'z', lowerCI:'Untere 95%-KI', upperCI:'Obere 95%-KI', p:'p'
  },
  fr: {
    'meta-regression':'Méta-régression', metaRegressionCoefficients:'Coefficients du modèle avec modérateur', metaRegressionModerator:'Modérateur au niveau de l’étude', metaRegressionDiagnostics:'Hétérogénéité résiduelle et test du modérateur', metaResidualHeterogeneity:'Hétérogénéité résiduelle', metaModeratorTest:'Test global du modérateur', metaR2:'Hétérogénéité expliquée (R²)', metaRegressionR2Hint:'R² est le pourcentage d’hétérogénéité entre études expliqué par le modérateur ; ce n’est pas la proportion de variance des résultats expliquée chez les patients individuels.', metaRegressionHint:'Ajuste une méta-régression à effets aléatoires avec un modérateur continu au niveau de l’étude. Les études sans effet, erreur standard ou modérateur sont exclues ensemble. Les modérateurs catégoriels et multiples sont disponibles dans le banc d’API.', metaRegressionLoadExample:'Charger un exemple synthétique de méta-régression', metaRegExponentiate:'Exponentier les coefficients et intervalles (pour les effets logarithmiques de rapport)', metaRegressionNumericRequired:'Sélectionnez des variables numériques distinctes pour l’effet, l’erreur standard et le modérateur.', metaRegressionNeedsThreeStudies:'Au moins trois études complètes sont nécessaires pour estimer le modérateur et l’hétérogénéité résiduelle.', metaRegressionPositiveSe:'Chaque étude incluse doit avoir une erreur standard strictement positive.', metaRegressionModeratorVaries:'Le modérateur doit comporter au moins deux valeurs distinctes.', intercept:'Constante', term:'Terme', estimate:'Estimation', standardError:'Erreur standard', zStatistic:'z', lowerCI:'Borne inférieure IC 95 %', upperCI:'Borne supérieure IC 95 %', p:'p'
  },
  'pt-BR': {
    'meta-regression':'Meta-regressão', metaRegressionCoefficients:'Coeficientes do modelo de moderadores', metaRegressionModerator:'Moderador no nível do estudo', metaRegressionDiagnostics:'Heterogeneidade residual e teste do moderador', metaResidualHeterogeneity:'Heterogeneidade residual', metaModeratorTest:'Teste global do moderador', metaR2:'Heterogeneidade explicada (R²)', metaRegressionR2Hint:'R² é a porcentagem da heterogeneidade entre estudos explicada pelo moderador; não é a proporção da variância do desfecho explicada em pacientes individuais.', metaRegressionHint:'Ajusta uma meta-regressão de efeitos aleatórios com um moderador contínuo no nível do estudo. Estudos sem efeito, erro padrão ou moderador são excluídos em conjunto. Moderadores categóricos e múltiplos estão disponíveis no Workbench da API.', metaRegressionLoadExample:'Carregar exemplo sintético de meta-regressão', metaRegExponentiate:'Exponentiar coeficientes e intervalos (para efeitos logarítmicos de razão)', metaRegressionNumericRequired:'Selecione variáveis numéricas distintas para efeito, erro padrão e moderador.', metaRegressionNeedsThreeStudies:'São necessários pelo menos três estudos completos para estimar o moderador e a heterogeneidade residual.', metaRegressionPositiveSe:'Cada estudo incluído deve ter erro padrão estritamente positivo.', metaRegressionModeratorVaries:'O moderador deve conter pelo menos dois valores distintos.', intercept:'Intercepto', term:'Termo', estimate:'Estimativa', standardError:'Erro padrão', zStatistic:'z', lowerCI:'Limite inferior IC 95%', upperCI:'Limite superior IC 95%', p:'p'
  },
};
for (const [code, labels] of Object.entries(metaRegressionTranslations)) Object.assign(translations[code], labels);


const metaSubgroupTranslations = {
  en: {
    'meta-subgroup':'Subgroup meta-analysis', metaSubgroupEstimates:'Pooled estimates by subgroup', metaSubgroupVariable:'Subgroup variable', subgroup:'Subgroup', metaSubgroupBetweenTitle:'Between-subgroup and within-subgroup tests', metaBetweenSubgroupCommon:'Between-subgroup Q (common effect)', metaBetweenSubgroupRandom:'Between-subgroup Q (random effects)', metaWithinSubgroupQ:'Within-subgroup Q', metaSubgroupInterpretation:'Subgroup differences are observational and do not establish causal effect modification. Interpret them with the subgroup definitions, study quality, and uncertainty.', metaSubgroupHint:'Fits a separate pooled model in each subgroup. Rows missing the effect, standard error, or subgroup are omitted together. Each subgroup should represent a study-level category.', metaSubgroupLoadExample:'Load synthetic subgroup example', metaSubgroupTauCommon:'Assume a common between-study variance across subgroups', metaSubgroupVariablesRequired:'Choose numeric effect and standard-error variables and a distinct categorical subgroup variable.', metaSubgroupNeedsTwoGroups:'At least two non-empty subgroups are required.', standardError:'SE'
  },
  ja: {
    'meta-subgroup':'サブグループメタ解析', metaSubgroupEstimates:'サブグループ別の統合推定値', metaSubgroupVariable:'サブグループ変数', subgroup:'サブグループ', metaSubgroupBetweenTitle:'サブグループ間・サブグループ内の検定', metaBetweenSubgroupCommon:'サブグループ間Q（共通効果）', metaBetweenSubgroupRandom:'サブグループ間Q（ランダム効果）', metaWithinSubgroupQ:'サブグループ内Q', metaSubgroupInterpretation:'サブグループ間の差は観察的な関連であり、因果的な効果修飾を証明するものではありません。分類の定義、研究の質、不確実性と併せて解釈してください。', metaSubgroupHint:'各サブグループで個別に統合モデルを推定します。効果量・標準誤差・サブグループのいずれかが欠損した研究はまとめて除外します。', metaSubgroupLoadExample:'合成サブグループデータを読み込む', metaSubgroupTauCommon:'サブグループ間で研究間分散を共通と仮定する', metaSubgroupVariablesRequired:'数値の効果量・標準誤差と、それらとは異なるカテゴリ型サブグループ変数を選択してください。', metaSubgroupNeedsTwoGroups:'空でないサブグループが2つ以上必要です。', standardError:'標準誤差'
  },
  zh: {
    'meta-subgroup':'亚组 Meta 分析', metaSubgroupEstimates:'各亚组的合并估计', metaSubgroupVariable:'亚组变量', subgroup:'亚组', metaSubgroupBetweenTitle:'亚组间与亚组内检验', metaBetweenSubgroupCommon:'亚组间 Q（共同效应）', metaBetweenSubgroupRandom:'亚组间 Q（随机效应）', metaWithinSubgroupQ:'亚组内 Q', metaSubgroupInterpretation:'亚组差异属于观察性关联，不能证明因果性效应修饰。应结合亚组定义、研究质量和不确定性解读。', metaSubgroupHint:'在每个亚组中分别拟合合并模型。效应量、标准误或亚组缺失的研究将同时剔除。', metaSubgroupLoadExample:'载入合成亚组示例', metaSubgroupTauCommon:'假设各亚组具有共同的研究间方差', metaSubgroupVariablesRequired:'请选择数值型效应量、标准误以及不同的分类亚组变量。', metaSubgroupNeedsTwoGroups:'至少需要两个非空亚组。', standardError:'标准误'
  },
  ko: {
    'meta-subgroup':'하위그룹 메타분석', metaSubgroupEstimates:'하위그룹별 통합 추정치', metaSubgroupVariable:'하위그룹 변수', subgroup:'하위그룹', metaSubgroupBetweenTitle:'하위그룹 간 및 하위그룹 내 검정', metaBetweenSubgroupCommon:'하위그룹 간 Q(공통 효과)', metaBetweenSubgroupRandom:'하위그룹 간 Q(무작위 효과)', metaWithinSubgroupQ:'하위그룹 내 Q', metaSubgroupInterpretation:'하위그룹 차이는 관찰적 연관이며 인과적 효과 수정의 증거가 아닙니다. 하위그룹 정의, 연구의 질 및 불확실성과 함께 해석하세요.', metaSubgroupHint:'각 하위그룹에서 별도의 통합 모형을 적합합니다. 효과, 표준오차 또는 하위그룹이 누락된 연구는 함께 제외됩니다.', metaSubgroupLoadExample:'합성 하위그룹 예제 불러오기', metaSubgroupTauCommon:'하위그룹 간 연구 간 분산이 동일하다고 가정', metaSubgroupVariablesRequired:'숫자형 효과 및 표준오차 변수와 별도의 범주형 하위그룹 변수를 선택하세요.', metaSubgroupNeedsTwoGroups:'비어 있지 않은 하위그룹이 최소 두 개 필요합니다.', standardError:'표준오차'
  },
  es: {
    'meta-subgroup':'Metaanálisis por subgrupos', metaSubgroupEstimates:'Estimaciones combinadas por subgrupo', metaSubgroupVariable:'Variable de subgrupo', subgroup:'Subgrupo', metaSubgroupBetweenTitle:'Pruebas entre y dentro de subgrupos', metaBetweenSubgroupCommon:'Q entre subgrupos (efecto común)', metaBetweenSubgroupRandom:'Q entre subgrupos (efectos aleatorios)', metaWithinSubgroupQ:'Q dentro de subgrupos', metaSubgroupInterpretation:'Las diferencias entre subgrupos son asociaciones observacionales y no demuestran modificación causal del efecto. Interprételas considerando las definiciones, la calidad de los estudios y la incertidumbre.', metaSubgroupHint:'Ajusta un modelo combinado por separado en cada subgrupo. Se omiten conjuntamente los estudios sin efecto, error estándar o subgrupo.', metaSubgroupLoadExample:'Cargar ejemplo sintético de subgrupos', metaSubgroupTauCommon:'Suponer una varianza entre estudios común a todos los subgrupos', metaSubgroupVariablesRequired:'Seleccione variables numéricas distintas para efecto y error estándar, y una variable categórica de subgrupo.', metaSubgroupNeedsTwoGroups:'Se necesitan al menos dos subgrupos no vacíos.', standardError:'Error estándar'
  },
  de: {
    'meta-subgroup':'Subgruppen-Metaanalyse', metaSubgroupEstimates:'Gepoolte Schätzungen nach Subgruppe', metaSubgroupVariable:'Subgruppenvariable', subgroup:'Subgruppe', metaSubgroupBetweenTitle:'Tests zwischen und innerhalb der Subgruppen', metaBetweenSubgroupCommon:'Q zwischen Subgruppen (Common Effect)', metaBetweenSubgroupRandom:'Q zwischen Subgruppen (Random Effects)', metaWithinSubgroupQ:'Q innerhalb der Subgruppen', metaSubgroupInterpretation:'Unterschiede zwischen Subgruppen sind beobachtete Zusammenhänge und belegen keine kausale Effektmodifikation. Interpretieren Sie sie zusammen mit Definitionen, Studienqualität und Unsicherheit.', metaSubgroupHint:'Schätzt ein separates gepooltes Modell für jede Subgruppe. Studien mit fehlendem Effekt, Standardfehler oder Subgruppe werden gemeinsam ausgelassen.', metaSubgroupLoadExample:'Synthetisches Subgruppenbeispiel laden', metaSubgroupTauCommon:'Eine gemeinsame Varianz zwischen Studien über alle Subgruppen annehmen', metaSubgroupVariablesRequired:'Wählen Sie numerische Variablen für Effekt und Standardfehler sowie eine andere kategoriale Subgruppenvariable.', metaSubgroupNeedsTwoGroups:'Mindestens zwei nicht leere Subgruppen sind erforderlich.', standardError:'Standardfehler'
  },
  fr: {
    'meta-subgroup':'Méta-analyse par sous-groupes', metaSubgroupEstimates:'Estimations regroupées par sous-groupe', metaSubgroupVariable:'Variable de sous-groupe', subgroup:'Sous-groupe', metaSubgroupBetweenTitle:'Tests entre et au sein des sous-groupes', metaBetweenSubgroupCommon:'Q entre sous-groupes (effet commun)', metaBetweenSubgroupRandom:'Q entre sous-groupes (effets aléatoires)', metaWithinSubgroupQ:'Q au sein des sous-groupes', metaSubgroupInterpretation:'Les différences entre sous-groupes sont des associations observationnelles et ne démontrent pas une modification causale de l’effet. Interprétez-les avec les définitions, la qualité des études et l’incertitude.', metaSubgroupHint:'Ajuste un modèle regroupé séparément dans chaque sous-groupe. Les études sans effet, erreur standard ou sous-groupe sont exclues ensemble.', metaSubgroupLoadExample:'Charger un exemple synthétique de sous-groupes', metaSubgroupTauCommon:'Supposer une variance inter-études commune entre les sous-groupes', metaSubgroupVariablesRequired:'Sélectionnez des variables numériques distinctes pour l’effet et l’erreur standard, ainsi qu’une variable catégorielle de sous-groupe.', metaSubgroupNeedsTwoGroups:'Au moins deux sous-groupes non vides sont nécessaires.', standardError:'Erreur standard'
  },
  'pt-BR': {
    'meta-subgroup':'Meta-análise por subgrupos', metaSubgroupEstimates:'Estimativas agrupadas por subgrupo', metaSubgroupVariable:'Variável de subgrupo', subgroup:'Subgrupo', metaSubgroupBetweenTitle:'Testes entre e dentro dos subgrupos', metaBetweenSubgroupCommon:'Q entre subgrupos (efeito comum)', metaBetweenSubgroupRandom:'Q entre subgrupos (efeitos aleatórios)', metaWithinSubgroupQ:'Q dentro dos subgrupos', metaSubgroupInterpretation:'Diferenças entre subgrupos são associações observacionais e não comprovam modificação causal do efeito. Interprete-as considerando as definições, a qualidade dos estudos e a incerteza.', metaSubgroupHint:'Ajusta um modelo agrupado separadamente em cada subgrupo. Estudos sem efeito, erro padrão ou subgrupo são excluídos em conjunto.', metaSubgroupLoadExample:'Carregar exemplo sintético de subgrupos', metaSubgroupTauCommon:'Assumir uma variância entre estudos comum a todos os subgrupos', metaSubgroupVariablesRequired:'Selecione variáveis numéricas distintas para efeito e erro padrão e uma variável categórica de subgrupo.', metaSubgroupNeedsTwoGroups:'São necessários pelo menos dois subgrupos não vazios.', standardError:'Erro padrão'
  },
};
for (const [code, labels] of Object.entries(metaSubgroupTranslations)) Object.assign(translations[code], labels);


const publicationBiasTranslations = {
  en: {
    'publication-bias':'Publication-bias diagnostics', metaBiasTestResult:'Funnel-plot asymmetry test', metaBiasMethod:'Test method', metaBiasEgger:'Egger regression test', metaBiasBegg:'Begg rank-correlation test', metaBiasThompson:'Thompson regression test', metaBiasStatistic:'Test statistic', degreesFreedom:'Degrees of freedom', pValue:'p-value', metaBiasEstimateAndSe:'Estimate / SE (SD for Begg)', metaBiasRunTrimfill:'Also run trim-and-fill sensitivity analysis', metaTrimfill:'Trim-and-fill sensitivity analysis', metaTrimfillAdded:'Estimated studies added', metaTrimfillSide:'Side for filling', metaTrimfillLeft:'Left', metaTrimfillRight:'Right', metaBiasMaxiter:'Maximum iterations', metaBiasCaution:'Funnel-plot asymmetry does not prove publication bias. Small-study effects, heterogeneity, chance, and methodological differences can also produce asymmetry; tests have low power when few studies are available.', metaBiasHint:'Egger, Begg, and Thompson tests require at least three studies with positive standard errors. Trim-and-fill is a sensitivity analysis, not a correction that recovers the true effect. Harbord and Peters require 2×2 event counts and remain available in the API Workbench.', metaBiasLoadExample:'Load synthetic study effects', metaBiasNeedsThreeStudies:'At least three studies with positive standard errors are required.', metaBiasMaxiterInvalid:'Maximum iterations must be a positive whole number.'
  },
  ja: {
    'publication-bias':'出版バイアスの診断', metaBiasTestResult:'ファンネルプロットの非対称性検定', metaBiasMethod:'検定方法', metaBiasEgger:'Egger回帰検定', metaBiasBegg:'Begg順位相関検定', metaBiasThompson:'Thompson回帰検定', metaBiasStatistic:'検定統計量', degreesFreedom:'自由度', pValue:'p値', metaBiasEstimateAndSe:'推定値／標準誤差（Beggでは標準偏差）', metaBiasRunTrimfill:'Trim-and-fillによる感度分析も実行する', metaTrimfill:'Trim-and-fill感度分析', metaTrimfillAdded:'推定された追加研究数', metaTrimfillSide:'補完する側', metaTrimfillLeft:'左側', metaTrimfillRight:'右側', metaBiasMaxiter:'最大反復回数', metaBiasCaution:'ファンネルプロットの非対称性は出版バイアスの証明ではありません。小規模研究効果、異質性、偶然、研究方法の違いでも非対称性が生じます。研究数が少ない場合、検定の検出力は低くなります。', metaBiasHint:'Egger、Begg、Thompson検定には、標準誤差が正の研究が3件以上必要です。Trim-and-fillは感度分析であり、真の効果量を復元する補正法ではありません。2×2イベント数を必要とするHarbord検定とPeters検定はAPIワークベンチで利用できます。', metaBiasLoadExample:'合成研究データを読み込む', metaBiasNeedsThreeStudies:'標準誤差が正の研究が3件以上必要です。', metaBiasMaxiterInvalid:'最大反復回数は正の整数で指定してください。'
  },
  zh: {
    'publication-bias':'发表偏倚诊断', metaBiasTestResult:'漏斗图不对称性检验', metaBiasMethod:'检验方法', metaBiasEgger:'Egger 回归检验', metaBiasBegg:'Begg 秩相关检验', metaBiasThompson:'Thompson 回归检验', metaBiasStatistic:'检验统计量', degreesFreedom:'自由度', pValue:'p 值', metaBiasEstimateAndSe:'估计值 / 标准误（Begg 为标准差）', metaBiasRunTrimfill:'同时进行剪补法敏感性分析', metaTrimfill:'剪补法敏感性分析', metaTrimfillAdded:'估计补入的研究数', metaTrimfillSide:'补入方向', metaTrimfillLeft:'左侧', metaTrimfillRight:'右侧', metaBiasMaxiter:'最大迭代次数', metaBiasCaution:'漏斗图不对称并不能证明发表偏倚。小样本研究效应、异质性、偶然因素和方法差异也会造成不对称；研究数量较少时检验效能较低。', metaBiasHint:'Egger、Begg 和 Thompson 检验至少需要三项标准误为正的研究。剪补法是敏感性分析，并不能恢复真实效应。Harbord 和 Peters 检验需要 2×2 事件计数，可在 API 工作台中使用。', metaBiasLoadExample:'载入合成研究数据', metaBiasNeedsThreeStudies:'至少需要三项标准误为正的研究。', metaBiasMaxiterInvalid:'最大迭代次数必须为正整数。'
  },
  ko: {
    'publication-bias':'출판 편향 진단', metaBiasTestResult:'깔때기 그림 비대칭성 검정', metaBiasMethod:'검정 방법', metaBiasEgger:'Egger 회귀 검정', metaBiasBegg:'Begg 순위상관 검정', metaBiasThompson:'Thompson 회귀 검정', metaBiasStatistic:'검정 통계량', degreesFreedom:'자유도', pValue:'p값', metaBiasEstimateAndSe:'추정값 / 표준오차(Begg는 표준편차)', metaBiasRunTrimfill:'Trim-and-fill 민감도 분석도 실행', metaTrimfill:'Trim-and-fill 민감도 분석', metaTrimfillAdded:'추정 추가 연구 수', metaTrimfillSide:'채울 방향', metaTrimfillLeft:'왼쪽', metaTrimfillRight:'오른쪽', metaBiasMaxiter:'최대 반복 횟수', metaBiasCaution:'깔때기 그림의 비대칭이 출판 편향을 증명하지는 않습니다. 소규모 연구 효과, 이질성, 우연 및 방법론적 차이도 비대칭을 만들 수 있으며 연구 수가 적으면 검정력이 낮습니다.', metaBiasHint:'Egger, Begg 및 Thompson 검정에는 표준오차가 양수인 연구가 최소 3개 필요합니다. Trim-and-fill은 민감도 분석이며 참 효과를 복원하는 보정법이 아닙니다. 2×2 사건 수가 필요한 Harbord 및 Peters 검정은 API 워크벤치에서 사용할 수 있습니다.', metaBiasLoadExample:'합성 연구 데이터 불러오기', metaBiasNeedsThreeStudies:'표준오차가 양수인 연구가 최소 3개 필요합니다.', metaBiasMaxiterInvalid:'최대 반복 횟수는 양의 정수여야 합니다.'
  },
  es: {
    'publication-bias':'Diagnóstico del sesgo de publicación', metaBiasTestResult:'Prueba de asimetría del gráfico de embudo', metaBiasMethod:'Método de prueba', metaBiasEgger:'Prueba de regresión de Egger', metaBiasBegg:'Prueba de correlación de rangos de Begg', metaBiasThompson:'Prueba de regresión de Thompson', metaBiasStatistic:'Estadístico de prueba', degreesFreedom:'Grados de libertad', pValue:'valor p', metaBiasEstimateAndSe:'Estimación / error estándar (desviación estándar para Begg)', metaBiasRunTrimfill:'Ejecutar también el análisis de sensibilidad trim-and-fill', metaTrimfill:'Análisis de sensibilidad trim-and-fill', metaTrimfillAdded:'Estudios añadidos estimados', metaTrimfillSide:'Lado de imputación', metaTrimfillLeft:'Izquierdo', metaTrimfillRight:'Derecho', metaBiasMaxiter:'Iteraciones máximas', metaBiasCaution:'La asimetría del gráfico de embudo no demuestra sesgo de publicación. Los efectos de estudios pequeños, la heterogeneidad, el azar y las diferencias metodológicas también pueden producir asimetría; las pruebas tienen poca potencia con pocos estudios.', metaBiasHint:'Las pruebas de Egger, Begg y Thompson requieren al menos tres estudios con errores estándar positivos. Trim-and-fill es un análisis de sensibilidad, no una corrección que recupere el efecto verdadero. Harbord y Peters requieren recuentos de eventos 2×2 y están disponibles en el banco de trabajo de API.', metaBiasLoadExample:'Cargar datos sintéticos de estudios', metaBiasNeedsThreeStudies:'Se requieren al menos tres estudios con errores estándar positivos.', metaBiasMaxiterInvalid:'El máximo de iteraciones debe ser un entero positivo.'
  },
  de: {
    'publication-bias':'Diagnostik von Publikationsverzerrung', metaBiasTestResult:'Asymmetrietest des Funnel-Plots', metaBiasMethod:'Testmethode', metaBiasEgger:'Egger-Regressionstest', metaBiasBegg:'Begg-Rangkorrelationstest', metaBiasThompson:'Thompson-Regressionstest', metaBiasStatistic:'Teststatistik', degreesFreedom:'Freiheitsgrade', pValue:'p-Wert', metaBiasEstimateAndSe:'Schätzer / Standardfehler (bei Begg: Standardabweichung)', metaBiasRunTrimfill:'Zusätzlich Trim-and-Fill-Sensitivitätsanalyse durchführen', metaTrimfill:'Trim-and-Fill-Sensitivitätsanalyse', metaTrimfillAdded:'Geschätzte hinzugefügte Studien', metaTrimfillSide:'Seite zum Auffüllen', metaTrimfillLeft:'Links', metaTrimfillRight:'Rechts', metaBiasMaxiter:'Maximale Iterationen', metaBiasCaution:'Eine Asymmetrie des Funnel-Plots beweist keine Publikationsverzerrung. Small-Study-Effekte, Heterogenität, Zufall und methodische Unterschiede können ebenfalls Asymmetrien verursachen; bei wenigen Studien ist die Teststärke gering.', metaBiasHint:'Egger-, Begg- und Thompson-Tests benötigen mindestens drei Studien mit positiven Standardfehlern. Trim-and-Fill ist eine Sensitivitätsanalyse und keine Korrektur, die den wahren Effekt wiederherstellt. Harbord und Peters benötigen 2×2-Ereigniszahlen und sind im API-Workbench verfügbar.', metaBiasLoadExample:'Synthetische Studiendaten laden', metaBiasNeedsThreeStudies:'Mindestens drei Studien mit positiven Standardfehlern sind erforderlich.', metaBiasMaxiterInvalid:'Die maximale Iterationszahl muss eine positive ganze Zahl sein.'
  },
  fr: {
    'publication-bias':'Diagnostic du biais de publication', metaBiasTestResult:'Test d’asymétrie du graphique en entonnoir', metaBiasMethod:'Méthode du test', metaBiasEgger:'Test de régression d’Egger', metaBiasBegg:'Test de corrélation des rangs de Begg', metaBiasThompson:'Test de régression de Thompson', metaBiasStatistic:'Statistique du test', degreesFreedom:'Degrés de liberté', pValue:'valeur p', metaBiasEstimateAndSe:'Estimation / erreur standard (écart-type pour Begg)', metaBiasRunTrimfill:'Effectuer aussi l’analyse de sensibilité trim-and-fill', metaTrimfill:'Analyse de sensibilité trim-and-fill', metaTrimfillAdded:'Nombre estimé d’études ajoutées', metaTrimfillSide:'Côté de remplissage', metaTrimfillLeft:'Gauche', metaTrimfillRight:'Droite', metaBiasMaxiter:'Nombre maximal d’itérations', metaBiasCaution:'L’asymétrie du graphique en entonnoir ne prouve pas un biais de publication. Les effets des petites études, l’hétérogénéité, le hasard et les différences méthodologiques peuvent aussi créer une asymétrie ; la puissance est faible avec peu d’études.', metaBiasHint:'Les tests d’Egger, Begg et Thompson nécessitent au moins trois études avec des erreurs standards positives. Trim-and-fill est une analyse de sensibilité, pas une correction qui retrouve le véritable effet. Harbord et Peters nécessitent des comptes d’événements 2×2 et restent disponibles dans le banc d’API.', metaBiasLoadExample:'Charger des données d’études synthétiques', metaBiasNeedsThreeStudies:'Au moins trois études avec des erreurs standards positives sont nécessaires.', metaBiasMaxiterInvalid:'Le nombre maximal d’itérations doit être un entier positif.'
  },
  'pt-BR': {
    'publication-bias':'Diagnóstico de viés de publicação', metaBiasTestResult:'Teste de assimetria do gráfico de funil', metaBiasMethod:'Método do teste', metaBiasEgger:'Teste de regressão de Egger', metaBiasBegg:'Teste de correlação de postos de Begg', metaBiasThompson:'Teste de regressão de Thompson', metaBiasStatistic:'Estatística do teste', degreesFreedom:'Graus de liberdade', pValue:'valor p', metaBiasEstimateAndSe:'Estimativa / erro padrão (desvio padrão para Begg)', metaBiasRunTrimfill:'Executar também a análise de sensibilidade trim-and-fill', metaTrimfill:'Análise de sensibilidade trim-and-fill', metaTrimfillAdded:'Número estimado de estudos adicionados', metaTrimfillSide:'Lado do preenchimento', metaTrimfillLeft:'Esquerdo', metaTrimfillRight:'Direito', metaBiasMaxiter:'Máximo de iterações', metaBiasCaution:'A assimetria do gráfico de funil não comprova viés de publicação. Efeitos de estudos pequenos, heterogeneidade, acaso e diferenças metodológicas também podem produzir assimetria; os testes têm baixo poder quando há poucos estudos.', metaBiasHint:'Os testes de Egger, Begg e Thompson exigem pelo menos três estudos com erros padrão positivos. Trim-and-fill é uma análise de sensibilidade, não uma correção que recupera o efeito verdadeiro. Harbord e Peters exigem contagens de eventos 2×2 e permanecem disponíveis no Workbench da API.', metaBiasLoadExample:'Carregar dados sintéticos de estudos', metaBiasNeedsThreeStudies:'São necessários pelo menos três estudos com erros padrão positivos.', metaBiasMaxiterInvalid:'O número máximo de iterações deve ser um inteiro positivo.'
  },
};
for (const [code, labels] of Object.entries(publicationBiasTranslations)) Object.assign(translations[code], labels);


const metaInfluenceTranslations = {
  en: {
    'meta-influence':'Meta-analysis influence diagnostics', metaInfluenceBaseline:'Overall pooled estimate', metaInfluencePooled:'Pooled model', metaInfluenceLeaveOneOut:'Leave-one-out analysis', metaInfluenceOmittedStudy:'Study omitted', metaBaujatTitle:'Baujat influence plot', metaBaujatHint:'The x-axis is each study’s contribution to Cochran’s Q; the y-axis is its influence on the common-effect estimate. Points farther to the upper right warrant closer review, not automatic exclusion.', metaBaujatQContribution:'Contribution to Q', metaBaujatEffectInfluence:'Influence on common estimate', metaInfluenceNeedsThreeStudies:'At least three complete studies with positive standard errors are required for leave-one-out and Baujat diagnostics.', metaInfluenceHint:'Leave-one-out refits the pooled estimate after omitting each study in turn. Baujat coordinates describe contributions to heterogeneity and influence on the common-effect estimate; they are diagnostic aids, not exclusion rules.', metaInfluenceLoadExample:'Load synthetic meta-analysis example'
  },
  ja: {
    'meta-influence':'メタ解析の影響度診断', metaInfluenceBaseline:'全研究の統合推定値', metaInfluencePooled:'統合モデル', metaInfluenceLeaveOneOut:'1研究ずつ除外する解析', metaInfluenceOmittedStudy:'除外した研究', metaBaujatTitle:'Baujat影響度プロット', metaBaujatHint:'横軸は各研究のCochran Qへの寄与、縦軸は共通効果推定値への影響です。右上の点は詳しい検討が必要ですが、自動的な研究除外を意味しません。', metaBaujatQContribution:'Qへの寄与', metaBaujatEffectInfluence:'共通効果推定値への影響', metaInfluenceNeedsThreeStudies:'Leave-one-out解析とBaujat診断には、標準誤差が正の完全な研究が3件以上必要です。', metaInfluenceHint:'各研究を1件ずつ除外して統合推定値を再計算します。Baujat座標は異質性への寄与と共通効果推定値への影響を示す診断情報であり、研究除外の規則ではありません。', metaInfluenceLoadExample:'合成メタ解析データを読み込む'
  },
  zh: {
    'meta-influence':'Meta 分析影响诊断', metaInfluenceBaseline:'总体合并估计', metaInfluencePooled:'合并模型', metaInfluenceLeaveOneOut:'逐一剔除研究分析', metaInfluenceOmittedStudy:'剔除的研究', metaBaujatTitle:'Baujat 影响图', metaBaujatHint:'横轴表示各研究对 Cochran Q 的贡献；纵轴表示其对共同效应估计的影响。右上方的点值得进一步审查，但不应自动排除研究。', metaBaujatQContribution:'对 Q 的贡献', metaBaujatEffectInfluence:'对共同效应估计的影响', metaInfluenceNeedsThreeStudies:'逐一剔除和 Baujat 诊断至少需要三项标准误为正的完整研究。', metaInfluenceHint:'逐一剔除分析每次移除一项研究并重新估计合并效应。Baujat 坐标用于诊断异质性贡献和对共同效应估计的影响，并非排除研究的规则。', metaInfluenceLoadExample:'载入合成 Meta 分析示例'
  },
  ko: {
    'meta-influence':'메타분석 영향 진단', metaInfluenceBaseline:'전체 통합 추정치', metaInfluencePooled:'통합 모형', metaInfluenceLeaveOneOut:'하나씩 제외 분석', metaInfluenceOmittedStudy:'제외된 연구', metaBaujatTitle:'Baujat 영향 도표', metaBaujatHint:'가로축은 각 연구의 Cochran Q 기여도이고 세로축은 공통 효과 추정치에 대한 영향입니다. 오른쪽 위 점은 추가 검토 대상이지 자동 제외 대상이 아닙니다.', metaBaujatQContribution:'Q 기여도', metaBaujatEffectInfluence:'공통 효과 추정치에 대한 영향', metaInfluenceNeedsThreeStudies:'하나씩 제외 및 Baujat 진단에는 표준오차가 양수인 완전한 연구가 최소 3개 필요합니다.', metaInfluenceHint:'하나씩 제외 분석은 매번 한 연구를 제외하고 통합 추정치를 다시 계산합니다. Baujat 좌표는 이질성 기여도와 공통 효과 추정치에 대한 영향을 보여주는 진단 도구이며 연구 제외 규칙이 아닙니다.', metaInfluenceLoadExample:'합성 메타분석 예제 불러오기'
  },
  es: {
    'meta-influence':'Diagnóstico de influencia del metaanálisis', metaInfluenceBaseline:'Estimación combinada global', metaInfluencePooled:'Modelo combinado', metaInfluenceLeaveOneOut:'Análisis de exclusión de un estudio', metaInfluenceOmittedStudy:'Estudio excluido', metaBaujatTitle:'Gráfico de influencia de Baujat', metaBaujatHint:'El eje x muestra la contribución de cada estudio a Q de Cochran; el eje y muestra su influencia en la estimación de efecto común. Los puntos hacia la esquina superior derecha merecen revisión, no exclusión automática.', metaBaujatQContribution:'Contribución a Q', metaBaujatEffectInfluence:'Influencia en la estimación común', metaInfluenceNeedsThreeStudies:'Se requieren al menos tres estudios completos con errores estándar positivos para el análisis de exclusión y Baujat.', metaInfluenceHint:'El análisis de exclusión vuelve a estimar el efecto combinado omitiendo cada estudio por turno. Las coordenadas de Baujat son ayudas diagnósticas, no reglas para excluir estudios.', metaInfluenceLoadExample:'Cargar ejemplo sintético de metaanálisis'
  },
  de: {
    'meta-influence':'Einflussdiagnostik der Meta-Analyse', metaInfluenceBaseline:'Gesamte gepoolte Schätzung', metaInfluencePooled:'Gepooltes Modell', metaInfluenceLeaveOneOut:'Leave-one-out-Analyse', metaInfluenceOmittedStudy:'Ausgelassene Studie', metaBaujatTitle:'Baujat-Einflussdiagramm', metaBaujatHint:'Die x-Achse zeigt den Beitrag jeder Studie zu Cochran-Q; die y-Achse ihren Einfluss auf die Common-Effect-Schätzung. Punkte rechts oben sollten genauer geprüft, aber nicht automatisch ausgeschlossen werden.', metaBaujatQContribution:'Beitrag zu Q', metaBaujatEffectInfluence:'Einfluss auf die Common-Effect-Schätzung', metaInfluenceNeedsThreeStudies:'Für Leave-one-out und Baujat sind mindestens drei vollständige Studien mit positiven Standardfehlern erforderlich.', metaInfluenceHint:'Bei Leave-one-out wird die gepoolte Schätzung nach dem Weglassen jeder Studie neu berechnet. Baujat-Koordinaten sind diagnostische Hilfen und keine Ausschlussregeln.', metaInfluenceLoadExample:'Synthetisches Meta-Analysebeispiel laden'
  },
  fr: {
    'meta-influence':'Diagnostic d’influence de la méta-analyse', metaInfluenceBaseline:'Estimation regroupée globale', metaInfluencePooled:'Modèle regroupé', metaInfluenceLeaveOneOut:'Analyse leave-one-out', metaInfluenceOmittedStudy:'Étude omise', metaBaujatTitle:'Graphique d’influence de Baujat', metaBaujatHint:'L’axe x représente la contribution de chaque étude au Q de Cochran ; l’axe y représente son influence sur l’estimation à effet commun. Les points en haut à droite méritent un examen, pas une exclusion automatique.', metaBaujatQContribution:'Contribution à Q', metaBaujatEffectInfluence:'Influence sur l’estimation commune', metaInfluenceNeedsThreeStudies:'Au moins trois études complètes avec des erreurs standards positives sont nécessaires pour leave-one-out et Baujat.', metaInfluenceHint:'L’analyse leave-one-out réestime l’effet regroupé après avoir omis chaque étude à tour de rôle. Les coordonnées de Baujat sont des aides diagnostiques, pas des règles d’exclusion.', metaInfluenceLoadExample:'Charger un exemple synthétique de méta-analyse'
  },
  'pt-BR': {
    'meta-influence':'Diagnóstico de influência da meta-análise', metaInfluenceBaseline:'Estimativa agrupada global', metaInfluencePooled:'Modelo agrupado', metaInfluenceLeaveOneOut:'Análise leave-one-out', metaInfluenceOmittedStudy:'Estudo omitido', metaBaujatTitle:'Gráfico de influência de Baujat', metaBaujatHint:'O eixo x mostra a contribuição de cada estudo para Q de Cochran; o eixo y mostra sua influência na estimativa de efeito comum. Pontos no canto superior direito merecem revisão, não exclusão automática.', metaBaujatQContribution:'Contribuição para Q', metaBaujatEffectInfluence:'Influência na estimativa comum', metaInfluenceNeedsThreeStudies:'São necessários pelo menos três estudos completos com erros padrão positivos para leave-one-out e Baujat.', metaInfluenceHint:'A análise leave-one-out reestima o efeito agrupado após omitir cada estudo por vez. As coordenadas de Baujat são ferramentas diagnósticas, não regras de exclusão.', metaInfluenceLoadExample:'Carregar exemplo sintético de meta-análise'
  },
};
for (const [code, labels] of Object.entries(metaInfluenceTranslations)) Object.assign(translations[code], labels);


const metaCumulativeTranslations = {
  en: {
    'meta-cumulative':'Cumulative meta-analysis', metaCumulativeOverall:'Final overall pooled estimate', metaCumulativePooled:'Pooled model', metaCumulativeOrder:'Study order', metaCumulativeStep:'Cumulative step', metaCumulativeWorksheetOrder:'Current worksheet row order', metaCumulativeEstimates:'Cumulative pooled estimates', metaCumulativePlotTitle:'Cumulative effect over study order', metaCumulativeHint:'Cumulative estimates depend on study order. Use a meaningful chronological or prespecified order; the final estimate is unchanged by ordering, but intermediate steps are not.', metaCumulativeLoadExample:'Load synthetic cumulative meta-analysis example', metaCumulativeNeedsTwoStudies:'At least two complete studies with positive standard errors are required.'
  },
  ja: {
    'meta-cumulative':'累積メタ解析', metaCumulativeOverall:'全研究の最終統合推定値', metaCumulativePooled:'統合モデル', metaCumulativeOrder:'研究の順序', metaCumulativeStep:'累積段階', metaCumulativeWorksheetOrder:'現在のワークシート行順', metaCumulativeEstimates:'累積統合推定値', metaCumulativePlotTitle:'研究順に沿った累積効果量', metaCumulativeHint:'累積推定値は研究の順序に依存します。時系列順または事前に定めた意味のある順序を使用してください。最終推定値は順序に依存しませんが、途中の推定値は変わります。', metaCumulativeLoadExample:'合成累積メタ解析データを読み込む', metaCumulativeNeedsTwoStudies:'標準誤差が正の完全な研究が2件以上必要です。'
  },
  zh: {
    'meta-cumulative':'累积 Meta 分析', metaCumulativeOverall:'所有研究的最终合并估计', metaCumulativePooled:'合并模型', metaCumulativeOrder:'研究顺序', metaCumulativeStep:'累积步骤', metaCumulativeWorksheetOrder:'当前工作表行顺序', metaCumulativeEstimates:'累积合并估计', metaCumulativePlotTitle:'按研究顺序累积的效应', metaCumulativeHint:'累积估计取决于研究顺序。请使用有意义的时间顺序或预先指定的顺序；最终估计不受顺序影响，但中间步骤会改变。', metaCumulativeLoadExample:'载入合成累积 Meta 分析示例', metaCumulativeNeedsTwoStudies:'至少需要两项标准误为正的完整研究。'
  },
  ko: {
    'meta-cumulative':'누적 메타분석', metaCumulativeOverall:'전체 연구의 최종 통합 추정치', metaCumulativePooled:'통합 모형', metaCumulativeOrder:'연구 순서', metaCumulativeStep:'누적 단계', metaCumulativeWorksheetOrder:'현재 워크시트 행 순서', metaCumulativeEstimates:'누적 통합 추정치', metaCumulativePlotTitle:'연구 순서에 따른 누적 효과', metaCumulativeHint:'누적 추정치는 연구 순서에 따라 달라집니다. 의미 있는 시간 순서 또는 사전에 지정한 순서를 사용하세요. 최종 추정치는 순서와 무관하지만 중간 단계는 달라집니다.', metaCumulativeLoadExample:'합성 누적 메타분석 예제 불러오기', metaCumulativeNeedsTwoStudies:'표준오차가 양수인 완전한 연구가 최소 두 개 필요합니다.'
  },
  es: {
    'meta-cumulative':'Metaanálisis acumulativo', metaCumulativeOverall:'Estimación combinada final global', metaCumulativePooled:'Modelo combinado', metaCumulativeOrder:'Orden de los estudios', metaCumulativeStep:'Paso acumulativo', metaCumulativeWorksheetOrder:'Orden actual de filas de la hoja', metaCumulativeEstimates:'Estimaciones combinadas acumulativas', metaCumulativePlotTitle:'Efecto acumulativo según el orden de los estudios', metaCumulativeHint:'Las estimaciones acumulativas dependen del orden de los estudios. Use un orden cronológico significativo o uno preespecificado; la estimación final no cambia con el orden, pero los pasos intermedios sí.', metaCumulativeLoadExample:'Cargar ejemplo sintético de metaanálisis acumulativo', metaCumulativeNeedsTwoStudies:'Se requieren al menos dos estudios completos con errores estándar positivos.'
  },
  de: {
    'meta-cumulative':'Kumulative Meta-Analyse', metaCumulativeOverall:'Gesamte endgültige gepoolte Schätzung', metaCumulativePooled:'Gepooltes Modell', metaCumulativeOrder:'Studienreihenfolge', metaCumulativeStep:'Kumulativer Schritt', metaCumulativeWorksheetOrder:'Aktuelle Zeilenreihenfolge des Arbeitsblatts', metaCumulativeEstimates:'Kumulative gepoolte Schätzungen', metaCumulativePlotTitle:'Kumulativer Effekt nach Studienreihenfolge', metaCumulativeHint:'Kumulative Schätzungen hängen von der Studienreihenfolge ab. Verwenden Sie eine sinnvolle chronologische oder vorab festgelegte Reihenfolge; die endgültige Schätzung bleibt gleich, Zwischenschritte ändern sich jedoch.', metaCumulativeLoadExample:'Synthetisches Beispiel einer kumulativen Meta-Analyse laden', metaCumulativeNeedsTwoStudies:'Mindestens zwei vollständige Studien mit positiven Standardfehlern sind erforderlich.'
  },
  fr: {
    'meta-cumulative':'Méta-analyse cumulative', metaCumulativeOverall:'Estimation regroupée finale globale', metaCumulativePooled:'Modèle regroupé', metaCumulativeOrder:'Ordre des études', metaCumulativeStep:'Étape cumulative', metaCumulativeWorksheetOrder:'Ordre actuel des lignes de la feuille', metaCumulativeEstimates:'Estimations regroupées cumulatives', metaCumulativePlotTitle:'Effet cumulatif selon l’ordre des études', metaCumulativeHint:'Les estimations cumulatives dépendent de l’ordre des études. Utilisez un ordre chronologique pertinent ou prédéfini ; l’estimation finale reste inchangée, mais les étapes intermédiaires varient.', metaCumulativeLoadExample:'Charger un exemple synthétique de méta-analyse cumulative', metaCumulativeNeedsTwoStudies:'Au moins deux études complètes avec des erreurs standards positives sont nécessaires.'
  },
  'pt-BR': {
    'meta-cumulative':'Meta-análise cumulativa', metaCumulativeOverall:'Estimativa agrupada final global', metaCumulativePooled:'Modelo agrupado', metaCumulativeOrder:'Ordem dos estudos', metaCumulativeStep:'Etapa cumulativa', metaCumulativeWorksheetOrder:'Ordem atual das linhas da planilha', metaCumulativeEstimates:'Estimativas agrupadas cumulativas', metaCumulativePlotTitle:'Efeito cumulativo conforme a ordem dos estudos', metaCumulativeHint:'As estimativas cumulativas dependem da ordem dos estudos. Use uma ordem cronológica significativa ou predefinida; a estimativa final não muda com a ordem, mas as etapas intermediárias mudam.', metaCumulativeLoadExample:'Carregar exemplo sintético de meta-análise cumulativa', metaCumulativeNeedsTwoStudies:'São necessários pelo menos dois estudos completos com erros padrão positivos.'
  },
};
for (const [code, labels] of Object.entries(metaCumulativeTranslations)) Object.assign(translations[code], labels);


const arimaTranslations = {
  en: {
    arima:'ARIMA forecasting', arimaSeriesVariable:'Numeric time series', arimaOrder:'Study/time order', arimaFrequency:'Seasonal frequency', arimaForecastHorizon:'Forecast horizon', arimaForecastLevel:'Prediction interval level', arimaMethod:'Estimation method', arimaBoxCox:'Box-Cox transformation', arimaIncludeMean:'Include mean (when not differenced)', arimaIncludeDrift:'Include drift (with one difference)', arimaBiasAdj:'Bias-adjust back-transformed forecasts', arimaHint:'The worksheet row order is used as time order unless an ordering variable is selected. Frequency is observations per seasonal cycle (for example, 12 monthly, 4 quarterly). Seasonal terms require frequency above 1. Missing observations retain their time positions. Mean is ignored when differenced; drift is available with one difference.', arimaLoadExample:'Load synthetic monthly ARIMA example', arimaNumericSeriesRequired:'Choose a numeric series and a distinct optional ordering variable.', arimaNeedsTenObservations:'At least ten rows with observed numeric values are required.', arimaInvalidOrders:'ARIMA orders and frequency must be non-negative integers; frequency must be positive.', arimaSeasonalityNeedsFrequency:'Seasonal ARIMA orders require a frequency greater than 1.', arimaInvalidHorizon:'Forecast horizon must be a positive integer.', arimaLambdaNeedsPositive:'Automatic Box-Cox transformation requires all observed values to be positive.', arimaFitSummary:'ARIMA model fit', arimaModel:'Model', arimaObservations:'Observations used', arimaInnovationVariance:'Innovation variance', arimaConvergenceCode:'Convergence code', arimaCoefficients:'Model coefficients', arimaForecast:'Forecast', arimaPredictionIntervals:'Prediction interval', arimaPlotTitle:'Observed series and ARIMA forecasts', arimaForecastStep:'Forecast step', arimaForecastValue:'Forecast value', arimaCumulativeOrder:'Time order', arimaWorksheetOrder:'Current worksheet row order'
  },
  ja: {
    arima:'ARIMA時系列予測', arimaSeriesVariable:'数値時系列', arimaOrder:'時間順序', arimaFrequency:'季節周期', arimaForecastHorizon:'予測期間', arimaForecastLevel:'予測区間の信頼水準', arimaMethod:'推定方法', arimaBoxCox:'Box-Cox変換', arimaIncludeMean:'平均項を含める（差分なしの場合）', arimaIncludeDrift:'ドリフト項を含める（1階差分の場合）', arimaBiasAdj:'逆変換後の予測をバイアス調整する', arimaHint:'順序変数を選択しない場合、ワークシートの行順を時系列順として扱います。季節周期は1周期あたりの観測数です（例：月次12、四半期4）。季節項には周期2以上が必要です。欠損値の位置は保持します。差分を取る場合、平均項は無視され、ドリフト項は1階差分の場合に利用できます。', arimaLoadExample:'合成月次ARIMAデータを読み込む', arimaNumericSeriesRequired:'数値時系列と、それとは異なる任意の順序変数を選択してください。', arimaNeedsTenObservations:'数値観測値がある行が10件以上必要です。', arimaInvalidOrders:'ARIMA次数と周期は非負整数、周期は正の整数で指定してください。', arimaSeasonalityNeedsFrequency:'季節ARIMA次数を指定するには周期を2以上にしてください。', arimaInvalidHorizon:'予測期間は正の整数で指定してください。', arimaLambdaNeedsPositive:'自動Box-Cox変換には、観測値がすべて正である必要があります。', arimaFitSummary:'ARIMAモデルの推定結果', arimaModel:'モデル', arimaObservations:'使用した観測数', arimaInnovationVariance:'イノベーション分散', arimaConvergenceCode:'収束コード', arimaCoefficients:'モデル係数', arimaForecast:'予測', arimaPredictionIntervals:'予測区間', arimaPlotTitle:'観測系列とARIMA予測', arimaForecastStep:'予測ステップ', arimaForecastValue:'予測値', arimaCumulativeOrder:'時系列順序', arimaWorksheetOrder:'現在のワークシート行順'
  },
  zh: {
    arima:'ARIMA 时间序列预测', arimaSeriesVariable:'数值时间序列', arimaOrder:'时间顺序', arimaFrequency:'季节频率', arimaForecastHorizon:'预测期数', arimaForecastLevel:'预测区间置信水平', arimaMethod:'估计方法', arimaBoxCox:'Box-Cox 变换', arimaIncludeMean:'包含均值项（未差分时）', arimaIncludeDrift:'包含漂移项（一次差分时）', arimaBiasAdj:'对反变换预测进行偏差调整', arimaHint:'未选择排序变量时，按工作表行顺序作为时间顺序。频率表示每个季节周期的观测数（例如月度12、季度4）。季节项要求频率大于1。缺失观测保留其时间位置。差分后均值项会被忽略；一次差分时可使用漂移项。', arimaLoadExample:'载入合成月度 ARIMA 示例', arimaNumericSeriesRequired:'请选择数值序列和一个不同的可选排序变量。', arimaNeedsTenObservations:'至少需要十行有效数值观测。', arimaInvalidOrders:'ARIMA 阶数和频率必须为非负整数；频率必须为正数。', arimaSeasonalityNeedsFrequency:'季节 ARIMA 阶数要求频率大于1。', arimaInvalidHorizon:'预测期数必须为正整数。', arimaLambdaNeedsPositive:'自动 Box-Cox 变换要求所有观测值均为正数。', arimaFitSummary:'ARIMA 模型拟合', arimaModel:'模型', arimaObservations:'使用的观测数', arimaInnovationVariance:'创新方差', arimaConvergenceCode:'收敛代码', arimaCoefficients:'模型系数', arimaForecast:'预测', arimaPredictionIntervals:'预测区间', arimaPlotTitle:'观测序列与 ARIMA 预测', arimaForecastStep:'预测步数', arimaForecastValue:'预测值', arimaCumulativeOrder:'时间顺序', arimaWorksheetOrder:'当前工作表行顺序'
  },
  ko: {
    arima:'ARIMA 시계열 예측', arimaSeriesVariable:'숫자형 시계열', arimaOrder:'시간 순서', arimaFrequency:'계절 주기', arimaForecastHorizon:'예측 기간', arimaForecastLevel:'예측 구간 신뢰수준', arimaMethod:'추정 방법', arimaBoxCox:'Box-Cox 변환', arimaIncludeMean:'평균항 포함(차분하지 않은 경우)', arimaIncludeDrift:'드리프트항 포함(1차 차분인 경우)', arimaBiasAdj:'역변환 예측의 편향 조정', arimaHint:'정렬 변수를 선택하지 않으면 워크시트 행 순서를 시간 순서로 사용합니다. 빈도는 계절 주기당 관측 수입니다(월별 12, 분기별 4 등). 계절항에는 빈도가 1보다 커야 합니다. 결측 관측의 시간 위치는 유지됩니다. 차분하면 평균항은 무시되며 1차 차분에서 드리프트항을 사용할 수 있습니다.', arimaLoadExample:'합성 월별 ARIMA 예제 불러오기', arimaNumericSeriesRequired:'숫자형 시계열과 서로 다른 선택적 정렬 변수를 선택하세요.', arimaNeedsTenObservations:'유효한 숫자 관측이 있는 행이 최소 10개 필요합니다.', arimaInvalidOrders:'ARIMA 차수와 빈도는 음이 아닌 정수여야 하며 빈도는 양수여야 합니다.', arimaSeasonalityNeedsFrequency:'계절 ARIMA 차수에는 빈도가 1보다 커야 합니다.', arimaInvalidHorizon:'예측 기간은 양의 정수여야 합니다.', arimaLambdaNeedsPositive:'자동 Box-Cox 변환에는 모든 관측값이 양수여야 합니다.', arimaFitSummary:'ARIMA 모형 적합 결과', arimaModel:'모형', arimaObservations:'사용 관측 수', arimaInnovationVariance:'혁신 분산', arimaConvergenceCode:'수렴 코드', arimaCoefficients:'모형 계수', arimaForecast:'예측', arimaPredictionIntervals:'예측 구간', arimaPlotTitle:'관측 시계열과 ARIMA 예측', arimaForecastStep:'예측 단계', arimaForecastValue:'예측값', arimaCumulativeOrder:'시간 순서', arimaWorksheetOrder:'현재 워크시트 행 순서'
  },
  es: {
    arima:'Pronóstico ARIMA', arimaSeriesVariable:'Serie temporal numérica', arimaOrder:'Orden temporal', arimaFrequency:'Frecuencia estacional', arimaForecastHorizon:'Horizonte de pronóstico', arimaForecastLevel:'Nivel del intervalo de predicción', arimaMethod:'Método de estimación', arimaBoxCox:'Transformación Box-Cox', arimaIncludeMean:'Incluir media (sin diferenciación)', arimaIncludeDrift:'Incluir deriva (con una diferencia)', arimaBiasAdj:'Ajustar el sesgo de los pronósticos retransformedos', arimaHint:'Si no se selecciona una variable de orden, se usa el orden de las filas como orden temporal. La frecuencia es el número de observaciones por ciclo estacional (12 mensual, 4 trimestral). Los términos estacionales requieren frecuencia mayor que 1. Los valores ausentes conservan su posición temporal. La media se ignora al diferenciar; la deriva está disponible con una diferencia.', arimaLoadExample:'Cargar ejemplo sintético ARIMA mensual', arimaNumericSeriesRequired:'Seleccione una serie numérica y una variable de orden opcional distinta.', arimaNeedsTenObservations:'Se requieren al menos diez filas con observaciones numéricas.', arimaInvalidOrders:'Los órdenes ARIMA y la frecuencia deben ser enteros no negativos; la frecuencia debe ser positiva.', arimaSeasonalityNeedsFrequency:'Los órdenes estacionales requieren una frecuencia mayor que 1.', arimaInvalidHorizon:'El horizonte debe ser un entero positivo.', arimaLambdaNeedsPositive:'La transformación Box-Cox automática requiere que todas las observaciones sean positivas.', arimaFitSummary:'Ajuste del modelo ARIMA', arimaModel:'Modelo', arimaObservations:'Observaciones utilizadas', arimaInnovationVariance:'Varianza de innovación', arimaConvergenceCode:'Código de convergencia', arimaCoefficients:'Coeficientes del modelo', arimaForecast:'Pronóstico', arimaPredictionIntervals:'Intervalo de predicción', arimaPlotTitle:'Serie observada y pronósticos ARIMA', arimaForecastStep:'Paso del pronóstico', arimaForecastValue:'Valor pronosticado', arimaCumulativeOrder:'Orden temporal', arimaWorksheetOrder:'Orden actual de filas de la hoja'
  },
  de: {
    arima:'ARIMA-Zeitreihenprognose', arimaSeriesVariable:'Numerische Zeitreihe', arimaOrder:'Zeitliche Reihenfolge', arimaFrequency:'Saisonale Frequenz', arimaForecastHorizon:'Prognosehorizont', arimaForecastLevel:'Niveau des Prognoseintervalls', arimaMethod:'Schätzmethode', arimaBoxCox:'Box-Cox-Transformation', arimaIncludeMean:'Mittelwert einschließen (ohne Differenzierung)', arimaIncludeDrift:'Drift einschließen (bei einfacher Differenzierung)', arimaBiasAdj:'Rücktransformierte Prognosen bias-korrigieren', arimaHint:'Ohne Ordnungsvariable wird die Zeilenreihenfolge des Arbeitsblatts als Zeitreihenfolge verwendet. Die Frequenz ist die Anzahl der Beobachtungen pro Saisonzyklus (monatlich 12, vierteljährlich 4). Saisonale Terme benötigen eine Frequenz über 1. Fehlende Beobachtungen behalten ihre Zeitposition. Bei Differenzierung wird der Mittelwert ignoriert; Drift ist bei einfacher Differenzierung verfügbar.', arimaLoadExample:'Synthetisches monatliches ARIMA-Beispiel laden', arimaNumericSeriesRequired:'Wählen Sie eine numerische Zeitreihe und optional eine andere Ordnungsvariable.', arimaNeedsTenObservations:'Mindestens zehn Zeilen mit numerischen Beobachtungen sind erforderlich.', arimaInvalidOrders:'ARIMA-Ordnungen und Frequenz müssen nichtnegative Ganzzahlen sein; die Frequenz muss positiv sein.', arimaSeasonalityNeedsFrequency:'Saisonale ARIMA-Ordnungen erfordern eine Frequenz über 1.', arimaInvalidHorizon:'Der Prognosehorizont muss eine positive Ganzzahl sein.', arimaLambdaNeedsPositive:'Die automatische Box-Cox-Transformation erfordert ausschließlich positive Beobachtungen.', arimaFitSummary:'ARIMA-Modellanpassung', arimaModel:'Modell', arimaObservations:'Verwendete Beobachtungen', arimaInnovationVariance:'Innovationsvarianz', arimaConvergenceCode:'Konvergenzcode', arimaCoefficients:'Modellkoeffizienten', arimaForecast:'Prognose', arimaPredictionIntervals:'Prognoseintervall', arimaPlotTitle:'Beobachtete Reihe und ARIMA-Prognosen', arimaForecastStep:'Prognoseschritt', arimaForecastValue:'Prognosewert', arimaCumulativeOrder:'Zeitliche Reihenfolge', arimaWorksheetOrder:'Aktuelle Zeilenreihenfolge des Arbeitsblatts'
  },
  fr: {
    arima:'Prévision ARIMA', arimaSeriesVariable:'Série temporelle numérique', arimaOrder:'Ordre temporel', arimaFrequency:'Fréquence saisonnière', arimaForecastHorizon:'Horizon de prévision', arimaForecastLevel:'Niveau de l’intervalle de prévision', arimaMethod:'Méthode d’estimation', arimaBoxCox:'Transformation Box-Cox', arimaIncludeMean:'Inclure la moyenne (sans différenciation)', arimaIncludeDrift:'Inclure la dérive (avec une différenciation)', arimaBiasAdj:'Corriger le biais des prévisions retransfomées', arimaHint:'Sans variable d’ordre, l’ordre des lignes de la feuille est utilisé comme ordre temporel. La fréquence correspond au nombre d’observations par cycle saisonnier (12 mensuel, 4 trimestriel). Les termes saisonniers nécessitent une fréquence supérieure à 1. Les valeurs manquantes conservent leur position temporelle. La moyenne est ignorée après différenciation ; la dérive est disponible avec une différenciation.', arimaLoadExample:'Charger un exemple synthétique ARIMA mensuel', arimaNumericSeriesRequired:'Sélectionnez une série numérique et, facultativement, une variable d’ordre distincte.', arimaNeedsTenObservations:'Au moins dix lignes avec des observations numériques sont nécessaires.', arimaInvalidOrders:'Les ordres ARIMA et la fréquence doivent être des entiers non négatifs ; la fréquence doit être positive.', arimaSeasonalityNeedsFrequency:'Les ordres saisonniers nécessitent une fréquence supérieure à 1.', arimaInvalidHorizon:'L’horizon doit être un entier positif.', arimaLambdaNeedsPositive:'La transformation Box-Cox automatique exige des observations toutes positives.', arimaFitSummary:'Ajustement du modèle ARIMA', arimaModel:'Modèle', arimaObservations:'Observations utilisées', arimaInnovationVariance:'Variance des innovations', arimaConvergenceCode:'Code de convergence', arimaCoefficients:'Coefficients du modèle', arimaForecast:'Prévision', arimaPredictionIntervals:'Intervalle de prévision', arimaPlotTitle:'Série observée et prévisions ARIMA', arimaForecastStep:'Étape de prévision', arimaForecastValue:'Valeur prévue', arimaCumulativeOrder:'Ordre temporel', arimaWorksheetOrder:'Ordre actuel des lignes de la feuille'
  },
  'pt-BR': {
    arima:'Previsão ARIMA', arimaSeriesVariable:'Série temporal numérica', arimaOrder:'Ordem temporal', arimaFrequency:'Frequência sazonal', arimaForecastHorizon:'Horizonte de previsão', arimaForecastLevel:'Nível do intervalo de previsão', arimaMethod:'Método de estimação', arimaBoxCox:'Transformação Box-Cox', arimaIncludeMean:'Incluir média (sem diferenciação)', arimaIncludeDrift:'Incluir deriva (com uma diferença)', arimaBiasAdj:'Ajustar viés das previsões retrotransformadas', arimaHint:'Se nenhuma variável de ordenação for selecionada, a ordem das linhas da planilha será usada como ordem temporal. A frequência é o número de observações por ciclo sazonal (12 mensal, 4 trimestral). Termos sazonais exigem frequência maior que 1. Valores ausentes mantêm suas posições temporais. A média é ignorada após diferenciação; a deriva fica disponível com uma diferença.', arimaLoadExample:'Carregar exemplo sintético ARIMA mensal', arimaNumericSeriesRequired:'Selecione uma série numérica e uma variável de ordenação opcional distinta.', arimaNeedsTenObservations:'São necessárias pelo menos dez linhas com observações numéricas.', arimaInvalidOrders:'As ordens ARIMA e a frequência devem ser inteiros não negativos; a frequência deve ser positiva.', arimaSeasonalityNeedsFrequency:'As ordens sazonais exigem frequência maior que 1.', arimaInvalidHorizon:'O horizonte deve ser um inteiro positivo.', arimaLambdaNeedsPositive:'A transformação Box-Cox automática exige que todas as observações sejam positivas.', arimaFitSummary:'Ajuste do modelo ARIMA', arimaModel:'Modelo', arimaObservations:'Observações utilizadas', arimaInnovationVariance:'Variância das inovações', arimaConvergenceCode:'Código de convergência', arimaCoefficients:'Coeficientes do modelo', arimaForecast:'Previsão', arimaPredictionIntervals:'Intervalo de previsão', arimaPlotTitle:'Série observada e previsões ARIMA', arimaForecastStep:'Etapa da previsão', arimaForecastValue:'Valor previsto', arimaCumulativeOrder:'Ordem temporal', arimaWorksheetOrder:'Ordem atual das linhas da planilha'
  },
};
for (const [code, labels] of Object.entries(arimaTranslations)) Object.assign(translations[code], labels);


const autoArimaTranslations = {
  en: {
    arimaMode:'Model selection mode', arimaManual:'Manual orders', arimaAutomatic:'Automatic selection', arimaModelsTried:'Models evaluated', arimaInformationCriterion:'Information criterion', arimaStepwise:'Use stepwise search (off = exhaustive within bounds)', arimaSearchLimit:'Maximum models in stepwise search', arimaMaxOrder:'Maximum total AR/MA order', arimaMaxDifferencing:'Maximum non-seasonal differencing', arimaMaxSeasonalDifferencing:'Maximum seasonal differencing', arimaUnitRootTest:'Test for non-seasonal differencing', arimaSeasonalTest:'Test for seasonal differencing', arimaStationary:'Restrict to stationary models (no differencing)', arimaAllowMean:'Allow a mean term', arimaAllowDrift:'Allow a drift term', arimaInvalidSearchLimit:'Stepwise search limit must be a positive integer.', arimaAutoHint:'Automatic selection uses rStats.js autoArima(). It chooses differencing using the selected unit-root tests, then searches models by AICc/AIC/BIC. Stepwise search is faster; exhaustive search evaluates all models within the specified order bounds and may take substantially longer. Seasonal models require frequency above one.'
  },
  ja: {
    arimaMode:'モデル選択方法', arimaManual:'次数を手動指定', arimaAutomatic:'自動選択', arimaModelsTried:'評価したモデル数', arimaInformationCriterion:'情報量規準', arimaStepwise:'ステップワイズ探索を使う（オフの場合は範囲内を全探索）', arimaSearchLimit:'ステップワイズ探索の最大モデル数', arimaMaxOrder:'AR/MA次数の合計上限', arimaMaxDifferencing:'非季節差分の最大次数', arimaMaxSeasonalDifferencing:'季節差分の最大次数', arimaUnitRootTest:'非季節差分の検定', arimaSeasonalTest:'季節差分の検定', arimaStationary:'定常モデルに限定する（差分なし）', arimaAllowMean:'平均項を許可する', arimaAllowDrift:'ドリフト項を許可する', arimaInvalidSearchLimit:'ステップワイズ探索の最大モデル数は正の整数で指定してください。', arimaAutoHint:'自動選択ではrStats.jsのautoArima()を使用します。選択した単位根検定で差分次数を決め、AICc/AIC/BICでモデルを探索します。ステップワイズ探索は高速です。全探索は指定範囲の全モデルを評価するため、大幅に時間がかかる場合があります。季節モデルには周期2以上が必要です。'
  },
  zh: {
    arimaMode:'模型选择模式', arimaManual:'手动指定阶数', arimaAutomatic:'自动选择', arimaModelsTried:'评估的模型数', arimaInformationCriterion:'信息准则', arimaStepwise:'使用逐步搜索（关闭则在范围内穷举）', arimaSearchLimit:'逐步搜索的最大模型数', arimaMaxOrder:'AR/MA 总阶数上限', arimaMaxDifferencing:'最大非季节差分阶数', arimaMaxSeasonalDifferencing:'最大季节差分阶数', arimaUnitRootTest:'非季节差分检验', arimaSeasonalTest:'季节差分检验', arimaStationary:'限制为平稳模型（不差分）', arimaAllowMean:'允许均值项', arimaAllowDrift:'允许漂移项', arimaInvalidSearchLimit:'逐步搜索上限必须为正整数。', arimaAutoHint:'自动选择使用 rStats.js autoArima()。根据所选单位根检验确定差分阶数，再按 AICc/AIC/BIC 搜索模型。逐步搜索更快；穷举搜索会评估指定阶数范围内的所有模型，耗时可能明显更长。季节模型要求频率大于1。'
  },
  ko: {
    arimaMode:'모형 선택 방식', arimaManual:'차수 직접 지정', arimaAutomatic:'자동 선택', arimaModelsTried:'평가한 모형 수', arimaInformationCriterion:'정보 기준', arimaStepwise:'단계적 탐색 사용(해제하면 범위 내 전체 탐색)', arimaSearchLimit:'단계적 탐색 최대 모형 수', arimaMaxOrder:'AR/MA 총 차수 상한', arimaMaxDifferencing:'최대 비계절 차분 차수', arimaMaxSeasonalDifferencing:'최대 계절 차분 차수', arimaUnitRootTest:'비계절 차분 검정', arimaSeasonalTest:'계절 차분 검정', arimaStationary:'정상 모형으로 제한(차분 없음)', arimaAllowMean:'평균항 허용', arimaAllowDrift:'드리프트항 허용', arimaInvalidSearchLimit:'단계적 탐색 한도는 양의 정수여야 합니다.', arimaAutoHint:'자동 선택은 rStats.js autoArima()를 사용합니다. 선택한 단위근 검정으로 차분 차수를 정한 뒤 AICc/AIC/BIC로 모형을 탐색합니다. 단계적 탐색은 더 빠릅니다. 전체 탐색은 지정된 차수 범위의 모든 모형을 평가하므로 훨씬 오래 걸릴 수 있습니다. 계절 모형에는 빈도가 1보다 커야 합니다.'
  },
  es: {
    arimaMode:'Modo de selección del modelo', arimaManual:'Órdenes manuales', arimaAutomatic:'Selección automática', arimaModelsTried:'Modelos evaluados', arimaInformationCriterion:'Criterio de información', arimaStepwise:'Usar búsqueda escalonada (desactivado = búsqueda exhaustiva dentro de los límites)', arimaSearchLimit:'Máximo de modelos en búsqueda escalonada', arimaMaxOrder:'Orden AR/MA total máximo', arimaMaxDifferencing:'Diferenciación no estacional máxima', arimaMaxSeasonalDifferencing:'Diferenciación estacional máxima', arimaUnitRootTest:'Prueba para diferenciación no estacional', arimaSeasonalTest:'Prueba para diferenciación estacional', arimaStationary:'Restringir a modelos estacionarios (sin diferenciación)', arimaAllowMean:'Permitir término de media', arimaAllowDrift:'Permitir término de deriva', arimaInvalidSearchLimit:'El límite de búsqueda escalonada debe ser un entero positivo.', arimaAutoHint:'La selección automática utiliza autoArima() de rStats.js. Elige la diferenciación mediante las pruebas seleccionadas y busca modelos por AICc/AIC/BIC. La búsqueda escalonada es más rápida; la exhaustiva evalúa todos los modelos dentro de los límites y puede tardar bastante más. Los modelos estacionales requieren frecuencia mayor que uno.'
  },
  de: {
    arimaMode:'Modellauswahlmodus', arimaManual:'Manuelle Ordnungen', arimaAutomatic:'Automatische Auswahl', arimaModelsTried:'Bewertete Modelle', arimaInformationCriterion:'Informationskriterium', arimaStepwise:'Schrittweise Suche verwenden (aus = vollständige Suche innerhalb der Grenzen)', arimaSearchLimit:'Maximale Modellzahl bei schrittweiser Suche', arimaMaxOrder:'Maximale Gesamtordnung von AR/MA', arimaMaxDifferencing:'Maximale nicht-saisonale Differenzierung', arimaMaxSeasonalDifferencing:'Maximale saisonale Differenzierung', arimaUnitRootTest:'Test für nicht-saisonale Differenzierung', arimaSeasonalTest:'Test für saisonale Differenzierung', arimaStationary:'Auf stationäre Modelle beschränken (keine Differenzierung)', arimaAllowMean:'Mittelwertterm zulassen', arimaAllowDrift:'Driftterm zulassen', arimaInvalidSearchLimit:'Die Grenze der schrittweisen Suche muss eine positive Ganzzahl sein.', arimaAutoHint:'Die automatische Auswahl verwendet rStats.js autoArima(). Die Differenzierung wird anhand der ausgewählten Einheitswurzeltests bestimmt; anschließend werden Modelle nach AICc/AIC/BIC gesucht. Die schrittweise Suche ist schneller; die vollständige Suche bewertet alle Modelle innerhalb der Grenzen und kann deutlich länger dauern. Saisonale Modelle benötigen eine Frequenz über 1.'
  },
  fr: {
    arimaMode:'Mode de sélection du modèle', arimaManual:'Ordres manuels', arimaAutomatic:'Sélection automatique', arimaModelsTried:'Modèles évalués', arimaInformationCriterion:'Critère d’information', arimaStepwise:'Utiliser la recherche pas à pas (désactivé = recherche exhaustive dans les limites)', arimaSearchLimit:'Nombre maximal de modèles en recherche pas à pas', arimaMaxOrder:'Ordre AR/MA total maximal', arimaMaxDifferencing:'Différenciation non saisonnière maximale', arimaMaxSeasonalDifferencing:'Différenciation saisonnière maximale', arimaUnitRootTest:'Test de différenciation non saisonnière', arimaSeasonalTest:'Test de différenciation saisonnière', arimaStationary:'Limiter aux modèles stationnaires (sans différenciation)', arimaAllowMean:'Autoriser une constante moyenne', arimaAllowDrift:'Autoriser une dérive', arimaInvalidSearchLimit:'La limite de recherche pas à pas doit être un entier positif.', arimaAutoHint:'La sélection automatique utilise autoArima() de rStats.js. Elle choisit la différenciation avec les tests de racine unitaire sélectionnés, puis recherche les modèles selon AICc/AIC/BIC. La recherche pas à pas est plus rapide ; la recherche exhaustive évalue tous les modèles dans les limites et peut prendre beaucoup plus de temps. Les modèles saisonniers nécessitent une fréquence supérieure à 1.'
  },
  'pt-BR': {
    arimaMode:'Modo de seleção do modelo', arimaManual:'Ordens manuais', arimaAutomatic:'Seleção automática', arimaModelsTried:'Modelos avaliados', arimaInformationCriterion:'Critério de informação', arimaStepwise:'Usar busca passo a passo (desativado = busca exaustiva dentro dos limites)', arimaSearchLimit:'Máximo de modelos na busca passo a passo', arimaMaxOrder:'Ordem AR/MA total máxima', arimaMaxDifferencing:'Diferenciação não sazonal máxima', arimaMaxSeasonalDifferencing:'Diferenciação sazonal máxima', arimaUnitRootTest:'Teste para diferenciação não sazonal', arimaSeasonalTest:'Teste para diferenciação sazonal', arimaStationary:'Restringir a modelos estacionários (sem diferenciação)', arimaAllowMean:'Permitir termo de média', arimaAllowDrift:'Permitir termo de deriva', arimaInvalidSearchLimit:'O limite da busca passo a passo deve ser um inteiro positivo.', arimaAutoHint:'A seleção automática usa autoArima() do rStats.js. Escolhe a diferenciação pelos testes de raiz unitária selecionados e busca modelos por AICc/AIC/BIC. A busca passo a passo é mais rápida; a busca exaustiva avalia todos os modelos dentro dos limites e pode demorar muito mais. Modelos sazonais exigem frequência maior que 1.'
  },
};
for (const [code, labels] of Object.entries(autoArimaTranslations)) Object.assign(translations[code], labels);


const autoArimaTraceTranslations = {
  en: { arimaSearchTrace:'Automatic search trace', arimaConstant:'Constant' },
  ja: { arimaSearchTrace:'自動ARIMA探索の履歴', arimaConstant:'定数項' },
  zh: { arimaSearchTrace:'自动搜索轨迹', arimaConstant:'常数项' },
  ko: { arimaSearchTrace:'자동 탐색 기록', arimaConstant:'상수항' },
  es: { arimaSearchTrace:'Registro de búsqueda automática', arimaConstant:'Constante' },
  de: { arimaSearchTrace:'Protokoll der automatischen Suche', arimaConstant:'Konstante' },
  fr: { arimaSearchTrace:'Trace de la recherche automatique', arimaConstant:'Constante' },
  'pt-BR': { arimaSearchTrace:'Registro da busca automática', arimaConstant:'Constante' },
};
for (const [code, labels] of Object.entries(autoArimaTraceTranslations)) Object.assign(translations[code], labels);


const etsTranslations = {
  en: {
    ets:'ETS forecasting', etsSeriesVariable:'Numeric time series', etsModel:'ETS model', etsAutomatic:'Automatic model selection',
    etsDamped:'Damped trend', etsFrequency:'Seasonal frequency', etsForecastHorizon:'Forecast horizon', etsInformationCriterion:'Model selection criterion',
    etsEstimationCriterion:'Estimation criterion', etsLikelihood:'Maximum likelihood', etsOneStepMse:'One-step mean squared error', etsNmse:'Horizons averaged for AMSE',
    etsBoxCoxLambda:'Box-Cox lambda (blank = none)', etsNoTransform:'No transformation', etsOptionalFixed:'blank = estimate', etsAdditiveOnly:'Consider additive models only when selecting Z components',
    etsAllowMultiplicativeTrend:'Allow multiplicative trend when selecting trend', etsRestrictModels:'Exclude inadmissible model combinations', etsSimulationPaths:'Simulation paths (when required)', etsEngineDefault:'Engine default',
    etsRandomSeed:'Simulation seed', etsOptional:'Optional', etsForecastBiasAdj:'Bias-adjust back-transformed forecasts',
    etsHint:'ETS uses exponential-smoothing state-space models. Z in a model position lets rStats.js select that component using the selected information criterion. Blank smoothing parameters are estimated by the engine. Missing observations retain their time positions. Multiplicative components require positive data. The forecast interval may use simulation for some model classes; set paths and seed for reproducibility.',
    etsLoadExample:'Load synthetic monthly ETS example', etsNumericSeriesRequired:'Select a numeric time series and, optionally, a different time-order variable.',
    etsNeedsTwoObservations:'At least two non-missing numeric observations are required.', etsInvalidForecastOptions:'Frequency and horizon must be positive integers, and the interval level must be between 0 and 100.',
    etsInvalidModel:'Enter a valid three-letter ETS model (A/M/Z for error; A/M/N/Z for trend and season).',
    etsMultiplicativeNeedsPositive:'A fixed multiplicative component requires all observed values to be positive.',
    etsLambdaNeedsPositive:'Box-Cox transformation requires all observed values to be positive.', etsInvalidNmse:'The AMSE horizon count must be an integer from 1 to 30.',
    etsInvalidSmoothingParameter:'Fixed smoothing parameters must be finite numbers.', etsInvalidSimulationOptions:'Simulation paths must be a positive integer and the seed must be an integer.',
    etsFitSummary:'ETS model fit', etsObservations:'Observed values', etsParametersCount:'Estimated parameters', etsOrderVariable:'Time order',
    etsCriteria:'Model criteria and fit statistics', etsParameters:'Smoothing parameters and initial states', etsForecast:'Forecast', etsPredictionIntervals:'Prediction interval levels',
    etsPlotTitle:'Observed series and ETS forecasts', etsLogLikelihood:'Log-likelihood', etsSigma2:'Error variance', etsMse:'One-step MSE', etsAmse:'Average multi-step MSE',
    yes:'Yes', no:'No',
    etsDampedTrendRequired:'A damped trend requires a trend component in the selected model.',
    etsDiagnostics:"Residual diagnostics",
    etsDiagnosticsHint:"Ljung–Box tests and residual ACF/PACF are calculated by rStats.js. Accuracy measures use the fitted values on the original data scale.",
    etsLjungBox:"Ljung–Box statistic",
    etsLjungBoxDf:"Degrees of freedom",
    etsLjungBoxP:"Ljung–Box p-value",
    etsLjungBoxLag:"Test lag",
    etsAccuracy:"In-sample accuracy",
    etsAcf:"Residual ACF",
    etsPacf:"Residual PACF",
    tscv:"Rolling-origin forecast validation",
    tscvHint:"rStats.js tsCV() refits the selected ETS or ARIMA model at each eligible origin. The initial training window is preserved; early or failed fits remain missing rather than being imputed.",
    tscvLoadExample:"Load synthetic monthly validation example",
    tscvNumericSeriesRequired:"Select a numeric time series and, optionally, a different time-order variable.",
    tscvInvalidOptions:"Frequency, horizon, and initial training window must be valid positive integers; the initial window must be shorter than the series.",
    tscvInsufficientData:"The series does not contain enough observed values for the initial training window and forecast horizon.",
    tscvInitialFitFailed:"The ETS model could not be fitted at the initial training window.",
    tscvNoValidForecasts:"No valid rolling-origin forecasts were produced for at least one horizon.",
    tscvResultsTitle:"Rolling-origin cross-validation",
    tscvResultsHint:"Each horizon is scored across all valid forecast origins. MASE is scaled using the first training window.",
    tscvInitialWindow:"Initial training window",
    tscvValidForecasts:"Valid forecast errors",
    tscvRmseByHorizon:"RMSE by forecast horizon",
    tscvMethodHint:"The model is re-estimated at each origin using only observations available at that time. Missing and failed forecasts are excluded by rStats.js accuracy().",
    decomposition:"Seasonal decomposition",
    decompMethod:"Decomposition method",
    decompSeasonalWindow:"Seasonal loess window (number or periodic)",
    decompRobust:"Use robust fitting",
    decompSeasonalDegree:"Seasonal loess degree",
    decompTrendDegree:"Trend loess degree",
    decompLowpassDegree:"Low-pass loess degree",
    decompTrendWindow:"Trend window",
    decompLowpassWindow:"Low-pass window",
    decompSeasonalJump:"Seasonal jump",
    decompTrendJump:"Trend jump",
    decompLowpassJump:"Low-pass jump",
    decompInnerIterations:"Inner iterations",
    decompOuterIterations:"Outer robustness iterations",
    decompEngineDefault:"Engine default",
    decompHint:"MSTL supports missing observations by interpolation and preserves their positions in the remainder. STL requires a complete series and more than two seasonal periods. Leave advanced numeric options blank to use rStats.js defaults.",
    decompLoadExample:"Load synthetic monthly decomposition example",
    decompNumericSeriesRequired:"Select a numeric time series and, optionally, a different time-order variable.",
    decompInvalidFrequency:"Seasonal frequency must be a positive integer.",
    decompInvalidSWindow:"Enter a positive seasonal window or the word periodic.",
    decompNeedsTwoPeriods:"Seasonal decomposition requires more than two complete seasonal periods.",
    decompStlNoMissing:"STL requires a complete series; choose MSTL to handle missing observations.",
    decompNeedsTwoObservations:"MSTL requires at least two observed values.",
    decompInvalidOptions:"Advanced STL options must be finite numeric values.",
    decompResultsTitle:"Seasonal decomposition results",
    decompObservations:"Observed values",
    decompObserved:"Observed series",
    decompSeasonal:"Seasonal component",
    decompTrend:"Trend component",
    decompRemainder:"Remainder",
    decompRobustWeights:"Robustness weights",
    decompWindows:"Windows (s, t, l)",
    decompDegrees:"Degrees (s, t, l)",
    decompJumps:"Jumps (s, t, l)",
    stationarity:"Stationarity and differencing",
    stationNumericSeriesRequired:"Select a numeric time series and, optionally, a different time-order variable.",
    stationInvalidOptions:"Frequency, maximum differencing orders, and alpha must be valid values.",
    stationInsufficientData:"At least 10 observed values are required for these tests.",
    stationSeasonalNeedsTwoPeriods:"The seasonal-strength test requires more than two observed seasonal periods.",
    stationOcsbNeedsMoreData:"OCSB requires more than frequency + 5 observed values.",
    stationResultsTitle:"Differencing recommendations",
    stationInterpretationHint:"These are test-based suggestions for ARIMA preparation, not automatic model fits. Review the data and plots before applying differencing.",
    stationNonseasonalD:"Suggested non-seasonal differencing (d)",
    stationSeasonalD:"Suggested seasonal differencing (D)",
    stationMissingOmitted:"Missing values omitted by tests",
    stationTestsUsed:"Tests and settings",
    stationNonseasonalTest:"Non-seasonal unit-root test",
    stationSeasonalTest:"Seasonal differencing test",
    stationAlpha:"Significance level (alpha)",
    stationDeterministic:"Deterministic terms",
    stationLevel:"Level / intercept",
    stationTrend:"Level and trend",
    stationMaxD:"Maximum d",
    stationSeasonalityStrength:"Seasonal strength (MSTL)",
    stationMaxSeasonalD:"Maximum D",
    stationNotSeasonal:"Not seasonal (D set to 0)",
    stationHint:"ndiffs() and nsdiffs() are run by rStats.js. Missing observations are omitted from these tests; gaps in time are not interpolated. For frequency 1, seasonal differencing is skipped.",
    stationLoadExample:"Load synthetic monthly stationarity example",
    stationOrderHint:"Use the suggested d and D as starting points only. The appropriate orders depend on the model, sample length, seasonal structure, and residual diagnostics.",
    stationApplyToArima:'Apply d and D to manual ARIMA settings',
    tscvModelFamily:"Forecast model family",
    tscvArimaMissingNotSupported:"ARIMA cross-validation requires a complete series; choose ETS when observations are missing.",
    tscvAutoLambdaArimaOnly:"Automatic Box-Cox lambda is available only for ARIMA validation; enter a numeric lambda for ETS.",
  },
  ja: {
    ets:'ETS時系列予測', etsSeriesVariable:'数値時系列', etsModel:'ETSモデル', etsAutomatic:'自動モデル選択',
    etsDamped:'減衰トレンド', etsFrequency:'季節周期', etsForecastHorizon:'予測期間', etsInformationCriterion:'モデル選択規準',
    etsEstimationCriterion:'推定規準', etsLikelihood:'最尤法', etsOneStepMse:'1期先誤差の平均二乗', etsNmse:'AMSEで平均する予測期間数',
    etsBoxCoxLambda:'Box-Coxのlambda（空欄＝変換なし）', etsNoTransform:'変換なし', etsOptionalFixed:'空欄＝推定', etsAdditiveOnly:'Z成分の選択時に加法モデルのみを検討',
    etsAllowMultiplicativeTrend:'トレンド選択時に乗法トレンドを許可', etsRestrictModels:'許容されないモデルの組み合わせを除外', etsSimulationPaths:'シミュレーション経路数（必要な場合）', etsEngineDefault:'エンジンの既定値',
    etsRandomSeed:'シミュレーションの乱数シード', etsOptional:'任意', etsForecastBiasAdj:'逆変換した予測値のバイアスを調整',
    etsHint:'ETSは指数平滑状態空間モデルを使用します。モデル指定のZは、その成分をrStats.jsが情報量規準に基づいて選択する指定です。平滑化パラメータを空欄にするとエンジンが推定します。欠損観測の時点は保持されます。乗法成分には正のデータが必要です。一部のモデルでは予測区間にシミュレーションを使用します。再現性が必要な場合は経路数と乱数シードを指定してください。',
    etsLoadExample:'月次ETS合成例を読み込む', etsNumericSeriesRequired:'数値時系列と、必要に応じて異なる時間順序変数を選択してください。',
    etsNeedsTwoObservations:'欠損でない数値観測が2件以上必要です。', etsInvalidForecastOptions:'頻度と予測期間は正の整数、区間水準は0より大きく100未満で指定してください。',
    etsInvalidModel:'有効な3文字のETSモデルを指定してください（誤差はA/M/Z、トレンドと季節成分はA/M/N/Z）。',
    etsMultiplicativeNeedsPositive:'乗法成分を固定する場合、すべての観測値が正である必要があります。',
    etsLambdaNeedsPositive:'Box-Cox変換には、すべての観測値が正である必要があります。', etsInvalidNmse:'AMSEの予測期間数は1～30の整数で指定してください。',
    etsInvalidSmoothingParameter:'固定する平滑化パラメータは有限の数値で指定してください。', etsInvalidSimulationOptions:'シミュレーション経路数は正の整数、乱数シードは整数で指定してください。',
    etsFitSummary:'ETSモデルの推定結果', etsObservations:'観測値数', etsParametersCount:'推定パラメータ数', etsOrderVariable:'時間順序',
    etsCriteria:'モデル選択規準・適合度統計量', etsParameters:'平滑化パラメータと初期状態', etsForecast:'予測', etsPredictionIntervals:'予測区間の信頼水準',
    etsPlotTitle:'観測系列とETS予測', etsLogLikelihood:'対数尤度', etsSigma2:'誤差分散', etsMse:'1期先MSE', etsAmse:'多段階MSEの平均',
    yes:'はい', no:'いいえ',
    etsDampedTrendRequired:'減衰トレンドを指定するには、モデルにトレンド成分が必要です。',
    etsDiagnostics:"残差診断",
    etsDiagnosticsHint:"Ljung–Box検定と残差のACF/PACFはrStats.jsで計算します。予測精度は元のデータ尺度の当てはめ値を使用します。",
    etsLjungBox:"Ljung–Box統計量",
    etsLjungBoxDf:"自由度",
    etsLjungBoxP:"Ljung–Box検定 p値",
    etsLjungBoxLag:"検定ラグ",
    etsAccuracy:"標本内予測精度",
    etsAcf:"残差の自己相関（ACF）",
    etsPacf:"残差の偏自己相関（PACF）",
    tscv:"ローリングオリジン時系列交差検証",
    tscvHint:"rStats.jsのtsCV()で、予測可能な各時点ごとにETSまたはARIMAモデルを再推定します。初期学習期間を保持し、初期段階や推定失敗による欠損は補完しません。",
    tscvLoadExample:"月次交差検証用の合成例を読み込む",
    tscvNumericSeriesRequired:"数値時系列と、必要に応じて異なる時間順序変数を選択してください。",
    tscvInvalidOptions:"頻度、予測期間、初期学習期間は有効な正の整数で指定し、初期学習期間は系列長より短くしてください。",
    tscvInsufficientData:"初期学習期間と予測期間に対して、観測値が不足しています。",
    tscvInitialFitFailed:"初期学習期間でETSモデルを推定できませんでした。",
    tscvNoValidForecasts:"少なくとも1つの予測期間で有効なローリング予測が得られませんでした。",
    tscvResultsTitle:"ローリングオリジン交差検証",
    tscvResultsHint:"各予測期間について、有効なすべての予測起点で精度を評価します。MASEの尺度は最初の学習期間から求めます。",
    tscvInitialWindow:"初期学習期間",
    tscvValidForecasts:"有効な予測誤差数",
    tscvRmseByHorizon:"予測期間別RMSE",
    tscvMethodHint:"各起点で、その時点までに得られた観測値だけを使ってモデルを再推定します。欠損・推定失敗の予測はrStats.jsのaccuracy()により除外されます。",
    decomposition:"季節分解",
    decompMethod:"分解方法",
    decompSeasonalWindow:"季節LOESSウィンドウ（数値またはperiodic）",
    decompRobust:"ロバスト推定を使用",
    decompSeasonalDegree:"季節LOESS次数",
    decompTrendDegree:"トレンドLOESS次数",
    decompLowpassDegree:"ローパスLOESS次数",
    decompTrendWindow:"トレンドウィンドウ",
    decompLowpassWindow:"ローパスウィンドウ",
    decompSeasonalJump:"季節ジャンプ",
    decompTrendJump:"トレンドジャンプ",
    decompLowpassJump:"ローパスジャンプ",
    decompInnerIterations:"内部反復回数",
    decompOuterIterations:"ロバスト反復回数",
    decompEngineDefault:"エンジンの既定値",
    decompHint:"MSTLは欠損観測を補間して処理し、残差では欠損位置を保持します。STLは欠損のない系列と2周期を超えるデータを必要とします。高度な数値オプションを空欄にするとrStats.jsの既定値を使用します。",
    decompLoadExample:"月次季節分解の合成例を読み込む",
    decompNumericSeriesRequired:"数値時系列と、必要に応じて異なる時間順序変数を選択してください。",
    decompInvalidFrequency:"季節頻度は正の整数で指定してください。",
    decompInvalidSWindow:"正の季節ウィンドウ、またはperiodicを指定してください。",
    decompNeedsTwoPeriods:"季節分解には2周期を超える完全な系列が必要です。",
    decompStlNoMissing:"STLは欠損のない系列を必要とします。欠損がある場合はMSTLを選択してください。",
    decompNeedsTwoObservations:"MSTLには欠損でない観測値が2件以上必要です。",
    decompInvalidOptions:"高度なSTLオプションは有限の数値で指定してください。",
    decompResultsTitle:"季節分解の結果",
    decompObservations:"観測値数",
    decompObserved:"観測系列",
    decompSeasonal:"季節成分",
    decompTrend:"トレンド成分",
    decompRemainder:"残差成分",
    decompRobustWeights:"ロバスト重み",
    decompWindows:"ウィンドウ（s, t, l）",
    decompDegrees:"次数（s, t, l）",
    decompJumps:"ジャンプ（s, t, l）",
    stationarity:"定常性・差分次数の検討",
    stationNumericSeriesRequired:"数値時系列と、必要に応じて異なる時間順序変数を選択してください。",
    stationInvalidOptions:"頻度、最大差分次数、alphaを有効な値で指定してください。",
    stationInsufficientData:"これらの検定には、観測値が10件以上必要です。",
    stationSeasonalNeedsTwoPeriods:"季節強度検定には、2周期を超える観測値が必要です。",
    stationOcsbNeedsMoreData:"OCSBには、頻度+5を超える観測値が必要です。",
    stationResultsTitle:"差分次数の推奨",
    stationInterpretationHint:"これはARIMAモデル準備のための検定に基づく提案であり、自動的なモデル推定ではありません。差分を適用する前にデータとグラフを確認してください。",
    stationNonseasonalD:"非季節差分の推奨次数（d）",
    stationSeasonalD:"季節差分の推奨次数（D）",
    stationMissingOmitted:"検定で除外した欠損値",
    stationTestsUsed:"使用した検定と設定",
    stationNonseasonalTest:"非季節単位根検定",
    stationSeasonalTest:"季節差分検定",
    stationAlpha:"有意水準（alpha）",
    stationDeterministic:"決定論的項",
    stationLevel:"水準・切片",
    stationTrend:"水準とトレンド",
    stationMaxD:"dの最大値",
    stationSeasonalityStrength:"季節強度（MSTL）",
    stationMaxSeasonalD:"Dの最大値",
    stationNotSeasonal:"非季節系列（D=0）",
    stationHint:"ndiffs()とnsdiffs()はrStats.jsで実行します。欠損観測は検定から除外し、時間のギャップは補間しません。頻度が1の場合、季節差分検定は省略します。",
    stationLoadExample:"月次定常性検討の合成例を読み込む",
    stationOrderHint:"推奨されたdとDは出発点としてのみ使用してください。適切な次数はモデル、標本数、季節構造、残差診断によって異なります。",
    stationApplyToArima:'d・Dを手動ARIMA設定に反映',
    tscvModelFamily:"予測モデル",
    tscvArimaMissingNotSupported:"ARIMA交差検証には欠損のない系列が必要です。欠損がある場合はETSを選択してください。",
    tscvAutoLambdaArimaOnly:"Box-Coxの自動lambdaはARIMA検証のみで使用できます。ETSでは数値lambdaを指定してください。",
  },
  zh: {
    ets:'ETS 时间序列预测', etsSeriesVariable:'数值时间序列', etsModel:'ETS 模型', etsAutomatic:'自动选择模型', etsDamped:'阻尼趋势', etsFrequency:'季节频率', etsForecastHorizon:'预测期数',
    etsInformationCriterion:'模型选择准则', etsEstimationCriterion:'估计准则', etsLikelihood:'最大似然', etsOneStepMse:'一步预测均方误差', etsNmse:'AMSE 平均的预测期数',
    etsBoxCoxLambda:'Box-Cox lambda（留空表示不变换）', etsNoTransform:'不变换', etsOptionalFixed:'留空表示估计', etsAdditiveOnly:'选择 Z 成分时仅考虑加法模型',
    etsAllowMultiplicativeTrend:'选择趋势时允许乘法趋势', etsRestrictModels:'排除不允许的模型组合', etsSimulationPaths:'模拟路径数（如需要）', etsEngineDefault:'引擎默认值',
    etsRandomSeed:'模拟随机种子', etsOptional:'可选', etsForecastBiasAdj:'校正反变换预测的偏差', etsHint:'ETS 使用指数平滑状态空间模型。模型位置中的 Z 表示由 rStats.js 按所选信息准则选择该成分。留空的平滑参数由引擎估计。缺失观测保留其时间位置。乘法成分要求数据为正。部分模型类别的预测区间使用模拟；如需复现，请指定路径数和随机种子。',
    etsLoadExample:'加载合成月度 ETS 示例', etsNumericSeriesRequired:'请选择数值时间序列，并可选择不同的时间排序变量。', etsNeedsTwoObservations:'至少需要两个非缺失数值观测。',
    etsInvalidForecastOptions:'频率和预测期数必须为正整数，区间水平必须介于 0 和 100 之间。', etsInvalidModel:'请输入有效的三字母 ETS 模型。',
    etsMultiplicativeNeedsPositive:'固定乘法成分要求所有观测值均为正。', etsLambdaNeedsPositive:'Box-Cox 变换要求所有观测值均为正。', etsInvalidNmse:'AMSE 预测期数必须为 1 至 30 的整数。',
    etsInvalidSmoothingParameter:'固定平滑参数必须为有限数值。', etsInvalidSimulationOptions:'模拟路径数必须为正整数，随机种子必须为整数。',
    etsFitSummary:'ETS 模型拟合', etsObservations:'观测值', etsParametersCount:'估计参数数', etsOrderVariable:'时间顺序', etsCriteria:'模型准则与拟合统计量',
    etsParameters:'平滑参数与初始状态', etsForecast:'预测', etsPredictionIntervals:'预测区间水平', etsPlotTitle:'观测序列与 ETS 预测', etsLogLikelihood:'对数似然', etsSigma2:'误差方差', etsMse:'一步 MSE', etsAmse:'多步 MSE 均值', yes:'是', no:'否',
    etsDampedTrendRequired:'阻尼趋势要求所选模型包含趋势成分。',
    etsDiagnostics:"残差诊断",
    etsDiagnosticsHint:"Ljung–Box 检验和残差 ACF/PACF 由 rStats.js 计算。精度指标使用原始数据尺度上的拟合值。",
    etsLjungBox:"Ljung–Box 统计量",
    etsLjungBoxDf:"自由度",
    etsLjungBoxP:"Ljung–Box p 值",
    etsLjungBoxLag:"检验滞后阶数",
    etsAccuracy:"样本内预测精度",
    etsAcf:"残差自相关（ACF）",
    etsPacf:"残差偏自相关（PACF）",
    tscv:"滚动起点预测验证",
    tscvHint:"rStats.js 的 tsCV() 在每个可用起点重新拟合所选 ETS 或 ARIMA 模型。保留初始训练窗口；早期或失败的拟合保持缺失，不进行填补。",
    tscvLoadExample:"加载合成月度验证示例",
    tscvNumericSeriesRequired:"请选择数值时间序列，并可选择不同的时间排序变量。",
    tscvInvalidOptions:"频率、预测期数和初始训练窗口必须为有效正整数，且初始窗口必须短于序列。",
    tscvInsufficientData:"观测值不足以满足初始训练窗口和预测期数。",
    tscvInitialFitFailed:"无法在初始训练窗口拟合 ETS 模型。",
    tscvNoValidForecasts:"至少一个预测期没有产生有效的滚动起点预测。",
    tscvResultsTitle:"滚动起点交叉验证",
    tscvResultsHint:"每个预测期均汇总所有有效预测起点的误差。MASE 使用第一个训练窗口进行缩放。",
    tscvInitialWindow:"初始训练窗口",
    tscvValidForecasts:"有效预测误差数",
    tscvRmseByHorizon:"各预测期 RMSE",
    tscvMethodHint:"每个起点只使用当时可用的观测值重新估计模型。缺失和失败的预测由 rStats.js accuracy() 排除。",
    decomposition:"季节分解",
    decompMethod:"分解方法",
    decompSeasonalWindow:"季节 LOESS 窗口（数值或 periodic）",
    decompRobust:"使用稳健拟合",
    decompSeasonalDegree:"季节 LOESS 次数",
    decompTrendDegree:"趋势 LOESS 次数",
    decompLowpassDegree:"低通 LOESS 次数",
    decompTrendWindow:"趋势窗口",
    decompLowpassWindow:"低通窗口",
    decompSeasonalJump:"季节跳步",
    decompTrendJump:"趋势跳步",
    decompLowpassJump:"低通跳步",
    decompInnerIterations:"内部迭代次数",
    decompOuterIterations:"稳健迭代次数",
    decompEngineDefault:"引擎默认值",
    decompHint:"MSTL 通过插值处理缺失观测，并在余项中保留其位置。STL 要求完整序列且长度超过两个季节周期。高级数值选项留空时使用 rStats.js 默认值。",
    decompLoadExample:"加载合成月度季节分解示例",
    decompNumericSeriesRequired:"请选择数值时间序列，并可选择不同的时间排序变量。",
    decompInvalidFrequency:"季节频率必须为正整数。",
    decompInvalidSWindow:"请输入正的季节窗口或 periodic。",
    decompNeedsTwoPeriods:"季节分解要求序列长度超过两个完整季节周期。",
    decompStlNoMissing:"STL 要求完整数据；存在缺失值时请选择 MSTL。",
    decompNeedsTwoObservations:"MSTL 至少需要两个非缺失观测值。",
    decompInvalidOptions:"高级 STL 选项必须为有限数值。",
    decompResultsTitle:"季节分解结果",
    decompObservations:"观测值",
    decompObserved:"观测序列",
    decompSeasonal:"季节成分",
    decompTrend:"趋势成分",
    decompRemainder:"余项",
    decompRobustWeights:"稳健权重",
    decompWindows:"窗口（s, t, l）",
    decompDegrees:"次数（s, t, l）",
    decompJumps:"跳步（s, t, l）",
    stationarity:"平稳性与差分阶数",
    stationNumericSeriesRequired:"请选择数值时间序列，并可选择不同的时间排序变量。",
    stationInvalidOptions:"频率、最大差分阶数和 alpha 必须为有效值。",
    stationInsufficientData:"这些检验至少需要 10 个有效观测值。",
    stationSeasonalNeedsTwoPeriods:"季节强度检验需要超过两个季节周期的观测值。",
    stationOcsbNeedsMoreData:"OCSB 需要超过 frequency + 5 个有效观测值。",
    stationResultsTitle:"差分阶数建议",
    stationInterpretationHint:"这些是用于 ARIMA 建模准备的检验建议，并非自动拟合模型。应用差分前请检查数据和图形。",
    stationNonseasonalD:"建议的非季节差分阶数（d）",
    stationSeasonalD:"建议的季节差分阶数（D）",
    stationMissingOmitted:"检验中排除的缺失值",
    stationTestsUsed:"检验与设置",
    stationNonseasonalTest:"非季节单位根检验",
    stationSeasonalTest:"季节差分检验",
    stationAlpha:"显著性水平（alpha）",
    stationDeterministic:"确定性项",
    stationLevel:"水平 / 截距",
    stationTrend:"水平与趋势",
    stationMaxD:"最大 d",
    stationSeasonalityStrength:"季节强度（MSTL）",
    stationMaxSeasonalD:"最大 D",
    stationNotSeasonal:"非季节数据（D=0）",
    stationHint:"ndiffs() 和 nsdiffs() 由 rStats.js 执行。缺失观测会从检验中排除，不会插补时间间隔。频率为 1 时跳过季节差分检验。",
    stationLoadExample:"加载合成月度平稳性示例",
    stationOrderHint:"建议的 d 和 D 仅作为起点；合适的阶数取决于模型、样本量、季节结构和残差诊断。",
    stationApplyToArima:'将 d 和 D 应用到手动 ARIMA 设置',
    tscvModelFamily:"预测模型类型",
    tscvArimaMissingNotSupported:"ARIMA 交叉验证要求完整序列；存在缺失值时请选择 ETS。",
    tscvAutoLambdaArimaOnly:"自动 Box-Cox lambda 仅适用于 ARIMA 验证；ETS 请指定数值 lambda。",
  },
  ko: {
    ets:'ETS 시계열 예측', etsSeriesVariable:'숫자형 시계열', etsModel:'ETS 모형', etsAutomatic:'자동 모형 선택', etsDamped:'감쇠 추세', etsFrequency:'계절 주기', etsForecastHorizon:'예측 기간',
    etsInformationCriterion:'모형 선택 기준', etsEstimationCriterion:'추정 기준', etsLikelihood:'최대우도', etsOneStepMse:'1단계 예측 평균제곱오차', etsNmse:'AMSE 평균 예측 기간 수',
    etsBoxCoxLambda:'Box-Cox lambda (빈칸은 변환 없음)', etsNoTransform:'변환 없음', etsOptionalFixed:'빈칸 = 추정', etsAdditiveOnly:'Z 성분 선택 시 가법 모형만 고려',
    etsAllowMultiplicativeTrend:'추세 선택 시 승법 추세 허용', etsRestrictModels:'허용되지 않는 모형 조합 제외', etsSimulationPaths:'시뮬레이션 경로 수(필요한 경우)', etsEngineDefault:'엔진 기본값',
    etsRandomSeed:'시뮬레이션 시드', etsOptional:'선택 사항', etsForecastBiasAdj:'역변환 예측의 편향 조정', etsHint:'ETS는 지수평활 상태공간 모형을 사용합니다. 모형 위치의 Z는 선택한 정보 기준에 따라 rStats.js가 해당 성분을 선택함을 뜻합니다. 빈 평활화 매개변수는 엔진이 추정합니다. 결측 관측의 시간 위치는 유지됩니다. 승법 성분에는 양수 데이터가 필요합니다. 일부 모형의 예측 구간은 시뮬레이션을 사용하며 재현성을 위해 경로 수와 시드를 지정할 수 있습니다.',
    etsLoadExample:'합성 월별 ETS 예제 불러오기', etsNumericSeriesRequired:'숫자형 시계열과 선택적으로 다른 시간 순서 변수를 선택하세요.', etsNeedsTwoObservations:'결측이 아닌 숫자 관측이 최소 2개 필요합니다.',
    etsInvalidForecastOptions:'빈도와 예측 기간은 양의 정수여야 하며 구간 수준은 0과 100 사이여야 합니다.', etsInvalidModel:'유효한 세 글자 ETS 모형을 입력하세요.',
    etsMultiplicativeNeedsPositive:'고정 승법 성분에는 모든 관측값이 양수여야 합니다.', etsLambdaNeedsPositive:'Box-Cox 변환에는 모든 관측값이 양수여야 합니다.', etsInvalidNmse:'AMSE 예측 기간 수는 1~30의 정수여야 합니다.',
    etsInvalidSmoothingParameter:'고정 평활화 매개변수는 유한한 숫자여야 합니다.', etsInvalidSimulationOptions:'시뮬레이션 경로 수는 양의 정수, 시드는 정수여야 합니다.',
    etsFitSummary:'ETS 모형 적합 결과', etsObservations:'관측값', etsParametersCount:'추정 매개변수 수', etsOrderVariable:'시간 순서', etsCriteria:'모형 기준 및 적합 통계량',
    etsParameters:'평활화 매개변수와 초기 상태', etsForecast:'예측', etsPredictionIntervals:'예측 구간 수준', etsPlotTitle:'관측 시계열과 ETS 예측', etsLogLikelihood:'로그우도', etsSigma2:'오차 분산', etsMse:'1단계 MSE', etsAmse:'다단계 MSE 평균', yes:'예', no:'아니요',
    etsDampedTrendRequired:'감쇠 추세를 사용하려면 선택한 모형에 추세 성분이 있어야 합니다.',
    etsDiagnostics:"잔차 진단",
    etsDiagnosticsHint:"Ljung–Box 검정과 잔차 ACF/PACF는 rStats.js가 계산합니다. 정확도 지표는 원래 데이터 척도의 적합값을 사용합니다.",
    etsLjungBox:"Ljung–Box 통계량",
    etsLjungBoxDf:"자유도",
    etsLjungBoxP:"Ljung–Box p값",
    etsLjungBoxLag:"검정 시차",
    etsAccuracy:"표본 내 예측 정확도",
    etsAcf:"잔차 자기상관(ACF)",
    etsPacf:"잔차 부분자기상관(PACF)",
    tscv:"롤링 원점 예측 검증",
    tscvHint:"rStats.js tsCV()가 각 유효 원점에서 선택한 ETS 또는 ARIMA 모형을 다시 적합합니다. 초기 학습 구간을 유지하며 초기 또는 실패한 적합은 보간하지 않고 결측으로 둡니다.",
    tscvLoadExample:"합성 월별 검증 예제 불러오기",
    tscvNumericSeriesRequired:"숫자형 시계열과 선택적으로 다른 시간 순서 변수를 선택하세요.",
    tscvInvalidOptions:"빈도, 예측 기간, 초기 학습 구간은 유효한 양의 정수여야 하며 초기 구간은 시계열보다 짧아야 합니다.",
    tscvInsufficientData:"초기 학습 구간과 예측 기간에 비해 관측값이 부족합니다.",
    tscvInitialFitFailed:"초기 학습 구간에서 ETS 모형을 적합하지 못했습니다.",
    tscvNoValidForecasts:"하나 이상의 예측 기간에서 유효한 롤링 예측을 생성하지 못했습니다.",
    tscvResultsTitle:"롤링 원점 교차검증",
    tscvResultsHint:"각 예측 기간은 모든 유효한 예측 원점의 오차를 요약합니다. MASE 척도는 첫 학습 구간을 사용합니다.",
    tscvInitialWindow:"초기 학습 구간",
    tscvValidForecasts:"유효한 예측 오차 수",
    tscvRmseByHorizon:"예측 기간별 RMSE",
    tscvMethodHint:"각 원점에서 해당 시점까지 사용 가능한 관측값만으로 모형을 다시 추정합니다. 결측 및 실패한 예측은 rStats.js accuracy()가 제외합니다.",
    decomposition:"계절 분해",
    decompMethod:"분해 방법",
    decompSeasonalWindow:"계절 LOESS 창(숫자 또는 periodic)",
    decompRobust:"강건 적합 사용",
    decompSeasonalDegree:"계절 LOESS 차수",
    decompTrendDegree:"추세 LOESS 차수",
    decompLowpassDegree:"저역통과 LOESS 차수",
    decompTrendWindow:"추세 창",
    decompLowpassWindow:"저역통과 창",
    decompSeasonalJump:"계절 점프",
    decompTrendJump:"추세 점프",
    decompLowpassJump:"저역통과 점프",
    decompInnerIterations:"내부 반복 횟수",
    decompOuterIterations:"강건 반복 횟수",
    decompEngineDefault:"엔진 기본값",
    decompHint:"MSTL은 결측 관측을 보간하고 잔차에서 해당 위치를 결측으로 유지합니다. STL은 결측이 없는 시계열과 두 계절 주기를 초과하는 길이를 요구합니다. 고급 숫자 옵션을 비워 두면 rStats.js 기본값을 사용합니다.",
    decompLoadExample:"합성 월별 계절 분해 예제 불러오기",
    decompNumericSeriesRequired:"숫자형 시계열과 선택적으로 다른 시간 순서 변수를 선택하세요.",
    decompInvalidFrequency:"계절 빈도는 양의 정수여야 합니다.",
    decompInvalidSWindow:"양의 계절 창 또는 periodic를 입력하세요.",
    decompNeedsTwoPeriods:"계절 분해에는 두 개의 완전한 계절 주기를 초과하는 시계열이 필요합니다.",
    decompStlNoMissing:"STL은 결측이 없는 시계열이 필요합니다. 결측값이 있으면 MSTL을 선택하세요.",
    decompNeedsTwoObservations:"MSTL에는 결측이 아닌 관측값이 최소 2개 필요합니다.",
    decompInvalidOptions:"고급 STL 옵션은 유한한 숫자여야 합니다.",
    decompResultsTitle:"계절 분해 결과",
    decompObservations:"관측값",
    decompObserved:"관측 시계열",
    decompSeasonal:"계절 성분",
    decompTrend:"추세 성분",
    decompRemainder:"잔차",
    decompRobustWeights:"강건 가중치",
    decompWindows:"창(s, t, l)",
    decompDegrees:"차수(s, t, l)",
    decompJumps:"점프(s, t, l)",
    stationarity:"정상성 및 차분 차수",
    stationNumericSeriesRequired:"숫자형 시계열과 선택적으로 다른 시간 순서 변수를 선택하세요.",
    stationInvalidOptions:"빈도, 최대 차분 차수 및 alpha는 유효한 값이어야 합니다.",
    stationInsufficientData:"이 검정에는 관측값이 최소 10개 필요합니다.",
    stationSeasonalNeedsTwoPeriods:"계절 강도 검정에는 두 계절 주기를 초과하는 관측값이 필요합니다.",
    stationOcsbNeedsMoreData:"OCSB에는 frequency + 5보다 많은 관측값이 필요합니다.",
    stationResultsTitle:"차분 차수 권장",
    stationInterpretationHint:"이는 ARIMA 준비를 위한 검정 기반 제안이며 자동 모형 적합이 아닙니다. 차분을 적용하기 전에 데이터와 그래프를 검토하세요.",
    stationNonseasonalD:"권장 비계절 차분 차수(d)",
    stationSeasonalD:"권장 계절 차분 차수(D)",
    stationMissingOmitted:"검정에서 제외된 결측값",
    stationTestsUsed:"사용한 검정 및 설정",
    stationNonseasonalTest:"비계절 단위근 검정",
    stationSeasonalTest:"계절 차분 검정",
    stationAlpha:"유의수준(alpha)",
    stationDeterministic:"결정론적 항",
    stationLevel:"수준 / 절편",
    stationTrend:"수준 및 추세",
    stationMaxD:"최대 d",
    stationSeasonalityStrength:"계절 강도(MSTL)",
    stationMaxSeasonalD:"최대 D",
    stationNotSeasonal:"비계절 자료(D=0)",
    stationHint:"ndiffs()와 nsdiffs()는 rStats.js가 실행합니다. 결측 관측은 검정에서 제외하며 시간 간격은 보간하지 않습니다. 빈도가 1이면 계절 차분 검정을 생략합니다.",
    stationLoadExample:"합성 월별 정상성 예제 불러오기",
    stationOrderHint:"권장 d와 D는 출발점으로만 사용하세요. 적절한 차수는 모형, 표본 길이, 계절 구조 및 잔차 진단에 따라 달라집니다.",
    stationApplyToArima:'d와 D를 수동 ARIMA 설정에 적용',
    tscvModelFamily:"예측 모형 계열",
    tscvArimaMissingNotSupported:"ARIMA 교차검증에는 결측이 없는 시계열이 필요합니다. 결측값이 있으면 ETS를 선택하세요.",
    tscvAutoLambdaArimaOnly:"자동 Box-Cox lambda는 ARIMA 검증에서만 사용할 수 있습니다. ETS에는 숫자 lambda를 입력하세요.",
  },
  es: {
    ets:'Pronóstico ETS', etsSeriesVariable:'Serie temporal numérica', etsModel:'Modelo ETS', etsAutomatic:'Selección automática del modelo', etsDamped:'Tendencia amortiguada', etsFrequency:'Frecuencia estacional', etsForecastHorizon:'Horizonte de pronóstico',
    etsInformationCriterion:'Criterio de selección del modelo', etsEstimationCriterion:'Criterio de estimación', etsLikelihood:'Máxima verosimilitud', etsOneStepMse:'Error cuadrático medio a un paso', etsNmse:'Horizontes promediados para AMSE',
    etsBoxCoxLambda:'Lambda de Box-Cox (vacío = sin transformación)', etsNoTransform:'Sin transformación', etsOptionalFixed:'vacío = estimar', etsAdditiveOnly:'Considerar solo modelos aditivos al seleccionar componentes Z',
    etsAllowMultiplicativeTrend:'Permitir tendencia multiplicativa al seleccionar tendencia', etsRestrictModels:'Excluir combinaciones de modelos no admisibles', etsSimulationPaths:'Trayectorias de simulación (si se requieren)', etsEngineDefault:'Valor predeterminado del motor',
    etsRandomSeed:'Semilla de simulación', etsOptional:'Opcional', etsForecastBiasAdj:'Ajustar el sesgo de pronósticos retransformedos', etsHint:'ETS utiliza modelos de espacio de estados con suavizado exponencial. Una Z permite que rStats.js seleccione ese componente según el criterio de información elegido. Los parámetros de suavizado vacíos se estiman en el motor. Los valores ausentes conservan su posición temporal. Los componentes multiplicativos requieren datos positivos. Algunas clases usan simulación para los intervalos; especifique rutas y semilla para reproducibilidad.',
    etsLoadExample:'Cargar ejemplo sintético ETS mensual', etsNumericSeriesRequired:'Seleccione una serie temporal numérica y, opcionalmente, otra variable de orden temporal.', etsNeedsTwoObservations:'Se requieren al menos dos observaciones numéricas no ausentes.',
    etsInvalidForecastOptions:'La frecuencia y el horizonte deben ser enteros positivos; el nivel del intervalo debe estar entre 0 y 100.', etsInvalidModel:'Introduzca un modelo ETS válido de tres letras.',
    etsMultiplicativeNeedsPositive:'Un componente multiplicativo fijo requiere observaciones positivas.', etsLambdaNeedsPositive:'La transformación Box-Cox requiere observaciones positivas.', etsInvalidNmse:'El número de horizontes AMSE debe ser un entero de 1 a 30.',
    etsInvalidSmoothingParameter:'Los parámetros de suavizado fijos deben ser números finitos.', etsInvalidSimulationOptions:'Las trayectorias deben ser un entero positivo y la semilla un entero.',
    etsFitSummary:'Ajuste del modelo ETS', etsObservations:'Observaciones', etsParametersCount:'Parámetros estimados', etsOrderVariable:'Orden temporal', etsCriteria:'Criterios y estadísticas de ajuste',
    etsParameters:'Parámetros de suavizado y estados iniciales', etsForecast:'Pronóstico', etsPredictionIntervals:'Niveles de intervalo de predicción', etsPlotTitle:'Serie observada y pronósticos ETS', etsLogLikelihood:'Log-verosimilitud', etsSigma2:'Varianza del error', etsMse:'MSE a un paso', etsAmse:'MSE medio multietapa', yes:'Sí', no:'No',
    etsDampedTrendRequired:'Una tendencia amortiguada requiere un componente de tendencia en el modelo.',
    etsDiagnostics:"Diagnóstico de residuos",
    etsDiagnosticsHint:"rStats.js calcula la prueba de Ljung–Box y las ACF/PACF de los residuos. Las medidas de precisión usan los valores ajustados en la escala original.",
    etsLjungBox:"Estadístico de Ljung–Box",
    etsLjungBoxDf:"Grados de libertad",
    etsLjungBoxP:"Valor p de Ljung–Box",
    etsLjungBoxLag:"Retardo de la prueba",
    etsAccuracy:"Precisión dentro de la muestra",
    etsAcf:"ACF de residuos",
    etsPacf:"PACF de residuos",
    tscv:"Validación de pronósticos con origen móvil",
    tscvHint:"rStats.js tsCV() vuelve a ajustar el modelo ETS o ARIMA seleccionado en cada origen válido. Se conserva la ventana inicial; los ajustes tempranos o fallidos permanecen ausentes, sin imputación.",
    tscvLoadExample:"Cargar ejemplo sintético mensual de validación",
    tscvNumericSeriesRequired:"Seleccione una serie temporal numérica y, opcionalmente, otra variable de orden temporal.",
    tscvInvalidOptions:"La frecuencia, el horizonte y la ventana inicial deben ser enteros positivos válidos; la ventana debe ser menor que la serie.",
    tscvInsufficientData:"No hay suficientes observaciones para la ventana inicial y el horizonte.",
    tscvInitialFitFailed:"No se pudo ajustar el modelo ETS en la ventana inicial.",
    tscvNoValidForecasts:"No se generaron pronósticos válidos para al menos un horizonte.",
    tscvResultsTitle:"Validación cruzada con origen móvil",
    tscvResultsHint:"Cada horizonte se evalúa en todos los orígenes válidos. MASE se escala usando la primera ventana de entrenamiento.",
    tscvInitialWindow:"Ventana inicial de entrenamiento",
    tscvValidForecasts:"Errores de pronóstico válidos",
    tscvRmseByHorizon:"RMSE por horizonte",
    tscvMethodHint:"En cada origen, el modelo se vuelve a estimar usando solo las observaciones disponibles hasta ese momento. rStats.js accuracy() excluye los pronósticos ausentes o fallidos.",
    decomposition:"Descomposición estacional",
    decompMethod:"Método de descomposición",
    decompSeasonalWindow:"Ventana LOESS estacional (número o periodic)",
    decompRobust:"Usar ajuste robusto",
    decompSeasonalDegree:"Grado LOESS estacional",
    decompTrendDegree:"Grado LOESS de tendencia",
    decompLowpassDegree:"Grado LOESS de paso bajo",
    decompTrendWindow:"Ventana de tendencia",
    decompLowpassWindow:"Ventana de paso bajo",
    decompSeasonalJump:"Salto estacional",
    decompTrendJump:"Salto de tendencia",
    decompLowpassJump:"Salto de paso bajo",
    decompInnerIterations:"Iteraciones internas",
    decompOuterIterations:"Iteraciones robustas externas",
    decompEngineDefault:"Valor predeterminado del motor",
    decompHint:"MSTL interpola las observaciones ausentes y conserva sus posiciones como ausentes en el residuo. STL requiere una serie completa y más de dos períodos estacionales. Los campos numéricos avanzados vacíos usan los valores predeterminados de rStats.js.",
    decompLoadExample:"Cargar ejemplo sintético mensual de descomposición",
    decompNumericSeriesRequired:"Seleccione una serie temporal numérica y, opcionalmente, otra variable de orden temporal.",
    decompInvalidFrequency:"La frecuencia estacional debe ser un entero positivo.",
    decompInvalidSWindow:"Introduzca una ventana estacional positiva o periodic.",
    decompNeedsTwoPeriods:"La descomposición estacional requiere más de dos períodos estacionales completos.",
    decompStlNoMissing:"STL requiere una serie completa; elija MSTL si hay valores ausentes.",
    decompNeedsTwoObservations:"MSTL requiere al menos dos observaciones no ausentes.",
    decompInvalidOptions:"Las opciones STL avanzadas deben ser valores numéricos finitos.",
    decompResultsTitle:"Resultados de la descomposición estacional",
    decompObservations:"Observaciones",
    decompObserved:"Serie observada",
    decompSeasonal:"Componente estacional",
    decompTrend:"Componente de tendencia",
    decompRemainder:"Residuo",
    decompRobustWeights:"Pesos robustos",
    decompWindows:"Ventanas (s, t, l)",
    decompDegrees:"Grados (s, t, l)",
    decompJumps:"Saltos (s, t, l)",
    stationarity:"Estacionariedad y diferenciación",
    stationNumericSeriesRequired:"Seleccione una serie temporal numérica y, opcionalmente, otra variable de orden temporal.",
    stationInvalidOptions:"La frecuencia, los órdenes máximos de diferenciación y alpha deben ser válidos.",
    stationInsufficientData:"Se requieren al menos 10 observaciones para estas pruebas.",
    stationSeasonalNeedsTwoPeriods:"La prueba de fuerza estacional requiere más de dos períodos observados.",
    stationOcsbNeedsMoreData:"OCSB requiere más de frequency + 5 observaciones.",
    stationResultsTitle:"Recomendaciones de diferenciación",
    stationInterpretationHint:"Son sugerencias basadas en pruebas para preparar ARIMA, no ajustes automáticos. Revise los datos y gráficos antes de diferenciar.",
    stationNonseasonalD:"Diferenciación no estacional sugerida (d)",
    stationSeasonalD:"Diferenciación estacional sugerida (D)",
    stationMissingOmitted:"Valores ausentes omitidos por las pruebas",
    stationTestsUsed:"Pruebas y configuración",
    stationNonseasonalTest:"Prueba de raíz unitaria no estacional",
    stationSeasonalTest:"Prueba de diferenciación estacional",
    stationAlpha:"Nivel de significación (alpha)",
    stationDeterministic:"Términos deterministas",
    stationLevel:"Nivel / intercepto",
    stationTrend:"Nivel y tendencia",
    stationMaxD:"d máximo",
    stationSeasonalityStrength:"Fuerza estacional (MSTL)",
    stationMaxSeasonalD:"D máximo",
    stationNotSeasonal:"Sin estacionalidad (D=0)",
    stationHint:"rStats.js ejecuta ndiffs() y nsdiffs(). Las observaciones ausentes se omiten; no se interpolan los huecos temporales. Con frecuencia 1 se omite la prueba estacional.",
    stationLoadExample:"Cargar ejemplo sintético mensual de estacionariedad",
    stationOrderHint:"Use d y D sugeridos solo como punto de partida. Los órdenes adecuados dependen del modelo, tamaño muestral, estructura estacional y diagnóstico de residuos.",
    stationApplyToArima:'Aplicar d y D a la configuración manual de ARIMA',
    tscvModelFamily:"Familia del modelo de pronóstico",
    tscvArimaMissingNotSupported:"La validación ARIMA requiere una serie completa; elija ETS si hay observaciones ausentes.",
    tscvAutoLambdaArimaOnly:"El lambda Box-Cox automático solo está disponible para ARIMA; introduzca un lambda numérico para ETS.",
  },
  de: {
    ets:'ETS-Zeitreihenprognose', etsSeriesVariable:'Numerische Zeitreihe', etsModel:'ETS-Modell', etsAutomatic:'Automatische Modellauswahl', etsDamped:'Gedämpfter Trend', etsFrequency:'Saisonale Frequenz', etsForecastHorizon:'Prognosehorizont',
    etsInformationCriterion:'Modellauswahlkriterium', etsEstimationCriterion:'Schätzkriterium', etsLikelihood:'Maximum-Likelihood', etsOneStepMse:'Mittlerer quadratischer Fehler bei einem Schritt', etsNmse:'Für AMSE gemittelte Horizonte',
    etsBoxCoxLambda:'Box-Cox-Lambda (leer = keine Transformation)', etsNoTransform:'Keine Transformation', etsOptionalFixed:'leer = schätzen', etsAdditiveOnly:'Bei Z-Komponenten nur additive Modelle berücksichtigen',
    etsAllowMultiplicativeTrend:'Multiplikativen Trend bei der Auswahl zulassen', etsRestrictModels:'Unzulässige Modellkombinationen ausschließen', etsSimulationPaths:'Simulationspfade (falls erforderlich)', etsEngineDefault:'Engine-Standardwert',
    etsRandomSeed:'Simulations-Seed', etsOptional:'Optional', etsForecastBiasAdj:'Rücktransformierte Prognosen bias-korrigieren', etsHint:'ETS verwendet exponentielle Glättungs-Zustandsraummodelle. Z lässt rStats.js die Komponente anhand des gewählten Informationskriteriums auswählen. Leere Glättungsparameter werden von der Engine geschätzt. Fehlende Beobachtungen behalten ihre Zeitposition. Multiplikative Komponenten benötigen positive Daten. Einige Modellklassen verwenden Simulationen für Prognoseintervalle; Pfadzahl und Seed ermöglichen Reproduzierbarkeit.',
    etsLoadExample:'Synthetisches monatliches ETS-Beispiel laden', etsNumericSeriesRequired:'Wählen Sie eine numerische Zeitreihe und optional eine andere Zeitordnungsvariable.', etsNeedsTwoObservations:'Mindestens zwei nicht fehlende numerische Beobachtungen sind erforderlich.',
    etsInvalidForecastOptions:'Frequenz und Horizont müssen positive Ganzzahlen sein; das Intervallniveau muss zwischen 0 und 100 liegen.', etsInvalidModel:'Geben Sie ein gültiges dreistelliges ETS-Modell ein.',
    etsMultiplicativeNeedsPositive:'Eine festgelegte multiplikative Komponente erfordert ausschließlich positive Beobachtungen.', etsLambdaNeedsPositive:'Die Box-Cox-Transformation erfordert positive Beobachtungen.', etsInvalidNmse:'Die AMSE-Horizontzahl muss eine Ganzzahl von 1 bis 30 sein.',
    etsInvalidSmoothingParameter:'Feste Glättungsparameter müssen endliche Zahlen sein.', etsInvalidSimulationOptions:'Die Pfadzahl muss positiv und ganzzahlig, der Seed ganzzahlig sein.',
    etsFitSummary:'ETS-Modellanpassung', etsObservations:'Beobachtungen', etsParametersCount:'Geschätzte Parameter', etsOrderVariable:'Zeitliche Reihenfolge', etsCriteria:'Modellkriterien und Anpassungsstatistiken',
    etsParameters:'Glättungsparameter und Anfangszustände', etsForecast:'Prognose', etsPredictionIntervals:'Prognoseintervallniveaus', etsPlotTitle:'Beobachtete Reihe und ETS-Prognosen', etsLogLikelihood:'Log-Likelihood', etsSigma2:'Fehlervarianz', etsMse:'MSE für einen Schritt', etsAmse:'Mittlerer mehrstufiger MSE', yes:'Ja', no:'Nein',
    etsDampedTrendRequired:'Ein gedämpfter Trend erfordert eine Trendkomponente im Modell.',
    etsDiagnostics:"Residuen-Diagnostik",
    etsDiagnosticsHint:"Ljung–Box-Test sowie ACF/PACF der Residuen werden von rStats.js berechnet. Genauigkeitsmaße verwenden angepasste Werte auf der ursprünglichen Datenskala.",
    etsLjungBox:"Ljung–Box-Statistik",
    etsLjungBoxDf:"Freiheitsgrade",
    etsLjungBoxP:"Ljung–Box-p-Wert",
    etsLjungBoxLag:"Testverzögerung",
    etsAccuracy:"Anpassungsgüte innerhalb der Stichprobe",
    etsAcf:"Residuen-ACF",
    etsPacf:"Residuen-PACF",
    tscv:"Rolling-Origin-Prognosevalidierung",
    tscvHint:"rStats.js tsCV() passt das ausgewählte ETS- oder ARIMA-Modell an jedem gültigen Ursprung neu an. Das anfängliche Trainingsfenster bleibt erhalten; frühe oder fehlgeschlagene Anpassungen bleiben fehlend.",
    tscvLoadExample:"Synthetisches monatliches Validierungsbeispiel laden",
    tscvNumericSeriesRequired:"Wählen Sie eine numerische Zeitreihe und optional eine andere Zeitordnungsvariable.",
    tscvInvalidOptions:"Frequenz, Horizont und anfängliches Trainingsfenster müssen positive Ganzzahlen sein; das Fenster muss kürzer als die Reihe sein.",
    tscvInsufficientData:"Für das anfängliche Trainingsfenster und den Prognosehorizont liegen nicht genügend Beobachtungen vor.",
    tscvInitialFitFailed:"Das ETS-Modell konnte im anfänglichen Trainingsfenster nicht angepasst werden.",
    tscvNoValidForecasts:"Für mindestens einen Horizont wurden keine gültigen Rolling-Origin-Prognosen erzeugt.",
    tscvResultsTitle:"Rolling-Origin-Kreuzvalidierung",
    tscvResultsHint:"Jeder Horizont wird über alle gültigen Prognoseursprünge bewertet. MASE wird anhand des ersten Trainingsfensters skaliert.",
    tscvInitialWindow:"Anfängliches Trainingsfenster",
    tscvValidForecasts:"Gültige Prognosefehler",
    tscvRmseByHorizon:"RMSE nach Prognosehorizont",
    tscvMethodHint:"An jedem Ursprung wird das Modell nur mit den bis dahin verfügbaren Beobachtungen neu geschätzt. Fehlende oder fehlgeschlagene Prognosen werden von rStats.js accuracy() ausgeschlossen.",
    decomposition:"Saisonale Zerlegung",
    decompMethod:"Zerlegungsmethode",
    decompSeasonalWindow:"Saisonales LOESS-Fenster (Zahl oder periodic)",
    decompRobust:"Robuste Anpassung verwenden",
    decompSeasonalDegree:"Saisonaler LOESS-Grad",
    decompTrendDegree:"Trend-LOESS-Grad",
    decompLowpassDegree:"Lowpass-LOESS-Grad",
    decompTrendWindow:"Trendfenster",
    decompLowpassWindow:"Lowpass-Fenster",
    decompSeasonalJump:"Saisonaler Sprung",
    decompTrendJump:"Trendsprung",
    decompLowpassJump:"Lowpass-Sprung",
    decompInnerIterations:"Innere Iterationen",
    decompOuterIterations:"Äußere Robustheitsiterationen",
    decompEngineDefault:"Engine-Standardwert",
    decompHint:"MSTL interpoliert fehlende Beobachtungen und erhält deren Positionen im Rest als fehlend. STL erfordert eine vollständige Reihe mit mehr als zwei Saisonperioden. Leere erweiterte Zahlenfelder verwenden die rStats.js-Standardwerte.",
    decompLoadExample:"Synthetisches monatliches Zerlegungsbeispiel laden",
    decompNumericSeriesRequired:"Wählen Sie eine numerische Zeitreihe und optional eine andere Zeitordnungsvariable.",
    decompInvalidFrequency:"Die saisonale Frequenz muss eine positive Ganzzahl sein.",
    decompInvalidSWindow:"Geben Sie ein positives saisonales Fenster oder periodic ein.",
    decompNeedsTwoPeriods:"Die saisonale Zerlegung erfordert mehr als zwei vollständige Saisonperioden.",
    decompStlNoMissing:"STL erfordert eine vollständige Reihe; bei fehlenden Werten MSTL wählen.",
    decompNeedsTwoObservations:"MSTL benötigt mindestens zwei beobachtete Werte.",
    decompInvalidOptions:"Erweiterte STL-Optionen müssen endliche Zahlen sein.",
    decompResultsTitle:"Ergebnisse der saisonalen Zerlegung",
    decompObservations:"Beobachtungen",
    decompObserved:"Beobachtete Reihe",
    decompSeasonal:"Saisonale Komponente",
    decompTrend:"Trendkomponente",
    decompRemainder:"Rest",
    decompRobustWeights:"Robustheitsgewichte",
    decompWindows:"Fenster (s, t, l)",
    decompDegrees:"Grade (s, t, l)",
    decompJumps:"Sprünge (s, t, l)",
    stationarity:"Stationarität und Differenzierung",
    stationNumericSeriesRequired:"Wählen Sie eine numerische Zeitreihe und optional eine andere Zeitordnungsvariable.",
    stationInvalidOptions:"Frequenz, maximale Differenzierungsordnungen und Alpha müssen gültig sein.",
    stationInsufficientData:"Für diese Tests sind mindestens 10 beobachtete Werte erforderlich.",
    stationSeasonalNeedsTwoPeriods:"Der Test der saisonalen Stärke benötigt mehr als zwei beobachtete Saisonperioden.",
    stationOcsbNeedsMoreData:"OCSB benötigt mehr als frequency + 5 beobachtete Werte.",
    stationResultsTitle:"Empfehlungen zur Differenzierung",
    stationInterpretationHint:"Dies sind testbasierte Empfehlungen zur ARIMA-Vorbereitung, keine automatischen Modellanpassungen. Prüfen Sie Daten und Diagramme vor der Differenzierung.",
    stationNonseasonalD:"Empfohlene nicht saisonale Differenzierung (d)",
    stationSeasonalD:"Empfohlene saisonale Differenzierung (D)",
    stationMissingOmitted:"Von den Tests ausgelassene fehlende Werte",
    stationTestsUsed:"Verwendete Tests und Einstellungen",
    stationNonseasonalTest:"Nicht saisonaler Einheitswurzeltest",
    stationSeasonalTest:"Test der saisonalen Differenzierung",
    stationAlpha:"Signifikanzniveau (Alpha)",
    stationDeterministic:"Deterministische Terme",
    stationLevel:"Niveau / Achsenabschnitt",
    stationTrend:"Niveau und Trend",
    stationMaxD:"Maximales d",
    stationSeasonalityStrength:"Saisonale Stärke (MSTL)",
    stationMaxSeasonalD:"Maximales D",
    stationNotSeasonal:"Nicht saisonal (D=0)",
    stationHint:"ndiffs() und nsdiffs() werden von rStats.js ausgeführt. Fehlende Beobachtungen werden ausgelassen; Zeitlücken werden nicht interpoliert. Bei Frequenz 1 wird der saisonale Test übersprungen.",
    stationLoadExample:"Synthetisches monatliches Stationaritätsbeispiel laden",
    stationOrderHint:"Verwenden Sie d und D nur als Ausgangspunkt. Geeignete Ordnungen hängen von Modell, Stichprobenlänge, Saisonstruktur und Residuen-Diagnostik ab.",
    stationApplyToArima:'d und D auf die manuellen ARIMA-Einstellungen anwenden',
    tscvModelFamily:"Prognosemodellfamilie",
    tscvArimaMissingNotSupported:"Die ARIMA-Kreuzvalidierung erfordert eine vollständige Reihe; bei fehlenden Werten ETS wählen.",
    tscvAutoLambdaArimaOnly:"Automatisches Box-Cox-Lambda ist nur für ARIMA verfügbar; für ETS einen numerischen Lambda-Wert eingeben.",
  },
  fr: {
    ets:'Prévision ETS', etsSeriesVariable:'Série temporelle numérique', etsModel:'Modèle ETS', etsAutomatic:'Sélection automatique du modèle', etsDamped:'Tendance amortie', etsFrequency:'Fréquence saisonnière', etsForecastHorizon:'Horizon de prévision',
    etsInformationCriterion:'Critère de sélection du modèle', etsEstimationCriterion:'Critère d’estimation', etsLikelihood:'Maximum de vraisemblance', etsOneStepMse:'Erreur quadratique moyenne à un pas', etsNmse:'Horizons moyennés pour AMSE',
    etsBoxCoxLambda:'Lambda Box-Cox (vide = aucune transformation)', etsNoTransform:'Aucune transformation', etsOptionalFixed:'vide = estimer', etsAdditiveOnly:'Ne considérer que les modèles additifs pour les composants Z',
    etsAllowMultiplicativeTrend:'Autoriser une tendance multiplicative lors de la sélection', etsRestrictModels:'Exclure les combinaisons de modèles non admissibles', etsSimulationPaths:'Trajectoires simulées (si nécessaire)', etsEngineDefault:'Valeur par défaut du moteur',
    etsRandomSeed:'Graine de simulation', etsOptional:'Facultatif', etsForecastBiasAdj:'Corriger le biais des prévisions retransfomées', etsHint:'ETS utilise des modèles espace-état à lissage exponentiel. Z permet à rStats.js de sélectionner le composant selon le critère d’information choisi. Les paramètres de lissage vides sont estimés par le moteur. Les observations manquantes conservent leur position temporelle. Les composants multiplicatifs exigent des données positives. Certaines classes utilisent la simulation pour les intervalles ; le nombre de trajectoires et la graine assurent la reproductibilité.',
    etsLoadExample:'Charger un exemple synthétique ETS mensuel', etsNumericSeriesRequired:'Sélectionnez une série numérique et, facultativement, une autre variable d’ordre temporel.', etsNeedsTwoObservations:'Au moins deux observations numériques non manquantes sont nécessaires.',
    etsInvalidForecastOptions:'La fréquence et l’horizon doivent être des entiers positifs ; le niveau d’intervalle doit être compris entre 0 et 100.', etsInvalidModel:'Saisissez un modèle ETS valide à trois lettres.',
    etsMultiplicativeNeedsPositive:'Un composant multiplicatif fixé exige des observations toutes positives.', etsLambdaNeedsPositive:'La transformation Box-Cox exige des observations positives.', etsInvalidNmse:'Le nombre d’horizons AMSE doit être un entier de 1 à 30.',
    etsInvalidSmoothingParameter:'Les paramètres de lissage fixes doivent être des nombres finis.', etsInvalidSimulationOptions:'Le nombre de trajectoires doit être un entier positif et la graine un entier.',
    etsFitSummary:'Ajustement du modèle ETS', etsObservations:'Observations', etsParametersCount:'Paramètres estimés', etsOrderVariable:'Ordre temporel', etsCriteria:'Critères et statistiques d’ajustement',
    etsParameters:'Paramètres de lissage et états initiaux', etsForecast:'Prévision', etsPredictionIntervals:'Niveaux des intervalles de prévision', etsPlotTitle:'Série observée et prévisions ETS', etsLogLikelihood:'Log-vraisemblance', etsSigma2:'Variance de l’erreur', etsMse:'MSE à un pas', etsAmse:'MSE moyen multi-pas', yes:'Oui', no:'Non',
    etsDampedTrendRequired:'Une tendance amortie nécessite une composante de tendance dans le modèle.',
    etsDiagnostics:"Diagnostic des résidus",
    etsDiagnosticsHint:"Le test de Ljung–Box et les ACF/PACF des résidus sont calculés par rStats.js. Les mesures de précision utilisent les valeurs ajustées sur l’échelle originale.",
    etsLjungBox:"Statistique de Ljung–Box",
    etsLjungBoxDf:"Degrés de liberté",
    etsLjungBoxP:"Valeur p de Ljung–Box",
    etsLjungBoxLag:"Retard du test",
    etsAccuracy:"Précision sur l’échantillon d’apprentissage",
    etsAcf:"ACF des résidus",
    etsPacf:"PACF des résidus",
    tscv:"Validation des prévisions à origine glissante",
    tscvHint:"rStats.js tsCV() réajuste le modèle ETS ou ARIMA sélectionné à chaque origine admissible. La fenêtre d’apprentissage initiale est conservée ; les ajustements précoces ou échoués restent manquants.",
    tscvLoadExample:"Charger un exemple synthétique mensuel de validation",
    tscvNumericSeriesRequired:"Sélectionnez une série numérique et, facultativement, une autre variable d’ordre temporel.",
    tscvInvalidOptions:"La fréquence, l’horizon et la fenêtre initiale doivent être des entiers positifs valides ; la fenêtre doit être plus courte que la série.",
    tscvInsufficientData:"Les observations sont insuffisantes pour la fenêtre initiale et l’horizon.",
    tscvInitialFitFailed:"Le modèle ETS n’a pas pu être ajusté sur la fenêtre initiale.",
    tscvNoValidForecasts:"Aucune prévision glissante valide n’a été produite pour au moins un horizon.",
    tscvResultsTitle:"Validation croisée à origine glissante",
    tscvResultsHint:"Chaque horizon est évalué sur toutes les origines de prévision valides. MASE est mis à l’échelle avec la première fenêtre d’apprentissage.",
    tscvInitialWindow:"Fenêtre initiale d’apprentissage",
    tscvValidForecasts:"Erreurs de prévision valides",
    tscvRmseByHorizon:"RMSE par horizon",
    tscvMethodHint:"À chaque origine, le modèle est réestimé uniquement avec les observations alors disponibles. Les prévisions manquantes ou échouées sont exclues par rStats.js accuracy().",
    decomposition:"Décomposition saisonnière",
    decompMethod:"Méthode de décomposition",
    decompSeasonalWindow:"Fenêtre LOESS saisonnière (nombre ou periodic)",
    decompRobust:"Utiliser un ajustement robuste",
    decompSeasonalDegree:"Degré LOESS saisonnier",
    decompTrendDegree:"Degré LOESS de tendance",
    decompLowpassDegree:"Degré LOESS passe-bas",
    decompTrendWindow:"Fenêtre de tendance",
    decompLowpassWindow:"Fenêtre passe-bas",
    decompSeasonalJump:"Pas saisonnier",
    decompTrendJump:"Pas de tendance",
    decompLowpassJump:"Pas passe-bas",
    decompInnerIterations:"Itérations internes",
    decompOuterIterations:"Itérations robustes externes",
    decompEngineDefault:"Valeur par défaut du moteur",
    decompHint:"MSTL interpole les observations manquantes et conserve leur position manquante dans le résidu. STL exige une série complète de plus de deux périodes saisonnières. Les champs numériques avancés vides utilisent les valeurs par défaut de rStats.js.",
    decompLoadExample:"Charger un exemple synthétique mensuel de décomposition",
    decompNumericSeriesRequired:"Sélectionnez une série numérique et, facultativement, une autre variable d’ordre temporel.",
    decompInvalidFrequency:"La fréquence saisonnière doit être un entier positif.",
    decompInvalidSWindow:"Saisissez une fenêtre saisonnière positive ou periodic.",
    decompNeedsTwoPeriods:"La décomposition saisonnière exige plus de deux périodes saisonnières complètes.",
    decompStlNoMissing:"STL exige une série complète ; choisissez MSTL en présence de valeurs manquantes.",
    decompNeedsTwoObservations:"MSTL nécessite au moins deux observations non manquantes.",
    decompInvalidOptions:"Les options STL avancées doivent être des nombres finis.",
    decompResultsTitle:"Résultats de la décomposition saisonnière",
    decompObservations:"Observations",
    decompObserved:"Série observée",
    decompSeasonal:"Composante saisonnière",
    decompTrend:"Composante de tendance",
    decompRemainder:"Résidu",
    decompRobustWeights:"Poids de robustesse",
    decompWindows:"Fenêtres (s, t, l)",
    decompDegrees:"Degrés (s, t, l)",
    decompJumps:"Pas (s, t, l)",
    stationarity:"Stationnarité et différenciation",
    stationNumericSeriesRequired:"Sélectionnez une série numérique et, facultativement, une autre variable d’ordre temporel.",
    stationInvalidOptions:"La fréquence, les ordres maximaux de différenciation et alpha doivent être valides.",
    stationInsufficientData:"Au moins 10 observations sont nécessaires pour ces tests.",
    stationSeasonalNeedsTwoPeriods:"Le test de force saisonnière nécessite plus de deux périodes observées.",
    stationOcsbNeedsMoreData:"OCSB nécessite plus de frequency + 5 observations.",
    stationResultsTitle:"Recommandations de différenciation",
    stationInterpretationHint:"Ce sont des suggestions fondées sur des tests pour préparer ARIMA, pas des ajustements automatiques. Examinez les données et graphiques avant de différencier.",
    stationNonseasonalD:"Différenciation non saisonnière suggérée (d)",
    stationSeasonalD:"Différenciation saisonnière suggérée (D)",
    stationMissingOmitted:"Valeurs manquantes exclues des tests",
    stationTestsUsed:"Tests et paramètres",
    stationNonseasonalTest:"Test de racine unitaire non saisonnier",
    stationSeasonalTest:"Test de différenciation saisonnière",
    stationAlpha:"Seuil de signification (alpha)",
    stationDeterministic:"Termes déterministes",
    stationLevel:"Niveau / constante",
    stationTrend:"Niveau et tendance",
    stationMaxD:"d maximal",
    stationSeasonalityStrength:"Force saisonnière (MSTL)",
    stationMaxSeasonalD:"D maximal",
    stationNotSeasonal:"Non saisonnier (D=0)",
    stationHint:"ndiffs() et nsdiffs() sont exécutés par rStats.js. Les observations manquantes sont exclues ; les lacunes temporelles ne sont pas interpolées. Avec une fréquence de 1, le test saisonnier est ignoré.",
    stationLoadExample:"Charger un exemple synthétique mensuel de stationnarité",
    stationOrderHint:"Utilisez d et D suggérés uniquement comme point de départ. Les ordres appropriés dépendent du modèle, de la taille de l’échantillon, de la structure saisonnière et du diagnostic des résidus.",
    stationApplyToArima:'Appliquer d et D aux paramètres ARIMA manuels',
    tscvModelFamily:"Famille du modèle de prévision",
    tscvArimaMissingNotSupported:"La validation ARIMA exige une série complète ; choisissez ETS si des observations sont manquantes.",
    tscvAutoLambdaArimaOnly:"Le lambda Box-Cox automatique est disponible uniquement pour ARIMA ; saisissez un lambda numérique pour ETS.",
  },
  'pt-BR': {
    ets:'Previsão ETS', etsSeriesVariable:'Série temporal numérica', etsModel:'Modelo ETS', etsAutomatic:'Seleção automática do modelo', etsDamped:'Tendência amortecida', etsFrequency:'Frequência sazonal', etsForecastHorizon:'Horizonte de previsão',
    etsInformationCriterion:'Critério de seleção do modelo', etsEstimationCriterion:'Critério de estimação', etsLikelihood:'Máxima verossimilhança', etsOneStepMse:'Erro quadrático médio em um passo', etsNmse:'Horizontes usados na média AMSE',
    etsBoxCoxLambda:'Lambda Box-Cox (vazio = sem transformação)', etsNoTransform:'Sem transformação', etsOptionalFixed:'vazio = estimar', etsAdditiveOnly:'Considerar apenas modelos aditivos ao selecionar componentes Z',
    etsAllowMultiplicativeTrend:'Permitir tendência multiplicativa na seleção', etsRestrictModels:'Excluir combinações de modelos não admissíveis', etsSimulationPaths:'Caminhos de simulação (quando necessários)', etsEngineDefault:'Padrão do mecanismo',
    etsRandomSeed:'Semente da simulação', etsOptional:'Opcional', etsForecastBiasAdj:'Ajustar viés das previsões retrotransformadas', etsHint:'ETS usa modelos de espaço de estados com suavização exponencial. Z permite que o rStats.js selecione o componente pelo critério de informação escolhido. Parâmetros de suavização vazios são estimados pelo mecanismo. Observações ausentes mantêm suas posições temporais. Componentes multiplicativos exigem dados positivos. Algumas classes usam simulação nos intervalos; informe caminhos e semente para reprodutibilidade.',
    etsLoadExample:'Carregar exemplo sintético ETS mensal', etsNumericSeriesRequired:'Selecione uma série temporal numérica e, opcionalmente, outra variável de ordenação temporal.', etsNeedsTwoObservations:'São necessárias pelo menos duas observações numéricas não ausentes.',
    etsInvalidForecastOptions:'Frequência e horizonte devem ser inteiros positivos; o nível do intervalo deve estar entre 0 e 100.', etsInvalidModel:'Informe um modelo ETS válido de três letras.',
    etsMultiplicativeNeedsPositive:'Um componente multiplicativo fixo exige observações positivas.', etsLambdaNeedsPositive:'A transformação Box-Cox exige observações positivas.', etsInvalidNmse:'O número de horizontes AMSE deve ser um inteiro de 1 a 30.',
    etsInvalidSmoothingParameter:'Parâmetros de suavização fixos devem ser números finitos.', etsInvalidSimulationOptions:'O número de caminhos deve ser inteiro positivo e a semente deve ser inteira.',
    etsFitSummary:'Ajuste do modelo ETS', etsObservations:'Observações', etsParametersCount:'Parâmetros estimados', etsOrderVariable:'Ordem temporal', etsCriteria:'Critérios e estatísticas de ajuste',
    etsParameters:'Parâmetros de suavização e estados iniciais', etsForecast:'Previsão', etsPredictionIntervals:'Níveis dos intervalos de previsão', etsPlotTitle:'Série observada e previsões ETS', etsLogLikelihood:'Log-verossimilhança', etsSigma2:'Variância do erro', etsMse:'MSE em um passo', etsAmse:'MSE médio em múltiplos passos', yes:'Sim', no:'Não',
    etsDampedTrendRequired:'Uma tendência amortecida exige um componente de tendência no modelo.',
    etsDiagnostics:"Diagnóstico dos resíduos",
    etsDiagnosticsHint:"O teste de Ljung–Box e as ACF/PACF dos resíduos são calculados pelo rStats.js. As medidas de precisão usam os valores ajustados na escala original dos dados.",
    etsLjungBox:"Estatística de Ljung–Box",
    etsLjungBoxDf:"Graus de liberdade",
    etsLjungBoxP:"Valor p de Ljung–Box",
    etsLjungBoxLag:"Defasagem do teste",
    etsAccuracy:"Precisão dentro da amostra",
    etsAcf:"ACF dos resíduos",
    etsPacf:"PACF dos resíduos",
    tscv:"Validação de previsão com origem móvel",
    tscvHint:"rStats.js tsCV() reajusta o modelo ETS ou ARIMA selecionado em cada origem válida. A janela inicial de treinamento é preservada; ajustes iniciais ou malsucedidos permanecem ausentes, sem imputação.",
    tscvLoadExample:"Carregar exemplo sintético mensal de validação",
    tscvNumericSeriesRequired:"Selecione uma série temporal numérica e, opcionalmente, outra variável de ordenação temporal.",
    tscvInvalidOptions:"Frequência, horizonte e janela inicial devem ser inteiros positivos válidos; a janela deve ser menor que a série.",
    tscvInsufficientData:"Há observações insuficientes para a janela inicial e o horizonte.",
    tscvInitialFitFailed:"Não foi possível ajustar o modelo ETS na janela inicial.",
    tscvNoValidForecasts:"Não foram geradas previsões móveis válidas para pelo menos um horizonte.",
    tscvResultsTitle:"Validação cruzada com origem móvel",
    tscvResultsHint:"Cada horizonte é avaliado em todas as origens válidas. MASE usa a primeira janela de treinamento como escala.",
    tscvInitialWindow:"Janela inicial de treinamento",
    tscvValidForecasts:"Erros de previsão válidos",
    tscvRmseByHorizon:"RMSE por horizonte",
    tscvMethodHint:"Em cada origem, o modelo é reestimado apenas com as observações disponíveis até aquele momento. Previsões ausentes ou malsucedidas são excluídas por rStats.js accuracy().",
    decomposition:"Decomposição sazonal",
    decompMethod:"Método de decomposição",
    decompSeasonalWindow:"Janela LOESS sazonal (número ou periodic)",
    decompRobust:"Usar ajuste robusto",
    decompSeasonalDegree:"Grau LOESS sazonal",
    decompTrendDegree:"Grau LOESS da tendência",
    decompLowpassDegree:"Grau LOESS passa-baixa",
    decompTrendWindow:"Janela da tendência",
    decompLowpassWindow:"Janela passa-baixa",
    decompSeasonalJump:"Salto sazonal",
    decompTrendJump:"Salto da tendência",
    decompLowpassJump:"Salto passa-baixa",
    decompInnerIterations:"Iterações internas",
    decompOuterIterations:"Iterações robustas externas",
    decompEngineDefault:"Padrão do mecanismo",
    decompHint:"MSTL interpola observações ausentes e preserva suas posições como ausentes no resíduo. STL exige uma série completa com mais de dois períodos sazonais. Campos numéricos avançados vazios usam os padrões do rStats.js.",
    decompLoadExample:"Carregar exemplo sintético mensal de decomposição",
    decompNumericSeriesRequired:"Selecione uma série temporal numérica e, opcionalmente, outra variável de ordenação temporal.",
    decompInvalidFrequency:"A frequência sazonal deve ser um inteiro positivo.",
    decompInvalidSWindow:"Informe uma janela sazonal positiva ou periodic.",
    decompNeedsTwoPeriods:"A decomposição sazonal exige mais de dois períodos sazonais completos.",
    decompStlNoMissing:"STL exige uma série completa; escolha MSTL se houver valores ausentes.",
    decompNeedsTwoObservations:"MSTL exige pelo menos duas observações não ausentes.",
    decompInvalidOptions:"As opções avançadas de STL devem ser valores numéricos finitos.",
    decompResultsTitle:"Resultados da decomposição sazonal",
    decompObservations:"Observações",
    decompObserved:"Série observada",
    decompSeasonal:"Componente sazonal",
    decompTrend:"Componente de tendência",
    decompRemainder:"Resíduo",
    decompRobustWeights:"Pesos de robustez",
    decompWindows:"Janelas (s, t, l)",
    decompDegrees:"Graus (s, t, l)",
    decompJumps:"Saltos (s, t, l)",
    stationarity:"Estacionariedade e diferenciação",
    stationNumericSeriesRequired:"Selecione uma série temporal numérica e, opcionalmente, outra variável de ordenação temporal.",
    stationInvalidOptions:"Frequência, ordens máximas de diferenciação e alpha devem ser válidos.",
    stationInsufficientData:"São necessárias pelo menos 10 observações para estes testes.",
    stationSeasonalNeedsTwoPeriods:"O teste de força sazonal exige mais de dois períodos observados.",
    stationOcsbNeedsMoreData:"OCSB exige mais de frequency + 5 observações.",
    stationResultsTitle:"Recomendações de diferenciação",
    stationInterpretationHint:"Estas são sugestões baseadas em testes para preparar o ARIMA, não ajustes automáticos. Revise os dados e gráficos antes de diferenciar.",
    stationNonseasonalD:"Diferenciação não sazonal sugerida (d)",
    stationSeasonalD:"Diferenciação sazonal sugerida (D)",
    stationMissingOmitted:"Valores ausentes omitidos pelos testes",
    stationTestsUsed:"Testes e configurações",
    stationNonseasonalTest:"Teste de raiz unitária não sazonal",
    stationSeasonalTest:"Teste de diferenciação sazonal",
    stationAlpha:"Nível de significância (alpha)",
    stationDeterministic:"Termos determinísticos",
    stationLevel:"Nível / intercepto",
    stationTrend:"Nível e tendência",
    stationMaxD:"d máximo",
    stationSeasonalityStrength:"Força sazonal (MSTL)",
    stationMaxSeasonalD:"D máximo",
    stationNotSeasonal:"Não sazonal (D=0)",
    stationHint:"ndiffs() e nsdiffs() são executados pelo rStats.js. Observações ausentes são omitidas; lacunas temporais não são interpoladas. Com frequência 1, o teste sazonal é ignorado.",
    stationLoadExample:"Carregar exemplo sintético mensal de estacionariedade",
    stationOrderHint:"Use d e D sugeridos apenas como ponto de partida. As ordens adequadas dependem do modelo, tamanho da amostra, estrutura sazonal e diagnóstico dos resíduos.",
    stationApplyToArima:'Aplicar d e D às configurações manuais do ARIMA',
    tscvModelFamily:"Família do modelo de previsão",
    tscvArimaMissingNotSupported:"A validação ARIMA exige uma série completa; escolha ETS se houver observações ausentes.",
    tscvAutoLambdaArimaOnly:"O lambda Box-Cox automático está disponível apenas para ARIMA; informe um lambda numérico para ETS.",
  },
};
for (const [code, labels] of Object.entries(etsTranslations)) Object.assign(translations[code], labels);

export function createTranslator(locale) {
  const dictionary = translations[locale] || en;
  return (key) => dictionary[key] ?? en[key] ?? key;
}