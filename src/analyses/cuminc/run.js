import { loadRStatsPlot } from '../../services/rstats.js';
import { variableChecks } from '../require-variables.js';

/** The people still under observation: until any of the events, or the end of their time. By group, not by kind of event. */
function atRisk(tests, plotApi, times, statusValues, cencode, groups) {
  try {
    const fit = tests.survfit(times, statusValues.map((value) => Number(String(value) !== String(cencode))), groups ? { group: groups.map(String) } : {});
    return plotApi.survPlotData(fit).layers.riskTable.map(({ group, x, nRisk }) => ({ group: groups ? String(group).replace(/^group=/, '') : '', x, nRisk }));
  } catch { return []; }
}

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  const time = executionDataset.variables.find((variable) => variable.id === getOption('cumincTimeVariable'));
  const status = executionDataset.variables.find((variable) => variable.id === getOption('cumincStatusVariable'));
  // A chosen column that is gone is an error: without it the result would silently answer another question.
  const optional = (option, label) => variableChecks({ executionDataset, getOption, t, executionLocale }).variable(option, label, { optional: true });
  const grouping = optional('cumincGroupVariable', 'cumincGroup');
  const strata = optional('cumincStrataVariable', 'cumincStrata');
  if (!time || !status || !['number', 'integer'].includes(time.type)) throw new Error(t('survivalNeedsTimeStatus'));
  if (time.id === status.id || (grouping && [time.id, status.id].includes(grouping.id)) || (strata && [time.id, status.id, grouping?.id].includes(strata.id))) throw new Error(t('cumincVariableConflict'));
  const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
  const invalidTime = executionDataset.rows.some((row) => row[time.name] !== null && row[time.name] !== '' && !Number.isNaN(Number(row[time.name])) && (!Number.isFinite(Number(row[time.name])) || Number(row[time.name]) < 0));
  if (invalidTime) throw new Error(t('cumincTimeInvalid'));
  const valid = executionDataset.rows.filter((row) => {
    const timeValue = row[time.name];
    const statusValue = row[status.name];
    return timeValue !== null && timeValue !== '' && Number.isFinite(Number(timeValue)) && Number(timeValue) >= 0
      && !isMissing(statusValue)
      && (!grouping || !isMissing(row[grouping.name]))
      && (!strata || !isMissing(row[strata.name]));
  });
  if (valid.length < 2) throw new Error(t('chartNeedsTwoObservations'));
  const times = valid.map((row) => Number(row[time.name]));
  const statusValues = valid.map((row) => row[status.name]);
  const statusLevels = [...new Map(statusValues.map((value) => [String(value), value])).values()];
  const cencodeOption = String(getOption('cumincCencode') ?? '');
  if (!cencodeOption) throw new Error(t('cumincCencodeRequired'));
  // A censoring value that no row used has (left out by the row filter, say) means that nobody is censored. Another value
  // must not take its place: it would be an event.
  const observedCencode = statusLevels.find((value) => String(value) === cencodeOption);
  const cencode = observedCencode ?? (statusLevels.every((value) => typeof value === 'number') && Number.isFinite(Number(cencodeOption)) ? Number(cencodeOption) : cencodeOption);
  if (!statusLevels.some((value) => String(value) !== String(cencode))) throw new Error(t('cumincNeedsEventCause'));
  const groups = grouping ? valid.map((row) => row[grouping.name]) : undefined;
  const strataValues = strata ? valid.map((row) => row[strata.name]) : undefined;
  const rho = Number(getOption('cumincRho'));
  if (!Number.isFinite(rho)) throw new Error(t('survivalRhoInvalid'));
  const fit = api.tests.cuminc(times, statusValues, {
    ...(groups ? { group: groups } : {}),
    ...(strataValues ? { strata: strataValues } : {}),
    rho,
    cencode,
  });
  const plotApi = await loadRStatsPlot();
  const basePlotData = plotApi.cumincPlotData(fit);
  const plotData = {
    ...basePlotData,
    layers: { ...basePlotData.layers, censor: [], riskTable: atRisk(api.tests, plotApi, times, statusValues, cencode, groups) },
    meta: {
      ...basePlotData.meta,
      xLabel: t('survivalTime'),
      yLabel: t('cumulativeIncidence'),
      groups: [...new Set(basePlotData.layers.steps.map((row) => row.group))],
    },
  };
  const summaryMap = new Map();
  for (const row of plotData.layers.steps) {
    const previous = summaryMap.get(row.group);
    if (!previous || row.x >= previous.x) summaryMap.set(row.group, row);
  }
  const curveSummaries = [...summaryMap.values()];
  const requestedTimesText = String(getOption('cumincTimes') || '').trim();
  let timepoints = null;
  if (requestedTimesText) {
    const requestedTimes = requestedTimesText.split(/[,;\s]+/).filter(Boolean).map(Number);
    if (!requestedTimes.length || requestedTimes.some((value) => !Number.isFinite(value) || value < 0)) throw new Error(t('coxSurvivalTimesInvalid'));
    timepoints = api.tests.timepoints(fit, requestedTimes);
  }
  result = { kind: 'cuminc', values: fit, plotData, plotFit: { warnings: fit.warnings, medianRows: [] }, curveSummaries, tests: fit.tests || [], timepoints,
    ...(observedCencode === undefined ? { dataNotes: [{ key: 'cumincNoCensoring', values: { value: cencodeOption } }] } : {}) };
  return result;
}
