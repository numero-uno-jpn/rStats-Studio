import { classification, discriminantTerms, termsOfCases } from '../analyses/multivariate/discriminant.js';
import { createAnalysisSeed, isValidAnalysisSeed } from './analysis-seed.js';
import { toAnalysisData } from './analysisData.js';
import { warningTexts } from './engine-warnings.js';
import { orderedLevels } from './data-definitions.js';

function selectedVariables(dataset, ids) {
  const wanted = new Set(Array.isArray(ids) ? ids : []);
  return dataset.variables.filter((variable) => wanted.has(variable.id));
}

/** The number a row has in the worksheet; without `sourceRows`, among the rows of the analysis. */
function rowNumbers(dataset, sourceRows) {
  const places = new Map((sourceRows ?? []).map((row, index) => [row.__rowId, index + 1]));
  return (row, index) => (row.__rowId === undefined ? undefined : places.get(row.__rowId)) ?? index + 1;
}

function completeNumericRows(dataset, variables, labelVariable, sourceRows) {
  const numberOf = rowNumbers(dataset, sourceRows);
  const numbers = [];
  const rows = [];
  const labels = [];
  let excludedRows = 0;
  for (const [index, row] of dataset.rows.entries()) {
    const values = variables.map((variable) => {
      const value = row[variable.name];
      return value === null || value === undefined || value === '' ? NaN : Number(value);
    });
    if (values.some((value) => !Number.isFinite(value))) {
      excludedRows += 1;
      continue;
    }
    rows.push(values);
    numbers.push(numberOf(row, index));
    labels.push(labelVariable ? String(row[labelVariable.name] ?? '') : String(numbers.at(-1)));
  }
  return { rows, labels, numbers, excludedRows };
}

function parseOptionalNumber(value, label) {
  if (value === '' || value === null || value === undefined) return undefined;
  const number = Number(value);
  if (!Number.isFinite(number)) throw new RangeError(label + ' must be finite.');
  return number;
}

function parseLdaNewdata(value, predictors) {
  const source = String(value ?? '').trim();
  if (!source) return null;
  const rows = source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return rows.map((line, index) => {
    const cells = line.split(line.includes('\t') ? '\t' : /[,;]/).map((cell) => cell.trim());
    if (cells.length !== predictors.length || cells.some((cell) => cell === '')) {
      throw new RangeError('LDA newdata row ' + (index + 1) + ' must contain exactly ' + predictors.length + ' comma-separated values in predictor order.');
    }
    const values = cells.map((cell, at) => (['number', 'integer'].includes(predictors[at].type) ? Number(cell) : cell));
    if (values.some((value) => typeof value === 'number' && !Number.isFinite(value))) {
      throw new RangeError('LDA newdata row ' + (index + 1) + ' contains a non-finite numeric value.');
    }
    return values;
  });
}

function parseIndexList(value, label) {
  if (!String(value ?? '').trim()) return undefined;
  const values = String(value).split(/[,;\s]+/).filter(Boolean).map(Number);
  if (!values.length || values.some((item) => !Number.isInteger(item) || item < 1) || new Set(values).size !== values.length) {
    throw new RangeError(label + ' must contain unique positive integer indexes.');
  }
  return values;
}
/** The categories chosen by name (a JSON list), as their places; one that no row used has is not there. Until 0.3.0: their places
 * in `seen`, the categories as the rows had them. */
function parseCategoryPlaces(value, categories, seen, label) {
  if (!String(value ?? '').trim().startsWith('[')) return parseIndexList(value, label)?.map((place) => (seen[place - 1] === undefined ? place : categories.indexOf(seen[place - 1]) + 1));
  let names;
  try { names = JSON.parse(value); } catch { throw new RangeError(label + ' cannot be read.'); }
  const places = categories.flatMap((category, index) => (names.map(String).includes(category) ? [index + 1] : []));
  return places.length ? places : undefined;
}
function parseMembers(value) {
  if (!String(value || '').trim()) return undefined;
  const values = String(value).split(/[,;\s]+/).filter(Boolean).map(Number);
  if (!values.length || values.some((item) => !Number.isFinite(item) || item <= 0)) {
    throw new RangeError('Cluster members must be positive finite numbers.');
  }
  return values;
}

/**
 * Data preparation is limited to complete-case filtering and type coercion.
 * Every multivariate statistical operation is delegated to rStats.js.
 */
