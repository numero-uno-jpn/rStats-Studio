import { loadRStatsPlot } from '../../services/rstats.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { eventLevels, storedEventValue } from '../../services/event-coding.js';
import { variableChecks } from '../require-variables.js';
import { survivalTrend } from './trend.js';

/**
 * The median follow-up of each group by the reverse Kaplan–Meier method: the end of the observation is the event, and the event
 * itself cuts the observation off. Null where the engine cannot say it. With start times a person has several rows, and the end of a row is not the
 * end of the observation.
 */
function followUpOf(tests, times, events, options, [other, event]) {
  if (other === undefined || other === null) return null;
  try {
    const { confInt, confType, group, weights, scale } = options;
    const fit = tests.survfit(times, events, { ...(group ? { group } : {}), ...(weights ? { weights } : {}), scale, confInt, confType, levels: { status: [event, other] } });
    // Without groups there is one curve.
    // People are counted in the rows: with weights, the events of the curve are sums of weights.
    const censored = (name) => events.filter((value, i) => String(value) === String(other) && (!group || String(group[i]) === name)).length;
    const names = fit.records.map((_, i) => (group ? String(fit.medianRows[i]).replace(/^group=/, '') : ''));
    return fit.records.map((n, i) => ({ name: names[i], n, censored: censored(names[i]), median: fit.median[i].map((value) => (Number.isFinite(value) ? value : null)) }));
  } catch { return null; }
}

