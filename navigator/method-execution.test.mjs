import test from "node:test";
import assert from "node:assert/strict";
import { buildContingencyTable, executeBoschloo, executeCohenKappa, executeExactMcNemar, executeFisherExact, executeMcNemar, executePearsonChiSquare, prepareAgreementRatings } from "./method-execution.js";

test("delegates contingency statistics to rStats.js and normalizes category labels and missing values", () => {
  const data = {
    exposure: [1, 1, 2, 2, null, 2],
    response: ["yes", "no", "yes", "no", "", "yes"]
  };
  let call;
  const expected = { statistic: 2 / 3, parameter: 2, pValue: 0.7165313105737893 };
  const result = executePearsonChiSquare(data, "exposure", "response", (x, y, options) => {
    call = { x, y, options };
    return expected;
  });
  assert.deepEqual(call.x, ["1", "1", "2", "2", null, "2"]);
  assert.deepEqual(call.y, ["yes", "no", "yes", "no", null, "yes"]);
  assert.deepEqual(call.options, { correct: true });
  assert.equal(result.methodId, "pearson-chi-square-independence");
  assert.equal(result.result, expected);
  assert.deepEqual(data, {
    exposure: [1, 1, 2, 2, null, 2],
    response: ["yes", "no", "yes", "no", "", "yes"]
  });
});

test("rejects invalid columns and unavailable rStats.js exports before execution", () => {
  const chisqTest = () => ({});
  assert.throws(() => executePearsonChiSquare(null, "a", "b", chisqTest), /column-oriented dataset/);
  assert.throws(() => executePearsonChiSquare({ a: [1] }, "a", "a", chisqTest), /distinct categorical columns/);
  assert.throws(() => executePearsonChiSquare({ a: [1] }, "a", "b", chisqTest), /unavailable/);
  assert.throws(() => executePearsonChiSquare({ a: [1], b: [1, 2] }, "a", "b", chisqTest), /different row counts/);
  assert.throws(() => executePearsonChiSquare({ a: [1], b: [1] }, "a", "b", null), /chisqTest export/);
  assert.throws(() => executePearsonChiSquare({ a: [1], b: [1] }, "a", "b", () => null), /invalid result/);
});

test("builds a deterministic 2x2 table from complete pairs and delegates Fisher inference", () => {
  const data = {
    group: ["B", "A", "A", "B", "A", "B", "A"],
    outcome: ["yes", "yes", "no", "no", "", null, "no"]
  };
  const contingency = buildContingencyTable(data, "group", "outcome");
  assert.deepEqual(contingency.rowLevels, ["A", "B"]);
  assert.deepEqual(contingency.colLevels, ["no", "yes"]);
  assert.deepEqual(contingency.table, [[2, 1], [1, 1]]);
  assert.equal(contingency.completePairs, 5);

  let call;
  const expected = { pValue: 0.4857142857142857, estimate: 6.408319658199675, confInt: [0.2, 626] };
  const execution = executeFisherExact(data, "group", "outcome", (table, options) => {
    call = { table, options };
    return expected;
  });
  assert.deepEqual(call.table, [[2, 1], [1, 1]]);
  assert.deepEqual(call.options, { alternative: "two.sided", confInt: true, confLevel: 0.95 });
  assert.equal(execution.methodId, "fisher-exact-conditional-2x2");
  assert.equal(execution.completePairs, 5);
  assert.equal(execution.result, expected);
  assert.deepEqual(data.group, ["B", "A", "A", "B", "A", "B", "A"]);
});

test("rejects Fisher execution when either selected variable is not binary", () => {
  assert.throws(() => buildContingencyTable({
    group: ["A", "A", "B"], outcome: ["yes", "no", "maybe"]
  }, "group", "outcome"), /exactly two observed levels/);
  assert.throws(() => executeFisherExact({ group: ["A"], outcome: ["yes"] }, "group", "outcome", null), /fisherTest export/);
});

test("orders Boschloo rows and event column from explicit study roles", () => {
  const data = {
    exposure: ["A", "A", "A", "A", "A", "A", "A", "A", "A", "A",
      "B", "B", "B", "B", "B", "B", "B", "B", "B", "B"],
    response: ["yes", "yes", "yes", "no", "no", "no", "no", "no", "no", "no",
      "yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes", "no", "no"]
  };
  let call;
  const expected = { statistic: 0.034889, pValue: 0.020694732666015625, nuisanceParameter: 0.5 };
  const execution = executeBoschloo(data, "exposure", "response", "yes", "A", "less", (table, options) => {
    call = { table, options };
    return expected;
  });
  assert.deepEqual(call.table, [[3, 7], [8, 2]]);
  assert.deepEqual(call.options, { alternative: "less", tsmethod: "square" });
  assert.equal(execution.methodId, "boschloo-unconditional-two-proportions");
  assert.deepEqual(execution.rowLevels, ["A", "B"]);
  assert.deepEqual(execution.colLevels, ["yes", "no"]);
  assert.equal(execution.result, expected);
});

test("rejects Boschloo execution without a prespecified and observed role", () => {
  const data = { group: ["A", "A", "B", "B"], outcome: ["yes", "no", "yes", "no"] };
  const boschlooTest = () => ({ pValue: 1 });
  assert.throws(() => executeBoschloo(data, "group", "outcome", "yes", "A", "unknown", boschlooTest), /prespecified Boschloo alternative/);
  assert.throws(() => executeBoschloo(data, "group", "outcome", "maybe", "A", "less", boschlooTest), /event level is not an observed/);
  assert.throws(() => executeBoschloo(data, "group", "outcome", "yes", "C", "less", boschlooTest), /reference group is not an observed/);
});

