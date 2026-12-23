# Spanish translation review

- Source: docs/beginner-guides/data/locales/en.json
- Target: docs/beginner-guides/data/locales/es.json
- Source blob SHA: d643a4e517591338b8a4fea1e0e93d694e15e228
- Target blob SHA: ba7c85e7ae91259b4a661d1f62601fedd2aa25ab
- Concepts blob SHA: 1fdd822ae4baf47fadff3d8d38bb3d069ce860b7

## Coverage at this checkpoint

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 168 / 168 |
| Reviewed — no issue | 155 |
| Reviewed — findings | 13 |
| Blocked / not reviewed | 0 |
| Critical | 0 |
| Major | 32 |
| Minor | 1 |
| Suggestion | 0 |

All eight fields and every array item were compared directly with English for each reviewed ID.

## Reviewed IDs

- test.t_test.independent — reviewed — no issue
- test.t_test.paired — reviewed — no issue
- test.contingency.independence — reviewed — findings
- model.survival.kaplan_meier — reviewed — no issue
- power.two_group_mean — reviewed — no issue
- test.t.one_sample — reviewed — no issue
- test.goodness-of-fit — reviewed — no issue
- describe.location-spread — reviewed — no issue
- describe.distribution-shape — reviewed — no issue
- describe.distribution-visual — reviewed — no issue
- describe.frequency — reviewed — no issue
- describe.outliers — reviewed — no issue
- association.correlation — reviewed — no issue
- association.partial-correlation — reviewed — no issue
- association.ordinal — reviewed — no issue
- test.rank.independent — reviewed — no issue
- test.brunner-munzel — reviewed — no issue
- test.rank.paired — reviewed — no issue
- test.rank.k-sample — reviewed — no issue
- test.rank.blocked — reviewed — no issue
- test.rank.trend — reviewed — no issue
- test.rank.trend.blocked — reviewed — no issue
- test.variance — reviewed — no issue
- test.scale.two-sample — reviewed — no issue
- test.grubbs-outlier — reviewed — no issue
- test.normality-distribution — reviewed — no issue
- test.distribution-equality — reviewed — no issue
- test.proportion.one — reviewed — no issue
- test.proportion.independent — reviewed — no issue
- test.proportion.paired — reviewed — no issue
- test.proportion.trend — reviewed — no issue
- test.poisson.rate — reviewed — no issue
- test.multiple-comparison — reviewed — no issue
- test.posthoc.all-pairs — reviewed — no issue
- test.posthoc.many-to-one — reviewed — no issue
- test.multiple-comparison-adjustment — reviewed — no issue
- test.equivalence — reviewed — no issue
- test.equivalence.mean — reviewed — no issue
- test.equivalence.rank — reviewed — no issue
- test.equivalence.proportion — reviewed — no issue
- test.sphericity — reviewed — findings
- effect.standardized — reviewed — findings
- effect.standardized.mean — reviewed — findings
- effect.standardized.anova — reviewed — findings
- effect.standardized.proportion — reviewed — findings
- effect.odds-risk-rate — reviewed — no issue
- diagnostic.test-accuracy — reviewed — no issue
- diagnostic.time-dependent — reviewed — no issue
- model.linear.regression — reviewed — no issue
- model.anova — reviewed — no issue
- model.repeated-anova — reviewed — no issue
- model.emmeans — reviewed — no issue
- model.generalized-linear — reviewed — no issue
- model.logistic — reviewed — no issue
- model.poisson — reviewed — no issue
- model.quasi-poisson — reviewed — no issue

## Findings

### test.contingency.independence

**Finding 1**
- **Field:** assumptions[3]
- **Severity:** Major (omission)
- **Existing:** 「Las frecuencias esperadas de Pearson se calculan a partir de los márgenes; la corrección de Yates es true por defecto, pero solo se aplica a tablas 2×2.」
- **Recommended replacement:** 「Las frecuencias esperadas de Pearson se calculan a partir de los márgenes; la corrección de Yates está activada por defecto, pero solo se aplica a tablas 2×2. Las frecuencias esperadas inferiores a 5 generan una advertencia, salvo que se use un valor p simulado.」
- **Reason:** The source explicitly states that expected counts below 5 trigger a warning unless a simulated p-value is used. The Spanish translation omits this important diagnostic condition.
- **Issue type:** Omission / statistical interpretation.

