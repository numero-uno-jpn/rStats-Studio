// Names of the parts of a result that the engine has no words for in any language (analyses/auto-tables/), in the order of
// RESULT_TABLE_LOCALES: en, ja, zh, ko, es, de, fr, pt-BR.
import { RESULT_TABLE_LOCALES } from './result-tables.js';

const WORDS = {
  'se(rmean)': ['SE (restricted mean)', '標準誤差 (制限付き平均)', '标准误 (限制平均)', '표준오차 (제한 평균)', 'EE (media restringida)', 'SE (eingeschränkter Mittelwert)', 'ET (moyenne restreinte)', 'EP (média restrita)'],
  '(O-E)^2/E': Array(8).fill('(O − E)²/E'),
  '(O-E)^2/V': Array(8).fill('(O − E)²/V'),
  emmean: ['estimated mean', '推定平均', '估计均值', '추정 평균', 'media estimada', 'geschätzter Mittelwert', 'moyenne estimée', 'média estimada'],
  missing: ['missing', '欠測', '缺失', '결측', 'ausentes', 'fehlend', 'manquantes', 'ausentes'],
  invalid: ['invalid', '無効', '无效', '무효', 'no válidos', 'ungültig', 'non valides', 'inválidos'],
  iqr: ['interquartile range', '四分位範囲', '四分位距', '사분위 범위', 'rango intercuartílico', 'Interquartilsabstand', 'écart interquartile', 'intervalo interquartil'],
  mad: ['median absolute deviation', '中央絶対偏差', '绝对中位差', '중앙값 절대편차', 'desviación absoluta mediana', 'mediane absolute Abweichung', 'écart absolu médian', 'desvio absoluto mediano'],
  outlierCount: ['number of outliers', '外れ値の数', '异常值个数', '이상치 수', 'número de valores atípicos', 'Anzahl der Ausreißer', 'nombre de valeurs aberrantes', 'número de valores atípicos'],
  damped: ['damped trend', '減衰トレンド', '阻尼趋势', '감쇠 추세', 'tendencia amortiguada', 'gedämpfter Trend', 'tendance amortie', 'tendência amortecida'],
  season: ['seasonality', '季節性', '季节性', '계절성', 'estacionalidad', 'Saisonalität', 'saisonnalité', 'sazonalidade'],
  effectSize: ['effect size', '効果量', '效应量', '효과크기', 'tamaño del efecto', 'Effektgröße', 'taille d’effet', 'tamanho do efeito'],
  ciLow: ['CI lower', '信頼区間の下限', '置信区间下限', '신뢰구간 하한', 'IC inferior', 'KI untere Grenze', 'IC inférieur', 'IC inferior'],
  ciHigh: ['CI upper', '信頼区間の上限', '置信区间上限', '신뢰구간 상한', 'IC superior', 'KI obere Grenze', 'IC supérieur', 'IC superior'],
  'pi.lb': ['prediction interval lower', '予測区間の下限', '预测区间下限', '예측구간 하한', 'intervalo de predicción inferior', 'Vorhersageintervall untere Grenze', 'intervalle de prédiction inférieur', 'intervalo de predição inferior'],
  'pi.ub': ['prediction interval upper', '予測区間の上限', '预测区间上限', '예측구간 상한', 'intervalo de predicción superior', 'Vorhersageintervall obere Grenze', 'intervalle de prédiction supérieur', 'intervalo de predição superior'],
  Eta2_partial: ['partial η²', '偏 η²', '偏 η²', '편 η²', 'η² parcial', 'partielles η²', 'η² partiel', 'η² parcial'],
  Epsilon2_partial: ['partial ε²', '偏 ε²', '偏 ε²', '편 ε²', 'ε² parcial', 'partielles ε²', 'ε² partiel', 'ε² parcial'],
  Omega2_partial: ['partial ω²', '偏 ω²', '偏 ω²', '편 ω²', 'ω² parcial', 'partielles ω²', 'ω² partiel', 'ω² parcial'],
  CI: ['confidence level', '信頼水準', '置信水平', '신뢰수준', 'nivel de confianza', 'Konfidenzniveau', 'niveau de confiance', 'nível de confiança'],
  rawAlpha: ['alpha (raw)', 'α (元の得点)', 'α (原始)', 'α (원점수)', 'alfa (sin estandarizar)', 'Alpha (roh)', 'alpha (brut)', 'alfa (bruto)'],
  stdAlpha: ['alpha (standardised)', 'α (標準化)', 'α (标准化)', 'α (표준화)', 'alfa (estandarizado)', 'Alpha (standardisiert)', 'alpha (standardisé)', 'alfa (padronizado)'],
  averageR: ['mean inter-item correlation', '項目間相関の平均', '题项间平均相关', '문항 간 평균 상관', 'correlación media entre ítems', 'mittlere Inter-Item-Korrelation', 'corrélation moyenne entre items', 'correlação média entre itens'],
  alphaDrop: ['alpha if an item is dropped', '項目を除いたときの α', '删除题项后的 α', '문항 제거 시 α', 'alfa si se elimina un ítem', 'Alpha ohne das Item', 'alpha si un item est retiré', 'alfa se um item for removido'],
  lambdaMin: ['λ with the smallest error', '誤差が最小の λ', '误差最小的 λ', '오차가 최소인 λ', 'λ con el menor error', 'λ mit dem kleinsten Fehler', 'λ d’erreur minimale', 'λ com o menor erro'],
  lambda1se: ['λ within one standard error', '最小から 1 標準誤差以内の λ', '一个标准误内的 λ', '1 표준오차 이내의 λ', 'λ a un error estándar', 'λ innerhalb eines Standardfehlers', 'λ à une erreur type', 'λ dentro de um erro padrão'],
  nTotal: ['n (total)', 'n (全体)', 'n (总计)', 'n (전체)', 'n (total)', 'n (gesamt)', 'n (total)', 'n (total)'],
  nTreat: ['n (treatment)', 'n (治療群)', 'n (治疗组)', 'n (치료군)', 'n (tratamiento)', 'n (Behandlung)', 'n (traitement)', 'n (tratamento)'],
  nControl: ['n (control)', 'n (対照群)', 'n (对照组)', 'n (대조군)', 'n (control)', 'n (Kontrolle)', 'n (contrôle)', 'n (controle)'],
  nTotalUnrounded: ['n (total) before rounding', 'n (全体) 切り上げ前', 'n (总计) 取整前', 'n (전체) 올림 전', 'n (total) sin redondear', 'n (gesamt) vor dem Runden', 'n (total) avant arrondi', 'n (total) antes do arredondamento'],
  nTreatUnrounded: ['n (treatment) before rounding', 'n (治療群) 切り上げ前', 'n (治疗组) 取整前', 'n (치료군) 올림 전', 'n (tratamiento) sin redondear', 'n (Behandlung) vor dem Runden', 'n (traitement) avant arrondi', 'n (tratamento) antes do arredondamento'],
  nControlUnrounded: ['n (control) before rounding', 'n (対照群) 切り上げ前', 'n (对照组) 取整前', 'n (대조군) 올림 전', 'n (control) sin redondear', 'n (Kontrolle) vor dem Runden', 'n (contrôle) avant arrondi', 'n (controle) antes do arredondamento'],
  lH: ['lower H', 'H の下限', 'H 下限', 'H 하한', 'H inferior', 'H untere Grenze', 'H inférieur', 'H inferior'],
  uH: ['upper H', 'H の上限', 'H 上限', 'H 상한', 'H superior', 'H obere Grenze', 'H supérieur', 'H superior'],
  lI2: ['lower I²', 'I² の下限', 'I² 下限', 'I² 하한', 'I² inferior', 'I² untere Grenze', 'I² inférieur', 'I² inferior'],
  uI2: ['upper I²', 'I² の上限', 'I² 上限', 'I² 상한', 'I² superior', 'I² obere Grenze', 'I² supérieur', 'I² superior'],
  R2: ['R²', 'R²', 'R²', 'R²', 'R²', 'R²', 'R²', 'R²'],
  lagOrder: ['lag order', 'ラグの次数', '滞后阶数', '시차 차수', 'orden de retardo', 'Lag-Ordnung', 'ordre de retard', 'ordem de defasagem'],
  nullLogLik: ['log-likelihood (null)', '対数尤度 (帰無モデル)', '对数似然 (零模型)', '로그가능도 (영모형)', 'log-verosimilitud (nula)', 'Log-Likelihood (Nullmodell)', 'log-vraisemblance (modèle nul)', 'log-verossimilhança (nula)'],
  mcFadden: ['McFadden R²', 'McFadden の R²', 'McFadden R²', 'McFadden R²', 'R² de McFadden', 'McFadden-R²', 'R² de McFadden', 'R² de McFadden'],
  coxSnell: ['Cox–Snell R²', 'Cox–Snell の R²', 'Cox–Snell R²', 'Cox–Snell R²', 'R² de Cox–Snell', 'Cox-Snell-R²', 'R² de Cox–Snell', 'R² de Cox–Snell'],
  nagelkerke: ['Nagelkerke R²', 'Nagelkerke の R²', 'Nagelkerke R²', 'Nagelkerke R²', 'R² de Nagelkerke', 'Nagelkerke-R²', 'R² de Nagelkerke', 'R² de Nagelkerke'],
  quasiSE: ['quasi standard error', '準標準誤差', '准标准误', '준표준오차', 'error estándar cuasi', 'Quasi-Standardfehler', 'quasi-erreur type', 'quase erro padrão'],
  quasiVar: ['quasi variance', '準分散', '准方差', '준분산', 'cuasivarianza', 'Quasi-Varianz', 'quasi-variance', 'quase variância'],
  nParams: ['number of parameters', 'パラメーターの数', '参数个数', '모수 개수', 'número de parámetros', 'Anzahl der Parameter', 'nombre de paramètres', 'número de parâmetros'],
  varPred: ['innovation variance', 'イノベーションの分散', '新息方差', '혁신 분산', 'varianza de las innovaciones', 'Innovationsvarianz', 'variance des innovations', 'variância das inovações'],
  xMean: ['mean of the series', '系列の平均', '序列均值', '계열의 평균', 'media de la serie', 'Mittelwert der Reihe', 'moyenne de la série', 'média da série'],
  partialacf: ['partial autocorrelations', '偏自己相関', '偏自相关', '편자기상관', 'autocorrelaciones parciales', 'partielle Autokorrelationen', 'autocorrélations partielles', 'autocorrelações parciais'],
  orderMax: ['largest order tried', '調べた最大の次数', '所考察的最大阶数', '검토한 최대 차수', 'orden máximo probado', 'höchste geprüfte Ordnung', 'ordre maximal essayé', 'maior ordem testada'],
  clim: ['limits of white noise (±)', '白色雑音の限界 (±)', '白噪声界限 (±)', '백색잡음 한계 (±)', 'límites del ruido blanco (±)', 'Grenzen für weißes Rauschen (±)', 'limites du bruit blanc (±)', 'limites do ruído branco (±)'],
  betweenVar: ['variance between groups', '群間の分散', '组间方差', '집단 간 분산', 'varianza entre grupos', 'Varianz zwischen den Gruppen', 'variance entre groupes', 'variância entre grupos'],
  withinVar: ['variance within groups', '群内の分散', '组内方差', '집단 내 분산', 'varianza dentro de los grupos', 'Varianz innerhalb der Gruppen', 'variance dans les groupes', 'variância dentro dos grupos'],
  specLimits: ['specification limits', '規格限界', '规格界限', '규격 한계', 'límites de especificación', 'Spezifikationsgrenzen', 'limites de spécification', 'limites de especificação'],
  beyondLimits: ['points beyond the limits', '管理限界の外の点', '超出控制界限的点', '관리한계를 벗어난 점', 'puntos fuera de los límites', 'Punkte außerhalb der Grenzen', 'points hors des limites', 'pontos fora dos limites'],
  outOfControl: ['points out of control', '管理外れの点', '失控点', '관리 이탈점', 'puntos fuera de control', 'Punkte außer Kontrolle', 'points hors contrôle', 'pontos fora de controle'],
  cumFrequency: ['cumulative frequency', '累積度数', '累积频数', '누적 빈도', 'frecuencia acumulada', 'kumulierte Häufigkeit', 'fréquence cumulée', 'frequência acumulada'],
  cumPercentage: ['cumulative percentage', '累積割合 (%)', '累积百分比', '누적 백분율', 'porcentaje acumulado', 'kumulierter Prozentsatz', 'pourcentage cumulé', 'porcentagem acumulada'],
  deltaDeviance: ['change in deviance', '逸脱度の変化', '偏差的变化', '이탈도 변화', 'cambio en la devianza', 'Änderung der Devianz', 'variation de la déviance', 'mudança na deviance'],
  deltaDf: ['change in df', '自由度の変化', '自由度的变化', '자유도 변화', 'cambio en los gl', 'Änderung der FG', 'variation des ddl', 'mudança nos gl'],
  lrStatistic: ['likelihood ratio χ²', '尤度比 χ²', '似然比 χ²', '가능도비 χ²', 'χ² de razón de verosimilitudes', 'Likelihood-Quotienten-χ²', 'χ² du rapport de vraisemblance', 'χ² da razão de verossimilhança'],
  residDev: ['residual deviance', '残差逸脱度', '残差偏差', '잔차 이탈도', 'devianza residual', 'Residualdevianz', 'déviance résiduelle', 'deviance residual'],
  bandLower: ['band lower', '帯の下限', '带下限', '밴드 하한', 'banda inferior', 'Band untere Grenze', 'bande inférieure', 'banda inferior'],
  bandUpper: ['band upper', '帯の上限', '带上限', '밴드 상한', 'banda superior', 'Band obere Grenze', 'bande supérieure', 'banda superior'],
  'num Df': ['df (numerator)', '自由度 (分子)', '自由度 (分子)', '자유도 (분자)', 'gl (numerador)', 'FG (Zähler)', 'ddl (numérateur)', 'gl (numerador)'],
  'den Df': ['df (denominator)', '自由度 (分母)', '自由度 (分母)', '자유도 (분모)', 'gl (denominador)', 'FG (Nenner)', 'ddl (dénominateur)', 'gl (denominador)'],
  'ges': ['generalized η²', '一般化 η²', '广义 η²', '일반화 η²', 'η² generalizado', 'generalisiertes η²', 'η² généralisé', 'η² generalizado'],
  'Error SS': ['error sum of squares', '誤差の平方和', '误差平方和', '오차 제곱합', 'suma de cuadrados del error', 'Fehlerquadratsumme', 'somme des carrés des erreurs', 'soma de quadrados do erro'],
  'univariate': ['Univariate tests', '一変量の検定', '单变量检验', '일변량 검정', 'Pruebas univariadas', 'Univariate Tests', 'Tests univariés', 'Testes univariados'],
  'corrections': ['Corrections for non-sphericity', '球面性からのずれの補正', '非球形性校正', '구형성 위반 보정', 'Correcciones por falta de esfericidad', 'Korrekturen bei verletzter Sphärizität', 'Corrections pour non-sphéricité', 'Correções para falta de esfericidade'],
  'GG eps': ['ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)', 'ε (Greenhouse–Geisser)'],
  'HF eps': ['ε (Huynh–Feldt)', 'ε (Huynh–Feldt)', 'ε (Huynh–Feldt)', 'ε (Huynh–Feldt)', 'ε (Huynh–Feldt)', 'ε (Huynh–Feldt)', 'ε (Huynh–Feldt)', 'ε (Huynh–Feldt)'],
  'Pr(>F[GG])': ['p (Greenhouse–Geisser)', 'p 値 (Greenhouse–Geisser)', 'p 值 (Greenhouse–Geisser)', 'p값 (Greenhouse–Geisser)', 'p (Greenhouse–Geisser)', 'p (Greenhouse–Geisser)', 'p (Greenhouse–Geisser)', 'p (Greenhouse–Geisser)'],
  'Pr(>F[HF])': ['p (Huynh–Feldt)', 'p 値 (Huynh–Feldt)', 'p 值 (Huynh–Feldt)', 'p값 (Huynh–Feldt)', 'p (Huynh–Feldt)', 'p (Huynh–Feldt)', 'p (Huynh–Feldt)', 'p (Huynh–Feldt)'],
  'Test statistic': ['test statistic', '検定統計量', '检验统计量', '검정통계량', 'estadístico de prueba', 'Teststatistik', 'statistique de test', 'estatística de teste'],
  'p-value': ['p value', 'p 値', 'p 值', 'p값', 'valor p', 'p-Wert', 'valeur p', 'valor p'],
  'Residuals': ['Residuals', '残差', '残差', '잔차', 'Residuos', 'Residuen', 'Résidus', 'Resíduos'],
  'no.par': ['number of parameters', 'パラメーターの数', '参数个数', '모수 개수', 'número de parámetros', 'Anzahl der Parameter', 'nombre de paramètres', 'número de parâmetros'],
  'LR.stat': ['likelihood ratio χ²', '尤度比 χ²', '似然比 χ²', '가능도비 χ²', 'χ² de razón de verosimilitudes', 'Likelihood-Quotienten-χ²', 'χ² du rapport de vraisemblance', 'χ² da razão de verossimilhanças'],
  'logLik': ['log-likelihood', '対数尤度', '对数似然', '로그가능도', 'log-verosimilitud', 'Log-Likelihood', 'log-vraisemblance', 'log-verossimilhança'],
  'model term': ['term', '項', '项', '항', 'término', 'Term', 'terme', 'termo'],
  'F.ratio': ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  'approx F': ['F (approximate)', 'F (近似)', 'F (近似)', 'F (근사)', 'F (aproximado)', 'F (Näherung)', 'F (approché)', 'F (aproximado)'],
  'mse': ['mean squared error', '平均二乗誤差', '均方误差', '평균제곱오차', 'error cuadrático medio', 'mittlerer quadratischer Fehler', 'erreur quadratique moyenne', 'erro quadrático médio'],
  'amse': ['mean squared error, several steps ahead', '平均二乗誤差 (数期先までの平均)', '均方误差 (多步预测的平均)', '평균제곱오차 (여러 시점 앞 평균)', 'error cuadrático medio a varios pasos', 'mittlerer quadratischer Fehler über mehrere Schritte', 'erreur quadratique moyenne à plusieurs pas', 'erro quadrático médio vários passos à frente'],
  'biasadj': ['bias adjustment', '偏りの補正', '偏倚校正', '편향 보정', 'corrección del sesgo', 'Verzerrungskorrektur', 'correction du biais', 'correção de viés'],
  'TheilU': ['Theil’s U', 'Theil の U', 'Theil U', 'Theil의 U', 'U de Theil', 'Theils U', 'U de Theil', 'U de Theil'],
  'stl.win': ['window', '窓の幅', '窗宽', '창 너비', 'ventana', 'Fensterbreite', 'fenêtre', 'janela'],
  'stl.deg': ['degree', '次数', '次数', '차수', 'grado', 'Grad', 'degré', 'grau'],
  'stl.jump': ['step', 'とばす幅', '跳步', '건너뛰는 간격', 'salto', 'Sprungweite', 'pas', 'salto'],
  'stl.inner': ['inner iterations', '内側の反復', '内循环次数', '내부 반복', 'iteraciones internas', 'innere Iterationen', 'itérations internes', 'iterações internas'],
  'stl.outer': ['outer iterations', '外側の反復', '外循环次数', '외부 반복', 'iteraciones externas', 'äußere Iterationen', 'itérations externes', 'iterações externas'],
  // The rows of a mediation analysis, which are named by letters.
  'mediate.d0': ['Indirect effect (control)', '間接効果 (対照)', '间接效应 (对照)', '간접효과 (대조)', 'Efecto indirecto (control)', 'Indirekter Effekt (Kontrolle)', 'Effet indirect (contrôle)', 'Efeito indireto (controle)'],
  'mediate.d1': ['Indirect effect (treated)', '間接効果 (処置)', '间接效应 (处理)', '간접효과 (처치)', 'Efecto indirecto (tratamiento)', 'Indirekter Effekt (Behandlung)', 'Effet indirect (traitement)', 'Efeito indireto (tratamento)'],
  'mediate.z0': ['Direct effect (control)', '直接効果 (対照)', '直接效应 (对照)', '직접효과 (대조)', 'Efecto directo (control)', 'Direkter Effekt (Kontrolle)', 'Effet direct (contrôle)', 'Efeito direto (controle)'],
  'mediate.z1': ['Direct effect (treated)', '直接効果 (処置)', '直接效应 (处理)', '직접효과 (처치)', 'Efecto directo (tratamiento)', 'Direkter Effekt (Behandlung)', 'Effet direct (traitement)', 'Efeito direto (tratamento)'],
  'mediate.tau': ['Total effect', '総合効果', '总效应', '총효과', 'Efecto total', 'Gesamteffekt', 'Effet total', 'Efeito total'],
  'mediate.n0': ['Proportion mediated (control)', '媒介割合 (対照)', '中介比例 (对照)', '매개 비율 (대조)', 'Proporción mediada (control)', 'Vermittelter Anteil (Kontrolle)', 'Proportion médiée (contrôle)', 'Proporção mediada (controle)'],
  'mediate.n1': ['Proportion mediated (treated)', '媒介割合 (処置)', '中介比例 (处理)', '매개 비율 (처치)', 'Proporción mediada (tratamiento)', 'Vermittelter Anteil (Behandlung)', 'Proportion médiée (traitement)', 'Proporção mediada (tratamento)'],
};
WORDS.CI_low = WORDS.ciLow;
WORDS.CI_high = WORDS.ciHigh;
WORDS.lrStat = WORDS.lrStatistic;

