import test from "node:test";
import assert from "node:assert/strict";
import { buildDatasetProfile } from "./dataset-profile.js";

function quantile(values, probability) {
  const sorted = [...values].sort((a, b) => a - b);
  const p = probability * (sorted.length - 1);
  const lower = Math.floor(p);
  const upper = Math.ceil(p);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (p - lower);
}
const stats = {
  mean: values => values.reduce((sum, value) => sum + value, 0) / values.length,
  sd: values => {
    if (values.length < 2) return NaN;
    const mean = stats.mean(values);
    return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1));
  },
  median: values => quantile(values, 0.5),
  IQR: values => quantile(values, 0.75) - quantile(values, 0.25),
  quantile: (values, probabilities) => probabilities.map(p => quantile(values, p)),
  skewness: () => 0,
  kurtosis: () => 0,
  hist: values => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { breaks: [min, max], counts: [values.length] };
  }
};

test("profiles numeric summaries through the supplied descriptive adapter", () => {
  const profile = buildDatasetProfile({ score: [1, 2, 3, 4, 5] }, {
    stats, createdAt: "2026-12-20T00:00:00.000Z"
  });
  const score = profile.columns[0];
  assert.equal(profile.rowCount, 5);
  assert.equal(profile.columnCount, 1);
  assert.equal(score.storageType, "number");
  assert.equal(score.inferredMeasurement, "unknown");
  assert.equal(score.numericSummary.mean, 3);
  assert.equal(score.numericSummary.sd, Math.sqrt(2.5));
  assert.equal(score.numericSummary.median, 3);
  assert.equal(score.numericSummary.iqr, 2);
  assert.deepEqual(score.numericSummary.quantiles, { p00: 1, p25: 2, p50: 3, p75: 4, p100: 5 });
  assert.deepEqual(score.numericSummary.histogram, { breaks: [1, 5], counts: [5] });
});

test("preserves missingness and does not infer a binary event level", () => {
  const profile = buildDatasetProfile({ response: [0, 1, 0, 1, NaN] }, { stats });
  const response = profile.columns[0];
  assert.equal(response.inferredMeasurement, "binary");
  assert.equal(response.nValid, 4);
  assert.equal(response.nMissing, 1);
  assert.equal(response.nFinite, 4);
  assert.deepEqual(response.observedLevels, [0, 1]);
  assert.equal(response.measurementOverride, undefined);
  assert.deepEqual(profile.dataQuality.columnsWithMissingness, ["response"]);
});

test("identifies repeated unit columns without treating every unique numeric column as an ID", () => {
  const profile = buildDatasetProfile({
    patient_id: [101, 101, 102, 102, 103, 103, 104, 104, 105, 105, 106],
    age: [21.5, 34.2, 45.1, 58.8, 62.3, 67.4, 71.2, 74.9, 79.3, 82.7, 87.6],
    visit_count: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  }, { stats });
  const patient = profile.columns.find(column => column.name === "patient_id");
  const age = profile.columns.find(column => column.name === "age");
  assert.equal(patient.inferredMeasurement, "identifier");
  assert.ok(profile.dataQuality.possibleIdColumns.includes("patient_id"));
  assert.ok(profile.dataQuality.possibleRepeatedUnitColumns.includes("patient_id"));
  assert.ok(!profile.dataQuality.possibleIdColumns.includes("age"));
  assert.equal(age.inferredMeasurement, "continuous");
  assert.equal(profile.columns.find(column => column.name === "visit_count").inferredMeasurement, "count");
});

test("does not coerce mixed storage types and flags numeric-looking text", () => {
  const profile = buildDatasetProfile({
    mixed: [1, "two", 3],
    numeric_text: ["1", "2", "3"]
  }, { stats });
  const mixed = profile.columns.find(column => column.name === "mixed");
  const numericText = profile.columns.find(column => column.name === "numeric_text");
  assert.equal(mixed.storageType, "mixed");
  assert.equal(mixed.inferredMeasurement, "unknown");
  assert.ok(mixed.warnings.some(value => value.includes("Mixed storage")));
  assert.equal(numericText.storageType, "string");
  assert.equal(numericText.inferredMeasurement, "unknown");
  assert.ok(numericText.warnings.some(value => value.includes("stored as text")));
});