**Finding 2**
- **Field:** interpretation[3]
- **Severity:** Minor (omission)
- **Existing:** 「Fisher calcula exactamente las tablas 2×2 y, por defecto, ofrece un intervalo para la razón de odds; las tablas mayores usan un algoritmo de red exacto o simulación Monte Carlo.」
- **Recommended replacement:** 「Fisher calcula exactamente las tablas 2×2 y, por defecto, ofrece un intervalo para la razón de odds; las tablas mayores usan un algoritmo de red exacto o simulación Monte Carlo. El método bilateral predeterminado de Boschloo es square.」
- **Reason:** The English source records the default two-sided Boschloo method as square; the translation omits this option default.
- **Issue type:** Omission / implementation detail.

### test.sphericity

**Finding 1**
- **Field:** title
- **Severity:** Major (semantic mismatch)
- **Existing:** 「Prueba de esfericidad de Mauchly y correcciones」
- **Recommended replacement:** 「Prueba de esfericidad de Mauchly」
- **Reason:** The function tests sphericity; it does not itself apply Greenhouse–Geisser or Huynh–Feldt corrections. The current title promises functionality that the source explicitly says is not returned.
- **Issue type:** Semantic mismatch.

**Finding 2**
- **Field:** summary
- **Severity:** Major (semantic mismatch)
- **Existing:** 「Evalúa el supuesto de esfericidad en diseños de medidas repetidas y aplica correcciones de grados de libertad cuando sea necesario.」
- **Recommended replacement:** 「Evalúa el supuesto de esfericidad utilizado por el ANOVA univariado de medidas repetidas para un factor intra-sujeto.」
- **Reason:** The function does not apply degrees-of-freedom corrections. It returns Mauchly's W and an approximate p-value; corrections must be applied separately.
- **Issue type:** Semantic mismatch.

### effect.standardized

**Finding 1**
- **Field:** summary
- **Severity:** Major (meaning / omission)
- **Existing:** 「Expresa la magnitud de un efecto en una escala estandarizada para facilitar la interpretación y comparación entre estudios.」
- **Recommended replacement:** 「Expresa la magnitud de un efecto en una escala que utiliza una desviación estándar u otra cantidad de referencia específica del diseño.」
- **Reason:** The source does not claim that all standardized effects facilitate cross-study comparison; it emphasizes that the reference quantity depends on the design.
- **Issue type:** Semantic mismatch.

**Finding 2**
- **Field:** whenToUse[1]
- **Severity:** Major (omission / unsupported additions)
- **Existing:** 「Elija la medida de acuerdo con el diseño: d de Cohen, g de Hedges, delta de Glass, correlación biserial, eta cuadrado u otra medida pertinente.」
- **Recommended replacement:** 「Elija la definición especializada que corresponda al estimando: d/g para diferencias de medias, eta/omega/epsilon cuadrado para términos ANOVA y h/w para proporciones categóricas o distribuciones.」
- **Reason:** The translation adds Glass's delta and point-biserial correlation while omitting omega squared, epsilon squared and the categorical h/w measures listed in the source.
- **Issue type:** Omission / unsupported additions.

### effect.standardized.mean

**Finding 1**
- **Field:** title
- **Severity:** Major (omission)
- **Existing:** 「Diferencia de medias estandarizada」
- **Recommended replacement:** 「d de Cohen y g de Hedges」
- **Reason:** The source names the two measures and their distinction; the current title hides the fact that the concept specifically covers Cohen's d and Hedges' g.
- **Issue type:** Omission.

**Finding 2**
- **Field:** whenToUse
- **Severity:** Major (scope mismatch)
- **Existing:** 「Use una diferencia de medias estandarizada cuando los estudios midan el mismo constructo con escalas diferentes y una diferencia en unidades originales no sea directamente comparable.」
- **Recommended replacement:** 「Use esta medida para describir la magnitud de una diferencia de medias cuantitativa en una escala estandarizada, en un diseño de una muestra, dos muestras independientes o muestras pareadas. Elija el denominador según el diseño y la pregunta de investigación; informe también la diferencia de medias en unidades originales y su incertidumbre.」
- **Reason:** The source supports one-sample, independent-sample and paired designs. The translation narrows the use case to cross-study scale comparison and omits the one-sample design.
- **Issue type:** Semantic mismatch / omission.