const FILLED = ['Added study', '補った研究', '补充的研究', '보충된 연구', 'Estudio añadido', 'Ergänzte Studie', 'Étude ajoutée', 'Estudo acrescentado'];

/** (label) => its words in one language; null without any. */
export function engineLabel(locale) {
  const at = Math.max(0, RESULT_TABLE_LOCALES.indexOf(locale));
  return (label) => {
    if (Object.hasOwn(WORDS, label)) return WORDS[label][at];
    const [, added] = /^Filled study (.+)$/.exec(label) ?? []; // by trim and fill
    if (added) return `${FILLED[at]} ${added}`;
    const [, level, side] = /^(0?\.\d+)([LU])CL$/.exec(label) ?? []; // "0.95LCL" of a survival curve
    return side ? `${WORDS[side === 'L' ? 'ciLow' : 'ciHigh'][at]} (${Number((100 * level).toFixed(4))}%)` : null;
  };
}

/** A label nobody has words for, at least as words: "predictTime" → "predict time", "n.subnets" → "n subnets". */
export const spacedLabel = (label) => (/^[A-Za-z]\w*([._]\w+|[a-z][A-Z])/.test(label) ? label.replace(/[._]+/g, ' ').replace(/([a-z])([A-Z])(?=[a-z])/g, (_, a, b) => `${a} ${b.toLowerCase()}`) : label);