export async function run({ api, executionDataset, executionLocale, executionOptions, getOption, locale, rs, t }) {
  let result;
  const time = executionDataset.variables.find((v) => v.id === getOption('survivalTimeVariable'));
  const status = executionDataset.variables.find((v) => v.id === getOption('survivalStatusVariable'));
  const grouping = executionDataset.variables.find((v) => v.id === getOption('survivalGroupVariable'));
  const start = executionDataset.variables.find((v) => v.id === getOption('survivalStartVariable'));
  // The ID is asked for (and shown) only with a start time; one chosen before is not used without it.
  const subjectId = start ? executionDataset.variables.find((v) => v.id === getOption('survivalIdVariable')) : undefined;
  const weight = executionDataset.variables.find((v) => v.id === getOption('survivalWeightsVariable'));
  if (!time || !status || !['number', 'integer'].includes(time.type)) throw new Error(t('survivalNeedsTimeStatus'));
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  check.variable('survivalTimeVariable', 'survivalTime');
  check.variable('survivalStatusVariable', 'survivalStatus');
  if (grouping) check.variable('survivalGroupVariable', 'survivalGroup');
  if (start) check.variable('survivalStartVariable', 'survivalStart');
  if (subjectId) check.variable('survivalIdVariable', 'survivalId');
  if (weight) check.variable('survivalWeightsVariable', 'survivalWeights');
  if (start && !['number', 'integer'].includes(start.type)) throw new Error(t('survivalStartInvalid'));
  if (weight && !['number', 'integer'].includes(weight.type)) throw new Error(t('survivalWeightsInvalid'));
  const confInt = Number(getOption('survivalConfInt'));
  if (!(confInt > 0 && confInt < 1)) throw new Error(t('survivalConfIntInvalid'));
  const scale = Number(getOption('survivalScale'));
  if (!(scale > 0 && Number.isFinite(scale))) throw new Error(t('survivalScaleInvalid'));
  const valid = executionDataset.rows.filter((row) => {
    const timeValue = row[time.name], statusValue = row[status.name];
    const startValue = start ? row[start.name] : null;
    const idValue = subjectId ? row[subjectId.name] : null;
    const weightValue = weight ? row[weight.name] : null;
    return timeValue !== null && timeValue !== '' && Number.isFinite(Number(timeValue)) && Number(timeValue) >= 0
      && statusValue !== null && statusValue !== undefined && statusValue !== ''
      && (!grouping || (row[grouping.name] !== null && row[grouping.name] !== ''))
      && (!start || (startValue !== null && startValue !== '' && Number.isFinite(Number(startValue))))
      && (!subjectId || (idValue !== null && idValue !== ''))
      && (!weight || (weightValue !== null && weightValue !== '' && Number.isFinite(Number(weightValue))));
  });
  if (start && valid.some((row) => Number(row[start.name]) >= Number(row[time.name]))) throw new Error(t('survivalStartInvalid'));
  if (valid.length < 2) throw new Error(t('chartNeedsTwoObservations'));
  if (weight && valid.some((row) => Number(row[weight.name]) < 0)) throw new Error(t('survivalWeightsInvalid'));
  const times = valid.map((row) => Number(row[time.name]));
  // Status: passed as observed, with levels [other value, chosen event value] judged on the rows
  // analysed (services/event-coding.js); the data are not rewritten.
  const events = valid.map((row) => row[status.name]);
  let statusLevels;
  try {
    statusLevels = eventLevels(events, storedEventValue(executionOptions, 'survivalEventValue'));
  } catch (error) {
    throw new Error(error.code ? t(error.code) : error.message);
  }
  const groups = grouping ? valid.map((row) => String(row[grouping.name])) : null;
  const rhoOption = getOption('survivalRho');
  const rho = rhoOption === null || rhoOption === undefined ? 0 : Number(rhoOption);
  const comparisonUnsupported = Boolean(start || weight);
  if (groups && !comparisonUnsupported && (rhoOption === '' || !Number.isFinite(rho))) throw new Error(t('survivalRhoInvalid'));
  const robustOption = getOption('survivalRobust');
  const stype = Number(getOption('survivalStype'));
  const hasNonIntegerWeights = weight && valid.some((row) => !Number.isInteger(Number(row[weight.name])));
  if (weight && stype === 2 && (robustOption === 'true' || (robustOption === 'auto' && hasNonIntegerWeights))) throw new Error(t('survivalWeightsEstimatorConflict'));
  const rmeanOption = getOption('survivalRmean');
  const rmeanLimitOption = getOption('survivalRmeanLimit');
  const rmean = rmeanOption === 'custom' ? Number(rmeanLimitOption) : rmeanOption;
  if (rmeanOption === 'custom' && !(Number.isFinite(rmean) && rmean > 0)) throw new Error(t('survivalRmeanLimitInvalid'));
  const options = {
    ...(groups ? { group: groups } : {}),
    ...(start ? { start: valid.map((row) => Number(row[start.name])) } : {}),
    ...(subjectId ? { id: valid.map((row) => row[subjectId.name]) } : {}),
    ...(weight ? { weights: valid.map((row) => Number(row[weight.name])) } : {}),
    ctype: Number(getOption('survivalCtype')),
    stype,
    ...(robustOption === 'auto' ? {} : { robust: robustOption === 'true' }),
    rmean,
    confType: getOption('survivalConfType'),
    confInt,
    scale,
    levels: { status: statusLevels },
  };
  const fit = api.tests.survfit(times, events, options);
  const followUp = start ? null : followUpOf(api.tests, times, events, options, statusLevels);
  const comparison = groups && !comparisonUnsupported && new Set(groups).size >= 2
    ? api.tests.survdiff(times, events, groups, { rho, levels: { status: statusLevels } })
    : null;
  const trend = comparison && getOption('survivalTrend') ? survivalTrend(comparison, orderedLevels(grouping, groups), rs) : null;
  const comparisonUnavailable = Boolean(grouping && !comparison);
  const comparisonUnavailableReason = comparisonUnsupported
    ? t('survivalComparisonUnsupportedOptions')
    : t('survivalComparisonUnavailable');
  const plotApi = await loadRStatsPlot();
  const plotData = plotApi.survPlotData(fit, { fun: getOption('survivalFun') });
  const tableTimes = [...new Set(plotData.layers.riskTable.map((row) => row.x))];
  const tableData = plotApi.survTableData(fit, tableTimes.length ? { times: tableTimes } : {});
  result = { kind: 'survival', values: fit, plotData, tableData, fun: getOption('survivalFun'), comparison, ...(trend ? { trend } : {}), ...(followUp ? { followUp } : {}), comparisonUnavailable, comparisonUnavailableReason, rho, confLevel: confInt };
  return result;
}