**Finding 3**
- **Field:** assumptions
- **Severity:** Major (unsupported addition)
- **Existing:** 「Las variantes de d de Cohen, g de Hedges y delta de Glass usan denominadores y correcciones de sesgo diferentes.」
- **Recommended replacement:** 「Para muestras independientes, las observaciones de los dos grupos deben ser independientes; la versión con desviación estándar combinada supone una varianza común dentro de los grupos para su interpretación convencional. Para datos pareados, cada valor x debe estar emparejado con el valor y correspondiente y el efecto se calcula a partir de las diferencias completas dentro de cada par. El intervalo de confianza se obtiene mediante un método t no central bajo el modelo de muestreo correspondiente.」
- **Reason:** Glass's delta is not part of this concept in the English source. The existing assumptions also omit the independent/paired design conditions and the noncentral-t interval method.
- **Issue type:** Unsupported addition / omission.

### effect.standardized.anova

**Finding 1**
- **Field:** summary
- **Severity:** Major (omission)
- **Existing:** 「Cuantifica la proporción de variabilidad asociada con factores de un modelo ANOVA mediante eta cuadrado, eta cuadrado parcial u omega cuadrado.」
- **Recommended replacement:** 「Cuantifica la proporción de variabilidad del resultado asociada con términos ANOVA mediante sumas de cuadrados y estratos de error específicos del diseño.」
- **Reason:** The source concept includes eta squared, omega squared and epsilon squared and emphasizes design-specific sums of squares/error strata. The current summary omits epsilon squared and the design dependence.
- **Issue type:** Omission.

**Finding 2**
- **Field:** whenToUse
- **Severity:** Major (omission)
- **Existing:** 「Elija eta cuadrado, eta cuadrado parcial u omega cuadrado de acuerdo con el diseño, el tipo de suma de cuadrados y el objetivo de interpretación.」
- **Recommended replacement:** 「Use eta cuadrado, omega cuadrado o epsilon cuadrado para describir la proporción de variación asociada con términos ANOVA; elija la forma parcial o no parcial según la pregunta y la convención de informe. Use eta cuadrado generalizada cuando sea importante distinguir factores manipulados de factores observados, especialmente en diseños con características de sujetos medidas. Para ANOVA de medidas repetidas, use el resultado Error() o aovEz compatible para evaluar cada término frente al residuo de su propio estrato.」
- **Reason:** The current translation omits epsilon squared, generalized eta squared and the repeated-measures error-stratum requirement.
- **Issue type:** Omission.

**Finding 3**
- **Field:** assumptions
- **Severity:** Major (omission)
- **Recommended replacement:** 「El tamaño del efecto hereda el diseño, el modelo y las definiciones de sumas de cuadrados de la tabla ANOVA proporcionada; las tablas de tipo I, II o III pueden producir estimaciones diferentes. Los tamaños parciales usan el término de error asociado al efecto objetivo; los términos de medidas repetidas deben evaluarse frente a sus propios estratos de error. Los intervalos de confianza usan un método F no central bajo el modelo ANOVA.」
- **Reason:** The current assumptions omit the error-stratum rules and the noncentral-F confidence-interval method.
- **Issue type:** Omission.

### effect.standardized.proportion

**Finding 1**
- **Field:** assumptions
- **Severity:** Major (semantic mismatch / omission)
- **Existing:** 「Los grupos y denominadores deben corresponder al diseño de muestreo y a una definición coherente del resultado binario. Las medidas relativas pueden ser inestables cuando los recuentos son escasos o las proporciones están cerca de cero. El intervalo de confianza depende de la medida y del método de estimación.」
- **Recommended replacement:** 「Las entradas deben representar distribuciones de probabilidad válidas, no solo números comprendidos entre cero y uno. Para w1, los vectores de probabilidades nula y alternativa deben tener el mismo orden de categorías y sumar uno cada uno. Para w2, la matriz rectangular de probabilidades conjuntas debe sumar uno; las probabilidades bajo independencia son los productos de los márgenes de filas y columnas.」
- **Reason:** The source functions use probability vectors/matrices for Cohen's h, w1 and w2; they do not use group denominators or estimate confidence intervals. The current assumptions describe a different analysis.
- **Issue type:** Semantic mismatch / omission.

## Reviewed concepts with no issue