test("uses explicit ordered levels and keeps measurement overrides separate", () => {
  const profile = buildDatasetProfile({ severity: ["mild", "severe", "moderate"] }, {
    stats,
    orderedLevels: { severity: ["mild", "moderate", "severe"] },
    measurementOverrides: { severity: "ordinal" }
  });
  const severity = profile.columns[0];
  assert.equal(severity.inferredMeasurement, "ordinal");
  assert.equal(severity.measurementOverride, "ordinal");
  assert.deepEqual(severity.orderedLevels, ["mild", "moderate", "severe"]);
});

test("detects ISO dates, duplicate rows, and display-only missingness", () => {
  const profile = buildDatasetProfile({
    visit_date: ["2026-01-01", "2026-01-02", "2026-01-02", ""],
    group: ["A", "B", "B", "B"]
  }, { stats, highMissingnessThreshold: 0.2 });
  const date = profile.columns.find(column => column.name === "visit_date");
  assert.equal(date.inferredMeasurement, "date-time");
  assert.ok(profile.dataQuality.possibleTimeColumns.includes("visit_date"));
  assert.equal(profile.dataQuality.duplicateRows, 1);
  assert.ok(profile.dataQuality.highMissingnessColumns.includes("visit_date"));
});

test("does not mutate source data", () => {
  const data = { x: [1, 2, 3], group: ["A", "B", "A"] };
  const before = JSON.stringify(data);
  buildDatasetProfile(data, { stats });
  assert.equal(JSON.stringify(data), before);
});

test("rejects malformed input and missing descriptive functions", () => {
  assert.throws(() => buildDatasetProfile({}, { stats }), /no columns/);
  assert.throws(() => buildDatasetProfile({ a: [1], b: [1, 2] }, { stats }), /lengths differ/);
  assert.throws(() => buildDatasetProfile({ a: [1] }, {}), /rStats.js descriptive entry/);
  assert.throws(() => buildDatasetProfile({ a: [1] }, { stats, highMissingnessThreshold: 0 }), /highMissingnessThreshold/);
  assert.throws(() => buildDatasetProfile({ a: [1] }, { stats, measurementOverrides: { a: "not-a-scale" } }), /Invalid measurement override/);
  assert.throws(() => buildDatasetProfile({ a: [1] }, { stats, orderedLevels: { missing: ["x"] } }), /unknown column/);
  assert.throws(() => buildDatasetProfile({ a: [1] }, { stats, orderedLevels: { a: ["x", "x"] } }), /contain duplicates/);
  assert.throws(() => buildDatasetProfile({ a: [1] }, { stats, measurementOverrides: { missing: "ordinal" } }), /unknown column/);
  const emptyId = buildDatasetProfile({ patient_id: [null, null] }, { stats });
  assert.equal(emptyId.columns[0].inferredMeasurement, "unknown");
  assert.deepEqual(emptyId.dataQuality.possibleIdColumns, []);
});

test("keeps zero-row and all-missing columns unclassified without inventing levels or summaries", () => {
  const zeroRow = buildDatasetProfile({ empty_a: [], empty_b: [] }, { stats });
  assert.equal(zeroRow.rowCount, 0);
  assert.equal(zeroRow.columnCount, 2);
  for (const column of zeroRow.columns) {
    assert.equal(column.inferredMeasurement, "unknown");
    assert.equal(column.nValid, 0);
    assert.equal(column.nMissing, 0);
    assert.equal(column.nUnique, 0);
    assert.deepEqual(column.observedLevels, []);
    assert.equal(column.numericSummary, undefined);
  }

  const allMissing = buildDatasetProfile({
    all_missing_text: [null, "", undefined],
    all_missing_numeric: [NaN, NaN, NaN]
  }, { stats });
  assert.equal(allMissing.rowCount, 3);
  for (const column of allMissing.columns) {
    assert.equal(column.inferredMeasurement, "unknown");
    assert.equal(column.nValid, 0);
    assert.equal(column.nMissing, 3);
    assert.equal(column.nUnique, 0);
    assert.deepEqual(column.observedLevels, []);
    assert.equal(column.numericSummary, undefined);
  }
});

