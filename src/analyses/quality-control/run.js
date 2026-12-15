import { loadRStatsPlot } from '../../services/rstats.js';

export async function run({ api, executionDataset, getOption, locale, rs, t }) {
  let result;
  const variable = executionDataset.variables.find((item) => item.id === getOption('qualityValueVariable'));
  if (!variable || !['number', 'integer'].includes(variable.type)) throw new Error(t('qualityControlNumericRequired'));
  const numericValue = (row, name) => {
    const value = row[name];
    return value === null || value === undefined || value === '' ? null : Number(value);
  };
  const values = executionDataset.rows.map((row) => numericValue(row, variable.name));
  const centerText = String(getOption('qualityCenter') ?? '').trim();
  const center = centerText ? Number(centerText) : undefined;
  if (centerText && !Number.isFinite(center)) throw new Error(t('qualityControlCenterInvalid'));
  const stdDevChoice = getOption('qualityStdDev');
  let stdDev;
  if (stdDevChoice === 'custom') {
    stdDev = Number(getOption('qualityStdDevValue'));
    if (!(stdDev > 0 && Number.isFinite(stdDev))) throw new Error(t('qualityControlStdDevInvalid'));
  } else if (stdDevChoice) stdDev = stdDevChoice;
  const limitsText = String(getOption('qualityLimits') ?? '').trim();
  let limits;
  if (limitsText) {
    try { limits = JSON.parse(limitsText); } catch { throw new Error(t('qualityControlLimitsInvalid')); }
    if (!Array.isArray(limits) || limits.length !== 2 || limits.some((value) => !Number.isFinite(value)) || !(limits[0] < limits[1])) {
      throw new Error(t('qualityControlLimitsInvalid'));
    }
  }
  const confidenceText = String(getOption('qualityConfidenceLevel') ?? '').trim();
  const confidenceLevel = confidenceText ? Number(confidenceText) : undefined;
  if (confidenceText && !(confidenceLevel > 0 && confidenceLevel < 1)) throw new Error(t('qualityControlConfidenceInvalid'));
  const plotApi = await loadRStatsPlot();
  let fit, plotData, capability = null, capabilityError = '', qccType = getOption('qualityQccType');
  if (getOption('qualityChartType') === 'shewhart') {
    const groupVariable = executionDataset.variables.find((item) => item.id === getOption('qualitySubgroupVariable'));
    const sizeVariable = executionDataset.variables.find((item) => item.id === getOption('qualitySizeVariable'));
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
      const labels = [...grouped.keys()];
      const groupedRows = [...grouped.values()];
      if (!groupedRows.length) throw new Error(t('qualityControlGroupsRequired'));
      if (['xbar', 'R', 'S'].includes(qccType)) {
        return { data: groupedRows.map((rows) => rows.map((row) => numericValue(row, valueColumn.name))), labels };
      }
      if (['p', 'np'].includes(qccType)) {
        if (sizeColumn) {
          const validGroups = groupedRows.map((rows) => rows.filter((row) => numericValue(row, valueColumn.name) !== null && numericValue(row, sizeColumn.name) !== null));
          return {
            data: validGroups.map((rows) => rows.reduce((sum, row) => sum + numericValue(row, valueColumn.name), 0)),
            sizes: validGroups.map((rows) => rows.reduce((sum, row) => sum + numericValue(row, sizeColumn.name), 0)),
            labels,
          };
        }
        const groupedValues = groupedRows.map((rows) => rows.map((row) => numericValue(row, valueColumn.name)).filter((value) => value !== null));
        if (groupedValues.some((group) => group.some((value) => value !== 0 && value !== 1))) throw new Error(t('qualityControlBinaryRequired'));
        return {
          data: groupedValues.map((group) => group.reduce((sum, value) => sum + value, 0)),
          sizes: groupedValues.map((group) => group.length),
          labels,
        };
      }
      if (['c', 'u'].includes(qccType)) {
        const validGroups = groupedRows.map((rows) => rows.filter((row) => numericValue(row, valueColumn.name) !== null));
        return {
          data: validGroups.map((rows) => rows.reduce((sum, row) => sum + numericValue(row, valueColumn.name), 0)),
          ...(qccType === 'u' ? {
            sizes: sizeColumn
              ? groupedRows.map((rows) => rows.filter((row) => numericValue(row, valueColumn.name) !== null && numericValue(row, sizeColumn.name) !== null).reduce((sum, row) => sum + numericValue(row, sizeColumn.name), 0))
              : validGroups.map((rows) => rows.length),
          } : {}),
          labels,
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
    const newDataVariable = executionDataset.variables.find((item) => item.id === getOption('qualityNewDataVariable'));
    const newSizeVariable = executionDataset.variables.find((item) => item.id === getOption('qualityNewSizeVariable'));
    if (newDataVariable && (!['number', 'integer'].includes(newDataVariable.type) || newDataVariable.id === variable.id)) {
      throw new Error(t('qualityControlNewDataInvalid'));
    }
    const newDataInput = newDataVariable ? buildQccInput(newDataVariable, newSizeVariable) : null;
    if (['p', 'np', 'u'].includes(qccType)) validateSampleSizes(newDataInput?.sizes);
    const usesStdDev = ['xbar.one', 'xbar', 'R', 'S', 'g'].includes(qccType);
    const qccOptions = {
      type: qccType,
      nsigmas: Number(getOption('qualityNSigmas')),
      runLength: Number(getOption('qualityRunLength')),
      k: Number(getOption('qualityK')),
      ...(center === undefined ? {} : { center }),
      ...(usesStdDev && stdDev !== undefined ? { stdDev } : {}),
      ...(limits ? { limits } : {}),
      ...(confidenceLevel === undefined ? {} : { confidenceLevel }),
      ...(baselineInput.labels ? { labels: baselineInput.labels } : {}),
      ...(baselineInput.sizes ? { sizes: baselineInput.sizes } : {}),
      ...(newDataInput ? { newdata: newDataInput.data } : {}),
      ...(newDataInput?.sizes ? { newsizes: newDataInput.sizes } : {}),
      ...(newDataInput?.labels ? { newlabels: newDataInput.labels } : {}),
    };
    const qccData = baselineInput.data;
    fit = rs.qcc(qccData, qccOptions);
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
    fit = rs.cusum(values, { ...(stdDev === undefined ? {} : { stdDev }), headStart: Number(getOption('qualityHeadStart')), decisionInterval: Number(getOption('qualityDecisionInterval')), seShift: Number(getOption('qualitySeShift')), ...(center === undefined ? {} : { center }) });
    plotData = plotApi.cusumPlotData(fit);
  } else if (getOption('qualityChartType') === 'ewma') {
    fit = rs.ewma(values, { ...(stdDev === undefined ? {} : { stdDev }), lambda: Number(getOption('qualityLambda')), nsigmas: Number(getOption('qualityNSigmas')), ...(center === undefined ? {} : { center }) });
    plotData = plotApi.ewmaPlotData(fit);
  } else throw new Error(t('qualityControlChartInvalid'));
  result = { kind: 'quality-control', chartType: getOption('qualityChartType'), qccType, values: fit, plotData, capability, capabilityError, formatted: api.formatResult(fit, locale.value) };
  return result;
}