- test.t_test.independent
- test.t_test.paired
- model.survival.kaplan_meier
- power.two_group_mean
- test.t.one_sample
- test.goodness-of-fit
- describe.location-spread
- describe.distribution-shape
- describe.distribution-visual
- describe.frequency
- describe.outliers
- association.correlation
- association.partial-correlation
- association.ordinal
- test.rank.independent
- test.brunner-munzel
- test.rank.paired
- test.rank.k-sample
- test.rank.blocked
- test.rank.trend
- test.rank.trend.blocked
- test.variance
- test.scale.two-sample
- test.grubbs-outlier
- test.normality-distribution
- test.distribution-equality
- test.proportion.one
- test.proportion.independent
- test.proportion.paired
- test.proportion.trend
- test.poisson.rate
- test.multiple-comparison
- test.posthoc.all-pairs
- test.posthoc.many-to-one
- test.multiple-comparison-adjustment
- test.equivalence
- test.equivalence.mean
- test.equivalence.rank
- test.equivalence.proportion
- effect.odds-risk-rate
- diagnostic.test-accuracy
- diagnostic.time-dependent
- model.linear.regression
- model.anova
- model.repeated-anova
- model.emmeans
- model.generalized-linear
- model.logistic
- model.poisson
- model.quasi-poisson

## Additional reviewed concepts (IDs 57–70)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- model.gamma — reviewed, no issue
- model.negative-binomial — reviewed, no issue
- model.ordinal — reviewed, no issue
- model.mixed.linear — reviewed, no issue
- model.mixed.generalized — reviewed, no issue
- model.mixed.ordinal — reviewed, no issue
- model.gee — reviewed, no issue
- model.weighted-glm — reviewed, no issue
- model.multinomial — reviewed, no issue
- model.beta — reviewed, no issue
- model.tobit — reviewed, no issue
- model.quantile — reviewed, no issue
- model.robust — reviewed, no issue
- model.nonlinear — reviewed, no issue

## Additional reviewed concepts (IDs 71–84)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- model.penalized — reviewed, no issue
- model.loglinear — reviewed, no issue
- model.paired-comparison — reviewed, no issue
- model.maximum-likelihood — reviewed, no issue
- model.free1way — reviewed, no issue
- model.projection-pursuit — reviewed, no issue
- model.resistant-line — reviewed, no issue
- model.medpolish — reviewed, no issue
- test.survival.log_rank — reviewed, no issue
- model.survival.cox — reviewed, no issue
- model.survival.time-dependent — reviewed, no issue
- model.survival.frailty — reviewed, no issue
- model.survival.competing — reviewed, no issue
- test.survival.gray — reviewed, no issue

## Additional reviewed concepts (IDs 85–98)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- model.survival.parametric — reviewed, no issue
- model.survival.rmst — reviewed, no issue
- test.survival.ph — reviewed, no issue
- meta.effect-size — reviewed, no issue
- meta.random_effects — reviewed, no issue
- meta.moderator — reviewed, no issue
- meta.multilevel — reviewed, no issue
- meta.multivariate — reviewed, no issue
- meta.network — reviewed, no issue
- meta.sparse — reviewed, no issue
- meta.publication-bias — reviewed, no issue
- meta.influence — reviewed, no issue
- meta.heterogeneity — reviewed, no issue
- meta.robust — reviewed, no issue

## Additional reviewed concepts (IDs 99–112)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- agreement.bland-altman — reviewed, no issue
- agreement.categorical — reviewed, no issue
- agreement.reliability — reviewed, no issue
- agreement.internal-consistency — reviewed, no issue
- agreement.method-comparison — reviewed, no issue
- diagnostic.roc — reviewed, no issue
- causal.matching — reviewed, no issue
- causal.weighting — reviewed, no issue
- causal.mediation — reviewed, no issue
- model.interaction-probing — reviewed, no issue
- multivariate.pca — reviewed, no issue
- multivariate.distance — reviewed, no issue
- multivariate.cluster — reviewed, no issue
- multivariate.mds — reviewed, no issue

