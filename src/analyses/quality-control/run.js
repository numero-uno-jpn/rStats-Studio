import { orderedLevels } from '../../services/data-definitions.js';
import { listNote } from '../../services/data-notes.js';
import { loadRStatsPlot } from '../../services/rstats.js';
import { variableChecks } from '../require-variables.js';

// One missing point would make every later sum or average missing, too: the chart is calculated from the points there are,
// and each of them gets its own number back (a missing point is an empty place in it).
const present = (values) => values.flatMap((value, index) => (value === null ? [] : [index]));
const pick = (values, places) => places.map((index) => values[index]);
function withGaps(fit, places, count, newPlaces = [], newCount = 0) {
  const spread = (values, at, length) => { const out = Array(length).fill(NaN); at.forEach((place, index) => { out[place] = values[index]; }); return out; };
  const all = [...places, ...newPlaces.map((place) => count + place)];
  const whole = (values) => (values?.length === all.length ? spread(values, all, count + newCount) : values);
  fit.statistics = spread(fit.statistics, places, count);
  fit.newstatistics = spread(fit.newstatistics ?? [], newPlaces, newCount);
  if (fit.sizes?.length === places.length) fit.sizes = spread(fit.sizes, places, count);
  if (fit.newsizes?.length === newPlaces.length) fit.newsizes = spread(fit.newsizes, newPlaces, newCount);
  for (const key of ['pos', 'neg', 'y', 'sigma']) if (Array.isArray(fit[key])) fit[key] = whole(fit[key]);
  if (fit.limits) for (const key of ['lcl', 'ucl']) if (Array.isArray(fit.limits[key]) && fit.limits[key].length > 1) fit.limits[key] = whole(fit.limits[key]);
  const numbered = (points) => points.map((point) => all[point - 1] + 1);
  if (Array.isArray(fit.violations)) fit.violations = numbered(fit.violations);
  else for (const key of Object.keys(fit.violations ?? {})) if (Array.isArray(fit.violations[key])) fit.violations[key] = numbered(fit.violations[key]);
  return fit;
}
/** The numbers of the missing points between the others: empty rows at the end are no points. */
const gapsIn = (values, places) => values.flatMap((value, index) => (value === null && index < (places.at(-1) ?? 0) ? [index + 1] : []));

