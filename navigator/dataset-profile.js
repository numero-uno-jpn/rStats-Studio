const MEASUREMENT_TYPES = new Set([
  "continuous", "binary", "nominal", "ordinal", "count",
  "date-time", "duration", "identifier", "free-text", "unknown"
]);

const ID_NAME = /(^id$|(?:^|[_-])id$|(?:^|[_-])(subject|patient|participant|person|record)(?:[_-]|$))/i;
const TIME_NAME = /(^|[_-])(date|time|visit|occasion|wave|month|year|day)([_-]|$)/i;
const GROUP_NAME = /(group|arm|treatment|condition|cohort|site|center|centre)/i;
const OUTCOME_NAME = /(outcome|response|endpoint|score|result|event)/i;
const COUNT_NAME = /(^|[_-])(count|number|visits|events|cases|items|frequency|times)([_-]|$)/i;
const ISO_DATE = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}(?:[T ]\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

function isMissing(value) {
  return value === null || value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    (typeof value === "number" && Number.isNaN(value)) ||
    (value instanceof Date && Number.isNaN(value.getTime()));
}

function stableValue(value) {
  if (isMissing(value)) return "<missing>";
  if (value instanceof Date) return "date:" + value.toISOString();
  return typeof value + ":" + String(value);
}

function uniqueValues(values) {
  const seen = new Set();
  const result = [];
  for (const value of values) {
    if (isMissing(value)) continue;
    const key = stableValue(value);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(value);
    }
  }
  return result;
}

function inferStorageType(values) {
  const present = values.filter(value => !isMissing(value));
  if (present.length === 0) return "unknown";
  if (present.every(value => typeof value === "number")) return "number";
  if (present.every(value => typeof value === "boolean")) return "boolean";
  if (present.every(value => value instanceof Date)) return "date";
  if (present.every(value => typeof value === "string")) return "string";
  return "mixed";
}

function isIsoDateColumn(values) {
  const present = values.filter(value => !isMissing(value));
  return present.length > 0 && present.every(value =>
    typeof value === "string" && ISO_DATE.test(value.trim()) && Number.isFinite(Date.parse(value.trim()))
  );
}

function isNumericTextColumn(values) {
  const present = values.filter(value => !isMissing(value));
  return present.length > 0 && present.every(value =>
    typeof value === "string" && value.trim() !== "" &&
    !/^[-+]?0\d/.test(value.trim()) && Number.isFinite(Number(value))
  );
}

function inferMeasurement(name, storageType, values, levels, uniqueCount) {
  const present = values.filter(value => !isMissing(value));
  if (present.length === 0) {
    return { value: "unknown", confidence: "low", rationale: "The column contains no observed values." };
  }
  if (levels && levels.length >= 2 && levels.length === uniqueCount && levels.every(level => present.some(value => stableValue(value) === stableValue(level)))) {
    return { value: "ordinal", confidence: "high", rationale: "An explicit ordered-level definition was supplied." };
  }
  if (ID_NAME.test(name)) {
    return { value: "identifier", confidence: "moderate", rationale: "The column name suggests an identifier; confirm its role and whether repeated values identify the same unit." };
  }
  if (storageType === "boolean") {
    return { value: "binary", confidence: "high", rationale: "Boolean storage has two logical states; the scientific meaning still requires confirmation." };
  }
  if (storageType === "date" || (storageType === "string" && isIsoDateColumn(values))) {
    return { value: "date-time", confidence: "high", rationale: "Values are Date objects or consistently ISO-like date/time strings." };
  }
  if (storageType === "number") {
    const finite = present.filter(Number.isFinite);
    if (finite.length !== present.length) {
      return { value: "unknown", confidence: "low", rationale: "Non-finite numeric values prevent a reliable measurement-scale suggestion." };
    }
    if (uniqueCount === 2) {
      return { value: "binary", confidence: "moderate", rationale: "Two numeric levels suggest a binary variable; event/success meaning is not inferred." };
    }
    if (uniqueCount <= 1) {
      return { value: "unknown", confidence: "low", rationale: "A constant or empty numeric column does not identify a measurement scale." };
    }
    const allInteger = finite.every(Number.isInteger);
    const nonNegative = allInteger && finite.every(value => value >= 0);
    if (allInteger && uniqueCount <= 10) {
      return { value: "unknown", confidence: "low", rationale: "A small set of integer codes could be nominal or ordinal; ordering and meaning require user confirmation." };
    }
    if (nonNegative && allInteger && COUNT_NAME.test(name)) {
      return { value: "count", confidence: "moderate", rationale: "Non-negative integer values and a count-like column name are compatible with counts; confirm the scientific meaning." };
    }
    if (finite.some(value => !Number.isInteger(value))) {
      return { value: "continuous", confidence: "high", rationale: "Observed finite values include non-integers; continuous measurement is a plausible provisional role." };
    }
    return { value: "continuous", confidence: "moderate", rationale: "Integer-valued numeric measurements with many levels may be continuous on a whole-unit scale; count semantics are not inferred without supporting context." };
  }
  if (storageType === "string") {
    if (isNumericTextColumn(values)) {
      return { value: "unknown", confidence: "low", rationale: "Text values look numeric but remain strings; confirm whether they are codes or measurements before conversion." };
    }
    if (uniqueCount === 2) {
      return { value: "binary", confidence: "low", rationale: "Two text levels suggest a dichotomous category; event meaning and ordering are unknown." };
    }
    const averageLength = present.reduce((sum, value) => sum + value.length, 0) / present.length;
    if (uniqueCount > 20 && averageLength > 30) {
      return { value: "free-text", confidence: "moderate", rationale: "Many distinct long text values suggest free-text content." };
    }
    return { value: "nominal", confidence: "moderate", rationale: "Text categories are nominal unless the user supplies an explicit order." };
  }
  return { value: "unknown", confidence: "low", rationale: "Storage and observed values do not establish a measurement role." };
}