## Additional reviewed concepts (IDs 113–126)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- multivariate.factor-analysis — reviewed, no issue
- multivariate.lda — reviewed, no issue
- multivariate.bayes-classifier — reviewed, no issue
- multivariate.canonical — reviewed, no issue
- multivariate.correspondence — reviewed, no issue
- multivariate.manova — reviewed, no issue
- control.shewhart — reviewed, no issue
- control.cusum-ewma — reviewed, no issue
- control.multivariate — reviewed, no issue
- control.count-overdispersion — reviewed, no issue
- quality.pareto — reviewed, no issue
- quality.process-capability — reviewed, no issue
- test.z — reviewed, no issue
- power.trial — reviewed, no issue

## Additional reviewed concepts (IDs 127–140)

Nine concepts in this batch have no issue. Five have substantive mismatches or omissions.

### Reviewed — no issue
- power.classical
- smoothing.loess-kernel
- smoothing.spline-isotonic
- timeseries.forecast
- test.dose-control.trend
- timeseries.stationarity
- timeseries.cointegration
- timeseries.spectral
- timeseries.nonlinearity

### Findings

#### timeseries.autocorrelation

- **Field:** title
- **Severity:** Major (omission)
- **Recommended replacement:** 「Autocorrelación y correlación cruzada」
- **Reason:** The source covers autocorrelation within one series and cross-correlation between two aligned series; the current title suggests only serial correlation.

- **Field:** summary
- **Severity:** Major (omission)
- **Recommended replacement:** 「Describe la dependencia a distintos retardos dentro de una serie o entre series alineadas, y contrasta conjuntamente la hipótesis nula de ruido blanco.」
- **Reason:** The current summary omits cross-series dependence and the Box-test family.

- **Field:** whenToUse
- **Severity:** Major (omission)
- **Recommended replacement:** 「Use ACF y PACF para inspeccionar la dependencia serial y ayudar a identificar estructuras de retardos plausibles. Use correlación cruzada para pares de series alineadas e informe la convención del retardo. Use las pruebas de Box–Pierce o Ljung–Box para evaluar si queda autocorrelación hasta los retardos seleccionados.」
- **Reason:** The current list omits Box–Pierce and Ljung–Box entirely.

#### timeseries.autoregressive

- **Field:** title
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Modelos autorregresivos AR(p)」
- **Reason:** The source is specifically an AR(p) model, not an ARIMA guide.

- **Field:** summary
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Ajusta un modelo autorregresivo AR(p) que explica una serie mediante sus propias observaciones anteriores.」
- **Reason:** The current summary introduces differencing and moving-average errors, which are not part of this AR function.

- **Field:** whenToUse
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Úselo para una serie univariante de intervalos regulares cuando la dependencia de valores pasados sea una descripción plausible. Examine antes la tendencia, la estacionalidad y los cambios de varianza: esta función AR no diferencia ni elimina automáticamente la tendencia. Use la selección de orden basada en AIC para comparar longitudes de retardo candidatas y después revise los residuos y el rendimiento predictivo.」
- **Reason:** The current text directs users to ARIMA and autoArima, rather than describing the supported AR(p) workflow.

- **Field:** assumptions
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Las observaciones están en orden cronológico y representan puntos temporales igualmente espaciados. La serie debe ser suficientemente estacionaria para una representación autorregresiva; una media cambiante, tendencia o estacionalidad puede requerir tratamiento separado. La dependencia se aproxima mediante una combinación lineal finita de valores pasados más una innovación. Los residuos no deben conservar autocorrelación sustancial si el modelo AR ajustado pretende capturar adecuadamente la dependencia temporal lineal.」
- **Reason:** The current assumptions describe the ARMA portion of ARIMA after differencing, not the source's AR(p) model.

- **Field:** interpretation
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Un modelo AR(p) usa las p observaciones anteriores como predictores retardados; p es el orden autorregresivo. Los coeficientes estimados describen la contribución de cada retardo al valor actual, condicionada a los demás retardos incluidos. AIC compara órdenes candidatos equilibrando ajuste y complejidad; selecciona entre los órdenes evaluados, no necesariamente el modelo verdadero o adecuado. La varianza estimada de innovación describe la variación restante a un paso.」
- **Reason:** The current interpretation explains ARIMA(p,d,q), including differencing and MA terms, which is not this concept.

#### timeseries.decomposition

- **Field:** whenToUse
- **Severity:** Major (omission)
- **Recommended replacement:** 「Use descomposición clásica, STL o MSTL para describir componentes de tendencia, estacionalidad y residuo cuando exista un período estacional significativo. Elija estructura aditiva o multiplicativa y opciones de suavizado/robustez según la escala y el comportamiento de la serie.」
- **Reason:** The current text omits MSTL, which is explicitly part of the source concept.