export async function run({ api, executionDataset, executionLocale, getOption, locale, rs, t }) {
  let result;
  const variable = executionDataset.variables.find((item) => item.id === getOption('qualityValueVariable'));
  if (!variable || !['number', 'integer'].includes(variable.type)) throw new Error(t('qualityControlNumericRequired'));
  const numericValue = (row, name) => {
    const value = row[name];
    return value === null || value === undefined || value === '' ? null : Number(value);
  };
  const values = executionDataset.rows.map((row) => numericValue(row, variable.name));
  if (values.every((value) => value === null)) variableChecks({ executionDataset, getOption, t, executionLocale }).noValues(variable, 'qualityControlValue');
  const centerText = String(getOption('qualityCenter') ?? '').trim();
  const center = centerText ? Number(centerText) : undefined;
  if (centerText && !Number.isFinite(center)) throw new Error(t('qualityControlCenterInvalid'));
  // What the form shows for this chart: a setting left over from another chart must neither be used nor stop this one.
  const shewhart = getOption('qualityChartType') === 'shewhart';
  const usesStdDev = !shewhart || ['xbar.one', 'xbar', 'R', 'S'].includes(getOption('qualityQccType'));
  const stdDevChoice = usesStdDev ? getOption('qualityStdDev') : '';
  let stdDev;
  if (stdDevChoice === 'custom') {
    stdDev = Number(getOption('qualityStdDevValue'));
    if (!(stdDev > 0 && Number.isFinite(stdDev))) throw new Error(t('qualityControlStdDevInvalid'));
  } else if (stdDevChoice) stdDev = stdDevChoice;
  const limitsText = shewhart ? String(getOption('qualityLimits') ?? '').trim() : '';
  let limits;
  if (limitsText) {
    try { limits = JSON.parse(limitsText); } catch { throw new Error(t('qualityControlLimitsInvalid')); }
    if (!Array.isArray(limits) || limits.length !== 2 || limits.some((value) => !Number.isFinite(value)) || !(limits[0] < limits[1])) {
      throw new Error(t('qualityControlLimitsInvalid'));
    }
  }
  const confidenceText = shewhart ? String(getOption('qualityConfidenceLevel') ?? '').trim() : '';
  const confidenceLevel = confidenceText ? Number(confidenceText) : undefined;
  if (confidenceText && !(confidenceLevel > 0 && confidenceLevel < 1)) throw new Error(t('qualityControlConfidenceInvalid'));
  const plotApi = await loadRStatsPlot();
  const dataNotes = [];
  let fit, plotData, capability = null, capabilityError = '', qccType = getOption('qualityQccType');
  const pointChart = (chart, options) => {
    if (!values.includes(null)) return chart(values, options);
    const places = present(values);
    const gaps = gapsIn(values, places);
    if (gaps.length) dataNotes.push(listNote('qualityPointsLeftOut', gaps));
    return withGaps(chart(pick(values, places), options), places, values.length);
  };
  if (getOption('qualityChartType') === 'shewhart') {
    // A chosen column that is gone is an error: without it the chart would silently be another one.
    // The same column as the values, the groups or the sizes would draw a chart of something else.
    const check = variableChecks({ executionDataset, getOption, t, executionLocale });
    check.variable('qualityValueVariable', 'qualityControlValue');
    const optional = (option, label, more = {}) => check.variable(option, label, { optional: true, ...more });
    const usesSizes = ['p', 'np', 'u'].includes(qccType);
    const groupVariable = optional('qualitySubgroupVariable', 'qualityControlSubgroup');
    const sizeVariable = usesSizes ? optional('qualitySizeVariable', 'qualityControlSizeVariable') : null;
    const buildQccInput = (valueColumn, sizeColumn) => {
      if (!groupVariable) {
        if (!['xbar.one', 'g'].includes(qccType)) throw new Error(t('qualityControlSubgroupRequired'));
        return { data: executionDataset.rows.map((row) => numericValue(row, valueColumn.name)) };
      }
      const grouped = new Map();
      for (const row of executionDataset.rows) {
        const rawLabel = row[groupVariable.name];
        if (rawLabel === null || rawLabel === undefined || rawLabel === '') continue;
        const label = String(rawLabel);
        if (!grouped.has(label)) grouped.set(label, []);
        grouped.get(label).push(row);
      }
      // The points in the order of the groups, as qccGroups() has them, not of the rows.
      const labels = orderedLevels(groupVariable, [...grouped.keys()]);
      const groupedRows = labels.map((label) => grouped.get(label));
      if (!groupedRows.length) throw new Error(t('qualityControlGroupsRequired'));
      if (['xbar', 'R', 'S'].includes(qccType)) {
        return { data: groupedRows.map((rows) => rows.map((row) => numericValue(row, valueColumn.name))), labels };
      }
      if (['p', 'np', 'c', 'u'].includes(qccType)) {
        // The count and its sample size come from the same rows; a group without any is not a group with 0.
        const sized = Boolean(sizeColumn) && qccType !== 'c';
        const usable = (row) => numericValue(row, valueColumn.name) !== null && (!sized || numericValue(row, sizeColumn.name) !== null);
        const groups = groupedRows.map((rows, index) => ({ label: labels[index], rows: rows.filter(usable) })).filter((group) => group.rows.length);
        if (!groups.length) throw new Error(t('qualityControlGroupsRequired'));
        const total = (rows, column) => rows.reduce((sum, row) => sum + numericValue(row, column.name), 0);
        if (['p', 'np'].includes(qccType) && !sized && groups.some(({ rows }) => rows.some((row) => ![0, 1].includes(numericValue(row, valueColumn.name))))) throw new Error(t('qualityControlBinaryRequired'));
        return {
          data: groups.map(({ rows }) => total(rows, valueColumn)),
          ...(qccType === 'c' ? {} : { sizes: groups.map(({ rows }) => (sized ? total(rows, sizeColumn) : rows.length)) }),
          labels: groups.map(({ label }) => label),
          emptyGroups: labels.filter((label) => !groups.some((group) => group.label === label)),
          halfRows: sized ? groupedRows.flat().filter((row) => (numericValue(row, valueColumn.name) === null) !== (numericValue(row, sizeColumn.name) === null)).length : 0,
        };
      }
      throw new Error(t('qualityControlGroupedTypeInvalid'));
    };
    const baselineInput = buildQccInput(variable, sizeVariable);
    const validateSampleSizes = (sizes) => {
      if (sizes && sizes.some((value) => !Number.isInteger(value) || value <= 0)) {
        throw new Error(t('qualityControlSizePositiveInteger'));
      }
    };
    if (['p', 'np', 'u'].includes(qccType)) validateSampleSizes(baselineInput.sizes);
    const newDataVariable = optional('qualityNewDataVariable', 'qualityControlNewData');
    const newSizeVariable = usesSizes && newDataVariable ? optional('qualityNewSizeVariable', 'qualityControlNewSize', { orSame: sizeVariable }) : null;
    if (newDataVariable && (!['number', 'integer'].includes(newDataVariable.type) || newDataVariable.id === variable.id)) {
      throw new Error(t('qualityControlNewDataInvalid'));
    }
    const newDataInput = newDataVariable ? buildQccInput(newDataVariable, newSizeVariable) : null;
    if (['p', 'np', 'u'].includes(qccType)) validateSampleSizes(newDataInput?.sizes);
    const [runLength, k] = [Number(getOption('qualityRunLength')), Number(getOption('qualityK'))];
    // The defaults of qcc() are left out: in R the length of a run is a setting of the session, and `k` is not used.
    const qccOptions = {
      type: qccType,
      nsigmas: Number(getOption('qualityNSigmas')),
      ...(runLength === 7 ? {} : { runLength }),
      ...(k === 2 ? {} : { k }),
      ...(center === undefined ? {} : { center }),
      ...(stdDev === undefined ? {} : { stdDev }),
      ...(limits ? { limits } : {}),
      ...(confidenceLevel === undefined ? {} : { confidenceLevel }),
      ...(baselineInput.labels ? { labels: baselineInput.labels } : {}),
      ...(baselineInput.sizes ? { sizes: baselineInput.sizes } : {}),
      ...(newDataInput ? { newdata: newDataInput.data } : {}),
      ...(newDataInput?.sizes ? { newsizes: newDataInput.sizes } : {}),
      ...(newDataInput?.labels ? { newlabels: newDataInput.labels } : {}),
    };
    const missingGroups = (baselineInput.emptyGroups ?? []).filter((label) => !newDataInput || newDataInput.emptyGroups.includes(label));
    if (missingGroups.length) dataNotes.push(listNote('qualityGroupsLeftOut', missingGroups));
    const halfRows = (baselineInput.halfRows ?? 0) + (newDataInput?.halfRows ?? 0);
    if (halfRows) dataNotes.push({ key: 'qualityRowsLeftOut', values: { count: halfRows } });
    const qccData = baselineInput.data;
    if (qccType === 'g' && !groupVariable && (qccData.includes(null) || newDataInput?.data.includes(null))) {
      const places = present(qccData);
      const newValues = newDataInput?.data ?? [];
      const newPlaces = present(newValues);
      const gaps = gapsIn(qccData, places);
      if (gaps.length) dataNotes.push(listNote('qualityPointsLeftOut', gaps));
      fit = withGaps(rs.qcc(pick(qccData, places), { ...qccOptions, ...(newDataInput ? { newdata: pick(newValues, newPlaces) } : {}) }), places, qccData.length, newPlaces, newValues.length);
    } else fit = rs.qcc(qccData, qccOptions);
    plotData = plotApi.qccPlotData(fit);
    if (['xbar.one', 'xbar'].includes(qccType)) {
      const lslText = String(getOption('qualityLSL') ?? '').trim();
      const uslText = String(getOption('qualityUSL') ?? '').trim();
      if (lslText || uslText) {
        const lsl = lslText ? Number(lslText) : Number.NaN;
        const usl = uslText ? Number(uslText) : Number.NaN;
        if ((lslText && !Number.isFinite(lsl)) || (uslText && !Number.isFinite(usl)) || (!lslText && !uslText) || (lslText && uslText && !(lsl < usl))) {
          throw new Error(t('qualityControlSpecLimitsInvalid'));
        }
        const targetText = String(getOption('qualityTarget') ?? '').trim();
        const target = targetText ? Number(targetText) : undefined;
        if (targetText && !Number.isFinite(target)) throw new Error(t('qualityControlTargetInvalid'));
        const capabilityConfidence = Number(getOption('qualityCapabilityConfidence'));
        if (!(capabilityConfidence > 0 && capabilityConfidence < 1)) throw new Error(t('qualityControlConfidenceInvalid'));
        try {
          capability = rs.processCapability(fit, [lsl, usl], {
            confidenceLevel: capabilityConfidence,
            ...(target === undefined ? {} : { target }),
          });
        } catch (error) {
          capabilityError = error.message || String(error);
        }
      }
    }
  } else if (getOption('qualityChartType') === 'cusum') {
    fit = pointChart(rs.cusum, { ...(stdDev === undefined ? {} : { stdDev }), headStart: Number(getOption('qualityHeadStart')), decisionInterval: Number(getOption('qualityDecisionInterval')), seShift: Number(getOption('qualitySeShift')), ...(center === undefined ? {} : { center }) });
    plotData = plotApi.cusumPlotData(fit);
  } else if (getOption('qualityChartType') === 'ewma') {
    fit = pointChart(rs.ewma, { ...(stdDev === undefined ? {} : { stdDev }), lambda: Number(getOption('qualityLambda')), nsigmas: Number(getOption('qualityNSigmas')), ...(center === undefined ? {} : { center }) });
    plotData = plotApi.ewmaPlotData(fit);
  } else throw new Error(t('qualityControlChartInvalid'));
  result = { kind: 'quality-control', chartType: getOption('qualityChartType'), qccType, values: fit, plotData, capability, capabilityError, formatted: api.formatResult(fit, locale.value), ...(dataNotes.length ? { dataNotes } : {}) };
  return result;
}