function finiteOrNull(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function numericSummary(values, stats, columnName, columnWarnings) {
  const finite = values.filter(Number.isFinite);
  if (finite.length === 0) {
    return {
      mean: null, sd: null, median: null, iqr: null, min: null, max: null,
      quantiles: { p00: null, p25: null, p50: null, p75: null, p100: null },
      skewness: null, kurtosis: null, outlierFlags: []
    };
  }

  const quantiles = stats.quantile(finite, [0, 0.25, 0.5, 0.75, 1]);
  if (!Array.isArray(quantiles) || quantiles.length !== 5) {
    throw new Error("rStats.js quantile() returned an unexpected result for column " + columnName + ".");
  }
  const [min, q1, q2, q3, max] = quantiles;
  const iqr = stats.IQR(finite);
  const flags = [];
  if (finite.length >= 4 && Number.isFinite(iqr) && iqr > 0) {
    const lower = q1 - 1.5 * iqr;
    const upper = q3 + 1.5 * iqr;
    const outlierCount = finite.filter(value => value < lower || value > upper).length;
    if (outlierCount > 0) flags.push("iqr-1.5-fence-count:" + outlierCount);
  }

  const summary = {
    mean: finiteOrNull(stats.mean(finite)),
    sd: finiteOrNull(stats.sd(finite)),
    median: finiteOrNull(stats.median(finite)),
    iqr: finiteOrNull(iqr),
    min: finiteOrNull(min),
    max: finiteOrNull(max),
    quantiles: {
      p00: finiteOrNull(min), p25: finiteOrNull(q1), p50: finiteOrNull(q2),
      p75: finiteOrNull(q3), p100: finiteOrNull(max)
    },
    skewness: finiteOrNull(stats.skewness(finite)),
    kurtosis: finiteOrNull(stats.kurtosis(finite)),
    outlierFlags: flags
  };

  if (finite.length >= 2 && Number.isFinite(min) && Number.isFinite(max) && min < max) {
    try {
      const histogram = stats.hist(finite);
      if (histogram && Array.isArray(histogram.breaks) && Array.isArray(histogram.counts)) {
        summary.histogram = { breaks: histogram.breaks, counts: histogram.counts };
      } else {
        columnWarnings.push("Histogram output was unavailable for this numeric column.");
      }
    } catch (error) {
      columnWarnings.push("Histogram could not be computed: " + String(error?.message || error));
    }
  }
  return summary;
}

/**
 * Build a local-only profile for the app's column-oriented data object.
 * Descriptive calculations are delegated to the supplied rStats.js descriptive entry.
 *
 * @param {Record<string, unknown[]>} data Column name -> array of cell values.
 * @param {object} options
 * @param {object} options.stats rStats.js descriptive exports: mean, sd, median, IQR, quantile, skewness, kurtosis, hist.
 * @param {Record<string, string[]>} [options.orderedLevels] User-confirmed order for categorical columns.
 * @param {Record<string, string>} [options.measurementOverrides] User-confirmed measurement role, kept separate from inference.
 * @param {string} [options.createdAt] ISO timestamp, injectable for deterministic tests.
 * @param {number} [options.highMissingnessThreshold] Display-only missingness signal threshold; default 0.2.
 * @returns {object} Dataset profile matching dataset-profile.schema.json.
 */
export function buildDatasetProfile(data, options = {}) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("Dataset must be a column-oriented object of arrays.");
  }
  const names = Object.keys(data);
  if (names.length === 0) throw new Error("The dataset has no columns.");
  for (const name of names) {
    if (!Array.isArray(data[name])) throw new TypeError("Column " + name + " is not an array.");
  }
  const rowCount = data[names[0]].length;
  for (const name of names) {
    if (data[name].length !== rowCount) throw new Error("Column lengths differ; cannot create a consistent dataset profile.");
  }

  const stats = options.stats;
  const requiredStats = ["mean", "sd", "median", "IQR", "quantile", "skewness", "kurtosis", "hist"];
  const missingStats = requiredStats.filter(name => typeof stats?.[name] !== "function");
  if (missingStats.length) {
    throw new Error("A compatible rStats.js descriptive entry is required; missing: " + missingStats.join(", ") + ".");
  }

  const orderedLevels = options.orderedLevels || {};
  const measurementOverrides = options.measurementOverrides || {};
  if (typeof orderedLevels !== "object" || Array.isArray(orderedLevels)) {
    throw new TypeError("orderedLevels must be an object keyed by column name.");
  }
  if (typeof measurementOverrides !== "object" || Array.isArray(measurementOverrides)) {
    throw new TypeError("measurementOverrides must be an object keyed by column name.");
  }
  for (const [name, levels] of Object.entries(orderedLevels)) {
    if (!names.includes(name)) throw new Error("Ordered levels refer to an unknown column: " + name);
    if (!Array.isArray(levels)) throw new TypeError("Ordered levels for column " + name + " must be an array.");
    if (new Set(levels.map(stableValue)).size !== levels.length) {
      throw new Error("Ordered levels for column " + name + " contain duplicates.");
    }
  }
  for (const [name, measurement] of Object.entries(measurementOverrides)) {
    if (!names.includes(name)) throw new Error("Measurement override refers to an unknown column: " + name);
    if (!MEASUREMENT_TYPES.has(measurement)) throw new Error("Invalid measurement override for column " + name + ": " + measurement);
  }
  const highMissingnessThreshold = options.highMissingnessThreshold ?? 0.2;
  if (typeof highMissingnessThreshold !== "number" || !Number.isFinite(highMissingnessThreshold) || !(highMissingnessThreshold > 0 && highMissingnessThreshold <= 1)) {
    throw new RangeError("highMissingnessThreshold must be greater than 0 and at most 1.");
  }

  const columns = [];
  const columnsWithMissingness = [];
  const possibleIdColumns = [];
  const possibleRepeatedUnitColumns = [];
  const possibleTimeColumns = [];
  const mixedTypeColumns = [];
  const zeroVarianceColumns = [];
  const highMissingnessColumns = [];
  const rowKeys = new Set();
  let duplicateRows = 0;

  for (const name of names) {
    const values = data[name];
    const present = values.filter(value => !isMissing(value));
    const storageType = inferStorageType(values);
    const observed = uniqueValues(values);
    const uniqueCount = observed.length;
    const warnings = [];
    const roleSignals = [];
    const identifierSignals = [];
    const timeSignals = [];
    const distributionSignals = [];
    const levels = orderedLevels[name];
    const inference = inferMeasurement(name, storageType, values, levels, uniqueCount);
    const measurementOverride = measurementOverrides[name];

    if (measurementOverride !== undefined && !MEASUREMENT_TYPES.has(measurementOverride)) {
      throw new Error("Invalid measurement override for column " + name + ": " + measurementOverride);
    }
    if (values.some(value => typeof value === "number" && !Number.isFinite(value) && !Number.isNaN(value))) {
      warnings.push("The column contains infinite numeric values; descriptive summaries use finite values only.");
    }
    if (storageType === "mixed") {
      warnings.push("Mixed storage types require review; the profile does not coerce values.");
      mixedTypeColumns.push(name);
    }
    if (storageType === "string" && isNumericTextColumn(values)) {
      warnings.push("Values look numeric but are stored as text; conversion requires user confirmation.");
      roleSignals.push("numeric-looking-text");
    }
    if (uniqueCount <= 1 && present.length > 1) {
      warnings.push("The column has zero observed variation.");
      distributionSignals.push("zero-variance");
      zeroVarianceColumns.push(name);
    }
    if (uniqueCount === 2) roleSignals.push("two-observed-levels");
    if (ID_NAME.test(name)) roleSignals.push("name-suggests-identifier");
    if (GROUP_NAME.test(name)) roleSignals.push("name-suggests-group-or-condition");
    if (OUTCOME_NAME.test(name)) roleSignals.push("name-suggests-outcome");
    if (COUNT_NAME.test(name)) roleSignals.push("name-suggests-count");
    if (TIME_NAME.test(name)) {
      roleSignals.push("name-suggests-time");
      timeSignals.push("time-like-column-name");
    }
    if (storageType === "string" && isIsoDateColumn(values)) timeSignals.push("iso-date-time-values");
    if (uniqueCount === present.length && present.length > 1) {
      identifierSignals.push("all-present-values-unique");
    }
    if (ID_NAME.test(name)) identifierSignals.push("identifier-like-column-name");
    if (ID_NAME.test(name) && uniqueCount > 1 && uniqueCount < present.length) {
      possibleRepeatedUnitColumns.push(name);
      identifierSignals.push("repeated-identifier-values");
    }
    if (ID_NAME.test(name) && present.length > 0) possibleIdColumns.push(name);
    if (timeSignals.length > 0) possibleTimeColumns.push(name);
    if (measurementOverride !== undefined) {
      warnings.push("A user-confirmed measurement override is stored separately from the inferred role; it does not coerce or recode the column values.");
    }
    const orderedLevelsMatchObserved = levels && levels.length === uniqueCount &&
      levels.every(level => present.some(value => stableValue(value) === stableValue(level)));
    if (levels && levels.length > 0 && !orderedLevelsMatchObserved) {
      warnings.push("The supplied ordered levels do not exactly match the observed levels; review the level metadata.");
    }

    const nMissing = values.length - present.length;
    const nValid = present.length;
    const missingFraction = rowCount > 0 ? nMissing / rowCount : 0;
    if (nMissing > 0) columnsWithMissingness.push(name);
    if (rowCount > 0 && missingFraction >= highMissingnessThreshold) highMissingnessColumns.push(name);

    const column = {
      id: "column:" + name,
      name,
      storageType,
      inferredMeasurement: inference.value,
      inferenceConfidence: inference.confidence,
      nValid,
      nMissing,
      nUnique: uniqueCount,
      possibleIdentifierSignals: identifierSignals,
      possibleTimeSignals: timeSignals,
      possibleRoleSignals: roleSignals,
      warnings,
      inferenceRationale: inference.rationale,
      distributionSignals
    };
    if (measurementOverride !== undefined) column.measurementOverride = measurementOverride;
    if (levels && levels.length > 0) column.orderedLevels = levels.slice();
    if (uniqueCount <= 100) column.observedLevels = observed;
    if (uniqueCount <= 100 && uniqueCount > 0) {
      const counts = {};
      for (const value of present) {
        const key = JSON.stringify(value);
        counts[key] = (counts[key] || 0) + 1;
      }
      column.categoryCounts = counts;
    }

    if (storageType === "number") {
      const finite = values.filter(value => typeof value === "number" && Number.isFinite(value));
      const infinite = values.filter(value => typeof value === "number" && !Number.isFinite(value) && !Number.isNaN(value));
      column.nFinite = finite.length;
      column.nInfinite = infinite.length;
      column.nZero = finite.filter(value => value === 0).length;
      column.nNegative = finite.filter(value => value < 0).length;
      column.numericSummary = numericSummary(values, stats, name, warnings);
      if (column.numericSummary.outlierFlags.length > 0) distributionSignals.push("possible-outliers-by-1.5-IQR-fence");
      if (column.numericSummary.histogram) distributionSignals.push("histogram-available");
    }
    columns.push(column);
  }

  for (let row = 0; row < rowCount; row++) {
    const key = JSON.stringify(names.map(name => stableValue(data[name][row])));
    if (rowKeys.has(key)) duplicateRows += 1;
    else rowKeys.add(key);
  }

  const possibleWideLongSignals = [];
  if (possibleRepeatedUnitColumns.length > 0 && possibleTimeColumns.length > 0) {
    possibleWideLongSignals.push("repeated-unit-and-time-columns-may-indicate-longitudinal-data");
  }

  const dataQuality = {
    duplicateRows,
    columnsWithMissingness,
    possibleIdColumns,
    possibleRepeatedUnitColumns,
    notes: [
      "Measurement roles are provisional; storage type does not establish scientific meaning.",
      "Unique-value and column-name signals are prompts for user review, not automatic design decisions.",
      "High-missingness flags are display-only and do not exclude methods; the current display threshold is " + highMissingnessThreshold + "."
    ],
    zeroVarianceColumns,
    highMissingnessColumns,
    possibleTimeColumns,
    mixedTypeColumns,
    possibleWideLongSignals
  };

  return {
    profileVersion: "0.1",
    profileAlgorithmVersion: "0.1.0",
    createdAt: options.createdAt || new Date().toISOString(),
    rowCount,
    columnCount: names.length,
    columns,
    dataQuality,
    sourceFormat: options.sourceFormat || "in-memory",
    profileWarnings: [
      "This profile summarizes the loaded data locally; it does not infer the scientific role of a column.",
      "No rows are removed, recoded, imputed, or reordered during profiling.",
      "Distribution summaries are descriptive signals, not normality-test gates or method-selection cutoffs."
    ]
  };
}