- **Field:** assumptions
- **Severity:** Major (omission)
- **Recommended replacement:** 「El índice temporal está ordenado y la frecuencia estacional es correcta. La serie debe contener ciclos completos suficientes; MSTL requiere más de dos períodos estacionales. La descomposición clásica requiere al menos dos períodos completos y usa por defecto un filtro de media móvil simétrico. STL requiere frecuencia de al menos 2 y más de dos períodos completos; el ajuste robusto modifica las iteraciones y reduce el peso de residuos atípicos.」
- **Reason:** The current assumptions omit MSTL and the minimum-period/frequency requirements for classical decomposition and STL.

#### timeseries.missing-data

- **Field:** title
- **Severity:** Major (wrong concept)
- **Recommended replacement:** 「Interpolación de observaciones faltantes en series temporales」
- **Reason:** The current title describes general missing-data treatment, whereas the source is specifically time-series interpolation.

- **Field:** summary
- **Severity:** Major (wrong concept)
- **Recommended replacement:** 「Rellena valores faltantes en una serie temporal ordenada mediante interpolación lineal o un procedimiento basado en descomposición estacional, conservando los valores observados.」
- **Reason:** The current summary describes listwise deletion and multiple imputation, none of which is the function in the source.

- **Field:** whenToUse
- **Severity:** Major (wrong concept)
- **Recommended replacement:** 「Úsela cuando la cuadrícula temporal sea conocida y regular, pero falten algunas observaciones cuantitativas. La función usa interpolación lineal cuando la frecuencia es 1 o se observan como máximo dos períodos estacionales completos; con más de dos períodos, aplica un ajuste estacional robusto basado en MSTL antes de interpolar linealmente.」
- **Reason:** The current use conditions describe MCAR/MAR/MNAR and mice, not the source's deterministic time-series interpolation procedure.

- **Field:** assumptions
- **Severity:** Major (wrong concept)
- **Recommended replacement:** 「Las posiciones faltantes se conocen en un índice temporal regular; la interpolación no corrige tiempos de observación desconocidos o irregulares. Los valores entre puntos observados deben ser suficientemente suaves para interpolación lineal, o el patrón estacional debe ser suficientemente estable para interpolación basada en descomposición. El mecanismo de ausencia y la longitud de los huecos no deben hacer que la interpolación determinista sea gravemente engañosa para el análisis previsto.」
- **Reason:** The current assumptions are for multiple imputation under MAR and do not describe interpolation.

- **Field:** interpretation
- **Severity:** Major (wrong concept)
- **Recommended replacement:** 「La función proporciona valores estimados en las posiciones faltantes y deja sin cambios los valores observados. Para una serie estacional, estima un componente estacional, interpola la serie ajustada estacionalmente y vuelve a combinar los componentes.」
- **Reason:** The current interpretation explains pooled multiple-imputation results rather than the output of this function.

- **Field:** cautions
- **Severity:** Major (wrong concept)
- **Recommended replacement:** 「Los valores interpolados son estimaciones, no datos observados, y no incorporan automáticamente la incertidumbre adecuada en análisis posteriores. Los huecos largos, los cambios abruptos y la ausencia relacionada con el valor no observado pueden hacer que la interpolación sea sesgada o poco plausible. No use la interpolación como solución general al sesgo por datos faltantes ni como sustituto de un modelo del mecanismo de ausencia. Conserve un registro de los valores observados y los completados.」
- **Reason:** The current cautions concern general missing-data bias and do not state the uncertainty and gap-length limitations of interpolation.

#### timeseries.outlier-cleaning

- **Field:** summary
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Examina una serie temporal para detectar observaciones inusuales respecto de un patrón suavizado o estacional estimado robustamente y, de forma opcional, las reemplaza mediante interpolación.」
- **Reason:** The current summary describes local/model-adjusted replacement generically and does not preserve the robust smooth/seasonal screening method.

- **Field:** whenToUse
- **Severity:** Major (semantic mismatch)
- **Recommended replacement:** 「Úselo como etapa diagnóstica de cribado cuando observaciones aisladas puedan distorsionar la descomposición, el suavizado o el pronóstico. Use tsclean solo cuando se necesite una serie limpia documentada explícitamente; inspeccione las posiciones señaladas y los reemplazos antes de usarla en análisis posteriores.」
- **Reason:** The current text describes ARIMA-based additive outlier/level-shift detection, which is not the method specified in the source.