test("validates paired category alignment and delegates McNemar inference", () => {
  const data = {
    before: ["no", "no", "yes", "yes", "no"],
    after: ["no", "yes", "no", "yes", null]
  };
  let call;
  const expected = { statistic: 0, parameter: 1, pValue: 1 };
  const execution = executeMcNemar(data, "before", "after", "yes", (before, after, options) => {
    call = { before, after, options };
    return expected;
  });
  assert.deepEqual(call.before, ["no", "no", "yes", "yes", "no"]);
  assert.deepEqual(call.after, ["no", "yes", "no", "yes", null]);
  assert.deepEqual(call.options, { correct: true });
  assert.deepEqual(execution.table, [[1, 1], [1, 1]]);
  assert.equal(execution.completePairs, 4);
  assert.equal(execution.discordantPairs, 2);
  assert.equal(execution.positiveLevel, "yes");
  assert.equal(execution.result, expected);
});

test("rejects McNemar execution for mismatched categories or unknown positive level", () => {
  const test = () => ({ pValue: 1 });
  assert.throws(() => executeMcNemar({
    before: ["no", "yes"], after: ["negative", "positive"]
  }, "before", "after", "yes", test), /same two observed category labels/);
  assert.throws(() => executeMcNemar({
    before: ["no", "yes"], after: ["no", "yes"]
  }, "before", "after", "maybe", test), /positive level is not observed/);
  assert.throws(() => executeMcNemar({
    before: ["no", "yes"], after: ["no", "yes"]
  }, "before", "after", "yes", null), /mcnemarTest export/);
});

test("delegates exact McNemar inference using only the two discordant cells", () => {
  const data = {
    before: ["no", "no", "yes", "yes"],
    after: ["no", "yes", "no", "yes"]
  };
  let call;
  const expected = { pValue: 0.5, estimate: 0.5, confInt: [0.067, 0.933] };
  const execution = executeExactMcNemar(data, "before", "after", "yes", (x, n, options) => {
    call = { x, n, options };
    return expected;
  });
  assert.equal(call.x, 1);
  assert.equal(call.n, 2);
  assert.deepEqual(call.options, { p: 0.5, alternative: "two.sided", confLevel: 0.95 });
  assert.equal(execution.b, 1);
  assert.equal(execution.c, 1);
  assert.equal(execution.discordantPairs, 2);
  assert.equal(execution.result, expected);
});

test("exact McNemar rejects zero discordant pairs and mismatched category labels", () => {
  const test = () => ({ pValue: 1 });
  assert.throws(() => executeExactMcNemar({
    before: ["no", "yes"], after: ["no", "yes"]
  }, "before", "after", "yes", test), /no discordant pairs/);
  assert.throws(() => executeExactMcNemar({
    before: ["no", "yes"], after: ["negative", "positive"]
  }, "before", "after", "yes", test), /same two observed category labels/);
});

test("prepares nominal paired ratings and delegates unweighted Cohen kappa", () => {
  const data = {
    raterA: ["low", "medium", "high", "low", "medium", "high"],
    raterB: ["low", "medium", "medium", "low", "high", "high"]
  };
  let call;
  const expected = { value: 0.5, statistic: 1.7320508075688772, pValue: 0.0832645166635504 };
  const execution = executeCohenKappa(data, "raterA", "raterB", "nominal", "unweighted", [], (ratings, options) => {
    call = { ratings, options };
    return expected;
  });
  assert.deepEqual(call.options, { weight: "unweighted" });
  assert.equal(execution.completePairs, 6);
  assert.equal(execution.observedAgreement, 4 / 6);
  assert.equal(execution.result, expected);
});

test("preserves confirmed ordinal order and delegates weighted Cohen kappa", () => {
  const data = {
    raterA: ["low", "medium", "high", "low", "medium", "high"],
    raterB: ["low", "medium", "medium", "low", "high", "high"]
  };
  const prepared = prepareAgreementRatings(data, "raterA", "raterB", "ordinal", ["low", "medium", "high"]);
  assert.deepEqual(prepared.ratings, [[1, 1], [2, 2], [3, 2], [1, 1], [2, 3], [3, 3]]);
  assert.deepEqual(prepared.levels, ["low", "medium", "high"]);
  let options;
  executeCohenKappa(data, "raterA", "raterB", "ordinal", "squared", ["low", "medium", "high"], (ratings, value) => {
    options = value;
    return { value: 0.8, statistic: 2, pValue: 0.04 };
  });
  assert.deepEqual(options, { weight: "squared" });
});

test("rejects Cohen kappa when category labels or ordinal order are invalid", () => {
  assert.throws(() => prepareAgreementRatings({
    a: ["low", "high"], b: ["no", "yes"]
  }, "a", "b", "nominal"), /same observed category labels/);
  assert.throws(() => prepareAgreementRatings({
    a: ["low", "medium", "high"], b: ["low", "medium", "high"]
  }, "a", "b", "ordinal", ["low", "high"]), /every observed category exactly once/);
  assert.throws(() => executeCohenKappa({
    a: ["low", "high"], b: ["low", "high"]
  }, "a", "b", "nominal", "equal", [], () => ({ value: 0.5 })), /Nominal ratings require unweighted/);
});

