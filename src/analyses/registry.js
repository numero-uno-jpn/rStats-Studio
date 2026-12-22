import { run as arimaRun } from './arima/run.js';
import { bindingFor } from '../generated/catalog.js';
import { format as generatedFormat, run as generatedRun } from '../generated/run.js';
import { format as arimaFormat } from './arima/format.js';
import { run as blandAltmanRun } from './bland-altman/run.js';
import { run as contingencyRun } from './contingency/run.js';
import { run as correlationRegressionRun } from './correlation-regression/run.js';
import { format as correlationRegressionFormat } from './correlation-regression/format.js';
import { run as coxphRun } from './coxph/run.js';
import { format as coxphFormat } from './coxph/format.js';
import { run as cumincRun } from './cuminc/run.js';
import { format as cumincFormat } from './cuminc/format.js';
import { run as decompositionRun } from './decomposition/run.js';
import { run as descriptivesRun } from './descriptives/run.js';
import { run as etsRun } from './ets/run.js';
import { format as etsFormat } from './ets/format.js';
import { run as forecastComparisonRun } from './forecast-comparison/run.js';
import { format as frequenciesFormat } from './frequencies/format.js';
import { run as frequenciesRun } from './frequencies/run.js';
import { run as glmRun } from './glm/run.js';
import { run as groupComparisonRun } from './group-comparison/run.js';
import { run as metaRun } from './meta/run.js';
import { run as metaCumulativeRun } from './meta-cumulative/run.js';
import { format as metaCumulativeFormat } from './meta-cumulative/format.js';
import { run as metaInfluenceRun } from './meta-influence/run.js';
import { format as metaInfluenceFormat } from './meta-influence/format.js';
import { run as metaRegressionRun } from './meta-regression/run.js';
import { format as metaRegressionFormat } from './meta-regression/format.js';
import { run as metaSubgroupRun } from './meta-subgroup/run.js';
import { run as multivariateRun } from './multivariate/run.js';
import { format as multivariateFormat } from './multivariate/format.js';
import { run as networkMetaRun } from './network-meta/run.js';
import { run as publicationBiasRun } from './publication-bias/run.js';
import { format as publicationBiasFormat } from './publication-bias/format.js';
import { run as qualityControlRun } from './quality-control/run.js';
import { run as spectralAnalysisRun } from './spectral-analysis/run.js';
import { run as stationarityRun } from './stationarity/run.js';
import { run as survivalRun } from './survival/run.js';
import { format as survivalFormat } from './survival/format.js';
import { run as tscvRun } from './tscv/run.js';
import { run as ttestsRun } from './ttests/run.js';

/**
 * Analysis modules by section id.
 *
 * - `run(ctx)` executes the analysis and returns the result object. `ctx` is built by
 *   runAnalysis in App.vue (execution dataset, options, rStats.js API, translator, locale).
 * - `format(result, code, { api, options })` (optional) returns the formatted output for one locale;
 *   `options` are the format() options of the result (formatOptionsFor), for the parts that take them.
 *   Without it the rStats.js formatter is used on `result.values`, with `options`.
 *
 * anova/nonparametric share group-comparison/ and correlation/regression share
 * correlation-regression/, as they did in the original runAnalysis branches.
 */
export const analysisRegistry = {
  'anova': { run: groupComparisonRun },
  'arima': { run: arimaRun, format: arimaFormat },
  'bland-altman': { run: blandAltmanRun },
  'contingency': { run: contingencyRun },
  'correlation': { run: correlationRegressionRun, format: correlationRegressionFormat },
  'coxph': { run: coxphRun, format: coxphFormat },
  'cuminc': { run: cumincRun, format: cumincFormat },
  'decomposition': { run: decompositionRun },
  'descriptives': { run: descriptivesRun },
  'ets': { run: etsRun, format: etsFormat },
  'forecast-comparison': { run: forecastComparisonRun },
  'frequencies': { run: frequenciesRun, format: frequenciesFormat },
  'glm': { run: glmRun },
  'meta': { run: metaRun },
  'meta-cumulative': { run: metaCumulativeRun, format: metaCumulativeFormat },
  'meta-influence': { run: metaInfluenceRun, format: metaInfluenceFormat },
  'meta-regression': { run: metaRegressionRun, format: metaRegressionFormat },
  'meta-subgroup': { run: metaSubgroupRun },
  'multivariate': { run: multivariateRun, format: multivariateFormat },
  'network-meta': { run: networkMetaRun },
  'nonparametric': { run: groupComparisonRun },
  'publication-bias': { run: publicationBiasRun, format: publicationBiasFormat },
  'quality-control': { run: qualityControlRun },
  'regression': { run: correlationRegressionRun, format: correlationRegressionFormat },
  'spectral-analysis': { run: spectralAnalysisRun },
  'stationarity': { run: stationarityRun },
  'survival': { run: survivalRun, format: survivalFormat },
  'tscv': { run: tscvRun },
  'ttests': { run: ttestsRun },
};

// Generated analyses (sections `rs:<function name>`, src/generated/) share one module.
const generatedModule = { run: generatedRun, format: generatedFormat };

/** The run/format module of a section: a dedicated analysis or a generated one. */
export function analysisModuleFor(section) {
  return analysisRegistry[section] ?? (bindingFor(section) ? generatedModule : undefined);
}

/**
 * The meta-analysis forms' "exponentiate" box as a format() option: checked, the estimates and limits on the ratio
 * scale whatever `sm` ("always"); unchecked, as estimated ("never"). rStats.js rejects it on results without such
 * values (metareg, metabias), so each analysis passes it only to the parts that take it.
 */
function formatOptionsFor(result) {
  return typeof result.exponentiate === 'boolean' ? { exponentiate: result.exponentiate ? 'always' : 'never' } : {};
}

export function formatAnalysisResult(section, result, code, api) {
  const options = formatOptionsFor(result);
  const format = analysisModuleFor(section)?.format;
  return format ? format(result, code, { api, options }) : api.formatResult(result.values, code, options);
}