export async function runMultivariateAnalysis(dataset, options, { core, multivariate, plot, sourceRows }) {
  if (!dataset || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    throw new TypeError('A valid dataset is required.');
  }

  if (options.method === 'mds') {
    const variables = selectedVariables(dataset, options.variables);
    if (variables.length < 2) throw new RangeError('Select at least two numeric variables for multidimensional scaling.');
    if (variables.some((variable) => !['number', 'integer'].includes(variable.type))) throw new TypeError('All MDS variables must be numeric.');
    const labelVariable = dataset.variables.find((variable) => variable.id === options.labelVariable);
    if (labelVariable && variables.some((variable) => variable.id === labelVariable.id)) throw new RangeError('The MDS label variable must not be one of the numeric analysis variables.');
    const prepared = completeNumericRows(dataset, variables, labelVariable, sourceRows);
    if (prepared.rows.length < 2) throw new RangeError('At least two complete observations are required for MDS.');
    const dimensions = Number(options.mdsDimensions ?? 2);
    if (!Number.isInteger(dimensions) || dimensions < 1 || dimensions >= prepared.rows.length) throw new RangeError('MDS dimensions must be an integer between 1 and the number of complete observations minus one.');
    const distanceMethod = options.mdsDistance || 'euclidean';
    const p = distanceMethod === 'minkowski' ? parseOptionalNumber(options.mdsMinkowskiP, 'Minkowski p') : undefined;
    if (distanceMethod === 'minkowski' && !(p > 0)) throw new RangeError('Minkowski p must be greater than zero.');
    const distanceOptions = { method: distanceMethod, labels: prepared.labels, ...(p === undefined ? {} : { p }) };
    const dissimilarities = multivariate.dist(prepared.rows, distanceOptions);
    const add = options.mdsAdd === true, xRet = options.mdsXRet === true;
    const fit = multivariate.cmdscale(dissimilarities, { k: dimensions, add, xRet });
    const observations = fit.points.values.map((values, index) => ({ label: fit.points.rows?.[index] ?? String(index + 1), x: values[0] ?? 0, y: values[1] ?? 0, coordinates: values }));
    return { kind: 'multivariate-mds', fit, dissimilarities, plotData: { observations, meta: { xLabel: fit.points.cols?.[0] || 'Dim1', yLabel: fit.points.cols?.[1] || '' } },
      displayFormula: variables.map((variable) => variable.label || variable.name).join(' · '),
      nObs: prepared.rows.length, nInput: dataset.rows.length, nVariables: variables.length, excludedRows: prepared.excludedRows,
      variableNames: variables.map((variable) => variable.label || variable.name),
      options: { variables: options.variables, labelVariable: options.labelVariable || '', mdsDimensions: dimensions, mdsDistance: distanceMethod, mdsMinkowskiP: p, mdsAdd: add, mdsXRet: xRet },
      warnings: [...(dissimilarities.warnings || []), ...(fit.warnings || [])] };
  }

  if (options.method === 'ca') {
    const rowVariable = dataset.variables.find((variable) => variable.id === options.caRows);
    const columnVariable = dataset.variables.find((variable) => variable.id === options.caColumns);
    if (!rowVariable || !columnVariable || rowVariable.id === columnVariable.id) throw new RangeError('Select two different categorical variables for correspondence analysis.');
    const categorical = (variable) => ['factor', 'text', 'boolean'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role);
    if (!categorical(rowVariable) || !categorical(columnVariable) || rowVariable.role === 'id' || columnVariable.role === 'id') throw new TypeError('Correspondence analysis requires two categorical variables.');
    const validRows = [];
    let omittedRows = 0;
    for (const row of dataset.rows) {
      const rawRow = row[rowVariable.name], rawColumn = row[columnVariable.name];
      if (rawRow === null || rawRow === undefined || rawRow === '' || rawColumn === null || rawColumn === undefined || rawColumn === '') {
        omittedRows += 1;
        if ((options.caNaAction || 'omit') === 'fail') throw new RangeError('Missing values are not allowed for correspondence analysis.');
        continue;
      }
      validRows.push([String(rawRow), String(rawColumn)]);
    }
    const [rowsSeen, columnsSeen] = [0, 1].map((side) => [...new Set(validRows.map((pair) => pair[side]))]);
    const [rowLevels, columnLevels] = [orderedLevels(rowVariable, rowsSeen), orderedLevels(columnVariable, columnsSeen)];
    const [rowIndex, columnIndex] = [rowLevels, columnLevels].map((levels) => new Map(levels.map((level, index) => [level, index])));
    if (rowLevels.length < 2 || columnLevels.length < 2) throw new RangeError('Each correspondence-analysis variable must have at least two observed categories.');
    const values = Array.from({ length: rowLevels.length }, () => new Array(columnLevels.length).fill(0));
    for (const [rowLevel, columnLevel] of validRows) values[rowIndex.get(rowLevel)][columnIndex.get(columnLevel)] += 1;
    const table = { rows: rowLevels, cols: columnLevels, values };
    const supRows = parseCategoryPlaces(options.caSupRows, rowLevels, rowsSeen, 'Supplementary row indexes');
    const supColumns = parseCategoryPlaces(options.caSupColumns, columnLevels, columnsSeen, 'Supplementary column indexes');
    const activeRowCount = rowLevels.length - (supRows?.length || 0);
    const activeColumnCount = columnLevels.length - (supColumns?.length || 0);
    const dimensions = parseOptionalNumber(options.caDimensions, 'CA dimensions') ?? 2;
    if (activeRowCount < 2 || activeColumnCount < 2 || !Number.isInteger(dimensions) || dimensions < 1 || dimensions > Math.min(activeRowCount - 1, activeColumnCount - 1)) {
      throw new RangeError('The number of CA dimensions must be between 1 and the maximum available active dimension.');
    }
    const fit = multivariate.ca(table, { nd: dimensions, ...(supRows ? { suprow: supRows } : {}), ...(supColumns ? { supcol: supColumns } : {}) });
    const summary = multivariate.caSummary(fit);
    const coordinateType = options.caCoordinateType || 'symmetric';
    // With one axis there is no choice, and none is shown.
    const single = Math.min(activeRowCount, activeColumnCount) <= 2;
    const axis1 = (single ? undefined : parseOptionalNumber(options.caAxis1, 'CA horizontal axis')) ?? 1;
    const requestedAxis2 = single ? undefined : parseOptionalNumber(options.caAxis2, 'CA vertical axis');
    // The coordinates have the dimensions kept, not all there are.
    const kept = Math.min(dimensions, fit.sv.length);
    const axis2 = requestedAxis2 ?? (kept > 1 ? 2 : undefined);
    if (!Number.isInteger(axis1) || axis1 < 1 || axis1 > kept
      || (axis2 !== undefined && (!Number.isInteger(axis2) || axis2 < 1 || axis2 > kept || axis2 === axis1))) {
      throw new RangeError('Choose available, distinct CA coordinate dimensions.');
    }
    const coordinateDimensions = axis2 === undefined ? [axis1] : [axis1, axis2];
    const coordinates = multivariate.caCoord(fit, { type: coordinateType, dim: coordinateDimensions });
    const rows = coordinates.rows.values.map((values, index) => ({ label: coordinates.rows.rows?.[index] ?? rowLevels[index] ?? String(index + 1), x: values[0] ?? 0, y: values[1] ?? 0, side: 'row' }));
    const columns = coordinates.columns.values.map((values, index) => ({ label: coordinates.columns.rows?.[index] ?? columnLevels[index] ?? String(index + 1), x: values[0] ?? 0, y: values[1] ?? 0, side: 'column' }));
    return { kind: 'multivariate-ca', fit, summary, coordinates, plotData: { rows, columns, meta: { xLabel: coordinates.rows.cols?.[0] || 'Dim1', yLabel: coordinates.rows.cols?.[1] || '' } },
      displayFormula: (rowVariable.label || rowVariable.name) + ' × ' + (columnVariable.label || columnVariable.name),
      nObs: validRows.length, nInput: dataset.rows.length, omittedRows, rowVariableName: rowVariable.label || rowVariable.name, columnVariableName: columnVariable.label || columnVariable.name,
      options: { caRows: rowVariable.id, caColumns: columnVariable.id, caNaAction: options.caNaAction || 'omit', caDimensions: dimensions, caCoordinateType: coordinateType, caSupRows: options.caSupRows || '', caSupColumns: options.caSupColumns || '', caAxis1: axis1, caAxis2: requestedAxis2 ?? '' },
      warnings: [...(summary.warnings || fit.warnings || [])] };
  }

  if (options.method === 'lda') {
    const grouping = dataset.variables.find((variable) => variable.id === options.grouping);
    const predictors = (options.ldaPredictors || []).map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
    if (!grouping) throw new RangeError('Select a class/grouping variable for LDA.');
    if (!['factor', 'text', 'boolean', 'integer', 'number'].includes(grouping.type)) {
      throw new TypeError('The LDA grouping variable must be categorical.');
    }
    if (!predictors.length) throw new RangeError('Select at least one numeric LDA predictor.');
    if (predictors.some((variable) => variable.id === grouping.id)) {
      throw new RangeError('The grouping variable cannot also be an LDA predictor.');
    }
    const data = toAnalysisData(dataset);
    const groupingKey = data.keyFor(grouping.id);
    const withCategories = predictors.some((variable) => !['number', 'integer'].includes(variable.type));
    const { data: termData, terms } = withCategories ? discriminantTerms(dataset.rows, predictors) : { data: {}, terms: null };
    const ldaData = withCategories ? { [groupingKey]: data.data[groupingKey], ...termData } : data.data;
    const predictorKeys = terms ? terms.map(({ key }) => key) : predictors.map((variable) => data.keyFor(variable.id));
    const formula = (['number', 'integer'].includes(grouping.type) ? 'factor(' + groupingKey + ')' : groupingKey) + ' ~ ' + predictorKeys.join(' + ');
    const tol = parseOptionalNumber(options.ldaTol, 'LDA tolerance');
    if (tol !== undefined && !(tol > 0)) throw new RangeError('LDA tolerance must be greater than zero.');
    const prior = parseMembers(options.ldaPrior);
    const fitOptions = {
      naAction: options.ldaNaAction || 'omit',
      ...(tol === undefined ? {} : { tol }),
      ...(prior === undefined ? {} : { prior }),
    };
    const fit = multivariate.lda(formula, ldaData, fitOptions);
    const dimen = options.ldaDimen === '' || options.ldaDimen === null || options.ldaDimen === undefined
      ? undefined : Number(options.ldaDimen);
    if (dimen !== undefined && (!Number.isInteger(dimen) || dimen < 1)) {
      throw new RangeError('LDA score dimensions must be a positive integer.');
    }
    const prediction = multivariate.ldaPredict(fit, dimen === undefined ? {} : { dimen });
    const cv = options.ldaCV === true
      ? multivariate.lda(formula, ldaData, { ...fitOptions, CV: true })
      : null;
    const cases = parseLdaNewdata(options.ldaNewdata, predictors);
    const newdata = cases && terms ? termsOfCases(cases, terms, predictors) : cases;
    if (newdata?.includes(null)) throw new RangeError('LDA newdata row ' + (newdata.indexOf(null) + 1) + ' has a category that is not in the data.');
    const externalPrediction = newdata
      ? multivariate.ldaPredict(fit, { newdata, ...(dimen === undefined ? {} : { dimen }) })
      : null;
    const externalPredictionRows = externalPrediction
      ? externalPrediction.class.map((predicted, index) => ({
        observation: index + 1,
        predicted: predicted ?? '',
        probabilities: externalPrediction.posterior.values[index] || [],
        scores: externalPrediction.x.values[index] || [],
      }))
      : [];
    const omittedRows = fit.naAction?.omitted?.length || 0;
    const classColumn = dataset.rows.map((row) => row[grouping.name] == null ? null : String(row[grouping.name]));
    const retainedIndices = fit.naAction?.omitted
      ? dataset.rows.map((_, index) => index).filter((index) => !fit.naAction.omitted.includes(index))
      : dataset.rows.map((_, index) => index);
    const scoreColumns = prediction.x.cols || [];
    const numberOf = rowNumbers(dataset, sourceRows);
    const scoreRows = prediction.x.values.map((values, index) => ({
      observation: index + 1,
      label: String(numberOf(dataset.rows[retainedIndices[index]] ?? {}, retainedIndices[index] ?? index)),
      group: classColumn[retainedIndices[index]] ?? '',
      predicted: prediction.class[index] ?? '',
      scores: values,
      x: values[0] ?? 0,
      y: values[1] ?? 0,
    }));
    const posteriorRows = prediction.posterior.values.map((values, index) => ({
      observation: index + 1,
      label: scoreRows[index]?.label ?? String(index + 1),
      predicted: prediction.class[index] ?? '',
      probabilities: values,
      ...Object.fromEntries((prediction.posterior.cols || []).map((name, column) => [name, values[column]])),
    }));
    return {
      kind: 'multivariate-lda',
      fit,
      prediction,
      cv,
      externalPrediction,
      externalPredictionRows,
      formula,
      displayFormula: (grouping.label || grouping.name) + ' ~ ' + predictors.map((variable) => variable.label || variable.name).join(' + '),
      nObs: fit.N,
      nInput: dataset.rows.length,
      omittedRows,
      groupingName: grouping.label || grouping.name,
      predictorNames: predictors.map((variable) => variable.label || variable.name),
      ...(terms ? { terms } : {}),
      classified: classification(fit.lev, scoreRows.map(({ group }) => group), prediction.class),
      ...(cv ? { classifiedLeftOut: classification(fit.lev, scoreRows.map(({ group }) => group), cv.class) } : {}),
      classNames: fit.lev,
      scoreColumns,
      plotData: { scores: scoreRows, posterior: posteriorRows, meta: { xLabel: scoreColumns[0] || 'LD1', yLabel: scoreColumns[1] || '' } },
      options: { grouping: options.grouping, ldaPredictors: options.ldaPredictors, tol, prior, naAction: fitOptions.naAction, dimen, CV: options.ldaCV === true, ldaNewdata: options.ldaNewdata || '' },
      warnings: [...(fit.warnings || []), ...(cv?.warnings || [])],
    };
  }

  if (options.method === 'manova') {
    const responses = (options.responses || []).map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
    const predictors = (options.predictors || []).map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
    if (responses.length < 2) throw new RangeError('Select at least two numeric response variables.');
    if (responses.some((variable) => !['number', 'integer'].includes(variable.type))) {
      throw new TypeError('All MANOVA response variables must be numeric.');
    }
    if (!predictors.length) throw new RangeError('Select at least one explanatory variable.');
    if (predictors.some((variable) => responses.some((response) => response.id === variable.id))) {
      throw new RangeError('Response variables cannot also be explanatory variables.');
    }
    const data = toAnalysisData(dataset);
    const responseKeys = responses.map((variable) => data.keyFor(variable.id));
    const predictorKeys = predictors.map((variable) => data.keyFor(variable.id));
    // Coded numbers are categories, as in the regressions.
    const terms = predictors.map((variable, index) => (['number', 'integer'].includes(variable.type) && ['nominal', 'ordinal'].includes(variable.role) ? 'factor(' + predictorKeys[index] + ')' : predictorKeys[index]));
    const formula = 'cbind(' + responseKeys.join(', ') + ') ~ ' + terms.join(' + ');
    const tol = parseOptionalNumber(options.manovaTol, 'MANOVA tolerance');
    const manovaOptions = {
      naAction: options.manovaNaAction || 'omit',
      ...(tol === undefined ? {} : { tol }),
    };
    const fit = multivariate.manova(formula, data.data, manovaOptions);
    const summary = multivariate.manovaSummary(fit, {
      ...(tol === undefined ? {} : { tol }),
      intercept: options.manovaIntercept === true,
    });
    const omittedRows = fit.naAction?.omitted?.length || 0;
    return {
      kind: 'multivariate-manova',
      fit,
      summary,
      formula,
      displayFormula: 'cbind(' + responses.map((variable) => variable.label || variable.name).join(', ') + ') ~ ' + predictors.map((variable) => variable.label || variable.name).join(' + '),
      nObs: dataset.rows.length - omittedRows,
      nInput: dataset.rows.length,
      omittedRows,
      responseNames: responses.map((variable) => variable.label || variable.name),
      predictorNames: predictors.map((variable) => variable.label || variable.name),
      options: { responses: options.responses, predictors: options.predictors, naAction: manovaOptions.naAction, tol, intercept: options.manovaIntercept === true },
    };
  }

  const variables = selectedVariables(dataset, options.variables);
  if (variables.length < 2) throw new RangeError('Select at least two numeric variables.');
  if (variables.some((variable) => !['number', 'integer'].includes(variable.type))) {
    throw new TypeError('All selected variables must be numeric.');
  }
  const labelVariable = dataset.variables.find((variable) => variable.id === options.labelVariable);
  if (labelVariable && variables.some((variable) => variable.id === labelVariable.id)) {
    throw new RangeError('The label variable must not be one of the numeric analysis variables.');
  }
  const prepared = completeNumericRows(dataset, variables, labelVariable, sourceRows);
  if (prepared.rows.length < 2) throw new RangeError('At least two complete observations are required.');

  if (options.method === 'pca') {
    const rank = parseOptionalNumber(options.rank, 'Rank');
    const tol = parseOptionalNumber(options.tol, 'Tolerance');
    const pc1 = Number(options.pc1 || 1);
    const pc2 = Number(options.pc2 || 2);
    const scale = Number(options.plotScale ?? 1);
    if (!Number.isFinite(scale)) throw new RangeError('Biplot scaling exponent must be finite.');
    if (!Number.isInteger(pc1) || !Number.isInteger(pc2) || pc1 < 1 || pc2 < 1 || pc1 === pc2) {
      throw new RangeError('Choose two different positive principal components.');
    }
    const fitOptions = {
      center: options.center !== false,
      scale: options.scale === true,
      ...(rank === undefined ? {} : { rank }),
      ...(tol === undefined ? {} : { tol }),
    };
    const fit = core.prcomp(prepared.rows, fitOptions);
    if (Math.max(pc1, pc2) > fit.rotation[0]?.length) {
      throw new RangeError('The selected principal component is not available; increase the retained rank.');
    }
    const plotData = plot.biplotData(fit, {
      choices: [pc1, pc2],
      scale,
      pcBiplot: options.pcBiplot === true,
      variableNames: variables.map((variable) => variable.label || variable.name),
    });
    plotData.layers.observations?.forEach((point, index) => { point.index = prepared.numbers[index] ?? point.index; });
    return {
      kind: 'multivariate-pca',
      fit,
      plotData,
      nObs: prepared.rows.length,
      nVariables: variables.length,
      excludedRows: prepared.excludedRows,
      variableNames: variables.map((variable) => variable.label || variable.name),
      options: { ...fitOptions, pc1, pc2, plotScale: scale, pcBiplot: options.pcBiplot === true },
    };
  }

  if (options.method === 'cluster') {
    const p = parseOptionalNumber(options.minkowskiP, 'Minkowski p');
    const members = parseMembers(options.members);
    const k = parseOptionalNumber(options.clusters, 'Number of clusters');
    const h = parseOptionalNumber(options.height, 'Cut height');
    if ((k === undefined) === (h === undefined)) {
      throw new RangeError('Specify either a cluster count or a cut height, but not both.');
    }
    const distanceOptions = {
      method: options.distance || 'euclidean',
      diag: options.diag === true,
      upper: options.upper === true,
      labels: prepared.labels,
      ...(p === undefined ? {} : { p }),
    };
    const dissimilarities = multivariate.dist(prepared.rows, distanceOptions);
    const fit = multivariate.hclust(dissimilarities, {
      method: options.linkage || 'complete',
      ...(members ? { members } : {}),
    });
    const partition = multivariate.cutree(fit, k === undefined ? { h } : { k });
    const clusterCount = new Set(partition.values).size;
    const silhouette = options.silhouette === false || clusterCount < 2 || clusterCount >= prepared.rows.length
      ? null
      : multivariate.silhouette(partition.values, dissimilarities);
    const hang = Number(options.hang ?? 0.1);
    if (!Number.isFinite(hang)) throw new RangeError('Dendrogram leaf hang must be finite.');
    const plotData = plot.dendrogramData(fit, { hang });
    const clusterLabels = partition.values;
    return {
      kind: 'multivariate-cluster',
      fit,
      partition,
      silhouette,
      clusterLabels,
      plotData,
      nObs: prepared.rows.length,
      nVariables: variables.length,
      excludedRows: prepared.excludedRows,
      variableNames: variables.map((variable) => variable.label || variable.name),
      options: { ...distanceOptions, linkage: options.linkage || 'complete', members, clusters: k, height: h, hang },
    };
  }


  if (options.method === 'kmeans') {
    const centers = Number(options.centers);
    const iterMax = Number(options.iterMax ?? 10);
    const nstart = Number(options.nstart ?? 1);
    if (!Number.isInteger(centers) || centers < 1 || centers > prepared.rows.length) {
      throw new RangeError('The number of centers must be an integer between 1 and the number of complete observations.');
    }
    if (!Number.isInteger(iterMax) || iterMax < 1 || !Number.isInteger(nstart) || nstart < 1) {
      throw new RangeError('Maximum iterations and random starts must be positive integers.');
    }
    const seedProvided = options.seed !== '' && options.seed !== null && options.seed !== undefined;
    const seed = seedProvided ? Number(options.seed) : createAnalysisSeed();
    if (!isValidAnalysisSeed(seed)) throw new RangeError('The random seed must be a valid non-negative 32-bit integer.');
    if (typeof core.setSeed !== 'function') throw new TypeError('The random seed cannot be set.');
    core.setSeed(seed);
    const fit = multivariate.kmeans({
      rows: prepared.labels,
      cols: variables.map((variable) => variable.label || variable.name),
      values: prepared.rows,
    }, centers, {
      algorithm: options.algorithm || 'Hartigan-Wong',
      iterMax,
      nstart,
    });
    const xVariable = variables.find((variable) => variable.id === options.kmeansX) || variables[0];
    // With two variables the axes are not shown: what is kept from before may be the same column twice.
    const yVariable = variables.find((variable) => variable.id === options.kmeansY && variable !== xVariable) || variables.find((variable) => variable !== xVariable);
    if (!xVariable || !yVariable || xVariable.id === yVariable.id) {
      throw new RangeError('Choose two different variables for the cluster scatter plot.');
    }
    const xIndex = variables.findIndex((variable) => variable.id === xVariable.id);
    const yIndex = variables.findIndex((variable) => variable.id === yVariable.id);
    const plotData = {
      layers: {
        observations: prepared.rows.map((row, index) => ({
          x: row[xIndex],
          y: row[yIndex],
          cluster: fit.cluster[index],
          label: prepared.labels[index],
        })),
        centers: fit.centers.values.map((row, index) => ({
          x: row[xIndex],
          y: row[yIndex],
          cluster: index + 1,
        })),
      },
      meta: {
        xLabel: xVariable.label || xVariable.name,
        yLabel: yVariable.label || yVariable.name,
      },
    };
    const dissimilarities = multivariate.dist(prepared.rows, { method: 'euclidean', labels: prepared.labels });
    const clusterCount = new Set(fit.cluster).size;
    const silhouette = options.silhouette === false || clusterCount < 2 || clusterCount >= prepared.rows.length
      ? null
      : multivariate.silhouette(fit.cluster, dissimilarities);
    return {
      kind: 'multivariate-kmeans',
      fit,
      partition: { names: fit.names || prepared.labels, values: fit.cluster },
      clusterLabels: fit.cluster,
      silhouette,
      plotData,
      nObs: prepared.rows.length,
      nVariables: variables.length,
      excludedRows: prepared.excludedRows,
      variableNames: variables.map((variable) => variable.label || variable.name),
      options: { centers, algorithm: options.algorithm || 'Hartigan-Wong', iterMax, nstart, seed, kmeansX: xVariable.id, kmeansY: yVariable.id },
      randomness: { seed, seedProvided: true, generator: 'rStats.js' },
    };
  }

  throw new RangeError('Select a supported multivariate method.');
}