- **Field:** interpretation
- **Severity:** Major (omission)
- **Recommended replacement:** 「tsoutliers devuelve las posiciones de base cero de las observaciones señaladas y los valores de reemplazo interpolados; no devuelve una serie limpia. El detector usa descomposición estacional robusta cuando hay ciclos suficientes y la fuerza estacional estimada alcanza 0,6; en caso contrario suaviza la serie original. Señala residuos de un super smoother fuera de Q1−3×IQR o Q3+3×IQR; las señales son la unión de las pasadas solicitadas. tsclean reemplaza las observaciones señaladas y, por defecto, interpola los valores faltantes restantes; devuelve una nueva serie de la misma longitud.」
- **Reason:** The current interpretation omits the actual tsoutliers/tsclean outputs and invents an ARIMA anomaly taxonomy.

- **Field:** cautions
- **Severity:** Major (omission)
- **Recommended replacement:** 「Una intervención real, brote, fallo de equipo, cambio de política u otro choque importante puede ser señalado; el reemplazo automático puede borrar el fenómeno de interés. La regla 3×IQR es una heurística robusta de cribado sobre residuos suavizados, no una prueba formal ni un umbral de probabilidad calibrado. El reemplazo por interpolación no recupera el valor verdadero no observado ni representa su incertidumbre. Conserve los datos originales, las posiciones señaladas, los reemplazos y los ajustes de limpieza; compare resultados antes y después de limpiar.」
- **Reason:** The current cautions omit the robust-screening nature and uncertainty/real-event warnings from the source.

## Final concepts (IDs 141–168)

All eight fields and every array item were compared directly with English. Twenty-six concepts have no issue; two have minor findings.

### Reviewed — no issue
- test.sequence-randomness
- test.posthoc.rank-all-pairs
- test.posthoc.blocked-all-pairs
- test.posthoc.pairwise-wilcox
- diagnostic.roc.multiclass
- power.trial.precision.mean
- power.trial.precision.proportion
- power.trial.survival
- power.trial.paired-binary
- power.trial.phase2-sequential
- timeseries.forecast.intermittent
- timeseries.forecast.evaluation
- meta.binary-comparison
- meta.continuous
- meta.correlation
- meta.incidence-rate
- meta.proportion
- timeseries.state-space
- meta.single-incidence-rate
- meta.sparse.single-proportion
- causal.mediation.product
- causal.moderated-mediation
- smoothing.isotonic
- smoothing.running-median
- test.posthoc.rank-many-to-one
- test.posthoc.blocked-many-to-one

### Findings

#### meta.single-mean
- **Field:** question
- **Severity:** Minor (readability)
- **Existing:** 「¿Cuál es la media poblacional promedio entre estudios que informan cada uno un solo grupo?」
- **Recommended replacement:** 「¿Cuál es la media poblacional combinada entre estudios, cada uno de los cuales informa un solo grupo?」
- **Reason:** “Media poblacional promedio” is redundant and unnatural. The replacement expresses the pooled population-mean estimand.
- **Issue type:** Readability / terminology.

#### test.posthoc.pairwise-t
- **Field:** summary
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「Ejecuta todas las pruebas t por pares con ajuste de valores p Holm u otro, usando varianza combinada para grupos independientes o pares emparejados.」
- **Recommended replacement:** 「Ejecuta todas las pruebas t por pares con ajuste de valores p Holm u otro; para grupos independientes usa la desviación estándar combinada y para grupos emparejados usa pares correctamente alineados.」
- **Reason:** The summary says pooled variance, while the assumptions correctly specify pooled standard deviation. The replacement makes the summary consistent with the method contract.
- **Issue type:** Terminology / consistency.

## Final coverage

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 168 / 168 |
| Reviewed — no issue | 155 |
| Reviewed — findings | 13 |
| Blocked / not reviewed | 0 |
| Critical | 0 |
| Major | 32 |
| Minor | 3 |
| Suggestion | 0 |

All 168 Spanish concepts are fully reviewed. No concept is blocked or unreviewed. The English source has not been independently audited against all external references; this is a translation review against the branch's English source, not a separate source-content audit.