export function formatMultivariateSummary(result, locale = 'en') {
  const messages = {
    en: ['Principal component analysis', 'Hierarchical clustering', 'Complete observations', 'Variables', 'Rows excluded for missing or invalid values', 'Component standard deviations', 'Linkage method', 'Distance method', 'Cluster membership', 'Average silhouette width'],
    ja: ['主成分分析', '階層的クラスター分析', '完全観測数', '変数', '欠損値または無効値により除外された行', '主成分の標準偏差', '結合法', '距離尺度', 'クラスター所属', '平均シルエット幅'],
    zh: ['主成分分析', '层次聚类分析', '完整观测数', '变量', '因缺失或无效值而排除的行', '主成分标准差', '连接方法', '距离方法', '聚类归属', '平均轮廓宽度'],
    ko: ['주성분 분석', '계층적 군집 분석', '완전 관측치', '변수', '결측 또는 유효하지 않은 값으로 제외된 행', '주성분 표준편차', '연결 방법', '거리 방법', '군집 소속', '평균 실루엣 너비'],
    es: ['Análisis de componentes principales', 'Agrupamiento jerárquico', 'Observaciones completas', 'Variables', 'Filas excluidas por valores ausentes o no válidos', 'Desviaciones estándar de componentes', 'Método de enlace', 'Método de distancia', 'Pertenencia al grupo', 'Ancho medio de silueta'],
    de: ['Hauptkomponentenanalyse', 'Hierarchische Clusteranalyse', 'Vollständige Beobachtungen', 'Variablen', 'Wegen fehlender oder ungültiger Werte ausgeschlossene Zeilen', 'Standardabweichungen der Komponenten', 'Verknüpfungsmethode', 'Distanzmethode', 'Clusterzugehörigkeit', 'Mittlere Silhouettenbreite'],
    fr: ['Analyse en composantes principales', 'Classification hiérarchique', 'Observations complètes', 'Variables', 'Lignes exclues pour valeurs manquantes ou invalides', 'Écarts-types des composantes', 'Méthode de liaison', 'Méthode de distance', 'Appartenance aux groupes', 'Largeur moyenne de silhouette'],
    'pt-BR': ['Análise de componentes principais', 'Agrupamento hierárquico', 'Observações completas', 'Variáveis', 'Linhas excluídas por valores ausentes ou inválidos', 'Desvios-padrão dos componentes', 'Método de ligação', 'Método de distância', 'Atribuição de cluster', 'Largura média da silhueta'],
  };
  const labels = messages[locale] || messages.en;
  const manovaLabels = {
    en: { title: 'Multivariate analysis of variance (MANOVA)', formula: 'Formula', observations: 'Observations used', omitted: 'Rows omitted by missing-value action', term: 'Term', warnings: 'Warnings' },
    ja: { title: '多変量分散分析（MANOVA）', formula: '式', observations: '解析に使用した観測数', omitted: '欠損値処理で除外された行', term: '項', warnings: '警告' },
    zh: { title: '多元方差分析（MANOVA）', formula: '公式', observations: '使用的观测数', omitted: '因缺失值处理而排除的行', term: '项', warnings: '警告' },
    ko: { title: '다변량 분산 분석(MANOVA)', formula: '공식', observations: '분석에 사용된 관측치', omitted: '결측값 처리로 제외된 행', term: '항', warnings: '경고' },
    es: { title: 'Análisis multivariante de la varianza (MANOVA)', formula: 'Fórmula', observations: 'Observaciones utilizadas', omitted: 'Filas excluidas por valores ausentes', term: 'Término', warnings: 'Advertencias' },
    de: { title: 'Multivariate Varianzanalyse (MANOVA)', formula: 'Formel', observations: 'Verwendete Beobachtungen', omitted: 'Wegen fehlender Werte ausgeschlossene Zeilen', term: 'Term', warnings: 'Warnungen' },
    fr: { title: 'Analyse multivariée de la variance (MANOVA)', formula: 'Formule', observations: 'Observations utilisées', omitted: 'Lignes exclues pour valeurs manquantes', term: 'Terme', warnings: 'Avertissements' },
    'pt-BR': { title: 'Análise multivariada de variância (MANOVA)', formula: 'Fórmula', observations: 'Observações utilizadas', omitted: 'Linhas excluídas por valores ausentes', term: 'Termo', warnings: 'Avisos' },
  };
  const ml = manovaLabels[locale] || manovaLabels.en;
  const kmeansLabels = {
    en: { title: 'K-means clustering', sizes: 'Cluster sizes', within: 'Total within-cluster sum of squares', between: 'Between-cluster sum of squares', iterations: 'Iterations', seed: 'Random seed', warnings: 'Warnings' },
    ja: { title: 'k-means法', sizes: 'クラスターごとの観測数', within: 'クラスター内平方和', between: 'クラスター間平方和', iterations: '反復回数', seed: '乱数シード', warnings: '警告' },
    zh: { title: 'K均值聚类', sizes: '各聚类样本数', within: '簇内平方和总计', between: '簇间平方和', iterations: '迭代次数', seed: '随机种子', warnings: '警告' },
    ko: { title: 'K-평균 군집 분석', sizes: '군집별 관측치 수', within: '군집 내 제곱합', between: '군집 간 제곱합', iterations: '반복 횟수', seed: '난수 시드', warnings: '경고' },
    es: { title: 'Agrupamiento k-means', sizes: 'Tamaños de los grupos', within: 'Suma total de cuadrados intragrupo', between: 'Suma de cuadrados entre grupos', iterations: 'Iteraciones', seed: 'Semilla aleatoria', warnings: 'Advertencias' },
    de: { title: 'K-Means-Clustering', sizes: 'Clustergrößen', within: 'Gesamte Quadratsumme innerhalb der Cluster', between: 'Quadratsumme zwischen Clustern', iterations: 'Iterationen', seed: 'Zufallsstartwert', warnings: 'Warnungen' },
    fr: { title: 'Classification k-means', sizes: 'Tailles des groupes', within: 'Somme totale des carrés intra-groupes', between: 'Somme des carrés inter-groupes', iterations: 'Itérations', seed: 'Graine aléatoire', warnings: 'Avertissements' },
    'pt-BR': { title: 'Agrupamento k-means', sizes: 'Tamanhos dos grupos', within: 'Soma total de quadrados intragrupo', between: 'Soma de quadrados entre grupos', iterations: 'Iterações', seed: 'Semente aleatória', warnings: 'Avisos' },
  };
  const km = kmeansLabels[locale] || kmeansLabels.en;


  if (result.kind === 'multivariate-mds') {
    const labels = {
      en:{title:'Classical multidimensional scaling',observations:'Observations',dimensions:'Dimensions',distance:'Distance method',gof1:'GOF (absolute eigenvalue sum)',gof2:'GOF (positive eigenvalue sum)',constant:'Cailliez additive constant',eigenvalues:'Eigenvalues',warnings:'Warnings'},
      ja:{title:'古典的多次元尺度構成法（MDS）',observations:'観測数',dimensions:'次元数',distance:'距離尺度',gof1:'適合度（固有値絶対値和）',gof2:'適合度（正の固有値和）',constant:'Cailliez加法定数',eigenvalues:'固有値',warnings:'警告'},
      zh:{title:'经典多维尺度分析',observations:'观测数',dimensions:'维度数',distance:'距离方法',gof1:'拟合优度（特征值绝对值和）',gof2:'拟合优度（正特征值和）',constant:'Cailliez加性常数',eigenvalues:'特征值',warnings:'警告'},
      ko:{title:'고전적 다차원 척도법(MDS)',observations:'관측치 수',dimensions:'차원 수',distance:'거리 방법',gof1:'적합도(고유값 절대합)',gof2:'적합도(양의 고유값 합)',constant:'Cailliez 가산 상수',eigenvalues:'고유값',warnings:'경고'},
      es:{title:'Escalamiento multidimensional clásico',observations:'Observaciones',dimensions:'Dimensiones',distance:'Método de distancia',gof1:'Bondad de ajuste (suma absoluta de autovalores)',gof2:'Bondad de ajuste (suma de autovalores positivos)',constant:'Constante aditiva de Cailliez',eigenvalues:'Autovalores',warnings:'Advertencias'},
      de:{title:'Klassische multidimensionale Skalierung',observations:'Beobachtungen',dimensions:'Dimensionen',distance:'Distanzmethode',gof1:'Güte (Summe absoluter Eigenwerte)',gof2:'Güte (Summe positiver Eigenwerte)',constant:'Additive Cailliez-Konstante',eigenvalues:'Eigenwerte',warnings:'Warnungen'},
      fr:{title:'Échelonnement multidimensionnel classique',observations:'Observations',dimensions:'Dimensions',distance:'Méthode de distance',gof1:'Qualité (somme des valeurs propres absolues)',gof2:'Qualité (somme des valeurs propres positives)',constant:'Constante additive de Cailliez',eigenvalues:'Valeurs propres',warnings:'Avertissements'},
      'pt-BR':{title:'Escalonamento multidimensional clássico',observations:'Observações',dimensions:'Dimensões',distance:'Método de distância',gof1:'Qualidade (soma absoluta dos autovalores)',gof2:'Qualidade (soma dos autovalores positivos)',constant:'Constante aditiva de Cailliez',eigenvalues:'Autovalores',warnings:'Avisos'},
    };
    const text = labels[locale] || labels.en;
    const fmt = (value) => Number.isFinite(value) ? new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(value) : '—';
    const lines = [text.title, result.displayFormula, text.observations + ': ' + result.nObs + ' / ' + result.nInput, text.dimensions + ': ' + result.fit.points.values[0]?.length, text.distance + ': ' + result.dissimilarities.method, text.gof1 + ': ' + fmt(result.fit.GOF[0] * 100) + '%', text.gof2 + ': ' + fmt(result.fit.GOF[1] * 100) + '%', text.constant + ': ' + fmt(result.fit.ac), text.eigenvalues + ': ' + result.fit.eig.map(fmt).join(', ')];
    if (result.warnings.length) lines.push(text.warnings + ': ' + warningTexts(result.warnings, locale).join(' · '));
    return lines.join('\n');
  }
  if (result.kind === 'multivariate-ca') {
    const caText = {
      en: { title:'Correspondence analysis', observations:'Observations used', omitted:'Rows omitted', rows:'Row categories', columns:'Column categories', inertia:'Principal inertias', warnings:'Warnings' },
      ja: { title:'対応分析', observations:'解析に使用した観測数', omitted:'除外行数', rows:'行カテゴリ', columns:'列カテゴリ', inertia:'主慣性', warnings:'警告' },
      zh: { title:'对应分析', observations:'使用的观测数', omitted:'排除行数', rows:'行类别', columns:'列类别', inertia:'主惯量', warnings:'警告' },
      ko: { title:'대응 분석', observations:'분석에 사용된 관측치', omitted:'제외된 행', rows:'행 범주', columns:'열 범주', inertia:'주 관성', warnings:'경고' },
      es: { title:'Análisis de correspondencias', observations:'Observaciones utilizadas', omitted:'Filas excluidas', rows:'Categorías de fila', columns:'Categorías de columna', inertia:'Inercias principales', warnings:'Advertencias' },
      de: { title:'Korrespondenzanalyse', observations:'Verwendete Beobachtungen', omitted:'Ausgeschlossene Zeilen', rows:'Zeilenkategorien', columns:'Spaltenkategorien', inertia:'Hauptträgheiten', warnings:'Warnungen' },
      fr: { title:'Analyse des correspondances', observations:'Observations utilisées', omitted:'Lignes exclues', rows:'Catégories de lignes', columns:'Catégories de colonnes', inertia:'Inerties principales', warnings:'Avertissements' },
      'pt-BR': { title:'Análise de correspondência', observations:'Observações utilizadas', omitted:'Linhas excluídas', rows:'Categorias de linha', columns:'Categorias de coluna', inertia:'Inércias principais', warnings:'Avisos' },
    };
    const text = caText[locale] || caText.en;
    const lines = [text.title, result.displayFormula, text.observations + ': ' + result.nObs + ' / ' + result.nInput, text.omitted + ': ' + result.omittedRows, text.inertia + ':'];
    result.summary.scree.values.forEach((row) => lines.push('  Dim ' + row[0] + ': ' + new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(row[1]) + ' · ' + new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(row[2]) + '%'));
    lines.push(text.rows + ': ' + result.fit.rownames.join(', '));
    lines.push(text.columns + ': ' + result.fit.colnames.join(', '));
    if (result.warnings.length) lines.push(text.warnings + ': ' + warningTexts(result.warnings, locale).join(' · '));
    return lines.join('\n');
  }
  if (result.kind === 'multivariate-manova') {
    const lines = [
      ml.title,
      ml.formula + ': ' + result.displayFormula,
      ml.observations + ': ' + result.nObs + ' / ' + result.nInput,
      ml.omitted + ': ' + result.omittedRows,
    ];
    for (const testName of ['Pillai', 'Wilks', 'Hotelling-Lawley', 'Roy']) {
      const table = result.summary[testName];
      lines.push(testName);
      lines.push([ml.term, ...(table.cols || [])].join(' | '));
      table.rows.forEach((row, index) => {
        lines.push([row, ...(table.values[index] || []).map((value) => Number.isFinite(value) ? new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(value) : '—')].join(' | '));
      });
    }
    if (result.summary.warnings?.length) lines.push(ml.warnings + ': ' + warningTexts(result.summary.warnings, locale).join(' · '));
    return lines.join('\n');
  }
  if (result.kind === 'multivariate-lda') {
    const ldaText = {
      en: { title: 'Linear discriminant analysis (LDA)', formula: 'Formula', observations: 'Observations used', omitted: 'Rows omitted', class: 'Class', count: 'Count', prior: 'Prior probability', dimensions: 'Discriminant dimensions', cv: 'Leave-one-out predictions', warnings: 'Warnings' },
      ja: { title: '線形判別分析（LDA）', formula: '式', observations: '解析に使用した観測数', omitted: '除外行数', class: '群', count: '観測数', prior: '事前確率', dimensions: '判別軸', cv: '1個抜き交差検証の予測', warnings: '警告' },
      zh: { title: '线性判别分析（LDA）', formula: '公式', observations: '使用的观测数', omitted: '排除行数', class: '类别', count: '数量', prior: '先验概率', dimensions: '判别维度', cv: '留一法预测', warnings: '警告' },
      ko: { title: '선형 판별 분석(LDA)', formula: '공식', observations: '사용된 관측치', omitted: '제외된 행', class: '그룹', count: '개수', prior: '사전 확률', dimensions: '판별 차원', cv: 'Leave-one-out 예측', warnings: '경고' },
      es: { title: 'Análisis discriminante lineal (LDA)', formula: 'Fórmula', observations: 'Observaciones utilizadas', omitted: 'Filas excluidas', class: 'Clase', count: 'Recuento', prior: 'Probabilidad previa', dimensions: 'Dimensiones discriminantes', cv: 'Predicciones leave-one-out', warnings: 'Advertencias' },
      de: { title: 'Lineare Diskriminanzanalyse (LDA)', formula: 'Formel', observations: 'Verwendete Beobachtungen', omitted: 'Ausgeschlossene Zeilen', class: 'Gruppe', count: 'Anzahl', prior: 'Prior-Wahrscheinlichkeit', dimensions: 'Diskriminanzdimensionen', cv: 'Leave-one-out-Vorhersagen', warnings: 'Warnungen' },
      fr: { title: 'Analyse discriminante linéaire (LDA)', formula: 'Formule', observations: 'Observations utilisées', omitted: 'Lignes exclues', class: 'Classe', count: 'Effectif', prior: 'Probabilité a priori', dimensions: 'Dimensions discriminantes', cv: 'Prédictions leave-one-out', warnings: 'Avertissements' },
      'pt-BR': { title: 'Análise discriminante linear (LDA)', formula: 'Fórmula', observations: 'Observações utilizadas', omitted: 'Linhas excluídas', class: 'Classe', count: 'Contagem', prior: 'Probabilidade prévia', dimensions: 'Dimensões discriminantes', cv: 'Previsões leave-one-out', warnings: 'Avisos' },
    };
    const text = ldaText[locale] || ldaText.en;
    const lines = [
      text.title,
      text.formula + ': ' + result.displayFormula,
      text.observations + ': ' + result.nObs + ' / ' + result.nInput,
      text.omitted + ': ' + result.omittedRows,
      text.dimensions + ': ' + result.fit.svd.length,
      [text.class, text.count, text.prior].join(' | '),
    ];
    result.fit.lev.forEach((level, index) => lines.push([level, result.fit.counts[index], new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(result.fit.prior[index])].join(' | ')));
    if (result.cv) lines.push(text.cv + ': ' + result.cv.class.length);
    if (result.warnings?.length) lines.push(text.warnings + ': ' + warningTexts(result.warnings, locale).join(' · '));
    return lines.join('\n');
  }
  const lines = [
    result.kind === 'multivariate-pca' ? labels[0] : result.kind === 'multivariate-kmeans' ? km.title : labels[1],
    labels[2] + ': ' + result.nObs,
    labels[3] + ': ' + result.nVariables,
    labels[4] + ': ' + result.excludedRows,
  ];
  if (result.kind === 'multivariate-pca') {
    lines.push(labels[5] + ': ' + result.fit.sdev.map((value) => Number.isFinite(value) ? new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(value) : '—').join(', '));
  } else if (result.kind === 'multivariate-kmeans') {
    lines.push(km.sizes + ': ' + result.fit.size.join(', '));
    lines.push(km.within + ': ' + new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(result.fit.totWithinss));
    lines.push(km.between + ': ' + new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(result.fit.betweenss));
    lines.push(km.iterations + ': ' + result.fit.iter);
    lines.push(km.seed + ': ' + result.randomness.seed);
    if (result.silhouette) lines.push(labels[9] + ': ' + new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(result.silhouette.avgWidth));
    if (result.fit.warnings?.length) lines.push(km.warnings + ': ' + warningTexts(result.fit.warnings, locale).join(' · '));
  } else {
    lines.push(labels[6] + ': ' + result.fit.method);
    lines.push(labels[7] + ': ' + result.fit.distMethod);
    lines.push(labels[8] + ':');
    const names = result.partition.names || result.partition.values.map((_, index) => String(index + 1));
    result.partition.values.forEach((cluster, index) => lines.push('  ' + names[index] + ': ' + cluster));
    if (result.silhouette) lines.push(labels[9] + ': ' + new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(result.silhouette.avgWidth));
  }
  return lines.join('\n');
}
