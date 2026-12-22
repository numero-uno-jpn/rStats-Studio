import test from "node:test";
import * as rstatsTests from "@numero-uno-jpn/rstats/tests";
import { executeStudyPlanningMethod } from "./method-execution.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildContingencyTable, buildFleissRatingsMatrix, buildIndependentProportionsTable, prepareBinomDifferenceEquivalenceInputs, buildPairedCategoricalSquareTable, executeBoschloo, executeBowker, executeCohenKappa, executeCorrelation, executeExactMcNemar, executeFisherExact, executeFleissKappa, executeIndependentProportions, executeBinomDifferenceEquivalence, executeMcNemar, executePearsonChiSquare, executeStuartMaxwell, prepareAgreementRatings, prepareBlandAltmanPairs, executeBlandAltman, executeBlandAltmanRegression, prepareBlandAltmanRepeated, executeBlandAltmanRepeated, executeDiagnosticAccuracy, buildDiagnosticAccuracyTable, prepareCronbachAlphaItems, executeCronbachAlpha, prepareIccRatings, executeIcc, prepareRocInputs, executeRoc, preparePairedRocComparisonInputs, executePairedRocComparison, prepareUnpairedRocComparisonInputs, executeUnpairedRocComparison, prepareWelchInputs, executeWelch, prepareWelchOneWayInputs, executeWelchOneWay, prepareClassicalOneWayInputs, executeClassicalOneWay, prepareTamhaneT2Inputs, executeTamhaneT2, prepareTukeyInputs, executeTukey, prepareGamesHowellInputs, executeGamesHowell, prepareKruskalInputs, executeKruskalWallis, preparePairedMeanInputs, executePairedMeanDifference, prepareOneSampleTInputs, executeOneSampleTTest, executeTTOSTMeanEquivalence, executeBootTTOSTMeanEquivalence, prepareOneSampleBinomialInputs, executeOneSampleBinomialTest, executeOneSampleProportionChiSquare, executeOneSampleZTest, executeOneSampleWilcoxon, prepareWilcoxonRankSumInputs, executeWilcoxonRankSum, prepareWilcoxTOSTInputs, executeWilcoxTOST, prepareBrunnerMunzelInputs, executeBrunnerMunzel, preparePairedWilcoxonInputs, executePairedWilcoxon, prepareDunnAllPairsInputs, executeDunnAllPairs, prepareNemenyiAllPairsInputs, executeNemenyiAllPairs, prepareConoverAllPairsInputs, executeConoverAllPairs, prepareDscfAllPairsInputs, executeDscfAllPairs, prepareCochranQInputs, executeCochranQ, prepareFriedmanInputs, executeFriedman, prepareQuadeInputs, executeQuade, prepareFriedmanManyOneInputs, executeFriedmanNemenyiManyOne, prepareDunnettInputs, executeDunnett, prepareDunnManyOneInputs, executeDunnManyOne, prepareConoverManyOneInputs, executeConoverManyOne, prepareSteelManyOneInputs, executeSteelManyOne, executeLogTOSTRatioEquivalence, preparePoissonCountInputs, executePoissonCountRegression, prepareOrdinalClmInputs, executeOrdinalClmRegression, prepareMultinomialInputs, executeMultinomialRegression, prepareCoxphInputs, executeCoxphRegression, prepareKaplanMeierInputs, executeKaplanMeier } from "./method-execution.js";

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

test("aggregates independent binary outcomes and delegates k-group inference to propTest", () => {
  const data = {
    group: ["A", "A", "A", "A", "B", "B", "B", "B", "C", "C", "C", "C"],
    outcome: ["event", "event", "none", "none", "event", "none", "none", "none", "event", "event", "event", "none"]
  };
  let call;
  const expected = { estimate: [0.5, 0.25, 0.75], statistic: 2, statisticName: "X-squared", parameter: 2, pValue: 0.3678794411714423, warnings: ["Chi-squared approximation may be incorrect"] };
  const execution = executeIndependentProportions(data, "group", "outcome", "event",
    ["A", "B", "C"], ["event", "none"], undefined, table => {
      call = table;
      return expected;
    });
  assert.deepEqual(call, [[2, 2], [1, 3], [3, 1]]);
  assert.equal(execution.methodId, "independent-proportions-test");
  assert.deepEqual(execution.groupLevels, ["A", "B", "C"]);
  assert.deepEqual(execution.groupSummaries.map(x => [x.group, x.successes, x.failures, x.denominator]), [
    ["A", 2, 2, 4], ["B", 1, 3, 4], ["C", 3, 1, 4]
  ]);
  assert.equal(execution.completeRows, 12);
  assert.equal(execution.missingRows, 0);
  assert.equal(execution.result, expected);
});

test("orders a two-group risk difference by the user-selected first group and tracks missing outcomes", () => {
  const data = {
    group: ["A", "A", "A", "B", "B", "B", null],
    outcome: ["event", null, "none", "event", "event", "none", "event"]
  };
  const prepared = buildIndependentProportionsTable(data, "group", "outcome", "event",
    ["A", "B"], ["event", "none"], "B");
  assert.deepEqual(prepared.groupLevels, ["B", "A"]);
  assert.deepEqual(prepared.table, [[2, 1], [1, 1]]);
  assert.equal(prepared.groupSummaries[1].missingOutcome, 1);
  assert.equal(prepared.completeRows, 5);
  assert.equal(prepared.missingRows, 2);
  assert.equal(prepared.missingGroupRows, 1);
  assert.equal(prepared.missingOutcomeRows, 1);
});

test("prepares boolean group and outcome values as confirmed binary levels", () => {
  const data = {
    group: [false, false, true, true],
    outcome: [true, false, true, false]
  };
  const prepared = buildIndependentProportionsTable(
    data, "group", "outcome", "true", ["false", "true"], ["false", "true"], "false"
  );
  assert.deepEqual(prepared.groupLevels, ["false", "true"]);
  assert.deepEqual(prepared.table, [[1, 1], [1, 1]]);
  assert.equal(prepared.completeRows, 4);
  assert.equal(prepared.missingRows, 0);
});

test("rejects invalid independent proportions roles and missing propTest export", () => {
  const fn = table => ({ estimate: table.map(row => row[0] / (row[0] + row[1])), statistic: 0, pValue: 1 });
  assert.throws(() => buildIndependentProportionsTable(null, "g", "y", "event", ["A", "B"], ["event", "none"]), /column-oriented dataset/);
  assert.throws(() => buildIndependentProportionsTable({ g: ["A"], y: ["event"] }, "g", "g", "event", ["A", "B"], ["event", "none"]), /different columns/);
  assert.throws(() => buildIndependentProportionsTable({ g: ["A"], y: ["event"] }, "g", "y", "event", ["A"], ["event", "none"]), /At least two distinct observed groups/);
  assert.throws(() => buildIndependentProportionsTable({ g: ["A", "B"], y: ["event", "none"] }, "g", "y", "event", ["A", "B"], ["event"]), /exactly two observed levels/);
  assert.throws(() => buildIndependentProportionsTable({ g: ["A", "B"], y: ["event", "none"] }, "g", "y", "event", ["A", "B"], ["event", "none"]), /Choose the first group/);
  assert.throws(() => executeIndependentProportions({ g: ["A", "B"], y: ["event", "none"] }, "g", "y", "event", ["A", "B"], ["event", "none"], "A", null), /propTest export/);
  assert.throws(() => buildIndependentProportionsTable({ g: ["A", "B"], y: ["event", "none"] }, "g", "y", "event", ["A", "B"], ["event", "none", "other"], "A"), /exactly two observed levels/);
  assert.equal(typeof fn, "function");
});

test("builds a square paired categorical table and delegates Stuart-Maxwell and Bowker inference", () => {
  const categories = ["A", "B", "C"];
  const counts = [[20, 3, 2], [4, 15, 6], [1, 5, 30]];
  const baseline = [], followUp = [];
  for (let row = 0; row < counts.length; row++) {
    for (let column = 0; column < counts.length; column++) {
      for (let n = 0; n < counts[row][column]; n++) {
        baseline.push(categories[row]);
        followUp.push(categories[column]);
      }
    }
  }
  const data = { before: baseline, after: followUp };
  const prepared = buildPairedCategoricalSquareTable(data, "before", "after", categories, categories);
  assert.deepEqual(prepared.table, counts);
  assert.deepEqual(prepared.categories, categories);
  assert.equal(prepared.completePairs, 86);
  assert.equal(prepared.missingPairs, 0);
  const smResult = { statistic: 0.30534351145038163, parameter: 2, pValue: 0.8581 };
  let smTable;
  const sm = executeStuartMaxwell(data, "before", "after", categories, categories, table => {
    smTable = table;
    return smResult;
  });
  assert.deepEqual(smTable, counts);
  assert.equal(sm.methodId, "stuart-maxwell-marginal-homogeneity");
  assert.equal(sm.result, smResult);
  let bowkerTable;
  const bowkerResult = { statistic: 0.5670995670995671, parameter: 3, pValue: 0.9037 };
  const bowker = executeBowker(data, "before", "after", categories, categories, table => {
    bowkerTable = table;
    return bowkerResult;
  });
  assert.deepEqual(bowkerTable, counts);
  assert.equal(bowker.methodId, "bowker-symmetry-test");
  assert.equal(bowker.result, bowkerResult);
});

test("paired multi-category table excludes incomplete pairs and rejects unaligned category sets", () => {
  const prepared = buildPairedCategoricalSquareTable(
    { before: ["A", "B", null, "C"], after: ["B", "C", "A", "C"] },
    "before", "after", ["A", "B", "C"], ["A", "B", "C"]
  );
  assert.deepEqual(prepared.table, [[0, 1, 0], [0, 0, 1], [0, 0, 1]]);
  assert.equal(prepared.completePairs, 3);
  assert.equal(prepared.missingPairs, 1);
  assert.throws(() => buildPairedCategoricalSquareTable(
    { before: ["A", "B", "C"], after: ["A", "B", "D"] },
    "before", "after", ["A", "B", "C"], ["A", "B", "D"]
  ), /same observed category set/);
  assert.throws(() => buildPairedCategoricalSquareTable(
    { before: ["A", "B"], after: ["A", "B"] },
    "before", "after", ["A", "B"], ["A", "B"]
  ), /At least three distinct observed categories/);
});

test("maps nominal categories to numeric codes and delegates Fleiss kappa with exact=false", () => {
  const data = {
    r1: [1, 2, 3, 1, 2],
    r2: [1, 2, 3, 1, 3],
    r3: [2, 2, 2, 1, 3]
  };
  let receivedMatrix, receivedOptions;
  const expected = { value: 0.3918918918918918, statistic: 2.131738341670643, pValue: 0.03302836295166196, warnings: [] };
  const execution = executeFleissKappa(data, ["r1", "r2", "r3"],
    [[1, 2, 3], [1, 2, 3], [1, 2, 3]],
    (matrix, options) => {
      receivedMatrix = matrix;
      receivedOptions = options;
      return expected;
    });
  assert.deepEqual(receivedMatrix, [[0, 0, 1], [1, 1, 1], [2, 2, 1], [0, 0, 0], [1, 2, 2]]);
  assert.deepEqual(receivedOptions, { exact: false });
  assert.equal(execution.methodId, "fleiss-kappa-multiple-raters");
  assert.equal(execution.subjectCount, 5);
  assert.equal(execution.raterCount, 3);
  assert.equal(execution.categoryCount, 3);
  assert.equal(execution.result, expected);
});

test("rejects incomplete, unaligned, or undersized Fleiss ratings matrices", () => {
  assert.throws(() => buildFleissRatingsMatrix(
    { r1: [1, 2], r2: [1, 2], r3: [1, null] },
    ["r1", "r2", "r3"], [[1, 2], [1, 2], [1, 2]]
  ), /complete ratings/);
  assert.throws(() => buildFleissRatingsMatrix(
    { r1: [1, 2], r2: [1, 2], r3: [1, 2] },
    ["r1", "r2", "r3"], [[1, 2], [1, 2], [1, 3]]
  ), /same observed category set/);
  assert.throws(() => buildFleissRatingsMatrix(
    { r1: [1, 2], r2: [1, 2] },
    ["r1", "r2"], [[1, 2], [1, 2]]
  ), /At least three distinct rater columns/);
  assert.throws(() => buildFleissRatingsMatrix(
    { r1: [1], r2: [1], r3: [1] },
    ["r1", "r2", "r3"], [[1, 2], [1, 2], [1, 2]]
  ), /At least two subjects/);
  assert.throws(() => executeFleissKappa(
    { r1: [1, 2], r2: [1, 2], r3: [1, 2] },
    ["r1", "r2", "r3"], [[1, 2], [1, 2], [1, 2]], null
  ), /kappamFleiss export/);
});

test("delegates Pearson correlation to rStats.js and preserves complete-pair missingness", () => {
  const data = {
    x: [1, 2, 3, 4, 5, 6, null],
    y: [2, 1, 4, 3, 7, 8, 99]
  };
  let call;
  const expected = { estimate: 0.9014600868406593, statistic: 4.165113148435108, parameter: 4, pValue: 0.01408675480909387, confInt: [0.31, 0.99] };
  const execution = executeCorrelation(data, "x", "y", "continuous", "continuous", "linear", [], [], (x, y, options) => {
    call = { x, y, options };
    return expected;
  });
  assert.deepEqual(call.x.slice(0, 6), [1, 2, 3, 4, 5, 6]);
  assert.equal(Number.isNaN(call.x[6]), true);
  assert.equal(Number.isNaN(call.y[6]), false);
  assert.deepEqual(call.options, { method: "pearson", alternative: "two.sided", confLevel: 0.95 });
  assert.equal(execution.methodId, "pearson-correlation");
  assert.equal(execution.completePairs, 6);
  assert.equal(execution.totalRows, 7);
  assert.equal(execution.result, expected);
  assert.deepEqual(data.x, [1, 2, 3, 4, 5, 6, null]);
});

test("maps confirmed ordinal levels and delegates Spearman or Kendall without local inference", () => {
  const data = {
    severity: ["low", "medium", "high", "low", "high", null],
    function: ["poor", "fair", "good", "good", "fair", "poor"]
  };
  let call;
  const expected = { estimate: 0.5, statistic: 7, pValue: 0.23333333333333334 };
  const spearman = executeCorrelation(data, "severity", "function", "ordinal", "ordinal", "monotonic",
    ["low", "medium", "high"], ["poor", "fair", "good"], (x, y, options) => {
      call = { x, y, options };
      return expected;
    });
  assert.deepEqual(call.x.slice(0, 5), [1, 2, 3, 1, 3]);
  assert.deepEqual(call.y.slice(0, 5), [1, 2, 3, 3, 2]);
  assert.equal(Number.isNaN(call.x[5]), true);
  assert.deepEqual(call.options, { method: "spearman", alternative: "two.sided" });
  assert.equal(spearman.methodId, "spearman-rank-correlation");
  assert.equal(spearman.completePairs, 5);
  assert.deepEqual(spearman.orderedLevelsA, ["low", "medium", "high"]);

  const kendall = executeCorrelation({ x: [1, 2, 3], y: [3, 2, 1] }, "x", "y",
    "continuous", "continuous", "concordance", [], [], (_x, _y, options) => {
      call = options;
      return { estimate: -1, statistic: 0, pValue: 0.3333333333333333 };
    });
  assert.deepEqual(call, { method: "kendall", alternative: "two.sided" });
  assert.equal(kendall.methodId, "kendall-tau-correlation");
});

test("rejects invalid correlation roles, order, values, and unavailable exports", () => {
  const fn = () => ({ estimate: 0, pValue: 1 });
  assert.throws(() => executeCorrelation(null, "x", "y", "continuous", "continuous", "linear", [], [], fn), /column-oriented dataset/);
  assert.throws(() => executeCorrelation({ x: [1], y: [1] }, "x", "x", "continuous", "continuous", "linear", [], [], fn), /distinct correlation variables/);
  assert.throws(() => executeCorrelation({ x: [1], y: [1] }, "x", "y", "continuous", "continuous", "linear", [], [], null), /corTest export/);
  assert.throws(() => executeCorrelation({ x: ["low", "high"], y: [1, 2] }, "x", "y", "ordinal", "continuous", "monotonic", ["low"], [], fn), /validated order/);
  assert.throws(() => executeCorrelation({ x: ["low", "medium", "high"], y: [1, 2, 3] }, "x", "y", "ordinal", "continuous", "monotonic", ["low", "high"], [], fn), /do not match/);
  assert.throws(() => executeCorrelation({ x: ["low", "high"], y: [1, 2] }, "x", "y", "ordinal", "continuous", "monotonic", ["low", "high", "unused"], [], fn), /do not match/);
  assert.throws(() => executeCorrelation({ x: [1, 2], y: [2, 3] }, "x", "y", "ordinal", "continuous", "linear", [], [], fn), /requires two quantitative/);
  assert.throws(() => executeCorrelation({ x: [1], y: [2, 3] }, "x", "y", "continuous", "continuous", "linear", [], [], fn), /different row counts/);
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



test("prepares paired quantitative measurements without calculating Bland–Altman statistics", () => {
  const data = {
    methodA: [10, 12, null, 15, 18, ""],
    methodB: [10.2, 11.8, 13, 15.4, NaN, 17]
  };
  const prepared = prepareBlandAltmanPairs(data, "methodA", "methodB");
  assert.deepEqual(prepared.x.slice(0, 2), [10, 12]);
  assert.deepEqual(prepared.y.slice(0, 2), [10.2, 11.8]);
  assert.ok(Number.isNaN(prepared.x[2]));
  assert.ok(Number.isNaN(prepared.y[2]));
  assert.ok(Number.isNaN(prepared.x[4]));
  assert.ok(Number.isNaN(prepared.y[4]));
  assert.ok(Number.isNaN(prepared.x[5]));
  assert.ok(Number.isNaN(prepared.y[5]));
  assert.equal(prepared.completePairs, 3);
  assert.equal(prepared.missingPairs, 3);
  assert.equal(prepared.totalRows, 6);
  assert.deepEqual(data.methodA, [10, 12, null, 15, 18, ""]);
});

test("rejects invalid Bland–Altman measurement columns and non-finite values", () => {
  const valid = (x, y) => ({ methodA: x, methodB: y });
  assert.throws(() => prepareBlandAltmanPairs(null, "methodA", "methodB"), /column-oriented dataset/);
  assert.throws(() => prepareBlandAltmanPairs(valid([1], [2]), "methodA", "methodA"), /different columns/);
  assert.throws(() => prepareBlandAltmanPairs(valid([1], [2, 3]), "methodA", "methodB"), /different row counts/);
  assert.throws(() => prepareBlandAltmanPairs(valid(["1"], [2]), "methodA", "methodB"), /must be numeric/);
  assert.throws(() => prepareBlandAltmanPairs(valid([Infinity], [2]), "methodA", "methodB"), /must not contain infinite/);
});

test("delegates Bland–Altman inference and confidence intervals to rStats.js", () => {
  const data = { methodA: [10, 12, 14, null], methodB: [10.5, 11.5, 15, 13] };
  const expected = {
    n: 3,
    meanDiff: -0.3333333333333333,
    lowerLimit: -2.5,
    upperLimit: 1.8333333333333335,
    means: [10.25, 11.75, 14.5],
    diffs: [-0.5, 0.5, -1]
  };
  let call;
  const execution = executeBlandAltman(data, "methodA", "methodB", 1, 0.75, (x, y, options) => {
    call = { x, y, options };
    return expected;
  });
  assert.deepEqual(call.x.slice(0, 3), [10, 12, 14]);
  assert.deepEqual(call.y.slice(0, 3), [10.5, 11.5, 15]);
  assert.ok(Number.isNaN(call.x[3]));
  assert.ok(Number.isNaN(call.y[3]));
  assert.deepEqual(call.options, { two: 1.96, mode: 1, confLevel: 0.95, ciMethod: "exact" });
  assert.equal(execution.methodId, "bland-altman-method-agreement");
  assert.equal(execution.xColumn, "methodA");
  assert.equal(execution.yColumn, "methodB");
  assert.equal(execution.mode, 1);
  assert.equal(execution.acceptableDifference, 0.75);
  assert.equal(execution.completePairs, 3);
  assert.equal(execution.missingPairs, 1);
  assert.equal(execution.result, expected);
});

test("requires an explicit difference direction, positive margin, and valid public API result", () => {
  const data = { methodA: [1, 2], methodB: [1.1, 2.1] };
  const validResult = { n: 2, meanDiff: -0.1, lowerLimit: -0.3, upperLimit: 0.1, means: [1.05, 2.05], diffs: [-0.1, -0.1] };
  assert.throws(() => executeBlandAltman(data, "methodA", "methodB", 0, 1, () => validResult), /difference direction/);
  assert.throws(() => executeBlandAltman(data, "methodA", "methodB", 1, 0, () => validResult), /positive prespecified/);
  assert.throws(() => executeBlandAltman(data, "methodA", "methodB", 1, 1, null), /blandAltman export/);
  assert.throws(() => executeBlandAltman(data, "methodA", "methodB", 1, 1, () => ({ ...validResult, n: 1 })), /invalid result/);
});


test("prepares a complete respondent-by-item matrix in the user's selected item order", () => {
  const data = {
    itemA: [1, 2, 3, 4, 2],
    itemB: [2, 3, 3, 5, 2],
    itemC: [2, 3, 4, 4, 3]
  };
  const prepared = prepareCronbachAlphaItems(data, ["itemA", "itemB", "itemC"]);
  assert.deepEqual(prepared.matrix, [
    [1, 2, 2],
    [2, 3, 3],
    [3, 3, 4],
    [4, 5, 4],
    [2, 2, 3]
  ]);
  assert.deepEqual(prepared.itemColumns, ["itemA", "itemB", "itemC"]);
  assert.equal(prepared.subjectCount, 5);
  assert.equal(prepared.itemCount, 3);
  assert.deepEqual(data.itemA, [1, 2, 3, 4, 2]);
});

test("retains constant items for the public API warning instead of silently dropping them", () => {
  const prepared = prepareCronbachAlphaItems({
    itemA: [1, 2, 3],
    constantItem: [1, 1, 1]
  }, ["itemA", "constantItem"]);
  assert.deepEqual(prepared.matrix, [[1, 1], [2, 1], [3, 1]]);
});

test("rejects invalid, nonnumeric, nonfinite, or incomplete Cronbach item matrices", () => {
  assert.throws(() => prepareCronbachAlphaItems(null, ["itemA", "itemB"]), /column-oriented dataset/);
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1], itemB: [2] }, ["itemA"]), /at least two distinct item columns/i);
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1], itemB: [2] }, ["itemA", "itemA"]), /at least two distinct item columns/i);
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1], itemB: [2] }, ["itemA", "missing"]), /unavailable/);
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1, 2], itemB: [2] }, ["itemA", "itemB"]), /different row counts/);
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1], itemB: [2] }, ["itemA", "itemB"]), /at least two respondents/i);
  for (const missing of [null, undefined, "", "   ", NaN]) {
    assert.throws(() => prepareCronbachAlphaItems({ itemA: [1, missing], itemB: [2, 3] }, ["itemA", "itemB"]), /complete item scores/);
  }
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1, "2"], itemB: [2, 3] }, ["itemA", "itemB"]), /must be numeric/);
  assert.throws(() => prepareCronbachAlphaItems({ itemA: [1, Infinity], itemB: [2, 3] }, ["itemA", "itemB"]), /finite numbers/);
});

test("delegates Cronbach alpha and all item diagnostics to rStats.js without local calculations", () => {
  const data = {
    itemA: [1, 2, 3, 4, 2],
    itemB: [2, 3, 3, 5, 2],
    itemC: [2, 3, 4, 4, 3]
  };
  const expected = {
    rawAlpha: 0.935483870967742,
    stdAlpha: 0.94,
    G6: 0.91,
    averageR: 0.82,
    alphaDrop: [0.88, 0.90, 0.93],
    warnings: []
  };
  let received;
  const execution = executeCronbachAlpha(data, ["itemA", "itemB", "itemC"], matrix => {
    received = matrix;
    return expected;
  });
  assert.deepEqual(received, [
    [1, 2, 2],
    [2, 3, 3],
    [3, 3, 4],
    [4, 5, 4],
    [2, 2, 3]
  ]);
  assert.equal(execution.methodId, "cronbach-alpha-internal-consistency");
  assert.deepEqual(execution.itemColumns, ["itemA", "itemB", "itemC"]);
  assert.equal(execution.subjectCount, 5);
  assert.equal(execution.itemCount, 3);
  assert.equal(execution.result, expected);
});

test("validates the Cronbach alpha public result shape while allowing undefined single-item alpha-drop values", () => {
  const data = { itemA: [1, 2, 3], itemB: [2, 3, 4] };
  const result = {
    rawAlpha: 0.9, stdAlpha: 0.9, G6: 0.9, averageR: 0.8,
    alphaDrop: [NaN, NaN], warnings: ["An item warning"]
  };
  const execution = executeCronbachAlpha(data, ["itemA", "itemB"], () => result);
  assert.equal(execution.result, result);
  assert.throws(() => executeCronbachAlpha(data, ["itemA", "itemB"], () => ({ ...result, alphaDrop: [0.8] })), /invalid result/);
  assert.throws(() => executeCronbachAlpha(data, ["itemA", "itemB"], () => ({ ...result, warnings: "warning" })), /invalid result/);
  assert.throws(() => executeCronbachAlpha(data, ["itemA", "itemB"], null), /cronbachAlpha export/);
});


test("prepares a complete subject-by-rater ICC matrix in the user's selected column order", () => {
  const data = {
    raterA: [9, 6, 8, 7, 10, 6],
    raterB: [2, 1, 4, 1, 5, 2],
    raterC: [5, 3, 6, 2, 6, 4],
    raterD: [8, 2, 8, 6, 9, 7]
  };
  const prepared = prepareIccRatings(data, ["raterA", "raterB", "raterC", "raterD"]);
  assert.deepEqual(prepared.matrix, [
    [9, 2, 5, 8],
    [6, 1, 3, 2],
    [8, 4, 6, 8],
    [7, 1, 2, 6],
    [10, 5, 6, 9],
    [6, 2, 4, 7]
  ]);
  assert.deepEqual(prepared.ratingColumns, ["raterA", "raterB", "raterC", "raterD"]);
  assert.equal(prepared.subjectCount, 6);
  assert.equal(prepared.raterCount, 4);
});

test("rejects incomplete, nonnumeric, nonfinite, or unbalanced ICC rating matrices", () => {
  assert.throws(() => prepareIccRatings(null, ["raterA", "raterB"]), /column-oriented dataset/);
  assert.throws(() => prepareIccRatings({ raterA: [1], raterB: [2] }, ["raterA"]), /at least two distinct rating columns/i);
  assert.throws(() => prepareIccRatings({ raterA: [1], raterB: [2] }, ["raterA", "raterA"]), /at least two distinct rating columns/i);
  assert.throws(() => prepareIccRatings({ raterA: [1], raterB: [2] }, ["raterA", "missing"]), /unavailable/);
  assert.throws(() => prepareIccRatings({ raterA: [1, 2], raterB: [2] }, ["raterA", "raterB"]), /different row counts/);
  assert.throws(() => prepareIccRatings({ raterA: [1], raterB: [2] }, ["raterA", "raterB"]), /at least two subjects/i);
  for (const missing of [null, undefined, "", "   ", NaN]) {
    assert.throws(() => prepareIccRatings({ raterA: [1, missing], raterB: [2, 3] }, ["raterA", "raterB"]), /complete rating matrix/);
  }
  assert.throws(() => prepareIccRatings({ raterA: [1, "2"], raterB: [2, 3] }, ["raterA", "raterB"]), /must be numeric/);
  assert.throws(() => prepareIccRatings({ raterA: [1, Infinity], raterB: [2, 3] }, ["raterA", "raterB"]), /finite numbers/);
});

test("maps all supported ICC model forms and single/average units to the lowercase icc API", () => {
  const data = {
    raterA: [9, 6, 8, 7, 10, 6],
    raterB: [2, 1, 4, 1, 5, 2],
    raterC: [5, 3, 6, 2, 6, 4],
    raterD: [8, 2, 8, 6, 9, 7]
  };
  const expected = { value: 0.3, Fvalue: 5, df1: 5, df2: 15, pValue: 0.01, lbound: 0.02, ubound: 0.76, warnings: [] };
  const cases = [
    ["oneway-random-agreement", "single", { model: "oneway", type: "agreement", unit: "single", r0: 0, confLevel: 0.95 }, "ICC(1,1)"],
    ["oneway-random-agreement", "average", { model: "oneway", type: "agreement", unit: "average", r0: 0, confLevel: 0.95 }, "ICC(1,k)"],
    ["twoway-random-agreement", "single", { model: "twoway", type: "agreement", unit: "single", r0: 0, confLevel: 0.95 }, "ICC(2,1)"],
    ["twoway-random-agreement", "average", { model: "twoway", type: "agreement", unit: "average", r0: 0, confLevel: 0.95 }, "ICC(2,k)"],
    ["twoway-mixed-consistency", "single", { model: "twoway", type: "consistency", unit: "single", r0: 0, confLevel: 0.95 }, "ICC(3,1)"],
    ["twoway-mixed-consistency", "average", { model: "twoway", type: "consistency", unit: "average", r0: 0, confLevel: 0.95 }, "ICC(3,k)"]
  ];
  for (const [modelForm, unit, expectedOptions, expectedLabel] of cases) {
    let received;
    const execution = executeIcc(data, ["raterA", "raterB", "raterC", "raterD"], { modelForm, unit, confLevel: 0.95 }, (matrix, options) => {
      received = { matrix, options };
      return expected;
    });
    assert.deepEqual(received.options, expectedOptions);
    assert.equal(execution.iccLabel, expectedLabel);
    assert.equal(execution.result, expected);
    assert.equal(execution.raterCount, 4);
    assert.equal(execution.subjectCount, 6);
  }
});

test("rejects unsupported ICC forms, unresolved units/confidence levels, and malformed public results", () => {
  const data = { raterA: [1, 2, 3], raterB: [2, 3, 4] };
  const valid = { modelForm: "twoway-random-agreement", unit: "single", confLevel: 0.95 };
  const result = { value: 0.3, Fvalue: Infinity, df1: 2, df2: 2, pValue: 0, lbound: 0.01, ubound: 0.8, warnings: [] };
  assert.equal(executeIcc(data, ["raterA", "raterB"], valid, () => result).result, result);
  assert.throws(() => executeIcc(data, ["raterA", "raterB"], { ...valid, modelForm: "unsupported" }, () => result), /model form is not supported/);
  assert.throws(() => executeIcc(data, ["raterA", "raterB"], { ...valid, unit: "unsure" }, () => result), /unit must be single or average/);
  assert.throws(() => executeIcc(data, ["raterA", "raterB"], { ...valid, confLevel: "unsure" }, () => result), /confidence level must be/);
  assert.throws(() => executeIcc(data, ["raterA", "raterB"], valid, () => ({ ...result, warnings: "warning" })), /invalid result/);
  assert.throws(() => executeIcc(data, ["raterA", "raterB"], valid, null), /icc export/);
});


test("regression Bland–Altman delegates mode and 1.96 multiplier with explicit complete-pair accounting", () => {
  const data = {
    x: [10, 12, 14, 16],
    y: [11, 12, 15, null]
  };
  const mockResult = {
    bias: { intercept: 1.2, slope: -0.05 },
    absResidual: { intercept: 0.1, slope: 0.06 },
    sd: { intercept: 0.1, slope: 0.06 },
    lower: { intercept: -1, slope: -1.8 },
    upper: { intercept: 2, slope: 2.1 },
    means: [10.5, 12, 14.5],
    diffs: [-1, 0, -1],
    fitted: [0.675, 0.6, 0.475],
    lowerLimit: [-1.2, -1.3, -1.4],
    upperLimit: [2.1, 2.2, 2.3],
    n: 3,
    two: 1.96,
    mode: 1,
    warnings: []
  };
  let received;
  const execution = executeBlandAltmanRegression(data, "x", "y", 1, 2, (x, y, options) => {
    received = { x, y, options };
    return mockResult;
  });
  assert.deepEqual(received.x.slice(0, 3), [10, 12, 14]);
  assert.ok(Number.isNaN(received.x[3]));
  assert.deepEqual(received.y.slice(0, 3), [11, 12, 15]);
  assert.ok(Number.isNaN(received.y[3]));
  assert.deepEqual(received.options, { two: 1.96, mode: 1 });
  assert.equal(execution.methodId, "bland-altman-regression-agreement");
  assert.equal(execution.completePairs, 3);
  assert.equal(execution.missingPairs, 1);
  assert.equal(execution.acceptableDifference, 2);
  assert.equal(execution.two, 1.96);
  assert.equal(execution.result, mockResult);
});

test("regression Bland–Altman supports reversed difference direction and validates inputs/results", () => {
  const data = { x: [1, 2, 3], y: [2, 4, 6] };
  const result = {
    bias: { intercept: 0, slope: 1 },
    absResidual: { intercept: 0, slope: 0 },
    sd: { intercept: 0, slope: 0 },
    lower: { intercept: 0, slope: 0 },
    upper: { intercept: 0, slope: 0 },
    means: [1.5, 3, 4.5],
    diffs: [-1, -2, -3],
    fitted: [-1, -2, -3],
    lowerLimit: [-1, -2, -3],
    upperLimit: [-1, -2, -3],
    n: 3,
    two: 1.96,
    mode: 2,
    warnings: []
  };
  let received;
  const execution = executeBlandAltmanRegression(data, "x", "y", 2, 1.5, (x, y, options) => {
    received = { x, y, options };
    return result;
  });
  assert.deepEqual(received.options, { two: 1.96, mode: 2 });
  assert.equal(execution.mode, 2);
  assert.throws(() => executeBlandAltmanRegression(data, "x", "y", 3, 1.5, () => result), /difference direction/);
  assert.throws(() => executeBlandAltmanRegression(data, "x", "y", 1, 0, () => result), /positive prespecified/);
  assert.throws(() => executeBlandAltmanRegression(data, "x", "y", 1, 1.5, null), /blandAltmanRegression export/);
  assert.throws(() => executeBlandAltmanRegression(data, "x", "y", 1, 1.5, () => ({ ...result, upperLimit: [] })), /invalid result/);
});


test("repeated Bland–Altman varying branch preserves paired occasions and delegates ANOVA limits", () => {
  const data = {
    x: [1, 2, 3, 4, 5, 6],
    y: [1.1, 2.2, 3.1, 4.3, null, 6.2],
    subject: ["a", "a", "b", "b", "c", "c"]
  };
  const prepared = prepareBlandAltmanRepeated(data, "x", "y", "subject", "varying");
  assert.equal(prepared.completePairs, 5);
  assert.equal(prepared.missingPairs, 1);
  assert.equal(prepared.subjectCount, 3);
  assert.equal(prepared.repeatedSubjects, 2);
  assert.equal(prepared.unbalanced, true);
  assert.ok(Number.isNaN(prepared.x[4]));
  assert.ok(Number.isNaN(prepared.y[4]));
  const mockResult = {
    trueValue: "varying", method: "anova", subjects: 3, n: 5,
    meanDiff: -0.12, sd: 0.2, lowerLimit: -0.512, upperLimit: 0.272,
    components: { between: 0.01, within: 0.03 },
    lowerLimitConfInt: null, upperLimitConfInt: null,
    two: 1.96, confLevel: 0.95, warnings: []
  };
  let received;
  const execution = executeBlandAltmanRepeated(data, "x", "y", "subject", null, {
    trueValue: "varying", method: "anova", mode: 1, acceptableDifference: 1
  }, (x, y, subject, options) => {
    received = { x, y, subject, options };
    return mockResult;
  });
  assert.equal(received.x.length, 6);
  assert.equal(received.y.length, 6);
  assert.deepEqual(received.subject, ["a", "a", "b", "b", "c", "c"]);
  assert.deepEqual(received.options, {
    trueValue: "varying", two: 1.96, mode: 1, method: "anova", confLevel: 0.95
  });
  assert.equal(execution.methodId, "bland-altman-repeated-measurements");
  assert.equal(execution.completePairs, 5);
  assert.equal(execution.missingPairs, 1);
  assert.equal(execution.result, mockResult);
});

test("repeated Bland–Altman varying Zou branch delegates confidence level and validates intervals", () => {
  const data = { x: [1, 2, 3, 4], y: [1.2, 2.1, 3.4, 4.2], subject: ["a", "a", "b", "b"] };
  const result = {
    trueValue: "varying", method: "zou", subjects: 2, n: 4,
    meanDiff: -0.225, sd: 0.2, lowerLimit: -0.617, upperLimit: 0.167,
    components: { between: 0.01, within: 0.03 },
    lowerLimitConfInt: [-0.8, -0.4], upperLimitConfInt: [0.0, 0.3],
    two: 1.96, confLevel: 0.9, warnings: []
  };
  let received;
  executeBlandAltmanRepeated(data, "x", "y", "subject", null, {
    trueValue: "varying", method: "zou", mode: 2, confLevel: 0.9, acceptableDifference: 0.5
  }, (x, y, subject, options) => {
    received = options;
    return result;
  });
  assert.deepEqual(received, {
    trueValue: "varying", two: 1.96, mode: 2, method: "zou", confLevel: 0.9
  });
  assert.throws(() => executeBlandAltmanRepeated(data, "x", "y", "subject", null, {
    trueValue: "varying", method: "zou", mode: 2, confLevel: 0.8, acceptableDifference: 0.5
  }, () => result), /confidence level/);
});

test("repeated Bland–Altman constant branch prepares separate unpaired replicate sets and y-subject IDs", () => {
  const data = {
    x: [10, 12, 11, 13, 14, null, 15],
    y: [10.5, 11.5, null, 12.8, 13.9, 14.4, null],
    x_subject: ["a", "a", "b", "b", "c", "c", "c"],
    y_subject: ["a", "a", "b", "b", "c", "c", "c"]
  };
  const prepared = prepareBlandAltmanRepeated(data, "x", "y", "x_subject", "constant", "y_subject");
  assert.deepEqual(prepared.x, [10, 12, 11, 13, 14, 15]);
  assert.deepEqual(prepared.y, [10.5, 11.5, 12.8, 13.9, 14.4]);
  assert.deepEqual(prepared.subject, ["a", "a", "b", "b", "c", "c"]);
  assert.deepEqual(prepared.ySubject, ["a", "a", "b", "c", "c"]);
  assert.equal(prepared.xCount, 6);
  assert.equal(prepared.yCount, 5);
  assert.equal(prepared.subjectCount, 3);
  const result = {
    trueValue: "constant", method: "zou", subjects: 3, n: [6, 5],
    meanDiff: -0.2, sd: 0.3, lowerLimit: -0.788, upperLimit: 0.388,
    components: { meanDiffs: 0.02, withinX: 0.03, withinY: 0.04 },
    lowerLimitConfInt: [-1.0, -0.5], upperLimitConfInt: [0.1, 0.7],
    two: 1.96, confLevel: 0.95, warnings: []
  };
  let received;
  const execution = executeBlandAltmanRepeated(data, "x", "y", "x_subject", "y_subject", {
    trueValue: "constant", mode: 1, confLevel: 0.95, acceptableDifference: 1
  }, (x, y, subject, options) => {
    received = { x, y, subject, options };
    return result;
  });
  assert.equal(received.x.length, 6);
  assert.equal(received.y.length, 5);
  assert.equal(received.subject.length, 6);
  assert.equal(received.options.ySubject.length, 5);
  assert.equal(received.options.method, "zou");
  assert.equal(execution.method, "zou");
  assert.equal(execution.result, result);
});

test("repeated Bland–Altman rejects ungrouped, non-repeated, or unmatched subject data", () => {
  assert.throws(() => prepareBlandAltmanRepeated({
    x: [1, 2, 3], y: [1, 2, 3], subject: ["a", "b", "c"]
  }, "x", "y", "subject", "varying"), /repeated paired measurements/);
  assert.throws(() => prepareBlandAltmanRepeated({
    x: [1, 2], y: [1, 2], subject: ["a", "b"]
  }, "x", "y", "subject", "constant"), /repeated measurements/);
  assert.throws(() => prepareBlandAltmanRepeated({
    x: [1, 2, 3, 4], y: [1, 2, 3, 4],
    x_subject: ["a", "a", "b", "b"], y_subject: ["c", "c", "d", "d"]
  }, "x", "y", "x_subject", "constant", "y_subject"), /two subjects/);
  assert.throws(() => prepareBlandAltmanRepeated({
    x: [1, 2], y: [1, 2], subject: [null, "a"]
  }, "x", "y", "subject", "varying"), /subject IDs must be present/);
});


function mockDiagnosticMeasure(estimate, lower = 0, upper = 1) {
  return { estimate, confInt: [lower, upper] };
}

function mockDiagnosticResult(method = "exact", confLevel = 0.95, prevalenceAdjusted = false) {
  return {
    sensitivity: mockDiagnosticMeasure(0.9, 0.87, 0.93),
    specificity: mockDiagnosticMeasure(0.8, 0.76, 0.84),
    ppv: mockDiagnosticMeasure(0.7, 0.65, 0.75),
    npv: mockDiagnosticMeasure(0.95, 0.92, 0.98),
    lrPos: mockDiagnosticMeasure(4.5, 3.5, 5.5),
    lrNeg: mockDiagnosticMeasure(0.125, 0.1, 0.15),
    accuracy: mockDiagnosticMeasure(0.82, 0.79, 0.85),
    diagnosticOR: mockDiagnosticMeasure(36, 20, 50),
    prevalence: mockDiagnosticMeasure(0.5, 0.45, 0.55),
    apparentPrevalence: mockDiagnosticMeasure(0.55, 0.5, 0.6),
    youden: mockDiagnosticMeasure(0.7, 0.6, 0.8),
    nnd: mockDiagnosticMeasure(1.43, 1.25, 1.67),
    ...(prevalenceAdjusted ? { ppvAtPrevalence: 0.33, npvAtPrevalence: 0.99 } : {}),
    method, confLevel, warnings: []
  };
}

test("builds the diagnostic 2×2 table in index-test rows and reference-standard columns", () => {
  const data = {
    index_test: ["positive", "positive", "negative", "negative", "positive", null],
    reference: ["disease", "no-disease", "disease", "no-disease", "disease", "disease"]
  };
  const prepared = buildDiagnosticAccuracyTable(data, "index_test", "reference", "positive", "disease",
    "exclude-complete-pairs-prespecified");
  assert.deepEqual(prepared.table, [[2, 1], [1, 1]]);
  assert.deepEqual(prepared.rowTotals, [3, 2]);
  assert.deepEqual(prepared.columnTotals, [3, 2]);
  assert.equal(prepared.completePairs, 5);
  assert.equal(prepared.missingPairs, 1);
  assert.equal(prepared.missingIndexTest, 1);
  assert.equal(prepared.missingReferenceStandard, 0);
  assert.equal(prepared.zeroCellCount, 0);
});

test("delegates diagnostic estimates and intervals to rStats.js and suppresses case-control sample PPV/NPV", () => {
  const data = {
    index_test: ["positive", "positive", "negative", "negative", "positive", null],
    reference: ["disease", "no-disease", "disease", "no-disease", "disease", "disease"]
  };
  let call;
  const expected = mockDiagnosticResult();
  const execution = executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease", {
    independentSubjectsConfirmed: "independent-one-row-per-subject",
    referenceStandardVerification: "all-participants-same-reference",
    referenceStandardDescription: "Histopathology review",
    samplingFramework: "case-control-or-enriched",
    missingHandling: "exclude-complete-pairs-prespecified",
    intervalMethod: "unsure",
    confLevel: 0.95
  }, (table, options) => {
    call = { table, options };
    return expected;
  });
  assert.deepEqual(call.table, [[2, 1], [1, 1]]);
  assert.deepEqual(call.options, { method: "exact", confLevel: 0.95 });
  assert.equal(execution.predictiveValueMode, "suppressed");
  assert.equal(execution.result, expected);
});

test("passes external target prevalence to diagnosticTests and exposes target predictive-value mode", () => {
  const data = { index_test: ["positive", "positive", "negative", "negative"], reference: ["disease", "no", "disease", "no"] };
  let call;
  const expected = mockDiagnosticResult("wilson", 0.9, true);
  const execution = executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease", {
    independentSubjectsConfirmed: "independent-one-row-per-subject",
    referenceStandardVerification: "all-participants-same-reference",
    referenceStandardDescription: "Pathology",
    samplingFramework: "case-control-or-enriched",
    targetPrevalence: 0.1,
    intervalMethod: "wilson",
    confLevel: 0.9
  }, (table, options) => {
    call = { table, options };
    return expected;
  });
  assert.deepEqual(call.options, { method: "wilson", confLevel: 0.9, prevalence: 0.1 });
  assert.equal(execution.predictiveValueMode, "target-prevalence");
  assert.equal(execution.targetPrevalence, 0.1);
});

test("accepts non-finite diagnostic measures from zero-cell tables without applying a continuity correction", () => {
  const data = { index_test: ["positive", "positive", "negative", "negative"], reference: ["disease", "disease", "disease", "no"] };
  const expected = mockDiagnosticResult();
  expected.lrPos = { estimate: Infinity, confInt: [Infinity, NaN] };
  expected.diagnosticOR = { estimate: Infinity, confInt: [Infinity, NaN] };
  const execution = executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease", {
    independentSubjectsConfirmed: "independent-one-row-per-subject",
    referenceStandardVerification: "all-participants-same-reference",
    referenceStandardDescription: "Pathology",
    samplingFramework: "representative-or-consecutive",
    intervalMethod: "exact",
    confLevel: 0.95
  }, () => expected);
  assert.equal(execution.zeroCellCount, 1);
  assert.equal(execution.result.lrPos.estimate, Infinity);
  assert.equal(Number.isNaN(execution.result.lrPos.confInt[1]), true);
});

test("rejects unresolved diagnostic design, missingness, margins, levels, and prevalence", () => {
  const data = { index_test: ["positive", "positive", "negative", "negative"], reference: ["disease", "no", "disease", "no"] };
  const valid = {
    independentSubjectsConfirmed: "independent-one-row-per-subject",
    referenceStandardVerification: "all-participants-same-reference",
    referenceStandardDescription: "Pathology",
    samplingFramework: "representative-or-consecutive",
    intervalMethod: "exact",
    confLevel: 0.95
  };
  const fn = () => mockDiagnosticResult();
  assert.throws(() => executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease",
    { ...valid, independentSubjectsConfirmed: "repeated-or-clustered" }, fn), /one independent subject/);
  assert.throws(() => executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease",
    { ...valid, referenceStandardVerification: "partial-or-differential" }, fn), /same reference standard/);
  assert.throws(() => executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease",
    { ...valid, referenceStandardDescription: "" }, fn), /Describe the reference standard/);
  assert.throws(() => executeDiagnosticAccuracy({ index_test: ["positive", "negative", "positive"], reference: ["disease", "no", null] },
    "index_test", "reference", "positive", "disease", valid, fn), /prespecified complete-pair exclusion/);
  assert.throws(() => executeDiagnosticAccuracy(data, "index_test", "reference", "positive", "disease",
    { ...valid, targetPrevalence: 1 }, fn), /strictly between 0 and 1/);
  assert.throws(() => buildDiagnosticAccuracyTable(data, "index_test", "index_test", "positive", "positive", null), /different columns/);
  assert.throws(() => buildDiagnosticAccuracyTable({
    index_test: ["positive", "negative", "indeterminate"], reference: ["disease", "no", "disease"]
  }, "index_test", "reference", "positive", "disease"), /exactly two observed levels/);
  assert.throws(() => buildDiagnosticAccuracyTable({
    index_test: ["positive", "positive", "negative"], reference: ["disease", "no", null]
  }, "index_test", "reference", "positive", "disease", "exclude-complete-pairs-prespecified"), /Both positive and negative/);
});


test("diagnostic table treats numeric NaN as missing and supports boolean category values", () => {
  const numericMissing = buildDiagnosticAccuracyTable({
    index_test: ["positive", "negative", "positive"],
    reference: ["disease", "no-disease", NaN]
  }, "index_test", "reference", "positive", "disease", "exclude-complete-pairs-prespecified");
  assert.deepEqual(numericMissing.table, [[1, 0], [0, 1]]);
  assert.equal(numericMissing.missingPairs, 1);
  assert.equal(numericMissing.missingReferenceStandard, 1);
  const boolean = buildDiagnosticAccuracyTable({
    index_test: [true, true, false, false],
    reference: [true, false, true, false]
  }, "index_test", "reference", true, true);
  assert.deepEqual(boolean.table, [[1, 1], [1, 1]]);
});


test("prepares a ROC dataset with explicit case/control levels and marker direction", () => {
  const prepared = prepareRocInputs({
    status: ["case", "control", "case", "control", "case", "control"],
    marker: [8, 1, 7, 2, 9, 3]
  }, "status", "marker", "control", "case", "<", "no-missing-values");
  assert.deepEqual(prepared.response, ["case", "control", "case", "control", "case", "control"]);
  assert.deepEqual(prepared.predictor, [8, 1, 7, 2, 9, 3]);
  assert.equal(prepared.controls, 3);
  assert.equal(prepared.cases, 3);
  assert.equal(prepared.direction, "<");
});

test("requires explicit ROC roles, levels, direction, missing policy, and valid class counts", () => {
  const data = { status: ["case", "control", "case", "control"], marker: [4, 1, 3, 2] };
  assert.throws(() => prepareRocInputs(data, "status", "status", "control", "case", "<", "no-missing-values"), /different columns/);
  assert.throws(() => prepareRocInputs(data, "status", "marker", "control", "case", "auto", "no-missing-values"), /direction/);
  assert.throws(() => prepareRocInputs(data, "status", "marker", "control", "case", "<", undefined), /prespecified complete-case/);
  assert.throws(() => prepareRocInputs(data, "status", "marker", "control", "other", "<", "no-missing-values"), /match the confirmed/);
  assert.throws(() => prepareRocInputs({ status: ["case", "control", "case"], marker: [4, 1, 3] }, "status", "marker", "control", "case", "<", "no-missing-values"), /At least two/);
});

test("requires prespecified complete-case handling and rejects infinite marker values", () => {
  const data = { status: ["case", "control", "case", "control", "case", "control"], marker: [4, 1, null, 2, 5, 3] };
  assert.throws(() => prepareRocInputs(data, "status", "marker", "control", "case", "<", "no-missing-values"), /prespecified complete-case/);
  const prepared = prepareRocInputs(data, "status", "marker", "control", "case", "<", "exclude-complete-pairs-prespecified");
  assert.equal(prepared.missingRows, 1);
  assert.equal(prepared.completeRows, 5);
  assert.throws(() => prepareRocInputs({ status: ["case", "control", "case", "control", "case", "control"], marker: [4, 1, Infinity, 2, 5, 3] }, "status", "marker", "control", "case", "<", "no-missing-values"), /finite numeric/);
});

test("delegates ROC curve, AUC, and DeLong interval to the pinned public API", () => {
  let rocCall, aucCall, ciCall;
  const curve = { thresholds: [-Infinity, 2, Infinity], sensitivities: [1, 1, 0], specificities: [0, 1 / 3, 1], auc: 0.9 };
  const area = { auc: 0.9, partialAuc: null, warnings: [] };
  const interval = { estimate: 0.9, confInt: [0.65, 1], method: "delong", warnings: [] };
  const result = executeRoc(
    { status: ["control", "case", "control", "case"], marker: [1, 4, 2, 5] },
    "status", "marker", "control", "case", "<", "no-missing-values",
    (...args) => { rocCall = args; return curve; },
    value => { aucCall = value; return area; },
    (...args) => { ciCall = args; return interval; },
    0.95
  );
  assert.deepEqual(rocCall[0], ["control", "case", "control", "case"]);
  assert.deepEqual(rocCall[2], { levels: ["control", "case"], direction: "<", naRm: false });
  assert.equal(aucCall, curve);
  assert.deepEqual(ciCall, [curve, { method: "delong", confLevel: 0.95 }]);
  assert.equal(result.methodId, "roc-auc-continuous-marker");
  assert.equal(result.auc, area);
  assert.equal(result.interval, interval);
});

test("rejects unavailable ROC exports and malformed rStats.js results", () => {
  const data = { status: ["control", "case", "control", "case"], marker: [1, 4, 2, 5] };
  assert.throws(() => executeRoc(data, "status", "marker", "control", "case", "<", "no-missing-values", null, () => ({}), () => ({})), /exports are required/);
  assert.throws(() => executeRoc(data, "status", "marker", "control", "case", "<", "no-missing-values", () => ({}), () => ({}), () => ({})), /invalid curve/);
});


test("prepares paired ROC comparisons on shared complete subjects with explicit directions",()=>{
 const prepared=preparePairedRocComparisonInputs(
  {status:["control","case","control","case","control","case"],m1:[1.1,4.1,2.1,5.1,3.1,6.1],m2:[1.5,3.9,2.4,4.8,3.5,5.9]},
  "status","m1","m2","control","case","<","<","no-missing-values"
 );
 assert.equal(prepared.completeRows,6);assert.equal(prepared.controls,3);assert.equal(prepared.cases,3);
 assert.deepEqual(prepared.predictor1,[1.1,4.1,2.1,5.1,3.1,6.1]);
 assert.deepEqual(prepared.predictor2,[1.5,3.9,2.4,4.8,3.5,5.9]);
});

test("paired ROC comparison requires distinct roles, explicit class orientation, and a common direction",()=>{
 const data={status:["control","case","control","case","control","case"],m1:[1,4,2,5,3,6],m2:[1,4,2,5,3,6]};
 assert.throws(()=>preparePairedRocComparisonInputs(data,"status","m1","m1","control","case","<","<","no-missing-values"),/different columns/);
 assert.throws(()=>preparePairedRocComparisonInputs(data,"status","m1","m2","control","case","<",">","no-missing-values"),/same prespecified marker direction/);
 assert.throws(()=>preparePairedRocComparisonInputs(data,"status","m1","m2","control","case","auto","auto","no-missing-values"),/direction/);
 assert.throws(()=>preparePairedRocComparisonInputs(data,"status","m1","m2","control","case","<","<",undefined),/prespecified complete-pair/);
 assert.throws(()=>preparePairedRocComparisonInputs({...data,status:["control","case","other","case","control","case"]},"status","m1","m2","control","case","<","<","no-missing-values"),/confirmed control\/case/);
});

test("paired ROC comparison excludes only prespecified incomplete pairs and enforces DeLong class counts",()=>{
 const data={status:["control","case","control","case","control","case"],m1:[1,4,2,5,null,6],m2:[1,4,2,5,3,6]};
 assert.throws(()=>preparePairedRocComparisonInputs(data,"status","m1","m2","control","case","<","<","no-missing-values"),/prespecified complete-pair/);
 const prepared=preparePairedRocComparisonInputs(data,"status","m1","m2","control","case","<","<","exclude-complete-pairs-prespecified");
 assert.equal(prepared.missingRows,1);assert.equal(prepared.completeRows,5);
 assert.throws(()=>preparePairedRocComparisonInputs({status:["control","case","control","case"],m1:[1,4,2,null],m2:[1,4,2,5]},"status","m1","m2","control","case","<","<","exclude-complete-pairs-prespecified"),/At least two complete controls/);
});

test("delegates paired ROC curves and DeLong comparison to rStats.js",()=>{
 let rocCalls=0,comparisonArgs;
 const curve=(auc)=>({thresholds:[-Infinity,2,Infinity],sensitivities:[1,0.5,0],specificities:[0,0.5,1],auc});
 const comparison={estimate:[0.9,0.8],statistic:2.1,pValue:0.035,confInt:[0.02,0.18],confLevel:0.95,method:"DeLong's test for two correlated ROC curves",warnings:[]};
 const result=executePairedRocComparison(
  {status:["control","case","control","case","control","case"],m1:[1,4,2,5,3,6],m2:[1.5,3.9,2.4,4.8,3.5,5.9]},
  "status","m1","m2","control","case","<","<","no-missing-values",
  (...args)=>{rocCalls++;return curve(rocCalls===1?0.9:0.8);},
  (...args)=>{comparisonArgs=args;return comparison;},0.95
 );
 assert.equal(rocCalls,2);assert.equal(comparisonArgs[2].paired,true);
 assert.equal(result.methodId,"compare-two-roc-curves");assert.equal(result.comparison,comparison);
});

test("paired ROC comparison rejects unavailable exports and malformed results",()=>{
 const data={status:["control","case","control","case"],m1:[1,4,2,5],m2:[1,3,2,4]};
 assert.throws(()=>executePairedRocComparison(data,"status","m1","m2","control","case","<","<","no-missing-values",null,()=>({})),/exports are required/);
 assert.throws(()=>executePairedRocComparison(data,"status","m1","m2","control","case","<","<","no-missing-values",()=>({}),()=>({})),/invalid curve/);
});


test("prepares disjoint independent ROC cohorts with separate class counts",()=>{
 const prepared=prepareUnpairedRocComparisonInputs(
  {status:["control","case","control","case","control","case","control","case"],cohort:["A","A","A","A","B","B","B","B"],m1:[1.1,4.1,2.1,5.1,null,null,null,null],m2:[null,null,null,null,1.2,3.9,2.2,4.9]},
  "status","cohort","m1","m2","control","case","A","B","<","<","no-missing-values"
 );
 assert.equal(prepared.controls1,2);assert.equal(prepared.cases1,2);
 assert.equal(prepared.controls2,2);assert.equal(prepared.cases2,2);
 assert.equal(prepared.completeRows1,4);assert.equal(prepared.completeRows2,4);
});

test("unpaired ROC comparison rejects overlapping markers, wrong cohort assignment, and invalid directions",()=>{
 const data={status:["control","case","control","case","control","case","control","case"],cohort:["A","A","A","A","B","B","B","B"],m1:[1,4,2,5,null,null,null,null],m2:[null,null,null,null,1,4,2,5]};
 assert.throws(()=>prepareUnpairedRocComparisonInputs({...data,m2:[1,4,2,5,1,4,2,5]},"status","cohort","m1","m2","control","case","A","B","<","<","no-missing-values"),/overlap/);
 assert.throws(()=>prepareUnpairedRocComparisonInputs({...data,m1:[null,null,null,null,null,null,null,null],m2:[1,4,2,5,1,4,2,5]},"status","cohort","m1","m2","control","case","A","B","<","<","no-missing-values"),/second marker must be missing/);
 assert.throws(()=>prepareUnpairedRocComparisonInputs(data,"status","cohort","m1","m2","control","case","A","B","<",">","no-missing-values"),/same prespecified marker direction/);
});

test("unpaired ROC comparison requires prespecified missingness and two cases and controls per cohort",()=>{
 const data={status:["control","case","control","case","control","case","control","case","control","case","control","case"],cohort:["A","A","A","A","A","A","B","B","B","B","B","B"],m1:[1.1,4.1,2.1,null,3.1,5.1,null,null,null,null,null,null],m2:[null,null,null,null,null,null,1.2,3.9,2.2,4.9,3.2,5.9]};
 assert.throws(()=>prepareUnpairedRocComparisonInputs(data,"status","cohort","m1","m2","control","case","A","B","<","<","no-missing-values"),/prespecified within-cohort/);
 const prepared=prepareUnpairedRocComparisonInputs(data,"status","cohort","m1","m2","control","case","A","B","<","<","exclude-complete-pairs-prespecified");
 assert.equal(prepared.missingRows1,1);assert.equal(prepared.missingRows2,0);
});

test("delegates independent cohort curves and unpaired DeLong test to rStats.js",()=>{
 let rocCalls=0,comparisonArgs;
 const curve=(auc)=>({thresholds:[-Infinity,2,Infinity],sensitivities:[1,0.5,0],specificities:[0,0.5,1],auc});
 const comparison={estimate:[0.9,0.8],statistic:2.1,parameter:8,pValue:0.035,method:"DeLong's test for two ROC curves",warnings:[]};
 const result=executeUnpairedRocComparison(
  {status:["control","case","control","case","control","case","control","case"],cohort:["A","A","A","A","B","B","B","B"],m1:[1,4,2,5,null,null,null,null],m2:[null,null,null,null,1.5,3.9,2.4,4.8]},
  "status","cohort","m1","m2","control","case","A","B","<","<","no-missing-values",
  (...args)=>{rocCalls++;return curve(rocCalls===1?0.9:0.8);},
  (...args)=>{comparisonArgs=args;return comparison;}
 );
 assert.equal(rocCalls,2);assert.equal(comparisonArgs[2].paired,false);
 assert.equal(result.methodId,"compare-two-roc-curves");assert.equal(result.comparison,comparison);
});


test("prepares two independent Welch samples with explicit group order and complete counts",()=>{
 const prepared=prepareWelchInputs(
  {outcome:[1.2,3.4,2.2,5.1,2,4,6,9,11,3],group:["A","A","A","A","B","B","B","B","B","B"]},
  "outcome","group","A","B","no-missing-values"
 );
 assert.deepEqual(prepared.sample1,[1.2,3.4,2.2,5.1]);
 assert.deepEqual(prepared.sample2,[2,4,6,9,11,3]);
 assert.equal(prepared.n1,4);assert.equal(prepared.n2,6);
});

test("Welch input preparation enforces explicit groups, numeric outcomes, and minimum sample sizes",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","A","B","B","B"]};
 assert.throws(()=>prepareWelchInputs(data,"outcome","group","A","A","no-missing-values"),/distinct group levels/);
 assert.throws(()=>prepareWelchInputs({...data,group:["A","A","C","B","B","B"]},"outcome","group","A","B","no-missing-values"),/confirmed levels/);
 assert.throws(()=>prepareWelchInputs({...data,outcome:[1,2,"3",4,5,6]},"outcome","group","A","B","no-missing-values"),/finite numeric/);
 assert.throws(()=>prepareWelchInputs({outcome:[1,2,3,4],group:["A","A","A","B"]},"outcome","group","A","B","no-missing-values"),/at least two complete/);
});

test("Welch input preparation requires prespecified complete-case handling",()=>{
 const data={outcome:[1,2,null,4,5,6],group:["A","A","A","B","B","B"]};
 assert.throws(()=>prepareWelchInputs(data,"outcome","group","A","B","no-missing-values"),/prespecified complete-case/);
 const prepared=prepareWelchInputs(data,"outcome","group","A","B","exclude-complete-cases-prespecified");
 assert.equal(prepared.missingRows,1);assert.equal(prepared.n1,2);assert.equal(prepared.n2,3);
});

test("delegates Welch calculation and verifies the result contract",()=>{
 let callArgs;
 const expected={method:"Welch Two Sample t-test",alternative:"two.sided",statistic:-1.708668300415771,statisticName:"t",parameter:7.5116241523196701,parameterName:"df",pValue:0.12833974147772262,confInt:[-6.7600106735059242,1.0433440068392585],confLevel:0.95,estimate:[2.975,5.833333333333333],estimateNames:["mean of x","mean of y"],stdErr:1.6728427235630305,warnings:[]};
 const result=executeWelch(
  {outcome:[1.2,3.4,2.2,5.1,2,4,6,9,11,3],group:["A","A","A","A","B","B","B","B","B","B"]},
  "outcome","group","A","B","two.sided","no-missing-values",
  (...args)=>{callArgs=args;return expected;},0.95
 );
 assert.equal(callArgs[2].varEqual,false);assert.equal(callArgs[2].mu,0);
 assert.equal(result.methodId,"welch-two-independent-means");assert.equal(result.result,expected);
});

test("Welch execution rejects unprespecified alternatives and malformed results",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","A","B","B","B"]};
 assert.throws(()=>executeWelch(data,"outcome","group","A","B","unsure","no-missing-values",()=>({})),/prespecified/);
 assert.throws(()=>executeWelch(data,"outcome","group","A","B","two.sided","no-missing-values",()=>({estimate:[1,2]})),/invalid Welch result/);
});


test("prepares aligned paired measurements and counts incomplete pairs without shifting rows",()=>{
 const data={before:[1.2,3.4,2.2,5.1,null,8],after:[2,4,6,9,7,""]};
 assert.throws(()=>preparePairedMeanInputs(data,"before","after","no-missing-values"),/prespecified complete-pair/);
 const prepared=preparePairedMeanInputs(data,"before","after","exclude-complete-pairs-prespecified");
 assert.deepEqual(prepared.x,[1.2,3.4,2.2,5.1]);
 assert.deepEqual(prepared.y,[2,4,6,9]);
 assert.equal(prepared.completePairs,4);assert.equal(prepared.excludedPairs,2);
 assert.equal(prepared.missingFirst,1);assert.equal(prepared.missingSecond,1);
 assert.equal(prepared.totalRows,6);
 assert.deepEqual(data,{before:[1.2,3.4,2.2,5.1,null,8],after:[2,4,6,9,7,""]});
});

test("paired input preparation rejects unverified layouts, invalid values, and insufficient complete pairs",()=>{
 const valid={before:[1,2,3],after:[2,3,4]};
 assert.throws(()=>preparePairedMeanInputs(null,"before","after","no-missing-values"),/column-oriented dataset/);
 assert.throws(()=>preparePairedMeanInputs(valid,"before","before","no-missing-values"),/distinct paired measurement/);
 assert.throws(()=>preparePairedMeanInputs({before:[1,2]},"before","after","no-missing-values"),/unavailable/);
 assert.throws(()=>preparePairedMeanInputs({before:[1,2],after:[2]},"before","after","no-missing-values"),/different row counts/);
 assert.throws(()=>preparePairedMeanInputs({before:[1,"2",3],after:[2,3,4]},"before","after","no-missing-values"),/first paired measurement.*finite numeric/);
 assert.throws(()=>preparePairedMeanInputs({before:[1,2,Infinity],after:[2,3,4]},"before","after","no-missing-values"),/first paired measurement.*finite numeric/);
 assert.throws(()=>preparePairedMeanInputs({before:[1,null],after:[2,3]},"before","after","exclude-complete-pairs-prespecified"),/at least two complete pairs/);
});

test("delegates paired mean-difference inference to rStats.js with explicit x-minus-y contract",()=>{
 let callArgs;
 const expected={method:"Paired t-test",alternative:"two.sided",statistic:-2.7732883774009496,statisticName:"t",parameter:3,parameterName:"df",pValue:0.06937782742418494,confInt:[-5.1725266280718269,0.62252662807182713],confLevel:0.95,estimate:-2.2749999999999999,estimateNames:"mean difference",nullValue:0.25,nullValueName:"mean difference",stdErr:0.91047148957742408,warnings:[]};
 const result=executePairedMeanDifference(
  {before:[1.2,3.4,2.2,5.1],after:[2,4,6,9]},
  "before","after","two.sided",0.25,"no-missing-values",
  (...args)=>{callArgs=args;return expected;},0.95
 );
 assert.deepEqual(callArgs[0],[1.2,3.4,2.2,5.1]);assert.deepEqual(callArgs[1],[2,4,6,9]);
 assert.deepEqual(callArgs[2],{paired:true,mu:0.25,alternative:"two.sided",confLevel:0.95});
 assert.equal(result.methodId,"paired-t-mean-difference");assert.equal(result.result,expected);
});

test("paired execution rejects missing design decisions, unsupported options, and malformed API results",()=>{
 const data={before:[1,2,3],after:[2,4,6]};
 const fake=()=>({estimate:1,statistic:1,parameter:2,pValue:0.4,confInt:[0,2],stdErr:0.5});
 assert.throws(()=>executePairedMeanDifference(data,"before","after","unsure",0,"no-missing-values",fake),/prespecified/);
 assert.throws(()=>executePairedMeanDifference(data,"before","after","two.sided",NaN,"no-missing-values",fake),/finite number/);
 assert.throws(()=>executePairedMeanDifference(data,"before","after","two.sided",0,"no-missing-values",null),/tTest export/);
 assert.throws(()=>executePairedMeanDifference(data,"before","after","two.sided",0,"no-missing-values",()=>({estimate:1})),/invalid paired result/);
 assert.throws(()=>executePairedMeanDifference(data,"before","after","two.sided",0,"no-missing-values",fake,0.8),/confidence level/);
});


test("Welch one-way adapter delegates the omnibus test to rStats.js with varEqual false",()=>{
 const data={outcome:[1,2,3,4,5,6,7,8,9],group:["A","A","A","B","B","B","C","C","C"]};
 const expected={statistic:5.25,parameter:[2,4],pValue:0.079};
 let call;
 const result=executeWelchOneWay(data,"outcome","group",["A","B","C"],"no-missing-values",(groups,options)=>{
  call={groups,options};return expected;
 });
 assert.deepEqual(call.groups,[[1,2,3],[4,5,6],[7,8,9]]);
 assert.deepEqual(call.options,{varEqual:false});
 assert.equal(result.methodId,"welch-one-way-means");
 assert.equal(result.result,expected);
 assert.deepEqual(result.groupCounts,[{level:"A",n:3},{level:"B",n:3},{level:"C",n:3}]);
 assert.equal(result.completeRows,9);
 assert.equal(result.missingRows,0);
});

test("Welch one-way adapter applies only prespecified complete-case exclusion",()=>{
 const data={outcome:[1,2,null,4,5,6,7,8,9],group:["A","A","A","B","B",null,"C","C","C"]};
 assert.throws(()=>prepareWelchOneWayInputs(data,"outcome","group",["A","B","C"],"not-prespecified"),/prespecified complete-case policy/);
 const prepared=prepareWelchOneWayInputs(data,"outcome","group",["A","B","C"],"exclude-complete-cases-prespecified");
 assert.deepEqual(prepared.groups,[[1,2],[4,5],[7,8,9]]);
 assert.equal(prepared.missingRows,2);
 assert.equal(prepared.missingOutcomeRows,1);
 assert.equal(prepared.missingGroupRows,1);
 assert.equal(prepared.completeRows,7);
});

test("Welch one-way adapter rejects fewer than three groups, sparse groups, and unprofiled levels",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 assert.throws(()=>prepareWelchOneWayInputs(data,"outcome","group",["A","B"],"no-missing-values"),/at least three/);
 assert.throws(()=>prepareWelchOneWayInputs({outcome:[1,2,3,4,5],group:["A","A","B","B","C"]},"outcome","group",["A","B","C"],"no-missing-values"),/at least two complete observations/);
 assert.throws(()=>prepareWelchOneWayInputs({...data,group:["A","A","B","B","C","D"]},"outcome","group",["A","B","C"],"no-missing-values"),/do not match/);
});

test("Welch one-way adapter validates the rStats.js result shape",()=>{
 assert.throws(()=>executeWelchOneWay({outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]},"outcome","group",["A","B","C"],"no-missing-values",()=>({statistic:1,parameter:[2,3],pValue:1.2})),/invalid Welch one-way result/);
});


test("Welch one-way adapter preserves the pinned five-group rStats.js fixture",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/welch-oneway-rstats-1.43.0.json",import.meta.url),"utf8"));
 const data={outcome:[],group:[]};
 fixture.args.groups.forEach((values,index)=>values.forEach(value=>{data.outcome.push(value);data.group.push(String.fromCharCode(65+index));}));
 const prepared=prepareWelchOneWayInputs(data,"outcome","group",["A","B","C","D","E"],"no-missing-values");
 assert.deepEqual(prepared.groups,fixture.args.groups.map(group=>group.map(Number)));
 assert.deepEqual(prepared.groupCounts.map(x=>x.n),fixture.args.groups.map(x=>x.length));
 assert.equal(prepared.completeRows,68);
});


test("prepares one-sample observations with explicit missingness accounting",()=>{
 const data={score:[1.2,3.4,null,2.2,"",5.1,NaN]};
 assert.throws(()=>prepareOneSampleTInputs(data,"score","no-missing-values"),/prespecified complete-case/);
 const prepared=prepareOneSampleTInputs(data,"score","exclude-complete-cases-prespecified");
 assert.deepEqual(prepared.sample,[1.2,3.4,2.2,5.1]);
 assert.equal(prepared.totalRows,7);assert.equal(prepared.completeRows,4);assert.equal(prepared.missingRows,3);
 assert.deepEqual(data.score,[1.2,3.4,null,2.2,"",5.1,NaN]);
});

test("one-sample input preparation rejects invalid columns, non-finite values, and insufficient samples",()=>{
 assert.throws(()=>prepareOneSampleTInputs(null,"score","no-missing-values"),/column-oriented dataset/);
 assert.throws(()=>prepareOneSampleTInputs({},"score","no-missing-values"),/unavailable/);
 assert.throws(()=>prepareOneSampleTInputs({score:[1,2]},"","no-missing-values"),/outcome column/);
 assert.throws(()=>prepareOneSampleTInputs({score:[1,"2",3]},"score","no-missing-values"),/finite numeric/);
 assert.throws(()=>prepareOneSampleTInputs({score:[1,2,Infinity]},"score","no-missing-values"),/finite numeric/);
 assert.throws(()=>prepareOneSampleTInputs({score:[1,null]},"score","exclude-complete-cases-prespecified"),/at least two complete/);
 assert.throws(()=>prepareOneSampleTInputs({score:[1,2]},"score","unsure"),/prespecified complete-case/);
});

test("delegates one-sample t inference to rStats.js with explicit reference and verifies the R fixture",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-t-rstats-1.43.0.json",import.meta.url),"utf8"));
 const {args,reference}=fixture;
 let callArgs;
 const expected={method:reference.method,alternative:args.alternative,statistic:reference.statistic,statisticName:"t",parameter:reference.df,parameterName:"df",
  pValue:reference.pValue,confInt:reference.confInt,confLevel:reference.confLevel,estimate:reference.estimate,estimateNames:"mean of x",
  nullValue:reference.nullValue,nullValueName:"mean",stdErr:reference.stdErr,warnings:[]};
 const result=executeOneSampleTTest({score:args.x},"score",args.mu,args.alternative,"no-missing-values",(...values)=>{callArgs=values;return expected;},args.confLevel);
 assert.deepEqual(callArgs[0],args.x);
 assert.deepEqual(callArgs[1],{mu:args.mu,alternative:args.alternative,confLevel:args.confLevel});
 assert.equal(result.methodId,"one-sample-t-test");assert.equal(result.result,expected);
 assert.equal(result.completeRows,4);assert.equal(result.referenceValue,0);
});

test("one-sample execution permits one-sided infinite confidence limits and rejects incomplete specifications",()=>{
 const data={score:[1,2,3]};
 const expected={method:"One Sample t-test",alternative:"greater",statistic:3,statisticName:"t",parameter:2,parameterName:"df",
  pValue:0.05,confInt:[1,Infinity],confLevel:0.95,estimate:2,estimateNames:"mean of x",nullValue:0,nullValueName:"mean",stdErr:0.5,warnings:[]};
 const fake=(sample,options)=>{assert.deepEqual(options,{mu:0,alternative:"greater",confLevel:0.95});return expected;};
 const result=executeOneSampleTTest(data,"score",0,"greater","no-missing-values",fake);
 assert.equal(result.result.confInt[1],Infinity);
 assert.throws(()=>executeOneSampleTTest(data,"score",NaN,"greater","no-missing-values",fake),/finite number/);
 assert.throws(()=>executeOneSampleTTest(data,"score",0,"unsure","no-missing-values",fake),/prespecified/);
 assert.throws(()=>executeOneSampleTTest(data,"score",0,"two.sided","no-missing-values",null),/tTest export/);
 assert.throws(()=>executeOneSampleTTest(data,"score",0,"two.sided","no-missing-values",()=>({estimate:2})),/invalid one-sample result/);
 assert.throws(()=>executeOneSampleTTest(data,"score",0,"two.sided","no-missing-values",fake,0.8),/confidence level/);
});


test("two-proportion equivalence adapter delegates Miettinen–Nurminen TOST and preserves p1 minus p2 order",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../fixtures/binom-diff-equivalence-scipy-1.17.0.json",import.meta.url),"utf8"));
 const {group1,group2}=fixture.args,data={outcome:[...Array(group1.successes).fill("yes"),...Array(group1.denominator-group1.successes).fill("no"),...Array(group2.successes).fill("yes"),...Array(group2.denominator-group2.successes).fill("no")],
  group:[...Array(group1.denominator).fill(group1.label),...Array(group2.denominator).fill(group2.label)]};
 const args=[data,"group","outcome","yes",["B","A"],["no","yes"],"A","no-missing-values",true,"binary",true,
  fixture.args.margin,true,"Clinical protocol section 4.2","proportion-difference"];
 let call;
 const stub=(x1,n1,x2,n2,options)=>{call={x1,n1,x2,n2,options};return {...fixture.expected,margin:fixture.args.margin,alpha:fixture.args.alpha,warnings:[]};};
 const execution=executeBinomDifferenceEquivalence(...args,stub);
 assert.deepEqual(call,{x1:80,n1:100,x2:78,n2:100,options:{margin:0.2,alpha:0.05,method:"mn"}});
 assert.equal(execution.methodId,"binom-difference-equivalence");
 assert.deepEqual(execution.groupLevels,["A","B"]);
 assert.deepEqual(execution.counts.map(x=>[x.group,x.successes,x.denominator]),[["A",80,100],["B",78,100]]);
 assert.equal(execution.result.result,"rejected");
 assert.equal(execution.result.pValue,fixture.expected.pValue);
 assert.deepEqual(execution.result.pValues,fixture.expected.pValues);
 assert.deepEqual(execution.result.confInt,fixture.expected.confInt);
});

test("two-proportion equivalence excludes missing rows only under a prespecified complete-case policy",()=>{
 const data={outcome:["yes","no","yes",null,"yes","no"],group:["A","A","A","A","B","B"]};
 const args=[data,"group","outcome","yes",["A","B"],["no","yes"],"A","exclude-complete-cases-prespecified",true,"binary",true,0.2,true,"protocol","proportion-difference"];
 const result={method:"mn",estimate:(2/3)-(1/2),margin:0.2,alpha:0.05,statistic:[1,-1],statisticName:"z",pValues:[0.1,0.1],pValue:0.1,result:"not rejected",confInt:[-0.2,0.2],confLevel:0.9,warnings:[]};
 const execution=executeBinomDifferenceEquivalence(...args,()=>result);
 assert.equal(execution.missingRows,1);
 assert.equal(execution.completeRows,5);
 const noPolicyArgs=[...args];noPolicyArgs[7]="no-missing-values";
 assert.throws(()=>executeBinomDifferenceEquivalence(...noPolicyArgs,()=>result),/prespecified complete-case/);
});

test("two-proportion equivalence rejects unsupported design, scale, margin, and malformed public results",()=>{
 const data={outcome:["yes","no","yes","no"],group:["A","A","B","B"]};
 const args=[data,"group","outcome","yes",["A","B"],["no","yes"],"A","no-missing-values",true,"binary",true,0.2,true,"protocol","proportion-difference"];
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,8).concat([false,...args.slice(9)])),/independent Bernoulli/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,9).concat(["ordinal",true,...args.slice(11)])),/confirmed binary/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,11).concat([1,true,"protocol","proportion-difference"])),/margin must be in/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,11).concat([0.2,false,"protocol","proportion-difference"])),/justified, prespecified/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,11).concat([0.2,true,"","proportion-difference"])),/justified, prespecified/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,13).concat(["protocol","ratio"])),/justified, prespecified/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,4).concat([["A","B","C"],...args.slice(5)])),/Exactly two independent groups/);
 assert.throws(()=>prepareBinomDifferenceEquivalenceInputs(...args.slice(0,5).concat([["no","yes","maybe"],...args.slice(6)])),/exactly two observed binary levels/);
 assert.throws(()=>executeBinomDifferenceEquivalence(...args,null),/binomDiffEquivalenceTest export/);
 assert.throws(()=>executeBinomDifferenceEquivalence(...args,()=>({method:"mn",estimate:0,margin:0.2,alpha:0.05,statistic:[1,-1],statisticName:"z",pValues:[0.1,0.1],pValue:0.2,result:"not rejected",confInt:[-0.2,0.2],confLevel:0.9,warnings:[]})),/invalid risk-difference equivalence result/);
});

test("Tukey HSD adapter delegates the public all-pairs API and maps lower-triangle labels",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 let call;
 const expected={method:"Tukey's test",statistic:[[1.2,NaN],[2.3,1.1]],pValue:[[0.3,NaN],[0.05,0.4]],
  rowNames:["TUKEY_GROUP_0002","TUKEY_GROUP_0003"],colNames:["TUKEY_GROUP_0001","TUKEY_GROUP_0002"],pAdjustMethod:"single-step",warnings:[]};
 const result=executeTukey(data,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,true,"all-pairs","yes",
  (x,g)=>{call={x,g};return expected;});
 assert.deepEqual(call.x,[1,2,3,4,5,6]);
 assert.deepEqual(call.g,["TUKEY_GROUP_0001","TUKEY_GROUP_0001","TUKEY_GROUP_0002","TUKEY_GROUP_0002","TUKEY_GROUP_0003","TUKEY_GROUP_0003"]);
 assert.equal(result.methodId,"tukey-hsd-all-pairs");
 assert.deepEqual(result.result.rowNames,["B","C"]);
 assert.deepEqual(result.result.colNames,["A","B"]);
 assert.equal(result.result.pAdjustMethod,"single-step");
 assert.equal(result.pValueInterpretation,"simultaneous-all-pairs");
 assert.equal(result.comparisons.length,3);
 assert.deepEqual(result.groupCounts.map(group=>group.n),[2,2,2]);
 assert.equal(result.numberOfContrasts,3);
});

test("Games–Howell adapter delegates pair-specific inference and preserves simultaneous p-value meaning",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 let call;
 const expected={method:"Games-Howell test",statistic:[[-1.2,NaN],[2.3,1.1]],pValue:[[0.3,NaN],[0.05,0.4]],
  rowNames:["GAMES_HOWELL_GROUP_0002","GAMES_HOWELL_GROUP_0003"],colNames:["GAMES_HOWELL_GROUP_0001","GAMES_HOWELL_GROUP_0002"],pAdjustMethod:"none",warnings:[]};
 const result=executeGamesHowell(data,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,false,"all-pairs","yes",
  (x,g)=>{call={x,g};return expected;});
 assert.deepEqual(call.x,[1,2,3,4,5,6]);
 assert.deepEqual(call.g,["GAMES_HOWELL_GROUP_0001","GAMES_HOWELL_GROUP_0001","GAMES_HOWELL_GROUP_0002","GAMES_HOWELL_GROUP_0002","GAMES_HOWELL_GROUP_0003","GAMES_HOWELL_GROUP_0003"]);
 assert.equal(result.methodId,"games-howell-all-pairs");
 assert.deepEqual(result.result.rowNames,["B","C"]);
 assert.deepEqual(result.result.colNames,["A","B"]);
 assert.equal(result.result.pAdjustMethod,"none");
 assert.equal(result.pValueInterpretation,"simultaneous-all-pairs");
 assert.equal(result.comparisons.length,3);
});

test("mean all-pairs preparation rejects unconfirmed scales, variance mismatch, incomplete family, and malformed groups",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 const args=[data,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,true,"all-pairs","yes"];
 assert.equal(prepareTukeyInputs(...args).numberOfContrasts,3);
 assert.equal(prepareGamesHowellInputs(...args.slice(0,7).concat([false,"all-pairs","yes"])).numberOfContrasts,3);
 assert.throws(()=>prepareTukeyInputs(...args.slice(0,5).concat(["ordinal",true,...args.slice(7)])),/confirmed continuous/);
 assert.throws(()=>prepareTukeyInputs(...args.slice(0,7).concat([false,"all-pairs","yes"])),/common-variance/);
 assert.throws(()=>prepareGamesHowellInputs(...args.slice(0,7).concat([true,"all-pairs","yes"])),/common-variance/);
 assert.throws(()=>prepareTukeyInputs(...args.slice(0,8).concat(["many-to-one","yes"])),/prespecified all-pairs/);
 assert.throws(()=>prepareGamesHowellInputs(...args.slice(0,7).concat([false,"all-pairs","no"])),/prespecified all-pairs/);
 assert.throws(()=>prepareTukeyInputs(data,"outcome","group",["A","B"],"no-missing-values","continuous",true,true,"all-pairs","yes"),/at least three/);
 assert.throws(()=>prepareGamesHowellInputs({...data,outcome:[1,2,3,4,5,null]},"outcome","group",["A","B","C"],"no-missing-values","continuous",true,false,"all-pairs","yes"),/prespecified complete-case/);
 assert.throws(()=>prepareTukeyInputs({...data,outcome:["1","2",3,4,5,6]},"outcome","group",["A","B","C"],"no-missing-values","continuous",true,true,"all-pairs","yes"),/finite numeric/);
});

test("mean all-pairs execution rejects missing public API and malformed result matrices",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 const args=[data,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,true,"all-pairs","yes"];
 assert.throws(()=>executeTukey(...args,null),/tukeyTest export/);
 assert.throws(()=>executeGamesHowell(...args.slice(0,7).concat([false,"all-pairs","yes",null])),/gamesHowellTest export/);
 assert.throws(()=>executeTukey(...args,()=>({method:"Tukey's test",statistic:[[1,0],[2,3]],pValue:[[0.1,NaN],[0.2,0.3]],rowNames:["TUKEY_GROUP_0002","TUKEY_GROUP_0003"],colNames:["TUKEY_GROUP_0001","TUKEY_GROUP_0002"],pAdjustMethod:"single-step",warnings:[]})),/invalid result/);
});

test("Tamhane T2 adapter delegates all-pairs Welch inference and maps the lower-triangle labels",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../fixtures/tamhane-scipy-1.17.0.json",import.meta.url),"utf8"));
 const levels=Object.keys(fixture.args.groups),data={outcome:[],group:[]};
 levels.forEach(level=>fixture.args.groups[level].forEach(value=>{data.outcome.push(value);data.group.push(level);}));
 let call;
 const expected={method:"Tamhane's T2-test for unequal variances",statistic:[[fixture.expected.statistic[0][0],NaN],[fixture.expected.statistic[1][0],fixture.expected.statistic[1][1]]],
  pValue:[[fixture.expected.pValue[0][0],NaN],[fixture.expected.pValue[1][0],fixture.expected.pValue[1][1]]],
  rowNames:["TAMHANE_GROUP_0002","TAMHANE_GROUP_0003"],colNames:["TAMHANE_GROUP_0001","TAMHANE_GROUP_0002"],
  pAdjustMethod:"T2 (Sidak)",warnings:[]};
 const result=executeTamhaneT2(data,"outcome","group",levels,"no-missing-values","continuous",true,false,"all-pairs","yes","tamhane-t2",
  (x,g,options)=>{call={x,g,options};return expected;});
 assert.deepEqual(call.x,data.outcome);
 assert.deepEqual(call.g,levels.flatMap((level,index)=>fixture.args.groups[level].map(()=> "TAMHANE_GROUP_"+String(index+1).padStart(4,"0"))));
 assert.deepEqual(call.options,{welch:true});
 assert.equal(result.methodId,"tamhane-t2-all-pairs-unequal-variance-means");
 assert.deepEqual(result.result.rowNames,["B","C"]);
 assert.deepEqual(result.result.colNames,["A","B"]);
 assert.equal(result.result.pAdjustMethod,"T2 (Sidak)");
 assert.equal(result.welch,true);
 assert.deepEqual(result.groupCounts.map(group=>group.n),[4,5,6]);
 assert.equal(result.completeRows,15);
 assert.equal(result.result.statistic[0][0],fixture.expected.statistic[0][0]);
 assert.equal(result.result.pValue[1][1],fixture.expected.pValue[1][1]);
 assert.ok(Number.isNaN(result.result.statistic[0][1]));
});

test("Tamhane T2 preparation requires confirmed continuous independent all-pairs design and complete groups",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 const args=[data,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,false,"all-pairs","yes","tamhane-t2"];
 assert.deepEqual(prepareTamhaneT2Inputs(...args).groups,[[1,2],[3,4],[5,6]]);
 assert.throws(()=>prepareTamhaneT2Inputs(...args.slice(0,5).concat(["ordinal",true,false,"all-pairs","yes","tamhane-t2"])),/confirmed continuous/);
 assert.throws(()=>prepareTamhaneT2Inputs(...args.slice(0,7).concat([true,"all-pairs","yes","tamhane-t2"])),/unequal-variance/);
 assert.throws(()=>prepareTamhaneT2Inputs(...args.slice(0,8).concat(["many-to-one","yes","tamhane-t2"])),/all-pairs family/);
 assert.throws(()=>prepareTamhaneT2Inputs(...args.slice(0,9).concat(["no","tamhane-t2"])),/all-pairs family/);
 assert.throws(()=>prepareTamhaneT2Inputs(...args.slice(0,10).concat(["games-howell"])),/all-pairs family/);
 assert.throws(()=>prepareTamhaneT2Inputs({...data,outcome:[1,2,3,4,5,null]},"outcome","group",["A","B","C"],"no-missing-values","continuous",true,false,"all-pairs","yes","tamhane-t2"),/prespecified complete-case/);
 assert.throws(()=>prepareTamhaneT2Inputs({outcome:[1,2,3,4,5],group:["A","A","B","B","C"]},"outcome","group",["A","B","C"],"no-missing-values","continuous",true,false,"all-pairs","yes","tamhane-t2"),/at least two complete observations/);
});

test("Tamhane T2 validates the pinned public result and rejects malformed matrices or options",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 const args=[data,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,false,"all-pairs","yes","tamhane-t2"];
 assert.throws(()=>executeTamhaneT2(...args,null),/tamhaneT2Test export/);
 assert.throws(()=>executeTamhaneT2(...args,()=>({method:"Tamhane's T2-test for unequal variances",statistic:[[1,NaN],[2,3]],pValue:[[0.1,NaN],[0.2,1.1]],rowNames:["TAMHANE_GROUP_0002","TAMHANE_GROUP_0003"],colNames:["TAMHANE_GROUP_0001","TAMHANE_GROUP_0002"],pAdjustMethod:"T2 (Sidak)",dist:"t",alternative:"two.sided",warnings:[]})),/invalid Tamhane T2 result/);
 assert.throws(()=>executeTamhaneT2(...args,()=>({method:"Tamhane's T2-test for unequal variances",statistic:[[1,0],[2,3]],pValue:[[0.1,NaN],[0.2,0.3]],rowNames:["TAMHANE_GROUP_0002","TAMHANE_GROUP_0003"],colNames:["TAMHANE_GROUP_0001","TAMHANE_GROUP_0002"],pAdjustMethod:"T2 (Sidak)",dist:"t",alternative:"two.sided",warnings:[]})),/invalid Tamhane T2 result/);
});

test("classical one-way adapter requires an explicit common-variance decision and delegates varEqual true",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/classical-oneway-anova-rstats-1.43.0.json",import.meta.url),"utf8"));
 const data={outcome:[],group:[]};
 fixture.args.groups.forEach((values,index)=>values.forEach(value=>{data.outcome.push(value);data.group.push(String.fromCharCode(65+index));}));
 let call;
 const expected=fixture.expected;
 const result=executeClassicalOneWay(data,"outcome","group",["A","B","C","D"],"no-missing-values",true,(groups,options)=>{
  call={groups,options};
  return {method:expected.method,statistic:expected.statistic,parameter:expected.df,pValue:expected.pValue,warnings:[]};
 });
 assert.deepEqual(call.groups,fixture.args.groups);
 assert.deepEqual(call.options,{varEqual:true});
 assert.equal(result.methodId,"classical-one-way-anova-equal-variance");
 assert.equal(result.commonVarianceAssumed,true);
 assert.deepEqual(result.groupCounts.map(group=>group.n),fixture.expected.groupCounts);
 assert.equal(result.completeRows,146);
 assert.equal(result.result.statistic,fixture.expected.statistic);
 assert.deepEqual(result.result.parameter,fixture.expected.df);
 assert.equal(result.result.pValue,fixture.expected.pValue);
 assert.throws(()=>executeClassicalOneWay(data,"outcome","group",["A","B","C","D"],"no-missing-values",false,()=>({})),/explicit acceptance/);
});

test("classical one-way preparation uses only prespecified complete cases and validates every group",()=>{
 const data={outcome:[1,2,null,4,5,6,7,8,9,10],group:["A","A","A","B","B",null,"C","C","C","D"]};
 assert.throws(()=>prepareClassicalOneWayInputs(data,"outcome","group",["A","B","C","D"],"not-prespecified"),/prespecified complete-case/);
 assert.throws(()=>prepareClassicalOneWayInputs(data,"outcome","group",["A","B","C","D"],"exclude-complete-cases-prespecified"),/at least two complete observations/);
 const prepared=prepareClassicalOneWayInputs({outcome:[1,2,3,4,5,6,7,8,9],group:["A","A","A","B","B","B","C","C","C"]},
  "outcome","group",["A","B","C"],"no-missing-values");
 assert.deepEqual(prepared.groups,[[1,2,3],[4,5,6],[7,8,9]]);
 assert.throws(()=>prepareClassicalOneWayInputs({outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","D"]},
  "outcome","group",["A","B","C"],"no-missing-values"),/do not match/);
 assert.throws(()=>prepareClassicalOneWayInputs({outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]},
  "outcome","group",["A","B"],"no-missing-values"),/at least three/);
});

test("classical one-way adapter validates the pooled-variance result contract",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 assert.throws(()=>executeClassicalOneWay(data,"outcome","group",["A","B","C"],"no-missing-values",true,null),/onewayTest export/);
 assert.throws(()=>executeClassicalOneWay(data,"outcome","group",["A","B","C"],"no-missing-values",true,()=>({
  method:"One-way analysis of means",statistic:1,parameter:[2,2],pValue:0.5
 })),/invalid classical one-way/);
 assert.throws(()=>executeClassicalOneWay(data,"outcome","group",["A","B","C"],"no-missing-values",true,()=>({
  method:"One-way analysis of means (not assuming equal variances)",statistic:1,parameter:[2,3],pValue:0.5
 })),/invalid classical one-way/);
});


test("Kruskal-Wallis adapter delegates pooled ranks and tie correction to rStats.js against the R fixture",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/kruskal-wallis-rstats-1.43.0.json",import.meta.url),"utf8"));
 const data={outcome:[],group:[]};
 fixture.args.groups.forEach((values,index)=>values.forEach(value=>{data.outcome.push(value);data.group.push(String.fromCharCode(65+index));}));
 let call;
 const expected=fixture.expected;
 const result=executeKruskalWallis(data,"outcome","group",["A","B","C","D","E"],"no-missing-values","continuous",true,[],false,(...args)=>{
  call=args;
  return {method:expected.method,statistic:expected.statistic,statisticName:"Kruskal-Wallis chi-squared",parameter:expected.df,parameterName:"df",pValue:expected.pValue,warnings:[]};
 });
 assert.equal(call.length,1);
 assert.deepEqual(call[0],fixture.args.groups);
 assert.equal(result.methodId,"kruskal-wallis-independent-groups");
 assert.equal(result.completeRows,71);
 assert.deepEqual(result.groupCounts.map(group=>group.n),fixture.expected.groupCounts);
 assert.equal(result.result.statistic,fixture.expected.statistic);
 assert.equal(result.result.parameter,fixture.expected.df);
 assert.equal(result.result.pValue,fixture.expected.pValue);
 assert.deepEqual(result.sparseGroupLevels,[]);
});

test("Kruskal-Wallis adapter maps confirmed ordinal labels to order-preserving numeric codes",()=>{
 const data={outcome:["low","medium","high","medium","high","low"],group:["A","A","B","B","C","C"]};
 let received;
 const result=executeKruskalWallis(data,"outcome","group",["A","B","C"],"no-missing-values","ordinal",true,
  ["low","medium","high"],true,groups=>{received=groups;return {method:"Kruskal-Wallis rank sum test",statistic:0.5,parameter:2,pValue:0.7788007830714049};});
 assert.deepEqual(received,[[1,2],[3,2],[3,1]]);
 assert.equal(result.ordinalOrderApplied,true);
 assert.deepEqual(result.orderedLevels,["low","medium","high"]);
 assert.deepEqual(result.sparseGroupLevels,["A","B","C"]);
});

test("Kruskal-Wallis adapter requires explicit missingness and a complete ordinal order",()=>{
 const data={outcome:["low","medium",null,"high","low","medium"],group:["A","A","B","B","C","C"]};
 assert.throws(()=>prepareKruskalInputs(data,"outcome","group",["A","B","C"],"no-missing-values","ordinal",true,["low","medium","high"],true),/prespecified complete-case/);
 const prepared=prepareKruskalInputs(data,"outcome","group",["A","B","C"],"exclude-complete-cases-prespecified","ordinal",true,["low","medium","high"],true);
 assert.deepEqual(prepared.groups,[[1,2],[3],[1,2]]);
 assert.equal(prepared.missingRows,1);
 assert.throws(()=>prepareKruskalInputs(data,"outcome","group",["A","B","C"],"exclude-complete-cases-prespecified","ordinal",true,["low","medium","high"],false),/explicitly confirmed/);
 assert.throws(()=>prepareKruskalInputs(data,"outcome","group",["A","B","C"],"exclude-complete-cases-prespecified","ordinal",true,["low","medium","low"],true),/duplicates/);
 assert.throws(()=>prepareKruskalInputs(data,"outcome","group",["A","B","C"],"exclude-complete-cases-prespecified","ordinal",true,["low","high"],true),/every observed outcome category/);
});

test("Kruskal-Wallis adapter rejects invalid continuous values, empty groups, and malformed API results",()=>{
 const base={outcome:[1,2,3,4,5,6],group:["A","A","B","B","C","C"]};
 assert.throws(()=>prepareKruskalInputs(base,"outcome","group",["A","B","C"],"no-missing-values","continuous",false,[],false),/explicit measurement-scale confirmation/);
 assert.throws(()=>prepareKruskalInputs({outcome:[1,"2",3,4,5,6],group:base.group},"outcome","group",["A","B","C"],"no-missing-values","continuous",true,[],false),/finite numeric/);
 assert.throws(()=>prepareKruskalInputs({outcome:[1,2,Infinity,4,5,6],group:base.group},"outcome","group",["A","B","C"],"no-missing-values","continuous",true,[],false),/finite numeric/);
 assert.throws(()=>prepareKruskalInputs(base,"outcome","group",["A","B"],"no-missing-values","continuous",true,[],false),/at least three/);
 assert.throws(()=>prepareKruskalInputs(base,"outcome","group",["A","B","C","D"],"no-missing-values","continuous",true,[],false),/at least one complete/);
 assert.throws(()=>executeKruskalWallis(base,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,[],false,null),/kruskalTest export/);
 assert.throws(()=>executeKruskalWallis(base,"outcome","group",["A","B","C"],"no-missing-values","continuous",true,[],false,()=>({
  method:"Kruskal-Wallis rank sum test",statistic:1,parameter:1,pValue:0.5
 })),/invalid Kruskal-Wallis result/);
});


test("prepares one-sample binomial counts from an explicitly selected event level",()=>{
 const data={event:[0,1,0,1,1,0,1,0]};
 const prepared=prepareOneSampleBinomialInputs(data,"event","1","no-missing-values","binary",true,true,"independent-common-probability");
 assert.deepEqual(prepared,{outcomeColumn:"event",successLevel:"1",failureLevel:"0",successes:4,failures:4,trials:8,totalRows:8,completeRows:8,missingRows:0});
 assert.deepEqual(data.event,[0,1,0,1,1,0,1,0]);
});

test("requires confirmed binary measurement, independent Bernoulli trials, and a common success probability",()=>{
 const data={event:[0,1,0,1]};
 assert.throws(()=>prepareOneSampleBinomialInputs(data,"event",1,"no-missing-values","binary",false,true,"independent-common-probability"),/measurement scale/);
 assert.throws(()=>prepareOneSampleBinomialInputs(data,"event",1,"no-missing-values","binary",true,false,"independent-common-probability"),/Independent Bernoulli/);
 assert.throws(()=>prepareOneSampleBinomialInputs(data,"event",1,"no-missing-values","binary",true,true,"unsure"),/common success probability/);
 assert.throws(()=>prepareOneSampleBinomialInputs(data,"event",1,"no-missing-values","continuous",true,true,"independent-common-probability"),/measurement scale/);
});

test("requires exactly two observed levels and an explicitly observed success category",()=>{
 const common=["no-missing-values","binary",true,true,"independent-common-probability"];
 assert.throws(()=>prepareOneSampleBinomialInputs({event:[1,1,1]},"event",1,...common),/exactly two observed binary levels/);
 assert.throws(()=>prepareOneSampleBinomialInputs({event:[0,1,0]},"event",2,...common),/not present/);
 assert.throws(()=>prepareOneSampleBinomialInputs({event:[0,1,2]},"event",1,...common),/exactly two observed binary levels/);
});

test("requires a prespecified complete-case policy and reports excluded trials",()=>{
 const data={event:[1,0,null,"",1,0]};
 assert.throws(()=>prepareOneSampleBinomialInputs(data,"event",1,"not-prespecified","binary",true,true,"independent-common-probability"),/prespecified complete-case policy/);
 const prepared=prepareOneSampleBinomialInputs(data,"event",1,"exclude-complete-cases-prespecified","binary",true,true,"independent-common-probability");
 assert.equal(prepared.successes,2);assert.equal(prepared.failures,2);assert.equal(prepared.trials,4);assert.equal(prepared.missingRows,2);
});

test("delegates exact binomial inference with explicit p0, alternative, and confidence level",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-binomial-rstats-1.43.0.json",import.meta.url),"utf8"));
 const values=[...Array(fixture.args.successes).fill("event"),...Array(fixture.args.trials-fixture.args.successes).fill("no-event")];
 let call;
 const execution=executeOneSampleBinomialTest({event:values},"event","event",fixture.args.p,fixture.args.alternative,"no-missing-values",fixture.args.confLevel,"binary",true,true,"independent-common-probability",(x,n,options)=>{call={x,n,options};return fixture.expected;});
 assert.deepEqual(call,{x:35,n:54,options:{p:0.5,alternative:"greater",confLevel:0.99}});
 assert.equal(execution.methodId,"one-sample-exact-binomial");assert.equal(execution.successes,35);assert.equal(execution.failures,19);assert.equal(execution.trials,54);
 assert.equal(execution.result.pValue,0.020111782047858445);assert.deepEqual(execution.result.confInt,[0.48128285624065131,1]);
});

test("rejects invalid p0, alternative, confidence level, unavailable export, and malformed API results",()=>{
 const data={event:[1,0,1,0]};
 const run=(p,alternative,level,fn)=>executeOneSampleBinomialTest(data,"event",1,p,alternative,"no-missing-values",level,"binary",true,true,"independent-common-probability",fn);
 assert.throws(()=>run(-0.1,"two.sided",0.95,()=>({})),/between 0 and 1/);
 assert.throws(()=>run(0.5,"unsure",0.95,()=>({})),/alternative/);
 assert.throws(()=>run(0.5,"two.sided",0.8,()=>({})),/confidence level/);
 assert.throws(()=>run(0.5,"two.sided",0.95,null),/binomTest export/);
 assert.throws(()=>run(0.5,"two.sided",0.95,()=>({method:"wrong"})),/invalid one-sample result/);
});


test("delegates prespecified one-sample proportion inference with continuity correction to propTest",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-proportion-chi-square-rstats-1.43.0.json",import.meta.url),"utf8"));
 const values=[...Array(fixture.args.successes).fill("event"),...Array(fixture.args.trials-fixture.args.successes).fill("no-event")];
 let call;
 const execution=executeOneSampleProportionChiSquare({event:values},"event","event",fixture.args.p,fixture.args.alternative,"no-missing-values",fixture.args.confLevel,"binary",true,true,"independent-common-probability","yes",(x,n,options)=>{call={x,n,options};return fixture.expected;});
 assert.deepEqual(call,{x:25,n:170,options:{p:0.183,alternative:"greater",confLevel:0.99,correct:true}});
 assert.equal(execution.methodId,"one-sample-proportion-chi-square");assert.equal(execution.successes,25);assert.equal(execution.failures,145);assert.equal(execution.trials,170);
 assert.ok(Math.abs(execution.expectedSuccesses-31.11)<1e-10);assert.ok(Math.abs(execution.expectedFailures-138.89)<1e-10);
 assert.equal(execution.result.statistic,1.2382366514838381);assert.equal(execution.result.pValue,0.86709441755184646);assert.deepEqual(execution.result.confInt,[0.09243856304741678,1]);
});

test("rejects an unprespecified asymptotic test, p0 endpoints, sparse expected counts, and API warnings",()=>{
 const data={event:[...Array(5).fill(1),...Array(5).fill(0)]};
 const run=(p,prespec,fn)=>executeOneSampleProportionChiSquare(data,"event",1,p,"two.sided","no-missing-values",0.95,"binary",true,true,"independent-common-probability",prespec,fn);
 assert.throws(()=>run(0.5,"no",()=>({})),/must have been prespecified/);
 assert.throws(()=>run(0,"yes",()=>({})),/strictly between 0 and 1/);
 assert.throws(()=>run(1,"yes",()=>({})),/strictly between 0 and 1/);
 assert.throws(()=>run(0.1,"yes",()=>({})),/at least five expected/);
 const warned={method:"1-sample proportions test with continuity correction",statisticName:"X-squared",statistic:0,parameter:1,parameterName:"df",pValue:1,confInt:[0,1],confLevel:0.95,estimate:0.5,nullValue:0.5,alternative:"two.sided",warnings:["Chi-squared approximation may be incorrect"]};
 assert.throws(()=>run(0.5,"yes",()=>warned),/invalid or approximation-warning/);
});


test("delegates a provenance-confirmed one-sample z-test to the public zTest API",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-z-test-rstats-1.43.0.json",import.meta.url),"utf8"));
 let call;
 const execution=executeOneSampleZTest({outcome:fixture.args.x},"outcome",fixture.args.mu,fixture.args.sigmaX,fixture.args.alternative,"no-missing-values",fixture.args.confLevel,"continuous",true,true,true,"Validated external population reference for the same process",(x,options)=>{call={x,options};return fixture.expected;});
 assert.deepEqual(call,{x:fixture.args.x,options:{mu:0,sigmaX:1,alternative:"two.sided",confLevel:0.95}});
 assert.equal(execution.methodId,"one-sample-z-test-known-sigma");assert.equal(execution.completeRows,10);assert.equal(execution.result.statistic,-0.5685916260598888);
 assert.equal(execution.result.pValue,0.569633308985211);assert.equal(execution.result.estimate,-0.1798044596847999);assert.deepEqual(execution.result.confInt,[-0.7995994919893612,0.43999057261976143]);
});

test("accepts only the correctly open one-sided z confidence interval",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-z-test-rstats-1.43.0.json",import.meta.url),"utf8"));
 const oneSided={...fixture.expected,alternative:"greater",confInt:[0.1,Infinity]};
 const execution=executeOneSampleZTest({outcome:fixture.args.x},"outcome",0,1,"greater","no-missing-values",0.95,"continuous",true,true,true,"External validation",(x,options)=>oneSided);
 assert.equal(execution.result.confInt[0],0.1);assert.equal(execution.result.confInt[1],Infinity);
 const invalid={...oneSided,confInt:[-Infinity,Infinity]};
 assert.throws(()=>executeOneSampleZTest({outcome:fixture.args.x},"outcome",0,1,"greater","no-missing-values",0.95,"continuous",true,true,true,"External validation",()=>invalid),/invalid one-sample result/);
});

test("rejects an unconfirmed or undocumented population SD and malformed zTest results",()=>{
 const data={outcome:[1,2,3]};const run=(confirmed,source,fn)=>executeOneSampleZTest(data,"outcome",0,1,"two.sided","no-missing-values",0.95,"continuous",true,true,confirmed,source,fn);
 assert.throws(()=>run(false,"external source",()=>({})),/explicitly confirmed/);
 assert.throws(()=>run(true,"",()=>({})),/source and applicability rationale/);
 assert.throws(()=>run(true,"external source",()=>({method:"One-sample z-Test",statisticName:"z",statistic:0,pValue:1,confInt:[-Infinity,1],confLevel:0.95,estimate:2,nullValue:0,alternative:"two.sided",warnings:[]})),/invalid one-sample result/);
 assert.throws(()=>executeOneSampleZTest({outcome:[1,2]},"outcome",0,1,"two.sided","no-missing-values",0.95,"continuous",true,true,true,"external source",()=>({})),/at least three/);
});


test("delegates one-sample signed-rank inference and location-scale interval to wilcoxTest",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-wilcoxon-rstats-1.43.0.json",import.meta.url),"utf8"));
 let call;
 const execution=executeOneSampleWilcoxon({outcome:fixture.args.x},"outcome",fixture.args.mu,fixture.args.alternative,"no-missing-values",0.95,"continuous",true,true,true,"signed-rank-location-shift",(x,options)=>{call={x,options};return fixture.expected;});
 assert.deepEqual(call,{x:fixture.args.x,options:{mu:0,alternative:"two.sided",exact:null,correct:true,confInt:true,confLevel:0.95}});
 assert.equal(execution.methodId,"one-sample-wilcoxon-signed-rank");assert.equal(execution.sample.length,10);
 assert.equal(execution.result.method,"Wilcoxon signed rank exact test");assert.equal(execution.result.statistic,25);assert.equal(execution.result.pValue,0.845703125);
 assert.equal(execution.result.estimate,-0.13392499853775763);assert.equal(execution.result.confLevel,0.951171875);
 assert.deepEqual(execution.result.confInt,[-0.7888015397148749,0.8778977588831114]);assert.equal(execution.shiftEstimate,-0.13392499853775763);
 assert.equal(execution.diagnostics.positiveDifferences,4);assert.equal(execution.diagnostics.negativeDifferences,6);assert.equal(execution.diagnostics.zeroDifferences,0);
});

test("rejects unsupported signed-rank estimands, symmetry, dependence, and malformed results",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/one-sample-wilcoxon-rstats-1.43.0.json",import.meta.url),"utf8"));
 const run=(symmetry,independent,estimand,fn)=>executeOneSampleWilcoxon({outcome:fixture.args.x},"outcome",0,"two.sided","no-missing-values",0.95,"continuous",true,independent,symmetry,estimand,fn);
 assert.throws(()=>run(false,true,"signed-rank-location-shift",()=>fixture.expected),/symmetry/);
 assert.throws(()=>run(true,false,"signed-rank-location-shift",()=>fixture.expected),/independent observations/);
 assert.throws(()=>run(true,true,"median-or-quantile-difference",()=>fixture.expected),/explicitly selected/);
 const malformed={...fixture.expected,confInt:[-Infinity,Infinity]};
 assert.throws(()=>run(true,true,"signed-rank-location-shift",()=>malformed),/invalid one-sample signed-rank result/);
});

test("tTOST mean-equivalence adapter maps one-sample, Welch, and paired designs to the public API",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../fixtures/t-tost-mean-equivalence-r-oracle.json",import.meta.url),"utf8"));
 const makeResult=(item,options)=>({
  method:item.expected.method,hypothesis:"EQU",
  lower:{...item.expected.lower},upper:{...item.expected.upper},pValue:item.expected.pValue,
  raw:{...item.expected.raw,confInt:[...item.expected.raw.confInt]},
  smd:{...item.expected.smd,confInt:[...item.expected.smd.confInt]},
  bounds:{raw:[...options.eqb]},confLevel:0.9,warnings:[]
 });
 const contexts=[
  {id:"one-sample-non-equivalent-nonzero-reference",design:"one-sample-vs-reference",data:{outcome:fixture.cases[2].args.x},context:{outcomeColumn:"outcome",measurementType:"continuous",measurementTypeConfirmed:true,independentUnitsConfirmed:true,missingHandling:"no-missing-values",mu:5.5,muConfirmed:true,muSource:"Protocol",lowerBound:-0.3,upperBound:0.3,boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"}},
  {id:"independent-welch-not-equivalent",design:"two-independent-groups",data:{outcome:[...fixture.cases[0].args.x,...fixture.cases[0].args.y],group:[...fixture.cases[0].args.x.map(()=>"A"),...fixture.cases[0].args.y.map(()=>"B")]},context:{outcomeColumn:"outcome",groupColumn:"group",groupLevels:["A","B"],group1Level:"A",measurementType:"continuous",measurementTypeConfirmed:true,independentUnitsConfirmed:true,missingHandling:"no-missing-values",mu:0,muConfirmed:true,muSource:"Protocol",lowerBound:-0.5,upperBound:0.5,boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"}},
  {id:"paired-equivalent",design:"paired-two-conditions",data:{first:fixture.cases[1].args.x,second:fixture.cases[1].args.y},context:{firstColumn:"first",secondColumn:"second",pairingStructure:"same-unit-one-pair-per-row",independentPairsConfirmed:true,sameConstructConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true,missingHandling:"no-missing-values",mu:0,muConfirmed:true,muSource:"Protocol",lowerBound:-3,upperBound:3,boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"}}
 ];
 for(const item of contexts){
  const expected=fixture.cases.find(x=>x.id===item.id);
  let call;
  const api=(x,y,options)=>{call={x:[...x],y:y===undefined?undefined:[...y],options};return makeResult(expected,options);};
  const result=executeTTOSTMeanEquivalence(item.data,{...item.context,design:item.design},api);
  assert.deepEqual(call.options.eqb,expected.studioBounds);
  assert.equal(call.options.mu,expected.args.mu??0);
  assert.equal(call.options.alpha,0.05);
  assert.equal(call.options.hypothesis,"EQU");
  assert.equal(call.options.eqboundType,"raw");
  assert.equal(call.options.paired,item.design==="paired-two-conditions");
  assert.equal(call.options.varEqual,false);
  assert.equal(call.options.biasCorrection,true);
  assert.equal(call.options.smdCi,"nct");
  assert.equal(call.options.rmCorrection,false);
  assert.ok(Math.abs(result.result.raw.estimate-expected.expected.raw.estimate)<1e-10);
  assert.ok(Math.abs(result.result.lower.pValue-expected.expected.lower.pValue)<1e-10);
  assert.ok(Math.abs(result.result.upper.pValue-expected.expected.upper.pValue)<1e-10);
  assert.ok(Math.abs(result.result.pValue-expected.expected.pValue)<1e-10);
  assert.ok(Math.abs(result.result.raw.confInt[0]-expected.expected.raw.confInt[0])<1e-10);
  assert.ok(Math.abs(result.result.raw.confInt[1]-expected.expected.raw.confInt[1])<1e-10);
  assert.equal(result.equivalenceSupported,expected.expected.pValue<0.05);
  if(item.design==="one-sample-vs-reference"){assert.equal(call.y,undefined);assert.deepEqual(call.x,item.data.outcome);}
  if(item.design==="two-independent-groups"){assert.equal(call.x.length,expected.args.x.length);assert.equal(call.y.length,expected.args.y.length);assert.equal(result.group1Level,"A");assert.equal(result.group2Level,"B");}
  if(item.design==="paired-two-conditions"){assert.deepEqual(call.x,item.data.first);assert.deepEqual(call.y,item.data.second);assert.equal(result.completePairs,item.data.first.length);}
 }
});

test("tTOST mean-equivalence adapter rejects unprespecified bounds, missingness, dependence, and malformed results",()=>{
 const base={design:"one-sample-vs-reference",outcomeColumn:"outcome",measurementType:"continuous",measurementTypeConfirmed:true,independentUnitsConfirmed:true,missingHandling:"no-missing-values",mu:0,muConfirmed:true,muSource:"Protocol",lowerBound:-0.2,upperBound:0.2,boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"};
 const data={outcome:[1,2,3,4]};
 const valid={method:"One Sample t-test",hypothesis:"EQU",lower:{t:2,se:1,df:3,pValue:0.02},upper:{t:-2,se:1,df:3,pValue:0.02},pValue:0.02,raw:{estimate:0,se:1,confInt:[-0.1,0.1]},smd:{label:"Hedges's g",estimate:0,se:0.5,confInt:[-0.1,0.1]},bounds:{raw:[-0.2,0.2]},confLevel:0.9,warnings:[]};
 const api=()=>valid;
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base,muConfirmed:false},api),/prespecified finite reference/);
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base,lowerBound:0},api),/strictly straddle zero/);
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base,missingHandling:"not-prespecified"},api),/prespecified complete-case policy/);
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base,independentUnitsConfirmed:false},api),/Independent observations/);
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base,measurementType:"ordinal"},api),/continuous outcome/);
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base},()=>({...valid,pValue:0.9})),/invalid equivalence result/);
 assert.throws(()=>executeTTOSTMeanEquivalence({outcome:[1,2],first:[1,2],second:[2,3]},{...base,design:"paired-two-conditions",firstColumn:"first",secondColumn:"second",pairingStructure:"repeated-measures-many-rows",independentPairsConfirmed:true,sameConstructConfirmed:true},api),/one same-unit pair per row/);
});

test("paired tTOST requires and applies the distinct prespecified complete-pair policy",()=>{
 const data={first:[1,2,null,4,5],second:[1.2,2.1,3.1,null,5.2]};
 const base={design:"paired-two-conditions",firstColumn:"first",secondColumn:"second",
  pairingStructure:"same-unit-one-pair-per-row",independentPairsConfirmed:true,sameConstructConfirmed:true,
  measurementType:"continuous",measurementTypeConfirmed:true,mu:0,muConfirmed:true,muSource:"Protocol",
  lowerBound:-0.5,upperBound:0.5,boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"};
 const valid={method:"Paired t-test",hypothesis:"EQU",lower:{t:2,se:1,df:2,pValue:0.02},
  upper:{t:-2,se:1,df:2,pValue:0.02},pValue:0.02,raw:{estimate:0,se:1,confInt:[-0.1,0.1]},
  smd:{label:"Hedges's g",estimate:0,se:0.5,confInt:[-0.1,0.1]},
  bounds:{raw:[-0.5,0.5]},confLevel:0.9,warnings:[]};
 let call;
 const api=(x,y,options)=>{call={x:[...x],y:[...y],options};return valid;};
 assert.throws(()=>executeTTOSTMeanEquivalence(data,{...base,missingHandling:"no-missing-values"},api),/prespecified complete-pair exclusion policy/);
 const result=executeTTOSTMeanEquivalence(data,{...base,missingHandling:"exclude-complete-pairs-prespecified"},api);
 assert.deepEqual(call.x,[1,2,5]);
 assert.deepEqual(call.y,[1.2,2.1,5.2]);
 assert.equal(call.options.paired,true);
 assert.equal(result.completePairs,3);
 assert.equal(result.excludedPairs,2);
 assert.equal(result.missingFirst,1);
 assert.equal(result.missingSecond,1);
 assert.equal(result.equivalenceSupported,true);
});


test("bootstrap tTOST uses the confirmed seed and restores the caller RNG state",()=>{
 const data={outcome:[1.01,0.98,1.02,1.04,0.99,1.03]};
 const context={design:"one-sample-vs-reference",outcomeColumn:"outcome",measurementType:"continuous",
  measurementTypeConfirmed:true,independentUnitsConfirmed:true,missingHandling:"no-missing-values",
  requestedEquivalenceProcedure:"bootstrap-tost",settingsConfirmed:true,R:19,bootCi:"stud",seed:11,
  mu:1,muConfirmed:true,muSource:"Protocol",lowerBound:-0.1,upperBound:0.1,
  boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"};
 const valid={method:"Bootstrapped One Sample t-test",hypothesis:"EQU",
  lower:{t:2,se:0.1,df:5,pValue:0.02},upper:{t:-2,se:0.1,df:5,pValue:0.03},pValue:0.03,
  raw:{estimate:0.01,se:0.02,confInt:[-0.04,0.06]},
  smd:{label:"Hedges's g",estimate:0.1,se:0.2,confInt:[-0.3,0.4]},
  bounds:{raw:[-0.1,0.1]},confLevel:0.9,warnings:[],R:19,bootCi:"stud",
  boot:{raw:[...Array(18).fill(0.01),NaN],smd:Array(19).fill(0.1)}};
 const original=new Int32Array([1,2,3,4]);let state=new Int32Array(original),seedCalls=[],call;
 const rng={getRandomSeed:()=>new Int32Array(state),setSeed:seed=>{seedCalls.push(seed);state=new Int32Array([seed,0,0,0]);},
  setRandomSeed:value=>{assert.ok(value instanceof Int32Array);state=new Int32Array(value);}};
 const api=(x,y,options)=>{call={x:[...x],y,options,state:new Int32Array(state)};return valid;};
 const result=executeBootTTOSTMeanEquivalence(data,context,api,rng);
 assert.deepEqual(call.x,data.outcome);
 assert.equal(call.y,undefined);
 assert.equal(call.options.mu,1);
 assert.deepEqual(call.options.eqb,[-0.1,0.1]);
 assert.equal(call.options.R,19);
 assert.equal(call.options.bootCi,"stud");
 assert.equal(call.options.paired,false);
 assert.equal(seedCalls[0],11);
 assert.deepEqual(state,original);
 assert.equal(result.validReplicates,18);
 assert.equal(result.invalidReplicates,1);
 assert.equal(result.seed,11);
 assert.equal(result.equivalenceSupported,true);
 assert.equal(result.methodId,"boot-t-tost-mean-equivalence");
 assert.throws(()=>executeBootTTOSTMeanEquivalence(data,{...context,requestedEquivalenceProcedure:"parametric-tost"},api,rng),/prespecified and confirmed/);
 assert.deepEqual(state,original);
});

test("bootstrap tTOST restores RNG state even when the bootstrap API throws",()=>{
 const data={outcome:[1,2,3,4]};
 const context={design:"one-sample-vs-reference",outcomeColumn:"outcome",measurementType:"continuous",
  measurementTypeConfirmed:true,independentUnitsConfirmed:true,missingHandling:"no-missing-values",
  requestedEquivalenceProcedure:"bootstrap-tost",settingsConfirmed:true,mu:0,muConfirmed:true,muSource:"Protocol",
  lowerBound:-1,upperBound:1,boundsConfirmed:true,boundsScale:"raw-difference",boundsSource:"Protocol"};
 const original=new Int32Array([5,6,7,8]);let state=new Int32Array(original);
 const rng={getRandomSeed:()=>new Int32Array(state),setSeed:seed=>{state=new Int32Array([seed,0,0,0]);},setRandomSeed:value=>{state=new Int32Array(value);}};
 assert.throws(()=>executeBootTTOSTMeanEquivalence(data,context,()=>{throw new Error("bootstrap failed");},rng),/bootstrap failed/);
 assert.deepEqual(state,original);
});

test("Cochran's Q builds only explicitly confirmed complete binary blocks and delegates inference",()=>{
 const data={event:[1,0,1,0,1,0,1,1,0],subject:["a","a","a","b","b","b","c","c","c"],condition:["A","B","C","A","B","C","A","B","C"]};
 let received;
 const execution=executeCochranQ(data,"event","subject","condition",["A","B","C"],1,"no-missing-values","binary",true,true,matrix=>{
  received=matrix;return {method:"Cochran's Q test",statistic:2,statisticName:"Q",parameter:2,pValue:0.36787944117144233};
 });
 assert.deepEqual(received,[[1,0,1],[0,1,0],[1,1,0]]);
 assert.equal(execution.methodId,"cochran-q-complete-block-binary-omnibus");
 assert.equal(execution.completeBlocks,3);assert.equal(execution.informativeBlocks,3);
 assert.deepEqual(execution.successCounts,[{level:"A",successes:2,n:3},{level:"B",successes:2,n:3},{level:"C",successes:1,n:3}]);
 assert.equal(execution.result.statistic,2);assert.equal(execution.result.parameter,2);
});
test("Cochran's Q rejects unconfirmed scale/dependence, missingness, duplicate cells, and malformed results",()=>{
 const data={y:[1,0,1,0,1,0,1,null,0],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 const run=(scale,independent,fn=()=>({method:"Cochran's Q test",statistic:1,statisticName:"Q",parameter:2,pValue:0.5}))=>executeCochranQ(data,"y","b","c",["A","B","C"],1,"exclude-incomplete-blocks-prespecified",scale,true,independent,fn);
 assert.throws(()=>run("continuous",true),/binary/);
 assert.throws(()=>run("binary",false),/Independent blocks/);
 assert.throws(()=>prepareCochranQInputs(data,"y","b","c",["A","B","C"],1,"no-missing-values"),/prespecified/);
 const duplicate={y:[1,0,1,0,1,0,1,0,0],b:data.b,c:["A","B","C","A","B","C","A","A","C"]};
 assert.throws(()=>prepareCochranQInputs(duplicate,"y","b","c",["A","B","C"],1,"no-missing-values"),/Duplicate/);
 assert.throws(()=>run("binary",true,()=>({method:"wrong",statistic:1,statisticName:"Q",parameter:2,pValue:0.5})),/invalid Cochran's Q/);
 const noDiscordance={y:[1,1,1,0,0,0,1,1,1],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 assert.throws(()=>prepareCochranQInputs(noDiscordance,"y","b","c",["A","B","C"],1,"no-missing-values"),/No complete block has discordant responses/);
});

test("Friedman prepares confirmed complete blocks and delegates the omnibus statistic",()=>{
 const data={outcome:[5.4,5.5,5.55,5.85,5.7,5.75,5.2,5.6,5.5,5.55,5.5,5.4,5.9,5.85,5.7],
  participant:["p1","p1","p1","p2","p2","p2","p3","p3","p3","p4","p4","p4","p5","p5","p5"],
  condition:["A","B","C","A","B","C","A","B","C","A","B","C","A","B","C"]};
 let received;
 const result=executeFriedman(data,"outcome","participant","condition",["A","B","C"],"no-missing-values","continuous",true,[],false,matrix=>{
  received=matrix;return {method:"Friedman rank sum test",statistic:0.4,statisticName:"Friedman chi-squared",parameter:2,pValue:0.8187307530779818};
 });
 assert.deepEqual(received,[[5.4,5.5,5.55],[5.85,5.7,5.75],[5.2,5.6,5.5],[5.55,5.5,5.4],[5.9,5.85,5.7]]);
 assert.equal(result.methodId,"friedman-complete-block-omnibus");
 assert.equal(result.completeBlocks,5);assert.equal(result.informativeBlocks,5);
 assert.equal(result.result.statistic,0.4);assert.equal(result.result.parameter,2);
});
test("Friedman maps only explicitly ordered ordinal levels and rejects incomplete or uninformative blocks",()=>{
 const data={y:["low","medium","high","medium","high","low","high","low","medium"],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 const prepared=prepareFriedmanInputs(data,"y","b","c",["A","B","C"],"no-missing-values","ordinal",true,["low","medium","high"],true);
 assert.deepEqual(prepared.matrix,[[1,2,3],[2,3,1],[3,1,2]]);assert.equal(prepared.ordinalOrderApplied,true);
 assert.throws(()=>prepareFriedmanInputs(data,"y","b","c",["A","B","C"],"no-missing-values","ordinal",true,["low","medium","high"],false),/confirmed complete category order/);
 const incomplete={y:[1,2,3,2,3,1,3,1,null],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 assert.throws(()=>prepareFriedmanInputs(incomplete,"y","b","c",["A","B","C"],"no-missing-values","continuous",true,[],false),/prespecified/);
 const flat={y:[1,1,1,2,2,2,3,3,3],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 assert.throws(()=>prepareFriedmanInputs(flat,"y","b","c",["A","B","C"],"no-missing-values","continuous",true,[],false),/within-block variation/);
});

test("Quade prepares interval-scale complete blocks and delegates weighted-rank inference",()=>{
 const data={outcome:[5.4,5.5,5.55,5.85,5.7,5.75,5.2,5.6,5.5,5.55,5.5,5.4,5.9,5.85,5.7],
  participant:["p1","p1","p1","p2","p2","p2","p3","p3","p3","p4","p4","p4","p5","p5","p5"],
  condition:["A","B","C","A","B","C","A","B","C","A","B","C","A","B","C"]};
 let received;
 const result=executeQuade(data,"outcome","participant","condition",["A","B","C"],"no-missing-values","continuous",true,true,true,matrix=>{
  received=matrix;return {method:"Quade test",statistic:0.20634920634920637,statisticName:"Quade F",parameter:[2,8],pValue:0.8177464498805584};
 });
 assert.deepEqual(received,[[5.4,5.5,5.55],[5.85,5.7,5.75],[5.2,5.6,5.5],[5.55,5.5,5.4],[5.9,5.85,5.7]]);
 assert.equal(result.methodId,"quade-complete-block-weighted-rank-omnibus");
 assert.deepEqual(result.result.parameter,[2,8]);assert.equal(result.completeBlocks,5);
 assert.equal(result.additiveBlockEffectsConfirmed,true);
});
test("Quade refuses ordinal outcomes, unconfirmed assumptions, and invalid F references",()=>{
 const data={y:[1,2,3,2,3,1,3,1,2],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 const run=(scale,independent,additive,fn=()=>({method:"Quade test",statistic:1,statisticName:"Quade F",parameter:[2,4],pValue:0.5}))=>executeQuade(data,"y","b","c",["A","B","C"],"no-missing-values",scale,true,independent,additive,fn);
 assert.throws(()=>run("ordinal",true,true),/interval-scale/);
 assert.throws(()=>run("continuous",false,true),/Independent blocks/);
 assert.throws(()=>run("continuous",true,false),/Additive block effects/);
 assert.throws(()=>run("continuous",true,true,()=>({method:"Quade test",statistic:1,statisticName:"Quade F",parameter:[2,5],pValue:0.5})),/invalid Quade result/);
});

test("Friedman Nemenyi many-to-one places the explicit control first and validates adjusted z tests",()=>{
 const data={y:[1.2,3.4,2.2,0.8,2.9,1.9,1.5,3.1,2.5,2.0,3.3,2.1,0.9,2.2,3.0],
  b:["p1","p1","p1","p2","p2","p2","p3","p3","p3","p4","p4","p4","p5","p5","p5"],
  c:["B","A","C","B","A","C","B","A","C","B","A","C","B","A","C"]};
 const prepared=prepareFriedmanManyOneInputs(data,"y","b","c",["A","B","C"],"B","no-missing-values","continuous",true,[],false);
 assert.deepEqual(prepared.conditionLevels,["B","A","C"]);
 assert.deepEqual(prepared.matrix[0],[1.2,3.4,2.2]);
 let received;
 const result=executeFriedmanNemenyiManyOne(data,"y","b","c",["A","B","C"],"B","no-missing-values","continuous",true,[],false,true,"nemenyi",matrix=>{
  received=matrix;return {method:"Nemenyi-Wilcoxon-Wilcox-Miller many-to-one test for a two-way balanced complete block design",
   dist:"z",pAdjustMethod:"single-step",statistic:[[2.64],[1.62]],pValue:[[0.008530012672072035],[0.10423199550935365]]};
 });
 assert.deepEqual(received,prepared.matrix);
 assert.deepEqual(result.treatmentLevels,["A","C"]);
 assert.equal(result.controlGroupLevel,"B");
 assert.equal(result.result.pValue[0][0],0.008530012672072035);
});
test("Friedman Nemenyi many-to-one refuses unconfirmed omnibus results and invalid result shapes",()=>{
 const data={y:[1,2,3,2,3,1,3,1,2],b:["a","a","a","b","b","b","c","c","c"],c:["A","B","C","A","B","C","A","B","C"]};
 const run=(rejected,procedure,fn=()=>({method:"Nemenyi-Wilcoxon-Wilcox-Miller many-to-one test for a two-way balanced complete block design",dist:"z",pAdjustMethod:"single-step",statistic:[[1],[2]],pValue:[[0.5],[0.6]]}))=>executeFriedmanNemenyiManyOne(data,"y","b","c",["A","B","C"],"A","no-missing-values","continuous",true,[],false,rejected,procedure,fn);
 assert.throws(()=>run(false,"nemenyi"),/must reject/);
 assert.throws(()=>run(true,"dunn"),/explicitly prespecified/);
 assert.throws(()=>run(true,"nemenyi",()=>({method:"wrong",dist:"z",pAdjustMethod:"single-step",statistic:[[1],[2]],pValue:[[0.5],[0.6]]})),/invalid many-to-one result/);
});


test("Dunnett reorders the selected control before all treatments without changing observations",()=>{
 const data={y:[10,11,9,20,21,19,30,31,29],group:["Z","Z","Z","A","A","A","M","M","M"]};
 const prepared=prepareDunnettInputs(data,"y","group",["A","M","Z"],"Z","no-missing-values");
 assert.deepEqual(prepared.controlGroupLevel,"Z");
 assert.deepEqual(prepared.treatmentLevels,["A","M"]);
 assert.deepEqual(prepared.apiGroupOrder,["DUNNETT_CONTROL","DUNNETT_TREATMENT_0001","DUNNETT_TREATMENT_0002"]);
 assert.deepEqual(prepared.x,[10,11,9,20,21,19,30,31,29]);
 assert.deepEqual(prepared.g,["DUNNETT_CONTROL","DUNNETT_CONTROL","DUNNETT_CONTROL",
  "DUNNETT_TREATMENT_0001","DUNNETT_TREATMENT_0001","DUNNETT_TREATMENT_0001",
  "DUNNETT_TREATMENT_0002","DUNNETT_TREATMENT_0002","DUNNETT_TREATMENT_0002"]);
});

test("Dunnett delegates simultaneous inference and maps returned contrasts to the selected control",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 let call;
 const result=executeDunnett(data,"y","group",["A","B","C"],"B","greater","no-missing-values",(x,g,options)=>{
  call={x,g,options};
  return {method:"Dunnett's-test for multiple comparisons with one control",
   statistic:[[2.1],[3.2]],pValue:[[0.04],[0.01]],rowNames:["DUNNETT_TREATMENT_0001","DUNNETT_TREATMENT_0002"],
   colNames:["DUNNETT_CONTROL"],pAdjustMethod:"single-step",warnings:[]};
 });
 assert.deepEqual(call.options,{alternative:"greater"});
 assert.equal(call.g[0],"DUNNETT_CONTROL");
 assert.equal(result.methodId,"dunnett-many-to-one-means");
 assert.deepEqual(result.result.colNames,["B"]);
 assert.deepEqual(result.result.rowNames,["A","C"]);
 assert.deepEqual(result.treatmentLevels,["A","C"]);
});

test("Dunnett rejects unprespecified missingness, insufficient groups, bad alternatives, and malformed API results",()=>{
 const data={y:[1,2,3,4,5,6,7,8,9],group:["A","A","A","B","B","B","C","C","C"]};
 assert.throws(()=>prepareDunnettInputs({...data,y:[1,null,3,4,5,6,7,8,9]},"y","group",["A","B","C"],"A","no-missing-values"),/prespecified complete-case policy/);
 assert.throws(()=>prepareDunnettInputs(data,"y","group",["A","B"],"A","no-missing-values"),/at least three/);
 assert.throws(()=>executeDunnett(data,"y","group",["A","B","C"],"A","unsure","no-missing-values",()=>({})),/prespecified/);
 assert.throws(()=>executeDunnett(data,"y","group",["A","B","C"],"A","two.sided","no-missing-values",()=>({method:"wrong",pAdjustMethod:"single-step",statistic:[[1],[2]],pValue:[[0.5],[0.6]],rowNames:["B","C"],colNames:["A"]})),/invalid Dunnett result/);
});


test("Dunn many-to-one encodes the selected control first and preserves continuous rank input alignment",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 const prepared=prepareDunnManyOneInputs(data,"y","group",["A","B","C"],"B","no-missing-values","continuous",true,[],false);
 assert.equal(prepared.controlGroupLevel,"B");
 assert.deepEqual(prepared.treatmentLevels,["A","C"]);
 assert.deepEqual(prepared.x,[2.9,3.1,3.6,1.2,2.3,1.8,4,4.4,5.2]);
 assert.deepEqual(prepared.apiGroupOrder,["DUNN_CONTROL","DUNN_TREATMENT_0001","DUNN_TREATMENT_0002"]);
 assert.equal(prepared.g[0],"DUNN_CONTROL");
 assert.equal(prepared.g[3],"DUNN_TREATMENT_0001");
 assert.equal(prepared.g[6],"DUNN_TREATMENT_0002");
});

test("Dunn many-to-one preserves explicitly confirmed ordinal category order",()=>{
 const data={y:["low","high","medium","medium","low","high","high","medium","low"],group:["A","A","A","B","B","B","C","C","C"]};
 const prepared=prepareDunnManyOneInputs(data,"y","group",["A","B","C"],"C","no-missing-values","ordinal",true,["low","medium","high"],true);
 assert.equal(prepared.ordinalOrderApplied,true);
 assert.deepEqual(prepared.orderedLevels,["low","medium","high"]);
 assert.deepEqual(prepared.x,[3,2,1,1,3,2,2,1,3]);
});

test("Dunn many-to-one delegates single-step simultaneous inference and maps tie warnings",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 let call;
 const result=executeDunnManyOne(data,"y","group",["A","B","C"],"B","no-missing-values","continuous",true,[],false,"less","rejected",(x,g,options)=>{
  call={x,g,options};
  return {method:"Dunn's many-to-one test",statistic:[[1.34],[2.68]],pValue:[[0.30],[0.01]],
   rowNames:["DUNN_TREATMENT_0001","DUNN_TREATMENT_0002"],colNames:["DUNN_CONTROL"],
   pAdjustMethod:"single-step",warnings:["Ties are present; tie correction was applied."]};
 });
 assert.deepEqual(call.options,{pAdjustMethod:"single-step",alternative:"less"});
 assert.equal(call.g[0],"DUNN_CONTROL");
 assert.equal(result.methodId,"dunn-many-to-one-after-kruskal");
 assert.deepEqual(result.result.colNames,["B"]);
 assert.deepEqual(result.result.rowNames,["A","C"]);
 assert.deepEqual(result.result.warnings,["Ties are present; tie correction was applied."]);
});

test("Dunn many-to-one rejects unconfirmed ordinal order, missingness, bad alternatives, and malformed API output",()=>{
 const data={y:["low","high","medium","medium","low","high","high","medium","low"],group:["A","A","A","B","B","B","C","C","C"]};
 assert.throws(()=>prepareDunnManyOneInputs(data,"y","group",["A","B","C"],"A","no-missing-values","ordinal",true,["low","medium","high"],false),/confirmed complete category order/);
 assert.throws(()=>prepareDunnManyOneInputs({y:["low",null,"medium","medium","low","high","high","medium","low"],group:data.group},"y","group",["A","B","C"],"A","no-missing-values","ordinal",true,["low","medium","high"],true),/prespecified complete-case policy/);
 assert.throws(()=>executeDunnManyOne({y:[1,2,3,4,5,6,7,8,9],group:data.group},"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"unsure","rejected",()=>({})),/prespecified/);
 assert.throws(()=>executeDunnManyOne({y:[1,2,3,4,5,6,7,8,9],group:data.group},"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"two.sided","not-rejected",()=>({})),/requires a rejected prespecified Kruskal-Wallis omnibus test/);
 assert.throws(()=>executeDunnManyOne({y:[1,2,3,4,5,6,7,8,9],group:data.group},"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"two.sided","rejected",()=>({method:"Dunn's many-to-one test",statistic:[[1],[2]],pValue:[[0.5],[0.6]],rowNames:["B","C"],colNames:["A"],pAdjustMethod:"holm",warnings:[]})),/invalid Dunn many-to-one result/);
});


test("Conover many-to-one uses its own selected-control-first labels and preserves group alignment",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 const prepared=prepareConoverManyOneInputs(data,"y","group",["A","B","C"],"B","no-missing-values","continuous",true,[],false);
 assert.deepEqual(prepared.treatmentLevels,["A","C"]);
 assert.deepEqual(prepared.x,[2.9,3.1,3.6,1.2,2.3,1.8,4,4.4,5.2]);
 assert.deepEqual(prepared.apiGroupOrder,["CONOVER_CONTROL","CONOVER_TREATMENT_0001","CONOVER_TREATMENT_0002"]);
 assert.equal(prepared.g[0],"CONOVER_CONTROL");
 assert.equal(prepared.g[3],"CONOVER_TREATMENT_0001");
 assert.equal(prepared.g[6],"CONOVER_TREATMENT_0002");
});

test("Conover many-to-one delegates single-step multivariate-t inference and maps the result",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 let call;
 const result=executeConoverManyOne(data,"y","group",["A","B","C"],"B","no-missing-values","continuous",true,[],false,"greater","rejected",(x,g,options)=>{
  call={x,g,options};
  return {method:"Conover's many-to-one test",statistic:[[3.674234614],[7.348469228]],pValue:[[0.0184237856],[0.0005886947]],
   rowNames:["CONOVER_TREATMENT_0001","CONOVER_TREATMENT_0002"],colNames:["CONOVER_CONTROL"],
   pAdjustMethod:"single-step",dist:"t",parameter:[2,6],alternative:"greater",warnings:["Ties are present. Quantiles were corrected for ties."]};
 });
 assert.deepEqual(call.options,{pAdjustMethod:"single-step",alternative:"greater"});
 assert.equal(call.g[0],"CONOVER_CONTROL");
 assert.equal(result.methodId,"conover-many-to-one-after-kruskal");
 assert.deepEqual(result.result.colNames,["B"]);
 assert.deepEqual(result.result.rowNames,["A","C"]);
 assert.equal(result.degreesOfFreedom,6);
 assert.deepEqual(result.result.warnings,["Ties are present. Quantiles were corrected for ties."]);
});

test("Conover many-to-one rejects missing omnibus rejection and malformed multivariate-t output",()=>{
 const data={y:[1,2,3,4,5,6,7,8,9],group:["A","A","A","B","B","B","C","C","C"]};
 assert.throws(()=>executeConoverManyOne(data,"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"two.sided","not-run",()=>({})),/requires a rejected prespecified Kruskal-Wallis omnibus test/);
 assert.throws(()=>executeConoverManyOne(data,"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"two.sided","rejected",()=>({method:"Conover's many-to-one test",statistic:[[1],[2]],pValue:[[0.5],[0.6]],rowNames:["B","C"],colNames:["CONOVER_CONTROL"],pAdjustMethod:"single-step",dist:"q",parameter:[2,6],alternative:"two.sided",warnings:[]})),/invalid Conover many-to-one result/);
});


test("Steel many-to-one uses its own selected-control-first pairwise-U labels",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 const prepared=prepareSteelManyOneInputs(data,"y","group",["A","B","C"],"B","no-missing-values","continuous",true,[],false);
 assert.deepEqual(prepared.treatmentLevels,["A","C"]);
 assert.deepEqual(prepared.x,[2.9,3.1,3.6,1.2,2.3,1.8,4,4.4,5.2]);
 assert.deepEqual(prepared.apiGroupOrder,["STEEL_CONTROL","STEEL_TREATMENT_0001","STEEL_TREATMENT_0002"]);
 assert.equal(prepared.g[0],"STEEL_CONTROL");
 assert.equal(prepared.g[3],"STEEL_TREATMENT_0001");
 assert.equal(prepared.g[6],"STEEL_TREATMENT_0002");
});

test("Steel many-to-one delegates single-step normal probabilities and records distribution interpretation",()=>{
 const data={y:[1.2,2.3,1.8,2.9,3.1,3.6,4,4.4,5.2],group:["A","A","A","B","B","B","C","C","C"]};
 let call;
 const result=executeSteelManyOne(data,"y","group",["A","B","C"],"B","no-missing-values","continuous",true,[],false,"greater","no",(x,g,options)=>{
  call={x,g,options};
  return {method:"Wilcoxon, Mann, Whittney U-test for multiple comparisons with one control",
   statistic:[[1.963961012],[1.963961012]],pValue:[[0.089935512],[0.089935512]],
   rowNames:["STEEL_TREATMENT_0001","STEEL_TREATMENT_0002"],colNames:["STEEL_CONTROL"],pAdjustMethod:"single-step",warnings:[]};
 });
 assert.deepEqual(call.options,{pAdjustMethod:"single-step",alternative:"greater"});
 assert.equal(call.g[0],"STEEL_CONTROL");
 assert.equal(result.methodId,"steel-many-to-one-rank-sum");
 assert.deepEqual(result.result.colNames,["B"]);
 assert.deepEqual(result.result.rowNames,["A","C"]);
 assert.equal(result.distributionShapesComparable,"no");
 assert.equal(result.normalApproximation,true);
});

test("Steel many-to-one rejects unresolved interpretation, bad alternatives, and malformed API output",()=>{
 const data={y:[1,2,3,4,5,6,7,8,9],group:["A","A","A","B","B","B","C","C","C"]};
 assert.throws(()=>executeSteelManyOne(data,"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"unsure","yes",()=>({})),/prespecified/);
 assert.throws(()=>executeSteelManyOne(data,"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"two.sided","unknown",()=>({})),/Distribution-shape comparability/);
 assert.throws(()=>executeSteelManyOne(data,"y","group",["A","B","C"],"A","no-missing-values","continuous",true,[],false,"two.sided","yes",()=>({method:"wrong",statistic:[[1],[2]],pValue:[[0.5],[0.6]],rowNames:["B","C"],colNames:["STEEL_CONTROL"],pAdjustMethod:"holm",warnings:[]})),/invalid Steel many-to-one result/);
});


test("executes the Wilcoxon rank-sum API with explicit first-group orientation and location-shift interval", () => {
  const data = { group: ["A", "A", "A", "B", "B", "B"], outcome: [1, 2, 3, 4, 5, 6] };
  let call;
  const apiResult = {
    method: "Wilcoxon rank sum exact test", alternative: "two.sided",
    statistic: 6, statisticName: "W", pValue: 0.1,
    estimate: -3, estimateNames: "difference in location",
    confInt: [-4, -2], confLevel: 0.95, nullValue: 0, warnings: []
  };
  const execution = executeWilcoxonRankSum(
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "common-shape-location-shift", true,
    "two.sided", 0.95,
    (x, y, options) => { call = { x, y, options }; return apiResult; }
  );
  assert.deepEqual(call.x, [1, 2, 3]);
  assert.deepEqual(call.y, [4, 5, 6]);
  assert.deepEqual(call.options, {
    alternative: "two.sided", mu: 0, paired: false, exact: null,
    correct: true, confInt: true, confLevel: 0.95
  });
  assert.equal(execution.methodId, "wilcoxon-rank-sum-two-independent-groups");
  assert.equal(execution.result, apiResult);
  assert.equal(execution.confIntRequested, true);
});

test("keeps distributional rank-sum inference separate from a location-shift estimate", () => {
  const data = { group: ["A", "A", "B", "B"], outcome: [1, 2, 3, 4] };
  let options;
  const result = {
    method: "Wilcoxon rank sum exact test", alternative: "greater",
    statistic: 3, statisticName: "W", pValue: 0.25, nullValue: 0, warnings: []
  };
  const execution = executeWilcoxonRankSum(
    data, "group", "outcome", ["A", "B"], "B", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false,
    "greater", 0.95,
    (x, y, received) => { options = received; return result; }
  );
  assert.deepEqual(options, {
    alternative: "greater", mu: 0, paired: false, exact: null,
    correct: true, confInt: false, confLevel: 0.95
  });
  assert.equal(execution.confIntRequested, false);
  assert.equal(execution.result, result);
});

test("uses only a user-confirmed ordinal order to encode rank outcomes", () => {
  const data = {
    group: ["A", "A", "B", "B"],
    outcome: ["low", "high", "medium", "low"]
  };
  const prepared = prepareWilcoxonRankSumInputs(
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "ordinal", true, ["low", "medium", "high"], true, true,
    "distributional", false, "two.sided", 0.95
  );
  assert.deepEqual(prepared.samples, [[1, 3], [2, 1]]);
  assert.deepEqual(prepared.orderedLevels, ["low", "medium", "high"]);
  assert.equal(prepared.hasTies, true);
});

test("retains confirmed ordinal levels that occur only in rows excluded for missing group", () => {
  const data = {
    group: ["A", "B", "A", "B", null],
    outcome: ["low", "high", "medium", "low", "very-high"]
  };
  const prepared = prepareWilcoxonRankSumInputs(
    data, "group", "outcome", ["A", "B"], "A",
    "exclude-complete-cases-prespecified", "ordinal", true,
    ["low", "medium", "high", "very-high"], true, true,
    "distributional", false, "two.sided", 0.95
  );
  assert.deepEqual(prepared.samples, [[1, 2], [3, 1]]);
  assert.deepEqual(prepared.orderedLevels, ["low", "medium", "high", "very-high"]);
  assert.equal(prepared.excludedGroupRows, 1);
});

test("tracks complete-case exclusions and per-group sample sizes for rank-sum inputs", () => {
  const data = {
    group: ["A", "A", "B", "B", null],
    outcome: [1, null, 2, 3, 4]
  };
  const prepared = prepareWilcoxonRankSumInputs(
    data, "group", "outcome", ["A", "B"], "B",
    "exclude-complete-cases-prespecified", "continuous", true,
    [], false, true, "distributional", false, "two.sided", 0.95
  );
  assert.deepEqual(prepared.samples, [[2, 3], [1]]);
  assert.deepEqual(prepared.groupSummaries, [
    { group: "B", totalRows: 2, completeRows: 2, missingOutcome: 0, infiniteOutcome: 0 },
    { group: "A", totalRows: 2, completeRows: 1, missingOutcome: 1, infiniteOutcome: 0 }
  ]);
  assert.equal(prepared.excludedGroupRows, 1);
  assert.equal(prepared.missingOutcomeRows, 1);
  assert.equal(prepared.excludedRows, 2);
});

test("reports infinite quantitative outcomes and withholds location-shift intervals for them", () => {
  const data = { group: ["A", "A", "B", "B"], outcome: [Infinity, 1, 2, 3] };
  const prepared = prepareWilcoxonRankSumInputs(
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false, "two.sided", 0.95
  );
  assert.equal(prepared.infiniteOutcomeRows, 1);
  assert.equal(prepared.groupSummaries[0].infiniteOutcome, 1);
  assert.equal(prepared.groupSummaries[1].infiniteOutcome, 0);
  assert.throws(() => executeWilcoxonRankSum(
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "common-shape-location-shift", true,
    "two.sided", 0.95, () => { throw new Error("API must not run for a non-finite location-shift interval"); }
  ), /require finite quantitative outcomes/);
});

test("rejects unsupported rank-sum designs, unclear scales, and unprespecified missingness", () => {
  const data = { group: ["A", "A", "B", "B"], outcome: [1, 2, 3, 4] };
  const args = [
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false,
    "two.sided", 0.95
  ];
  assert.throws(() => prepareWilcoxonRankSumInputs(...args.slice(0, 4), "C", ...args.slice(5)), /first group/);
  assert.throws(() => prepareWilcoxonRankSumInputs(...args.slice(0, 6), "unknown", ...args.slice(7)), /confirmed continuous or ordinal/);
  assert.throws(() => prepareWilcoxonRankSumInputs(...args.slice(0, 10), false, ...args.slice(11)), /independent units/);
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: ["A", "A", "B", "B"], outcome: [1, null, 3, 4] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false, "two.sided", 0.95
  ), /prespecified complete-case/);
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: ["A", "A", "B", "B"], outcome: ["low", "high", "medium", "low"] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "ordinal", true, [], false, true, "distributional", false, "two.sided", 0.95
  ), /confirmed ordinal category order/);
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: ["A", "A", "B", "B"], outcome: [1, 2, 3, 4] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "common-shape-location-shift", false, "two.sided", 0.95
  ), /common-shape location-shift/);
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: ["A", "A", "B", "B"], outcome: ["low", "high", "medium", "low"] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "ordinal", true, ["low", "medium", "high"], true, true,
    "common-shape-location-shift", true, "two.sided", 0.95
  ), /quantitative scale/);
});

test("rejects ambiguous group and ordinal labels created by mixed storage types", () => {
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: [1, "1", 2, 2], outcome: [1, 2, 3, 4] },
    "group", "outcome", ["1", "2"], "1", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false, "two.sided", 0.95
  ), /Mixed group storage types/);
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: ["A", "A", "B", "B"], outcome: [1, "1", 2, 2] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "ordinal", true, ["1", "2"], true, true, "distributional", false, "two.sided", 0.95
  ), /Mixed ordinal storage types/);
  assert.throws(() => prepareWilcoxonRankSumInputs(
    { group: ["A", "A", "B", "B"], outcome: [1, 2, 3, 4] },
    "group", "outcome", ["A", null], "A", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false, "two.sided", 0.95
  ), /non-missing observed groups/);
});

test("rejects malformed rank-sum API results and missing public exports", () => {
  const data = { group: ["A", "A", "B", "B"], outcome: [1, 2, 3, 4] };
  const args = [
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "distributional", false,
    "two.sided", 0.95
  ];
  assert.throws(() => executeWilcoxonRankSum(...args, null), /wilcoxTest export/);
  assert.throws(() => executeWilcoxonRankSum(...args, () => ({
    method: "unexpected", statistic: 1, statisticName: "U", pValue: 0.5,
    nullValue: 0, alternative: "two.sided", warnings: []
  })), /invalid two-sample rank-sum result/);
  assert.throws(() => executeWilcoxonRankSum(...args, () => ({
    method: "Wilcoxon rank sum exact test", statistic: 5, statisticName: "W", pValue: 0.5,
    nullValue: 0, alternative: "two.sided", warnings: []
  })), /invalid two-sample rank-sum result/);
});

test("delegates Brunner-Munzel inference with explicit sample orientation and verified R fixture", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/brunner-munzel-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.cases.find(item => item.sourceCase === 153);
  const data = { group: [...reference.args.x.map(() => "A"), ...reference.args.y.map(() => "B")], outcome: [...reference.args.x, ...reference.args.y] };
  let call;
  const execution = executeBrunnerMunzel(
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, reference.args.alternative, reference.args.confLevel,
    (x, y, options) => { call = { x, y, options }; return { ...reference.expected, alternative: reference.args.alternative }; }
  );
  assert.deepEqual(call.x, reference.args.x);
  assert.deepEqual(call.y, reference.args.y);
  assert.deepEqual(call.options, { alternative: "two.sided", confLevel: 0.95 });
  assert.equal(execution.methodId, "brunner-munzel-relative-effect");
  assert.equal(execution.result.estimate, reference.expected.estimate);
  assert.equal(execution.result.pValue, reference.expected.pValue);
  assert.deepEqual(execution.result.confInt, reference.expected.confInt);
  assert.equal(execution.inferentialStatus, "available");
  assert.equal(execution.result.estimateNames, "P(X<Y)+.5*P(X=Y)");
});

test("preserves confirmed ordinal order, ties, and prespecified complete-case handling for Brunner-Munzel", () => {
  const data = {
    group: ["A", "B", "A", "B", "A", "B", "A", "B", "A"],
    outcome: ["low", "medium", "medium", "high", "high", "low", "low", "high", null]
  };
  const prepared = prepareBrunnerMunzelInputs(
    data, "group", "outcome", ["A", "B"], "A", "exclude-complete-cases-prespecified",
    "ordinal", true, ["low", "medium", "high"], true, true, "two.sided", 0.95
  );
  assert.deepEqual(prepared.samples, [[1, 2, 3, 1], [2, 3, 1, 3]]);
  assert.equal(prepared.hasTies, true);
  assert.equal(prepared.missingOutcomeRows, 1);
  assert.equal(prepared.groupSummaries[0].completeRows, 4);
  assert.equal(prepared.groupSummaries[1].completeRows, 4);
});

test("reports Brunner-Munzel zero-variance results without converting NaN into significance", () => {
  const data = { group: ["A", "A", "A", "B", "B", "B"], outcome: [1, 3, 2, 4, 6, 5] };
  const expected = {
    method: "Brunner-Munzel Test", statistic: Infinity, statisticName: "Brunner-Munzel Test Statistic",
    parameter: NaN, parameterName: "df", pValue: NaN, confInt: [NaN, NaN], confLevel: 0.95,
    estimate: 1, estimateNames: "P(X<Y)+.5*P(X=Y)", alternative: "two.sided", warnings: []
  };
  const result = executeBrunnerMunzel(
    data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
    "continuous", true, [], false, true, "two.sided", 0.95, () => expected
  );
  assert.equal(result.inferentialStatus, "degenerate-variance");
  assert.equal(result.diagnostics.degenerateVariance, true);
  assert.equal(Number.isNaN(result.result.pValue), true);
});

test("rejects unsupported Brunner-Munzel inputs and malformed API results", () => {
  const data = { group: ["A", "A", "B", "B"], outcome: [1, 2, 3, 4] };
  const args = [data, "group", "outcome", ["A", "B"], "A", "no-missing-values", "continuous", true, [], false, true, "two.sided", 0.95];
  assert.throws(() => prepareBrunnerMunzelInputs(...args.slice(0, 4), "C", ...args.slice(5)), /first group/);
  assert.throws(() => prepareBrunnerMunzelInputs(...args.slice(0, 10), false, ...args.slice(11)), /independent units/);
  assert.throws(() => prepareBrunnerMunzelInputs(
    { group: ["A", "A", "B", "B"], outcome: ["low", "high", "low", "high"] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values", "ordinal", true, [], false, true, "two.sided", 0.95
  ), /confirmed ordinal category order/);
  assert.throws(() => prepareBrunnerMunzelInputs(
    { group: ["A", "A", "B", "B"], outcome: [1, null, 3, 4] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values", "continuous", true, [], false, true, "two.sided", 0.95
  ), /prespecified complete-case/);
  assert.throws(() => prepareBrunnerMunzelInputs(
    { group: ["A", "B", "B"], outcome: [1, 3, 4] },
    "group", "outcome", ["A", "B"], "A", "no-missing-values", "continuous", true, [], false, true, "two.sided", 0.95
  ), /At least two complete observations/);
  assert.throws(() => executeBrunnerMunzel(...args, null), /brunnerMunzelTest export/);
  assert.throws(() => executeBrunnerMunzel(...args, () => ({
    method: "wrong", statistic: 1, statisticName: "W", parameter: 2, parameterName: "df",
    pValue: 0.5, confInt: [0, 1], confLevel: 0.95, estimate: 0.5,
    estimateNames: "wrong", alternative: "two.sided", warnings: []
  })), /invalid relative-effect result/);
});
test("forwards both one-sided Brunner-Munzel alternatives with the documented X/Y direction", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/brunner-munzel-rstats-1.43.0.json", import.meta.url), "utf8"));
  for (const sourceCase of [157, 161]) {
    const reference = fixture.cases.find(item => item.sourceCase === sourceCase);
    const data = { group: [...reference.args.x.map(() => "A"), ...reference.args.y.map(() => "B")], outcome: [...reference.args.x, ...reference.args.y] };
    let options;
    const execution = executeBrunnerMunzel(
      data, "group", "outcome", ["A", "B"], "A", "no-missing-values",
      "continuous", true, [], false, true, reference.args.alternative, reference.args.confLevel,
      (x, y, passed) => { options = passed; return { ...reference.expected, alternative: reference.args.alternative }; }
    );
    assert.deepEqual(options, { alternative: reference.args.alternative, confLevel: 0.95 });
    assert.equal(execution.result.pValue, reference.expected.pValue);
    assert.equal(execution.result.estimate, reference.expected.estimate);
  }
});

test("delegates paired Wilcoxon inference to the paired rStats.js overload and preserves first-minus-second", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.pairedCases.find(item => item.sourceCase === 1196);
  const data = { first: reference.args.x, second: reference.args.y };
  let call;
  const execution = executePairedWilcoxon(
    data, "first", "second", "no-missing-values", "continuous", true,
    true, true, true, "signed-rank-location-shift", 0, "two.sided", 0.95,
    (x, y, options) => { call = { x, y, options }; return { ...reference.expected, alternative: "two.sided" }; }
  );
  assert.deepEqual(call.x, reference.args.x);
  assert.deepEqual(call.y, reference.args.y);
  assert.deepEqual(call.options, { paired: true, mu: 0, alternative: "two.sided", exact: null, correct: true, confInt: true, confLevel: 0.95 });
  assert.equal(execution.result.statistic, reference.expected.statistic);
  assert.equal(execution.result.pValue, reference.expected.pValue);
  assert.equal(execution.result.estimate, reference.expected.estimate);
  assert.equal(execution.shiftEstimate, reference.expected.estimate);
  assert.deepEqual(execution.shiftConfInt, reference.expected.confInt);
});

test("reports centered zero differences and tied absolute deviations for paired signed-rank", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.pairedCases.find(item => item.sourceCase === 1167);
  const prepared = preparePairedWilcoxonInputs(
    { first: reference.args.x, second: reference.args.y }, "first", "second",
    "no-missing-values", 0.01
  );
  assert.equal(prepared.completePairs, 9);
  assert.equal(prepared.zeroDifferences, 0);
  assert.equal(prepared.positiveDifferences, 2);
  assert.equal(prepared.negativeDifferences, 7);
  assert.equal(prepared.tiedAbsoluteDeviationGroups, 2);
  assert.equal(prepared.tiedAbsoluteDeviationPairs, 4);
});

test("supports a prespecified nonzero paired null and exact one-sided confidence bounds", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.pairedCases.find(item => item.sourceCase === 1200);
  const execution = executePairedWilcoxon(
    { first: reference.args.x, second: reference.args.y }, "first", "second",
    "no-missing-values", "continuous", true, true, true, true,
    "signed-rank-location-shift", 0, "greater", 0.95,
    (x, y, options) => ({ ...reference.expected, confInt: reference.expected.confInt.map(value => value === "Inf" ? Infinity : value === "-Inf" ? -Infinity : value), alternative: "greater" })
  );
  assert.equal(execution.result.pValue, reference.expected.pValue);
  assert.equal(execution.shiftConfInt[0], reference.expected.confInt[0]);
  assert.equal(execution.shiftConfInt[1], Infinity);
});

test("allows all-zero paired differences under a nonzero null and keeps exact API inference", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.pairedCases.find(item => item.sourceCase === 1244);
  const execution = executePairedWilcoxon(
    { first: reference.args.x, second: reference.args.y }, "first", "second",
    "no-missing-values", "continuous", true, true, true, true,
    "signed-rank-location-shift", 0.01, "two.sided", 0.95,
    (x, y, options) => ({ ...reference.expected, alternative: "two.sided" })
  );
  assert.equal(execution.zeroDifferences, 0);
  assert.equal(execution.result.statistic, 0);
  assert.equal(execution.result.pValue, reference.expected.pValue);
  assert.equal(execution.result.estimate, 0);
});

test("requires prespecified complete-pair handling and rejects invalid paired signed-rank designs", () => {
  const data = { first: [1, 2, null, 4], second: [0, 1, 2, 2] };
  assert.throws(() => preparePairedWilcoxonInputs(data, "first", "second", "no-missing-values", 0), /prespecified complete-pair exclusion/);
  const prepared = preparePairedWilcoxonInputs(data, "first", "second", "exclude-complete-pairs-prespecified", 0);
  assert.equal(prepared.completePairs, 3);
  assert.equal(prepared.excludedPairs, 1);
  assert.equal(prepared.missingFirst, 1);
  assert.throws(() => executePairedWilcoxon(data, "first", "second", "exclude-complete-pairs-prespecified", "continuous", true, false, true, true, "signed-rank-location-shift", 0, "two.sided", 0.95, () => ({})), /same-unit pair/);
  assert.throws(() => executePairedWilcoxon(data, "first", "second", "exclude-complete-pairs-prespecified", "continuous", true, true, false, true, "signed-rank-location-shift", 0, "two.sided", 0.95, () => ({})), /Different pairs must be confirmed independent/);
  assert.throws(() => executePairedWilcoxon(data, "first", "second", "exclude-complete-pairs-prespecified", "continuous", true, true, true, false, "signed-rank-location-shift", 0, "two.sided", 0.95, () => ({})), /symmetry assumption/);
  assert.throws(() => executePairedWilcoxon(data, "first", "second", "exclude-complete-pairs-prespecified", "continuous", true, true, true, true, "mean-difference", 0, "two.sided", 0.95, () => ({})), /pseudomedian\/location-shift estimand/);
  assert.throws(() => executePairedWilcoxon(data, "first", "second", "exclude-complete-pairs-prespecified", "continuous", true, true, true, true, "signed-rank-location-shift", 0, "two.sided", 0.95, null), /wilcoxTest export/);
});
test("forwards the paired signed-rank less alternative in first-minus-second direction", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.pairedCases.find(item => item.sourceCase === 1198);
  const execution = executePairedWilcoxon(
    { first: reference.args.x, second: reference.args.y }, "first", "second",
    "no-missing-values", "continuous", true, true, true, true,
    "signed-rank-location-shift", 0, "less", 0.95,
    (x, y, options) => ({ ...reference.expected, confInt: reference.expected.confInt.map(value => value === "Inf" ? Infinity : value === "-Inf" ? -Infinity : value), alternative: "less" })
  );
  assert.equal(execution.result.pValue, reference.expected.pValue);
  assert.equal(execution.result.confInt[0], -Infinity);
  assert.equal(execution.result.confInt[1], reference.expected.confInt[1]);
});

test("uses the pinned normal-approximation branch when paired sample size reaches the API threshold", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/paired-wilcoxon-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.pairedCases.find(item => item.sourceCase === 1217);
  const execution = executePairedWilcoxon(
    { first: reference.args.x, second: reference.args.y }, "first", "second",
    "no-missing-values", "continuous", true, true, true, true,
    "signed-rank-location-shift", 0, "two.sided", 0.95,
    (x, y, options) => ({ ...reference.expected, alternative: "two.sided" })
  );
  assert.equal(execution.result.method, "Wilcoxon signed rank test with continuity correction");
  assert.equal(execution.result.pValue, reference.expected.pValue);
  assert.equal(execution.completePairs, 50);
});


test("executes Nemenyi Tukey and tie-corrected Chisquare all-pairs against the guide fixture",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/nemenyi-all-pairs-guide06-rstats-1.43.0.json",import.meta.url),"utf8"));
 const data={outcome:fixture.data.x,group:fixture.data.g};
 const levels=fixture.data.groupLevels;
 const apiGroups=levels.map((_,index)=>"NEMENYI_GROUP_"+String(index+1).padStart(4,"0"));
 const decode=matrix=>matrix.map(row=>row.map(value=>value==="NA"?NaN:Number(value)));
 for(const dist of ["Tukey","Chisquare"]){
  const reference=fixture[dist==="Tukey"?"tukey":"chisquare"];
  let apiCall;
  const execution=executeNemenyiAllPairs(
   data,"outcome","group",levels,"no-missing-values","continuous",true,[],false,true,
   "pooled-mean-rank-comparison",dist,0.05,true,
   groups=>({method:"Kruskal-Wallis rank sum test",statistic:fixture.kruskalWallis.statistic,parameter:5,pValue:fixture.kruskalWallis.pValue}),
   (x,g,options)=>{
    apiCall={x,g,options};
    return {method:reference.method,statistic:decode(reference.statistic),pValue:decode(reference.pValue),
     rowNames:apiGroups.slice(1),colNames:apiGroups.slice(0,-1),pAdjustMethod:"single-step",
     dist:reference.resultDist,alternative:"two.sided",warnings:reference.warnings};
   }
  );
  assert.deepEqual(apiCall.options,{dist});
  assert.equal(execution.omnibusRejected,true);
  assert.equal(execution.numberOfContrasts,15);
  assert.equal(execution.comparisons.length,15);
  assert.equal(execution.comparisons[0].group1,"A");
  assert.equal(execution.comparisons[0].group2,"B");
  assert.equal(execution.result.dist,reference.resultDist);
  assert.equal(execution.result.pAdjustMethod,"single-step");
  assert.deepEqual(execution.result.warnings,reference.warnings);
  execution.result.statistic.forEach((row,rowIndex)=>row.forEach((value,columnIndex)=>{
   if(columnIndex<=rowIndex)assert.ok(Math.abs(value-reference.statistic[rowIndex][columnIndex])<fixture.tolerance[dist==="Tukey"?"tukeyStatistic":"chisquareStatistic"]);
  }));
  execution.result.pValue.forEach((row,rowIndex)=>row.forEach((value,columnIndex)=>{
   if(columnIndex<=rowIndex)assert.ok(Math.abs(value-reference.pValue[rowIndex][columnIndex])<fixture.tolerance[dist==="Tukey"?"tukeyPValue":"chisquarePValue"]);
  }));
 }
});



test("executes DSCF all-pairs against the R 4.6.2 PMCMRplus fixture without an omnibus gate",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/dscf-all-pairs-mcompPMCMR-rstats-1.43.0.json",import.meta.url),"utf8"));
 const data={outcome:fixture.data.x,group:fixture.data.g},levels=fixture.data.groupLevels;
 const apiGroups=levels.map((_,index)=>"DSCF_GROUP_"+String(index+1).padStart(4,"0"));
 let apiCall;
 const execution=executeDscfAllPairs(data,"outcome","group",levels,"no-missing-values","continuous",true,[],false,
  true,"pairwise-mann-whitney-distribution",true,true,
  (x,g)=>{
   apiCall={x,g};
   const decode=matrix=>matrix.map(row=>row.map(value=>value==="NA"?NaN:Number(value)));
   return {method:fixture.expected.method,statistic:decode(fixture.expected.statistic),pValue:decode(fixture.expected.pValue),
    rowNames:apiGroups.slice(1),colNames:apiGroups.slice(0,-1),pAdjustMethod:fixture.expected.pAdjustMethod,
    warnings:fixture.expected.warnings};
  });
 assert.ok(apiCall,"DSCF API should execute directly without a Kruskal-Wallis callback.");
 assert.equal(execution.numberOfContrasts,10);
 assert.equal(execution.comparisons.length,10);
 assert.equal(execution.pAdjustMethod,"single-step");
 assert.equal(execution.result.pAdjustMethod,"single-step");
 assert.deepEqual(execution.result.warnings,[]);
 assert.equal(execution.comparisons.every(item=>item.statistic<=0),true);
 assert.equal(execution.comparisons[0].group1,fixture.expected.colNames[0]);
 assert.equal(execution.comparisons[0].group2,fixture.expected.rowNames[0]);
 execution.result.statistic.forEach((row,rowIndex)=>row.forEach((value,columnIndex)=>{
  if(columnIndex<=rowIndex)assert.ok(Math.abs(value-fixture.expected.statistic[rowIndex][columnIndex])<fixture.tolerance.statistic);
 }));
 execution.result.pValue.forEach((row,rowIndex)=>row.forEach((value,columnIndex)=>{
  if(columnIndex<=rowIndex)assert.ok(Math.abs(value-fixture.expected.pValue[rowIndex][columnIndex])<fixture.tolerance.pValue);
 }));
});

test("rejects DSCF when the target, family, method prespecification, or independence is unconfirmed",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["a","a","b","b","c","c"]};
 const args=[data,"outcome","group",["a","b","c"],"no-missing-values","continuous",true,[],false];
 assert.throws(()=>prepareDscfAllPairsInputs(...args,false,"pairwise-mann-whitney-distribution",true,true),/prespecified all-pairs family/);
 assert.throws(()=>prepareDscfAllPairsInputs(...args,true,"other-estimand",true,true),/pairwise Mann-Whitney distribution target/);
 assert.throws(()=>prepareDscfAllPairsInputs(...args,true,"pairwise-mann-whitney-distribution",false,true),/method choice/);
 assert.throws(()=>prepareDscfAllPairsInputs(...args,true,"pairwise-mann-whitney-distribution",true,false),/independent groups/);
});

test("executes Conover single-step and Holm all-pairs against the R guide fixture",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/conover-all-pairs-guide06-rstats-1.43.0.json",import.meta.url),"utf8"));
 const data={outcome:fixture.data.x,group:fixture.data.g},levels=fixture.data.groupLevels;
 const apiGroups=levels.map((_,index)=>"CONOVER_GROUP_"+String(index+1).padStart(4,"0"));
 const decode=matrix=>matrix.map(row=>row.map(value=>value==="NA"?NaN:value));
 for(const pAdjustMethod of ["single-step","holm"]){
  const reference=fixture[pAdjustMethod==="single-step"?"singleStep":"holm"];
  let apiCall;
  const execution=executeConoverAllPairs(data,"outcome","group",levels,"no-missing-values","continuous",true,[],false,
   true,"mean-rank-residual-contrast",pAdjustMethod,0.05,true,
   ()=>({method:"Kruskal-Wallis rank sum test",statistic:fixture.kruskalWallis.statistic,parameter:5,pValue:fixture.kruskalWallis.pValue}),
   (x,g,options)=>{
    apiCall={x,g,options};
    return {method:reference.method,statistic:decode(reference.statistic),pValue:decode(reference.pValue),
     rowNames:apiGroups.slice(1),colNames:apiGroups.slice(0,-1),pAdjustMethod:reference.pAdjustMethod,
     dist:reference.dist,parameter:reference.parameter,warnings:reference.warnings};
   }
  );
  assert.deepEqual(apiCall.options,{pAdjustMethod});
  assert.equal(execution.omnibusRejected,true);
  assert.equal(execution.numberOfContrasts,15);
  assert.equal(execution.comparisons.length,15);
  assert.equal(execution.comparisons[0].group1,"A");
  assert.equal(execution.comparisons[0].group2,"B");
  assert.equal(execution.result.dist,reference.dist);
  assert.deepEqual(execution.result.parameter,reference.parameter);
  assert.equal(execution.result.pAdjustMethod,pAdjustMethod);
  assert.deepEqual(execution.result.warnings,reference.warnings);
  execution.result.statistic.forEach((row,rowIndex)=>row.forEach((value,columnIndex)=>{
   if(columnIndex<=rowIndex)assert.ok(Math.abs(value-reference.statistic[rowIndex][columnIndex])<fixture.tolerance.statistic);
  }));
  execution.result.pValue.forEach((row,rowIndex)=>row.forEach((value,columnIndex)=>{
   if(columnIndex<=rowIndex)assert.ok(Math.abs(value-reference.pValue[rowIndex][columnIndex])<fixture.tolerance.pValue);
  }));
 }
});

test("withholds Conover contrasts after a non-rejected omnibus and rejects unprespecified options",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["a","a","b","b","c","c"]};let apiCalled=false;
 const withheld=executeConoverAllPairs(data,"outcome","group",["a","b","c"],"no-missing-values","continuous",true,[],false,
  true,"mean-rank-residual-contrast","single-step",0.05,true,
  ()=>({method:"Kruskal-Wallis rank sum test",statistic:1,parameter:2,pValue:0.25}),
  ()=>{apiCalled=true;throw new Error("Conover must not run after a non-rejected omnibus gate");});
 assert.equal(withheld.posthocStatus,"withheld-omnibus-not-rejected");
 assert.equal(withheld.comparisons.length,0);
 assert.equal(withheld.result,null);
 assert.equal(apiCalled,false);
 const args=[data,"outcome","group",["a","b","c"],"no-missing-values","continuous",true,[],false];
 assert.throws(()=>prepareConoverAllPairsInputs(...args,false,"mean-rank-residual-contrast","single-step",0.05,true),/prespecified all-pairs family/);
 assert.throws(()=>prepareConoverAllPairsInputs(...args,true,"other-estimand","single-step",0.05,true),/mean-rank residual contrast target/);
 assert.throws(()=>prepareConoverAllPairsInputs(...args,true,"mean-rank-residual-contrast","invalid",0.05,true),/single-step or Holm/);
 assert.throws(()=>prepareConoverAllPairsInputs(...args,true,"mean-rank-residual-contrast","single-step",0.05,false),/independent groups/);
});

test("withholds Nemenyi contrasts after a non-rejected omnibus and rejects unprespecified options",()=>{
 const data={outcome:[1,2,3,4,5,6],group:["a","a","b","b","c","c"]};
 let apiCalled=false;
 const withheld=executeNemenyiAllPairs(data,"outcome","group",["a","b","c"],"no-missing-values","continuous",true,[],false,
  true,"pooled-mean-rank-comparison","Tukey",0.05,true,
  ()=>({method:"Kruskal-Wallis rank sum test",statistic:1,parameter:2,pValue:0.25}),
  ()=>{apiCalled=true;throw new Error("Nemenyi must not run after a non-rejected omnibus gate");});
 assert.equal(withheld.posthocStatus,"withheld-omnibus-not-rejected");
 assert.equal(withheld.comparisons.length,0);
 assert.equal(withheld.result,null);
 assert.equal(apiCalled,false);
 const args=[data,"outcome","group",["a","b","c"],"no-missing-values","continuous",true,[],false];
 assert.throws(()=>prepareNemenyiAllPairsInputs(...args,false,"pooled-mean-rank-comparison","Tukey",0.05,true),/prespecified all-pairs family/);
 assert.throws(()=>prepareNemenyiAllPairsInputs(...args,true,"median-difference","Tukey",0.05,true),/pooled mean-rank comparison target/);
 assert.throws(()=>prepareNemenyiAllPairsInputs(...args,true,"pooled-mean-rank-comparison","invalid",0.05,true),/Tukey or Chisquare/);
 assert.throws(()=>prepareNemenyiAllPairsInputs(...args,true,"pooled-mean-rank-comparison","Tukey",0.05,false),/independent groups/);
});

test("executes Dunn all-pairs only after the computed Kruskal-Wallis gate is rejected", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/dunn-all-pairs-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.cases.find(item => item.sourceCase === 29);
  const data = { outcome: reference.args.x, group: reference.args.g };
  const groupLevels = [...new Set(reference.args.g)];
  const apiGroups = groupLevels.map((_, index) => "DUNN_GROUP_" + String(index + 1).padStart(4, "0"));
  const decode = matrix => matrix.map(row => row.map(value => value === "NA" ? NaN : value));
  let kwCall, dunnCall;
  const execution = executeDunnAllPairs(
    data, "outcome", "group", groupLevels, "no-missing-values", "continuous", true,
    [], false, true, "pooled-mean-rank-comparison", "holm", 0.05, true,
    groups => { kwCall = groups; return { method: "Kruskal-Wallis rank sum test", statistic: 14, parameter: 4, pValue: 0.006 }; },
    (x, g, options) => {
      dunnCall = { x, g, options };
      return { method: "Dunn's all-pairs test", statistic: decode(reference.expected.statistic),
        pValue: decode(reference.expected.pValue), rowNames: apiGroups.slice(1), colNames: apiGroups.slice(0, -1),
        pAdjustMethod: "holm", warnings: reference.expected.warnings };
    }
  );
  assert.equal(kwCall.length, 5);
  assert.deepEqual(dunnCall.options, { pAdjustMethod: "holm" });
  assert.equal(dunnCall.x.length, reference.args.x.length);
  assert.equal(execution.omnibusRejected, true);
  assert.equal(execution.numberOfContrasts, 10);
  assert.equal(execution.comparisons.length, 10);
  assert.equal(execution.comparisons[0].group1, "g1");
  assert.equal(execution.comparisons[0].group2, "g2");
  assert.equal(execution.comparisons[0].adjustedPValue, reference.expected.pValue[0][0]);
  assert.deepEqual(execution.result.rowNames, ["g2","g3","g4","g5"]);
  assert.deepEqual(execution.result.colNames, ["g1","g2","g3","g4"]);
  assert.deepEqual(execution.result.warnings, reference.expected.warnings);
});

test("withholds Dunn contrasts when the computed Kruskal-Wallis omnibus is not rejected", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/dunn-all-pairs-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.cases.find(item => item.sourceCase === 1);
  const data = { outcome: reference.args.x, group: reference.args.g };
  let dunnCalled = false;
  const execution = executeDunnAllPairs(
    data, "outcome", "group", ["g1","g2","g3"], "no-missing-values", "continuous", true,
    [], false, true, "pooled-mean-rank-comparison", "holm", 0.05, true,
    groups => ({ method: "Kruskal-Wallis rank sum test", statistic: 1, parameter: 2, pValue: 0.25 }),
    () => { dunnCalled = true; throw new Error("Dunn must not run after a non-rejected omnibus gate"); }
  );
  assert.equal(execution.posthocStatus, "withheld-omnibus-not-rejected");
  assert.equal(execution.comparisons.length, 0);
  assert.equal(execution.result, null);
  assert.equal(dunnCalled, false);
});

test("supports the prespecified Bonferroni all-pairs adjustment and tie warnings", () => {
  const fixture = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/dunn-all-pairs-rstats-1.43.0.json", import.meta.url), "utf8"));
  const reference = fixture.cases.find(item => item.sourceCase === 33);
  const data = { outcome: reference.args.x, group: reference.args.g };
  const groupLevels = [...new Set(reference.args.g)];
  const apiGroups = groupLevels.map((_, index) => "DUNN_GROUP_" + String(index + 1).padStart(4, "0"));
  const decode = matrix => matrix.map(row => row.map(value => value === "NA" ? NaN : value));
  const execution = executeDunnAllPairs(
    data, "outcome", "group", groupLevels, "no-missing-values", "continuous", true,
    [], false, true, "pooled-mean-rank-comparison", "bonferroni", 0.05, true,
    () => ({ method: "Kruskal-Wallis rank sum test", statistic: 20, parameter: 4, pValue: 0.001 }),
    (x, g, options) => ({ method: "Dunn's all-pairs test", statistic: decode(reference.expected.statistic),
      pValue: decode(reference.expected.pValue), rowNames: apiGroups.slice(1), colNames: apiGroups.slice(0, -1),
      pAdjustMethod: "bonferroni", warnings: reference.expected.warnings })
  );
  assert.equal(execution.result.pAdjustMethod, "bonferroni");
  assert.equal(execution.numberOfContrasts, 10);
  assert.ok(execution.result.warnings.some(value => value.includes("Ties are present")));
});

test("rejects unprespecified Dunn families, incompatible targets, dependence and invalid adjustments", () => {
  const data = { outcome: [1,2,3,4,5,6], group: ["a","a","b","b","c","c"] };
  const args = [data,"outcome","group",["a","b","c"],"no-missing-values","continuous",true,[],false];
  assert.throws(() => prepareDunnAllPairsInputs(...args,false,"pooled-mean-rank-comparison","holm",0.05,true), /prespecified all-pairs family/);
  assert.throws(() => prepareDunnAllPairsInputs(...args,true,"median-difference","holm",0.05,true), /pooled mean-rank comparison target/);
  assert.throws(() => prepareDunnAllPairsInputs(...args,true,"pooled-mean-rank-comparison","BH",0.05,true), /Holm or Bonferroni/);
  assert.throws(() => prepareDunnAllPairsInputs(...args,true,"pooled-mean-rank-comparison","holm",0.05,false), /independent groups/);
  assert.throws(() => prepareDunnAllPairsInputs(...args.slice(0,3),["a","b"],...args.slice(4),true,"pooled-mean-rank-comparison","holm",0.05,true), /at least three independent groups/);
});


const logTostResult = {
 method:"Log-transformed Welch Two Sample t-test",hypothesis:"EQU",pValue:0.02,null:1,confLevel:0.9,warnings:[],
 tTest:{t:1,se:0.1,df:10,pValue:0.3},lower:{t:3,se:0.1,df:10,pValue:0.01},upper:{t:-2,se:0.1,df:10,pValue:0.02},
 bounds:{ratio:[0.9,1.1],log:[Math.log(0.9),Math.log(1.1)]},
 log:{estimate:0.01,se:0.1,confInt:[-0.15,0.17]},
 ratio:{estimate:Math.exp(0.01),confInt:[Math.exp(-0.15),Math.exp(0.17)]}
};

test("executes prespecified positive two-group ratio equivalence through logTOST",()=>{
 const data={value:[10,11,12,9,10,11],group:["A","A","A","B","B","B"]};
 const context={measurementType:"positive-continuous",measurementTypeConfirmed:true,estimand:"geometric-mean-ratio",estimandConfirmed:true,
  boundsConfirmed:true,boundsScale:"ratio",boundsSource:"protocol v1.2",ratioBounds:[0.9,1.1],alpha:0.05,nullRatio:1,
  design:"two-independent-groups",independentUnitsConfirmed:true,groupLevels:["A","B"],group1Level:"A",
  outcomeColumn:"value",groupColumn:"group",missingHandling:"no-missing-values",varEqual:false};
 let call;
 const result=executeLogTOSTRatioEquivalence(data,context,(x,y,options)=>{call={x,y,options};return logTostResult;});
 assert.deepEqual(call.x,[10,11,12]);assert.deepEqual(call.y,[9,10,11]);
 assert.deepEqual(call.options,{eqb:[0.9,1.1],alpha:0.05,null:1,paired:false,hypothesis:"EQU",varEqual:false});
 assert.equal(result.methodId,"log-tost-ratio-equivalence");assert.equal(result.equivalenceSupported,true);
});

test("executes paired ratio equivalence with complete-pair handling and first/second orientation",()=>{
 const data={before:[10,12,null,14],after:[11,12,13,14]};
 let call;
 const context={measurementType:"positive-continuous",measurementTypeConfirmed:true,estimand:"geometric-mean-ratio",estimandConfirmed:true,
  boundsConfirmed:true,boundsScale:"ratio",boundsSource:"analysis plan",ratioBounds:[0.8,1.25],alpha:0.1,
  design:"paired-two-conditions",pairingStructure:"same-unit-one-pair-per-row",independentPairsConfirmed:true,sameConstructConfirmed:true,
  firstColumn:"before",secondColumn:"after",missingHandling:"exclude-complete-pairs-prespecified"};
 const result=executeLogTOSTRatioEquivalence(data,context,(x,y,options)=>{call={x,y,options};return {...logTostResult,method:"Log-transformed Paired t-test",confLevel:0.8,bounds:{ratio:[0.8,1.25],log:[Math.log(0.8),Math.log(1.25)]}};});
 assert.deepEqual(call.x,[10,12,14]);assert.deepEqual(call.y,[11,12,14]);
 assert.equal(call.options.paired,true);assert.equal("varEqual" in call.options,false);
 assert.equal(result.completePairs,3);assert.equal(result.excludedPairs,1);assert.equal(result.confLevel,0.8);
});

test("refuses unconfirmed ratio margins, nonpositive observations, unsupported designs, and malformed API results",()=>{
 const base={measurementType:"positive-continuous",measurementTypeConfirmed:true,estimand:"geometric-mean-ratio",estimandConfirmed:true,
  boundsConfirmed:true,boundsScale:"ratio",boundsSource:"protocol",ratioBounds:[0.8,1.25],alpha:0.05,
  design:"two-independent-groups",independentUnitsConfirmed:true,groupLevels:["A","B"],group1Level:"A",
  outcomeColumn:"value",groupColumn:"group",missingHandling:"no-missing-values"};
 const data={value:[1,2,3,4],group:["A","A","B","B"]};
 assert.throws(()=>executeLogTOSTRatioEquivalence(data,{...base,boundsConfirmed:false},()=>logTostResult),/bounds/);
 assert.throws(()=>executeLogTOSTRatioEquivalence({value:[0,2,3,4],group:data.group},base,()=>logTostResult),/strictly positive/);
 assert.throws(()=>executeLogTOSTRatioEquivalence(data,{...base,design:"one-sample-vs-reference"},()=>logTostResult),/supports two independent/);
 assert.throws(()=>executeLogTOSTRatioEquivalence(data,base,()=>({...logTostResult,pValue:0.8})),/invalid ratio-equivalence result/);
 assert.throws(()=>executeLogTOSTRatioEquivalence(data,base,null),/logTOST export/);
});


test("prepares independent Poisson counts and log-exposure rate models without changing source data",()=>{
 const data={events:[0,1,2,3,4],arm:["A","A","B","B","B"],age:[20,30,40,50,60],personTime:[1,2,2,4,5]};
 const count=preparePoissonCountInputs(data,{countOutcomeConfirmed:true,measurementType:"count",independentUnitsConfirmed:true,
  poissonModelPrespecified:true,target:"expected-count",outcomeColumn:"events",predictorColumns:["arm","age"],missingHandling:"no-missing-values"});
 assert.equal(count.formula,"events ~ arm + age");assert.equal(count.target,"expected-count");
 const rate=preparePoissonCountInputs(data,{countOutcomeConfirmed:true,measurementType:"count",independentUnitsConfirmed:true,
  poissonModelPrespecified:true,target:"event-rate",outcomeColumn:"events",predictorColumns:["arm"],exposureColumn:"personTime",missingHandling:"no-missing-values"});
 assert.equal(rate.formula,"events ~ arm + offset(log(personTime))");
 assert.deepEqual(data.events,[0,1,2,3,4]);
});

test("aliases formula-unsafe Poisson column names without losing original coefficient labels",()=>{
 const data={"event count":[0,1,2,3,4,5],"group arm":["A","A","B","B","A","B"],"person time":[1,2,2,4,3,5]};
 const context={countOutcomeConfirmed:true,measurementType:"count",independentUnitsConfirmed:true,poissonModelPrespecified:true,
  target:"event-rate",outcomeColumn:"event count",predictorColumns:["group arm"],exposureColumn:"person time",missingHandling:"no-missing-values"};
 const fit={family:"poisson",link:"log",converged:true,deviance:4,nullDeviance:6,dfResidual:4,aic:20,
  coefficients:[0.1,0.2],coefNames:["(Intercept)","rstats_col_2B"],warnings:[],model:{hasOffset:true,offset:data["person time"].map(Math.log)}};
 const summary={estimate:[0.1,0.2],stdError:[0.3,0.4],statistic:[0.33,0.5],pValue:[0.74,0.62],dispersion:1,statisticName:"z value",warnings:[]};
 let formulaData;
 const result=executePoissonCountRegression(data,context,(formula,used)=>{assert.equal(formula,"rstats_col_1 ~ rstats_col_2 + offset(log(rstats_col_3))");formulaData=used;return fit;},
  ()=>summary,()=>[1,-1,0.5,-0.5,0.25,-0.25]);
 assert.deepEqual(Object.keys(formulaData),["rstats_col_1","rstats_col_2","rstats_col_3"]);
 assert.equal(result.coefficients[1].name,"group armB");
 assert.equal(result.displayFormula,"`event count` ~ `group arm` + offset(log(`person time`))");
 assert.deepEqual(data["event count"],[0,1,2,3,4,5]);
});

test("executes a confirmed Poisson rate model and delegates fit, summary, and residual inference",()=>{
 const data={events:[0,1,2,3,4,5],arm:["A","A","B","B","A","B"],personTime:[1,2,2,4,3,5]};
 const context={countOutcomeConfirmed:true,measurementType:"count",independentUnitsConfirmed:true,poissonModelPrespecified:true,
  target:"event-rate",outcomeColumn:"events",predictorColumns:["arm"],exposureColumn:"personTime",missingHandling:"no-missing-values"};
 let call;
 const fit={family:"poisson",link:"log",converged:true,deviance:4,nullDeviance:6,dfResidual:4,aic:20,
  coefficients:[0.1,0.2],coefNames:["(Intercept)","armB"],warnings:[],model:{hasOffset:true,offset:data.personTime.map(Math.log)}};
 const summary={estimate:[0.1,0.2],stdError:[0.3,0.4],statistic:[0.33,0.5],pValue:[0.74,0.62],dispersion:1,statisticName:"z value",warnings:[]};
 const result=executePoissonCountRegression(data,context,(formula,used,options)=>{call={formula,used,options};return fit;},
  value=>{assert.equal(value,fit);return summary;},(value,options)=>{assert.equal(value,fit);assert.deepEqual(options,{type:"pearson"});return [1,-1,0.5,-0.5,0.25,-0.25];});
 assert.equal(call.formula,"events ~ arm + offset(log(personTime))");
 assert.deepEqual(call.options,{family:"poisson",link:"log",naAction:"fail"});
 assert.equal(result.methodId,"poisson-count-regression");assert.equal(result.coefficients[1].ratio,Math.exp(0.2));
 assert.equal(result.pearsonChiSquare,2.625);assert.equal(result.dispersion,2.625/4);
});

test("rejects unconfirmed counts, dependence, model selection, invalid counts, exposure, and nonconverged fits",()=>{
 const base={countOutcomeConfirmed:true,measurementType:"count",independentUnitsConfirmed:true,poissonModelPrespecified:true,
  target:"expected-count",outcomeColumn:"events",predictorColumns:[],missingHandling:"no-missing-values"};
 const data={events:[0,1,2,3]};
 assert.throws(()=>preparePoissonCountInputs(data,{...base,countOutcomeConfirmed:false}),/confirmed as an event count/);
 assert.throws(()=>preparePoissonCountInputs(data,{...base,independentUnitsConfirmed:false}),/Independent observational units/);
 assert.throws(()=>preparePoissonCountInputs(data,{...base,poissonModelPrespecified:false}),/prespecified/);
 assert.throws(()=>preparePoissonCountInputs({events:[0,1,1.5,3]},base),/nonnegative safe integers/);
 assert.throws(()=>preparePoissonCountInputs({events:[0,1,2,3],time:[1,0,2,3]},{...base,target:"event-rate",exposureColumn:"time"}),/strictly positive/);
 const badFit={family:"poisson",link:"log",converged:false,deviance:4,nullDeviance:6,dfResidual:3,aic:20,coefficients:[0.1],coefNames:["(Intercept)"]};
 assert.throws(()=>executePoissonCountRegression(data,base,()=>badFit,()=>({}),()=>[]),/non-converged or invalid Poisson fit/);
});


test("keeps Poisson outcome, predictors, and exposure aligned under prespecified complete-case exclusion",()=>{
 const data={events:[0,1,null,3],arm:["A","A","B","B"],personTime:[1,2,3,4]};
 const context={countOutcomeConfirmed:true,measurementType:"count",independentUnitsConfirmed:true,poissonModelPrespecified:true,
  target:"event-rate",outcomeColumn:"events",predictorColumns:["arm"],exposureColumn:"personTime",
  missingHandling:"exclude-complete-cases-prespecified"};
 const prepared=preparePoissonCountInputs(data,context);
 assert.equal(prepared.totalRows,4);assert.equal(prepared.completeRows,3);assert.equal(prepared.excludedRows,1);
 assert.deepEqual(prepared.data.events,[0,1,3]);assert.deepEqual(prepared.data.arm,["A","A","B"]);
 assert.deepEqual(prepared.data.personTime,[1,2,4]);
 assert.throws(()=>preparePoissonCountInputs(data,{...context,missingHandling:"no-missing-values"}),/prespecified complete-case exclusion policy/);
});


test("prepares independent, paired, and one-sample Wilcoxon TOST inputs with explicit location assumptions",()=>{
 const fixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/wilcox-tost-rstats-1.43.0.json",import.meta.url),"utf8"));
 const independent=fixture.cases.find(item=>item.id==="r-oracle-22").input;
 const data={score:[...independent.x,...independent.y],group:[...independent.x.map(()=>"A"),...independent.y.map(()=>"B")]};
 const base={locationShiftModelConfirmed:true,independentUnitsConfirmed:true,referenceValue:0,lowerBound:-0.5,upperBound:0.5,alpha:0.05,missingHandling:"no-missing-values"};
 const two=prepareWilcoxTOSTInputs(data,{...base,design:"two-independent-groups",outcomeColumn:"score",groupColumn:"group",group1Level:"A"});
 assert.equal(two.x.length,8);assert.equal(two.y.length,9);assert.equal(two.group1,"A");assert.equal(two.group2,"B");
 const paired=fixture.cases.find(item=>item.id==="r-oracle-24").input;
 const pairedData={first:paired.x,second:paired.y};
 const pair=prepareWilcoxTOSTInputs(pairedData,{...base,design:"paired-two-conditions",outcomeColumn:"first",secondColumn:"second",
  lowerBound:-2,upperBound:2,pairingStructure:"same-unit-one-pair-per-row",pairingStructureConfirmed:true,
  independentPairsConfirmed:true,sameConstructConfirmed:true,symmetryAssumptionConfirmed:true});
 assert.equal(pair.x.length,15);assert.equal(pair.y.length,15);assert.equal(pair.paired,true);
 const one=fixture.cases.find(item=>item.id==="r-oracle-42").input;
 const single=prepareWilcoxTOSTInputs({score:one.x},{...base,design:"one-sample-vs-reference",outcomeColumn:"score",
  lowerBound:-1,upperBound:1,symmetryAssumptionConfirmed:true});
 assert.equal(single.x.length,10);assert.equal(single.y,undefined);assert.equal(single.mu,0);
});

test("delegates Wilcoxon TOST inference and applies both one-sided tests plus the dual interval",()=>{
 const data={score:[5.1,4.9,5.6,5.8,6,5.4,5.2,6.1,5.3,5,5.5,5.7,5.9,5.2,4.8,5.6,5]};
 const context={design:"two-independent-groups",outcomeColumn:"score",groupColumn:"group",group1Level:"A",
  locationShiftModelConfirmed:true,independentUnitsConfirmed:true,referenceValue:0,lowerBound:-0.5,upperBound:0.5,
  alpha:0.05,missingHandling:"no-missing-values"};
 const grouped={score:data.score,group:["A","A","A","A","A","A","A","A","B","B","B","B","B","B","B","B","B"]};
 const resultValue={test:{statistic:45,pValue:0.41},lower:{statistic:63.5,pValue:0.0046},upper:{statistic:20.5,pValue:0.07395},
  pValue:0.07395,bounds:[-0.5,0.5],location:{label:"Median of Differences",estimate:0.2,confInt:[-0.2,0.6]},
  ses:{label:"Rank-Biserial Correlation",estimate:0.25,confInt:[-0.2,0.6]},confLevel:0.9,method:"Wilcoxon rank sum test with continuity correction",warnings:[]};
 let call;
 const execution=executeWilcoxTOST(grouped,context,(x,y,options)=>{call={x,y,options};return resultValue;});
 assert.equal(call.x.length,8);assert.equal(call.y.length,9);
 assert.deepEqual(call.options,{eqb:[-0.5,0.5],alpha:0.05,mu:0,paired:false,hypothesis:"EQU",ses:"rb"});
 assert.equal(execution.methodId,"wilcox-tost-location-equivalence");
 assert.equal(execution.equivalenceSupported,false);
 assert.equal(execution.intervalInsideBounds,false);
});

test("rejects Wilcoxon TOST without location, symmetry, pairing, or prespecified missing-data safeguards",()=>{
 const data={x:[1,2,3,4],y:[2,3,4,5],group:["A","A","B","B"]};
 const base={design:"two-independent-groups",outcomeColumn:"x",groupColumn:"group",group1Level:"A",locationShiftModelConfirmed:true,
  independentUnitsConfirmed:true,referenceValue:0,lowerBound:-1,upperBound:1,alpha:0.05,missingHandling:"no-missing-values"};
 assert.throws(()=>prepareWilcoxTOSTInputs(data,{...base,locationShiftModelConfirmed:false}),/location-shift model/);
 assert.throws(()=>prepareWilcoxTOSTInputs({x:[1,2,null,4]},{...base,design:"one-sample-vs-reference",symmetryAssumptionConfirmed:true}),/prespecified complete-case/);
 assert.throws(()=>prepareWilcoxTOSTInputs({x:[1,2,3,4],y:[2,3,4,5]},{...base,design:"paired-two-conditions",secondColumn:"y",
  pairingStructureConfirmed:false,independentPairsConfirmed:true,sameConstructConfirmed:true,symmetryAssumptionConfirmed:true}),/same-unit pair/);
});


test("prepares ordinal CLM inputs with explicit response and categorical-predictor order", () => {
  const data = {
    rating: ["low", "middle", "high", "low", "middle", "high", "low", "middle", "high"],
    dose: [1, 2, 3, 2, 3, 4, 3, 4, 5],
    arm: ["control", "control", "control", "treated", "treated", "treated", "control", "treated", "control"]
  };
  const prepared = prepareOrdinalClmInputs(data, {
    outcomeColumn: "rating",
    predictorColumns: ["dose", "arm"],
    orderedLevels: ["low", "middle", "high"],
    categoryOrderConfirmed: true,
    independentUnitsConfirmed: true,
    proportionalOddsConfirmed: true,
    predictorLevels: { arm: ["control", "treated"] },
    missingHandling: "no-missing-values"
  });
  assert.equal(prepared.methodId, "ordinal-cumulative-link-regression");
  assert.equal(prepared.formula, "rating ~ dose + arm");
  assert.equal(prepared.displayFormula, "rating ~ dose + arm");
  assert.deepEqual(prepared.levels, { rating: ["low", "middle", "high"], arm: ["control", "treated"] });
  assert.deepEqual(prepared.categoryCounts, { low: 3, middle: 3, high: 3 });
  assert.equal(prepared.completeRows, 9);
  assert.equal(prepared.excludedRows, 0);
  assert.deepEqual(prepared.formulaData.rating, data.rating);
  assert.deepEqual(prepared.formulaData.arm, data.arm);
  assert.deepEqual(data.rating, ["low", "middle", "high", "low", "middle", "high", "low", "middle", "high"]);
});

test("preserves safe formula aliases and requires prespecified complete-case exclusion", () => {
  const data = {
    "ordinal rating": ["low", "middle", "high", "low", "middle", "high", "low", "middle", "high"],
    "dose mg": [1, 2, 3, 2, null, 4, 3, 4, 5]
  };
  const context = {
    outcomeColumn: "ordinal rating",
    predictorColumns: ["dose mg"],
    orderedLevels: ["low", "middle", "high"],
    categoryOrderConfirmed: true,
    independentUnitsConfirmed: true,
    proportionalOddsConfirmed: true
  };
  assert.throws(() => prepareOrdinalClmInputs(data, context), /prespecified complete-case exclusion/);
  const prepared = prepareOrdinalClmInputs(data, { ...context, missingHandling: "exclude-complete-cases-prespecified" });
  assert.equal(prepared.formula, "rstats_col_1 ~ rstats_col_2");
  assert.equal(prepared.displayFormula, "`ordinal rating` ~ `dose mg`");
  assert.deepEqual(prepared.formulaColumnMap, { rstats_col_1: "ordinal rating", rstats_col_2: "dose mg" });
  assert.deepEqual(prepared.levels, { rstats_col_1: ["low", "middle", "high"] });
  assert.equal(prepared.completeRows, 8);
  assert.equal(prepared.excludedRows, 1);
  assert.equal(prepared.missingByColumn["dose mg"], 1);
});

test("fails closed for unconfirmed ordinal order, dependence, and proportional odds", () => {
  const data = { y: ["low", "middle", "high", "low", "middle", "high"], x: [1, 2, 3, 4, 5, 6] };
  const context = {
    outcomeColumn: "y", predictorColumns: ["x"], orderedLevels: ["low", "middle", "high"],
    categoryOrderConfirmed: true, independentUnitsConfirmed: true, proportionalOddsConfirmed: true,
    missingHandling: "no-missing-values"
  };
  assert.throws(() => prepareOrdinalClmInputs(data, { ...context, categoryOrderConfirmed: false }), /scientific order/);
  assert.throws(() => prepareOrdinalClmInputs(data, { ...context, independentUnitsConfirmed: false }), /Independent observational units/);
  assert.throws(() => prepareOrdinalClmInputs(data, { ...context, proportionalOddsConfirmed: false }), /proportional-odds structure/);
  const userOrdered = prepareOrdinalClmInputs(data, { ...context, orderedLevels: ["middle", "low", "high"] });
  assert.deepEqual(userOrdered.orderedLevels, ["middle", "low", "high"]);
  assert.deepEqual(userOrdered.levels.y, ["middle", "low", "high"]);
  assert.throws(() => prepareOrdinalClmInputs(data, { ...context, orderedLevels: ["low", "middle"] }), /At least three distinct ordinal categories/);
});

test("requires explicit level order for categorical predictors and rejects absent ordinal levels", () => {
  const data = { y: ["low", "middle", "high", "low", "middle", "high"], arm: ["a", "b", "a", "b", "a", "b"] };
  const context = {
    outcomeColumn: "y", predictorColumns: ["arm"], orderedLevels: ["low", "middle", "high"],
    categoryOrderConfirmed: true, independentUnitsConfirmed: true, proportionalOddsConfirmed: true,
    missingHandling: "no-missing-values"
  };
  assert.throws(() => prepareOrdinalClmInputs(data, context), /explicit scientific level\/reference order/);
  assert.throws(() => prepareOrdinalClmInputs(data, { ...context, predictorLevels: { arm: ["a", "b"] }, orderedLevels: ["low", "middle", "high", "very high"] }), /Every confirmed ordinal category must remain represented/);
  assert.throws(() => prepareOrdinalClmInputs(data, { ...context, predictorLevels: { arm: ["a", "b", "c"] } }), /Every explicitly ordered predictor level must be observed/);
});


test("executes a confirmed proportional-odds CLM and validates summaries, profile intervals, and category probabilities", () => {
  const data = { rating: ["low", "middle", "high", "low", "middle", "high"], dose: [1, 2, 3, 2, 3, 4] };
  const context = {
    outcomeColumn: "rating", predictorColumns: ["dose"], orderedLevels: ["low", "middle", "high"],
    categoryOrderConfirmed: true, independentUnitsConfirmed: true, proportionalOddsConfirmed: true,
    missingHandling: "no-missing-values"
  };
  const fit = {
    convergence: { code: 0, message: "successful convergence" },
    aliased: { alpha: [false, false], beta: [false], zeta: [] },
    coefficients: [-1, 1.2, 0.4], coefNames: ["low|middle", "middle|high", "dose"],
    yLevels: ["low", "middle", "high"], n: 6, logLik: -5.2, aic: 16.4, bic: 17.0,
    beta: { dose: 0.4 }, warnings: []
  };
  const summary = {
    rows: fit.coefNames, columns: ["Estimate", "Std. Error", "z value", "Pr(>|z|)"],
    values: [[-1, 0.5, -2, 0.0455], [1.2, 0.6, 2, 0.0455], [0.4, 0.2, 2, 0.0455]],
    convergence: { code: 0 }, warnings: []
  };
  const confint = {
    rows: ["dose"], columns: ["2.5 %", "97.5 %"], values: [[0.01, 0.79]], warnings: []
  };
  const prediction = {
    fit: [[0.6, 0.3, 0.1], [0.4, 0.4, 0.2], [0.2, 0.5, 0.3], [0.5, 0.35, 0.15], [0.3, 0.45, 0.25], [0.1, 0.4, 0.5]],
    warnings: []
  };
  const nominalTest = { rows: ["location", "dose"], columns: ["Df", "logLik", "AIC", "LRT", "Pr(>Chi)"],
    values: [[NaN, -5.2, 16.4, NaN, NaN], [1, -4.9, 15.8, 0.6, 0.438]], warnings: [] };
  const scaleTest = { rows: ["location", "dose"], columns: ["Df", "logLik", "AIC", "LRT", "Pr(>Chi)"],
    values: [[NaN, -5.2, 16.4, NaN, NaN], [1, -5.1, 16.2, 0.2, 0.655]], warnings: [] };
  const calls = [];
  const result = executeOrdinalClmRegression(data, context,
    (...args) => { calls.push(["clm", ...args]); return fit; },
    value => { calls.push(["summary", value]); return summary; },
    (value, options) => { calls.push(["confint", value, options]); return confint; },
    (value, options) => { calls.push(["predict", value, options]); return prediction; },
    value => { calls.push(["nominal", value]); return nominalTest; },
    value => { calls.push(["scale", value]); return scaleTest; }
  );
  assert.equal(calls[0][1], "rating ~ dose");
  assert.deepEqual(calls[0][3], {
    levels: { rating: ["low", "middle", "high"] }, link: "logit", threshold: "flexible", naAction: "fail"
  });
  assert.deepEqual(calls[2][2], { method: "profile", level: 0.95 });
  assert.deepEqual(calls[3][2], { type: "prob", newdata: { dose: [1, 2, 3, 2, 3, 4] } });
  assert.equal(result.methodId, "ordinal-cumulative-link-regression");
  assert.deepEqual(result.categories, ["low", "middle", "high"]);
  assert.equal(result.coefficients[2].oddsRatio, Math.exp(0.4));
  assert.deepEqual(result.confidenceIntervals, [{ name: "dose", lower: 0.01, upper: 0.79 }]);
  assert.equal(result.predictedProbabilities.length, 6);
  assert.deepEqual(result.nominalTest.rows, ["location", "dose"]);
  assert.deepEqual(result.scaleTest.rows, ["location", "dose"]);
});

test("rejects CLM fits with nonzero convergence, aliased terms, invalid summaries, or invalid probabilities", () => {
  const data = { y: ["low", "middle", "high", "low", "middle", "high"], x: [1, 2, 3, 4, 5, 6] };
  const context = {
    outcomeColumn: "y", predictorColumns: ["x"], orderedLevels: ["low", "middle", "high"],
    categoryOrderConfirmed: true, independentUnitsConfirmed: true, proportionalOddsConfirmed: true,
    missingHandling: "no-missing-values"
  };
  const fit = {
    convergence: { code: 0 }, aliased: { alpha: [false, false], beta: [false], zeta: [] },
    coefficients: [-1, 1, 0.2], coefNames: ["low|middle", "middle|high", "x"],
    yLevels: ["low", "middle", "high"], n: 6, logLik: -5, aic: 16, bic: 17,
    beta: { x: 0.2 }, warnings: []
  };
  const summary = { rows: fit.coefNames, columns: ["Estimate", "Std. Error", "z value", "Pr(>|z|)"],
    values: [[-1, 0.5, -2, 0.04], [1, 0.5, 2, 0.04], [0.2, 0.1, 2, 0.04]], convergence: { code: 0 }, warnings: [] };
  const confint = { rows: ["x"], columns: ["2.5 %", "97.5 %"], values: [[0.01, 0.39]], warnings: [] };
  const prediction = { fit: Array.from({ length: 6 }, () => [0.5, 0.3, 0.2]), warnings: [] };
  const diagnostic = { rows: ["location", "x"], columns: ["Df", "Pr(>Chi)"], values: [[NaN, NaN], [1, 0.4]], warnings: [] };
  const run = (fitValue = fit, summaryValue = summary, confintValue = confint, predictionValue = prediction,
    nominalValue = diagnostic, scaleValue = diagnostic) =>
    executeOrdinalClmRegression(data, context, () => fitValue, () => summaryValue, () => confintValue,
      () => predictionValue, () => nominalValue, () => scaleValue);
  assert.throws(() => run({ ...fit, convergence: { code: 1 } }), /non-converged, aliased, or invalid/);
  assert.throws(() => run({ ...fit, aliased: { alpha: [false, false], beta: [true], zeta: [] } }), /non-converged, aliased, or invalid/);
  assert.throws(() => run(fit, { ...summary, values: [[NaN, 1, 1, 0.1], ...summary.values.slice(1)] }), /invalid coefficient table/);
  assert.throws(() => run(fit, summary, confint, { ...prediction, fit: [[0.5, 0.3, 0.3], ...prediction.fit.slice(1)] }), /invalid category probabilities/);
  assert.throws(() => run(fit, summary, confint, prediction, { rows: [], columns: [], values: [], warnings: null }), /invalid table/);
});


test("prepares nominal multinomial data with an explicit reference and prespecified complete cases",()=>{
 const data={outcome:["case","control","other","case","control","other"],age:[20,30,40,50,60,70]};
 const context={outcomeColumn:"outcome",predictorColumns:["age"],predictorMeasurementTypes:{age:"continuous"},
  measurementType:"nominal",measurementTypeConfirmed:true,categoryOrderConfirmed:false,independentUnitsConfirmed:true,
  referenceLevel:"control",referenceLevelConfirmed:true,missingHandling:"no-missing-values",confLevel:0.95};
 const prepared=prepareMultinomialInputs(data,context);
 assert.equal(prepared.formula,"rstats_col_1 ~ rstats_col_2");
 assert.deepEqual(prepared.responseLevels,["control","case","other"]);
 assert.deepEqual(prepared.levels,{rstats_col_1:["control","case","other"]});
 assert.deepEqual(prepared.formulaData,{rstats_col_1:["case","control","other","case","control","other"],rstats_col_2:[20,30,40,50,60,70]});
 assert.deepEqual(prepared.formulaColumnMap,{rstats_col_1:"outcome",rstats_col_2:"age"});
 assert.equal(prepared.referenceLevel,"control");
 assert.deepEqual(prepared.categoryCounts,{case:2,control:2,other:2});
 assert.equal(prepared.minCategoryCount,2);
 assert.equal(prepared.expectedColumns,2);
 assert.equal(prepared.parameterCount,4);
 assert.equal(prepared.completeRows,6);
 assert.equal(prepared.excludedRows,0);
 assert.deepEqual(data.outcome,["case","control","other","case","control","other"]);
});

test("requires explicit predictor factor levels and preserves the declared reference-first order",()=>{
 const data={outcome:["a","b","c","a","b","c"],arm:["usual","new","usual","new","usual","new"]};
 const base={outcomeColumn:"outcome",predictorColumns:["arm"],predictorMeasurementTypes:{arm:"nominal"},
  measurementType:"nominal",measurementTypeConfirmed:true,categoryOrderConfirmed:false,independentUnitsConfirmed:true,
  referenceLevel:"a",referenceLevelConfirmed:true,missingHandling:"no-missing-values"};
 assert.throws(()=>prepareMultinomialInputs(data,base),/explicit reference-first level list/);
 const prepared=prepareMultinomialInputs(data,{...base,predictorLevels:{arm:["new","usual"]}});
 assert.deepEqual(prepared.levels,{rstats_col_1:["a","b","c"],rstats_col_2:["new","usual"]});
 assert.deepEqual(prepared.factorLevelNames,{arm:["new","usual"]});
});

test("excludes incomplete multinomial rows only under a prespecified complete-case policy",()=>{
 const data={outcome:["a","b","c","a","b","c"],age:[1,2,3,null,5,6]};
 const context={outcomeColumn:"outcome",predictorColumns:["age"],predictorMeasurementTypes:{age:"continuous"},
  measurementType:"nominal",measurementTypeConfirmed:true,categoryOrderConfirmed:false,independentUnitsConfirmed:true,
  referenceLevel:"a",referenceLevelConfirmed:true,missingHandling:"exclude-complete-cases-prespecified"};
 const prepared=prepareMultinomialInputs(data,context);
 assert.deepEqual(prepared.rowIndices,[0,1,2,4,5]);
 assert.equal(prepared.excludedRows,1);
 assert.throws(()=>prepareMultinomialInputs(data,{...context,missingHandling:"no-missing-values"}),/prespecified complete-case/);
 assert.throws(()=>prepareMultinomialInputs(data,{...context,missingHandling:"unsure"}),/prespecified complete-case/);
});

test("executes multinomial regression through the pinned API and validates category-specific outputs",()=>{
 const data={outcome:["case","control","other","case","control","other"],age:[20,30,40,50,60,70]};
 const context={outcomeColumn:"outcome",predictorColumns:["age"],predictorMeasurementTypes:{age:"continuous"},
  measurementType:"nominal",measurementTypeConfirmed:true,categoryOrderConfirmed:false,independentUnitsConfirmed:true,
  referenceLevel:"control",referenceLevelConfirmed:true,missingHandling:"no-missing-values",confLevel:0.95};
 const fit={levels:["control","case","other"],columnNames:["(Intercept)","rstats_col_2"],
  coefficients:[[0.1,0.2],[-0.1,0.3]],se:[[0.1,0.2],[0.1,0.2]],deviance:8,logLik:-4,aic:16,
  converged:true,decay:0,n:6,iter:5,warnings:[],fittedValues:[[0.5,0.3,0.2],[0.4,0.4,0.2],[0.3,0.2,0.5],[0.5,0.3,0.2],[0.4,0.4,0.2],[0.3,0.2,0.5]]};
 const summary={coefficients:fit.coefficients,se:fit.se,zValue:[[1,1],[ -1,1.5]],pValue:[[0.3,0.2],[0.4,0.1]],
  oddsRatios:[[Math.exp(0.1),Math.exp(0.2)],[Math.exp(-0.1),Math.exp(0.3)]],
  mcFadden:0.2,coxSnell:0.3,nagelkerke:0.4,warnings:[]};
 const interval={lower:[[0, -0.2],[-0.3,-0.1]],upper:[[0.2,0.6],[0.1,0.7]],level:0.95,warnings:[]};
 const probabilities=fit.fittedValues;
 const calls=[];
 const result=executeMultinomialRegression(data,context,
  (formula,frame,options)=>{calls.push(["fit",formula,frame,options]);return fit;},
  value=>{calls.push(["summary",value]);return summary;},
  (value,options)=>{calls.push(["confint",value,options]);return interval;},
  (value,options)=>{calls.push(["predict",value,options]);return probabilities;});
 assert.deepEqual(calls[0],["fit","rstats_col_1 ~ rstats_col_2",
  {rstats_col_1:["case","control","other","case","control","other"],rstats_col_2:[20,30,40,50,60,70]},
  {levels:{rstats_col_1:["control","case","other"]},decay:0,naAction:"fail"}]);
 assert.equal(calls[1][0],"summary");
 assert.deepEqual(calls[2],["confint",fit,{level:0.95}]);
 assert.deepEqual(calls[3],["predict",fit,{type:"probs"}]);
 assert.equal(result.methodId,"multinomial-logistic-regression");
 assert.equal(result.referenceLevel,"control");
 assert.deepEqual(result.summary.oddsRatios,summary.oddsRatios);
 assert.deepEqual(result.interval,interval);
 assert.deepEqual(result.probabilities,probabilities);
});

test("fails closed for ordered outcomes, dependent units, sparse levels, separation, and invalid predictions",()=>{
 const data={outcome:["a","b","c","a","b","c"],age:[1,2,3,4,5,6]};
 const context={outcomeColumn:"outcome",predictorColumns:["age"],predictorMeasurementTypes:{age:"continuous"},
  measurementType:"nominal",measurementTypeConfirmed:true,categoryOrderConfirmed:false,independentUnitsConfirmed:true,
  referenceLevel:"a",referenceLevelConfirmed:true,missingHandling:"no-missing-values"};
 assert.throws(()=>prepareMultinomialInputs(data,{...context,categoryOrderConfirmed:true}),/unordered nominal outcome/);
 assert.throws(()=>prepareMultinomialInputs(data,{...context,independentUnitsConfirmed:false}),/Independent observational units/);
 assert.throws(()=>prepareMultinomialInputs({outcome:["a","b","a"],age:[1,2,3]},context),/at least three observed categories/);
 assert.throws(()=>prepareMultinomialInputs({outcome:["a","b","c","a"],age:[1,2,3,4]},context),/expanded multinomial parameter count/);
 assert.throws(()=>prepareMultinomialInputs({outcome:["a","b","c","a","b","c"],age:[1,1,1,1,1,1]},context),/constant after complete-case/);
 const factorData={outcome:["a","b","c","a","b","c"],age:[1,null,3,4,5,6],arm:["usual","new","usual","usual","usual","usual"]};
 assert.throws(()=>prepareMultinomialInputs(factorData,{...context,predictorColumns:["age","arm"],
  predictorMeasurementTypes:{age:"continuous",arm:"nominal"},predictorLevels:{arm:["usual","new"]},
  missingHandling:"exclude-complete-cases-prespecified"}),/removed a declared level from categorical predictor arm/);
 const fit={levels:["a","b","c"],columnNames:["(Intercept)","rstats_col_2"],coefficients:[[0.1,0.2],[-0.1,0.3]],
  se:[[0.1,0.2],[0.1,0.2]],deviance:8,logLik:-4,aic:16,converged:true,decay:0,n:6,iter:5,warnings:[],
  fittedValues:[[0.5,0.3,0.2],[0.4,0.4,0.2],[0.3,0.2,0.5],[0.5,0.3,0.2],[0.4,0.4,0.2],[0.3,0.2,0.5]]};
 const summary={coefficients:fit.coefficients,se:fit.se,zValue:fit.coefficients,pValue:fit.coefficients,
  oddsRatios:fit.coefficients.map(row=>row.map(Math.exp)),mcFadden:0.2,coxSnell:0.3,nagelkerke:0.4,warnings:[]};
 const interval={lower:fit.coefficients,upper:fit.coefficients,level:0.95,warnings:[]};
 const ok=(fitValue=fit,predictions=fit.fittedValues)=>()=>executeMultinomialRegression(data,context,
  ()=>fitValue,()=>summary,()=>interval,()=>predictions);
 assert.throws(()=>ok({...fit,converged:false})(),/non-converged/);
 assert.throws(()=>ok({...fit,warnings:["separated data"]})(),/non-converged/);
 assert.throws(()=>ok(fit,[[0.5,0.3,0.1],[0.4,0.4,0.2],[0.3,0.2,0.5],[0.5,0.3,0.2],[0.4,0.4,0.2],[0.3,0.2,0.5]])(),/predicted probabilities are invalid/);
});


const coxFixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/coxph-rstats-1.43.0.json",import.meta.url),"utf8"));
const lungCoxCase=coxFixture.cases.find(item=>item.id==="guide04-lung-227-observation-reference");
const coxContext={
 timeColumn:"time",eventColumn:"status",predictorColumns:["age","sex","ecog"],
 predictorMeasurementTypes:{age:"continuous",sex:"binary",ecog:"ordinal"},
 predictorLevels:{sex:["1","2"],ecog:["0","1","2","3"]},
 eventLevel:"2",censorLevel:"1",timeOriginConfirmed:true,timeOriginDescription:"Date of study enrollment",
 timeUnit:"days",eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,independentUnitsConfirmed:true,
 baselineCovariatesConfirmed:true,competingRisks:"none",target:"adjusted-association",
 missingHandling:"no-missing-values",ties:"efron",confLevel:0.95
};

test("prepares the R 4.6.2 lung Cox fixture with explicit event and factor references",()=>{
 const prepared=prepareCoxphInputs(lungCoxCase.data,coxContext);
 assert.equal(prepared.formula,"Surv(rstats_col_1, rstats_col_2) ~ rstats_col_3 + factor(rstats_col_4) + factor(rstats_col_5)");
 assert.equal(prepared.completeRows,227);
 assert.equal(prepared.eventCount,164);
 assert.equal(prepared.censorCount,63);
 assert.equal(prepared.parameterCount,5);
 assert.deepEqual(prepared.referenceLevels,{sex:"1",ecog:"0"});
 assert.deepEqual(prepared.formulaData.rstats_col_2.slice(0,6),[1,1,0,1,1,0]);
 assert.deepEqual(prepared.formulaData.rstats_col_4.slice(0,4),["L000","L000","L000","L000"]);
 assert.deepEqual(prepared.formulaData.rstats_col_5.slice(0,4),["L001","L000","L000","L001"]);
 assert.equal(prepared.timeSummary.min,5);
 assert.equal(prepared.timeSummary.max,1022);
 assert.equal(prepared.rowIndices.length,227);
 assert.equal(prepared.ties,"efron");
 assert.equal(prepared.control.timefix,true);
 assert.equal(prepared.eventsPerParameter,164/5);
 assert.deepEqual(lungCoxCase.data.status.slice(0,6),[2,2,1,2,2,1]);
});

test("prepares 0/1, 1/2, and logical Cox event encodings only from explicit event/censor values",()=>{
 const data={time:[1,2,3,4,5,6],status:[1,0,1,0,1,0],x:[1,2,3,4,5,6]};
 const base={...coxContext,timeColumn:"time",eventColumn:"status",predictorColumns:["x"],
  predictorMeasurementTypes:{x:"continuous"},predictorLevels:{},missingHandling:"no-missing-values"};
 const zeroOne=prepareCoxphInputs(data,{...base,eventLevel:"1",censorLevel:"0"});
 assert.deepEqual(zeroOne.formulaData.rstats_col_2,[1,0,1,0,1,0]);
 const oneTwo=prepareCoxphInputs({...data,status:[2,1,2,1,2,1]},{...base,eventLevel:"2",censorLevel:"1"});
 assert.deepEqual(oneTwo.formulaData.rstats_col_2,[1,0,1,0,1,0]);
 const logical=prepareCoxphInputs({...data,status:[true,false,true,false,true,false]},{...base,eventLevel:"true",censorLevel:"false"});
 assert.deepEqual(logical.formulaData.rstats_col_2,[1,0,1,0,1,0]);
});

test("preserves complete-case source rows and rejects invalid Cox status, times, design, and predictors",()=>{
 const base={...coxContext,timeColumn:"time",eventColumn:"status",predictorColumns:["x"],
  predictorMeasurementTypes:{x:"continuous"},predictorLevels:{},eventLevel:"1",censorLevel:"0"};
 const missing={time:[1,2,3,4,5,6],status:[1,0,1,0,1,0],x:[1,2,null,4,5,6]};
 const prepared=prepareCoxphInputs(missing,{...base,missingHandling:"exclude-complete-cases-prespecified"});
 assert.deepEqual(prepared.rowIndices,[0,1,3,4,5]);
 assert.equal(prepared.excludedRows,1);
 assert.throws(()=>prepareCoxphInputs(missing,{...base,missingHandling:"no-missing-values"}),/prespecified complete-case/);
 assert.throws(()=>prepareCoxphInputs({...missing,time:[1,0,3,4,5,6]},{...base,missingHandling:"exclude-complete-cases-prespecified"}),/strictly positive/);
 assert.throws(()=>prepareCoxphInputs({...missing,time:[1,-1,3,4,5,6]},{...base,missingHandling:"exclude-complete-cases-prespecified"}),/strictly positive/);
 assert.throws(()=>prepareCoxphInputs({...missing,time:[1,2,Infinity,4,5,6]},{...base,missingHandling:"exclude-complete-cases-prespecified"}),/strictly positive/);
 assert.throws(()=>prepareCoxphInputs({...missing,status:[0,0,0,0,0,0]},{...base,missingHandling:"exclude-complete-cases-prespecified"}),/must both occur/);
 const noCompleteEvents={time:[1,2,3,4,5,6],status:[1,0,1,0,1,0],x:[null,2,null,4,null,6]};
 assert.throws(()=>prepareCoxphInputs(noCompleteEvents,{...base,missingHandling:"exclude-complete-cases-prespecified"}),/No observed events remain/);
 assert.throws(()=>prepareCoxphInputs({...missing,status:[1,0,2,0,1,0]},{...base,missingHandling:"exclude-complete-cases-prespecified"}),/more than two observed states/);
 assert.throws(()=>prepareCoxphInputs(missing,{...base,competingRisks:"present",missingHandling:"exclude-complete-cases-prespecified"}),/Competing risks/);
 assert.throws(()=>prepareCoxphInputs(missing,{...base,independentUnitsConfirmed:false,missingHandling:"exclude-complete-cases-prespecified"}),/independent subjects/);
 assert.throws(()=>prepareCoxphInputs(missing,{...base,baselineCovariatesConfirmed:false,missingHandling:"exclude-complete-cases-prespecified"}),/baseline-only covariates/);
 assert.throws(()=>prepareCoxphInputs(missing,{...base,target:"causal-effect",missingHandling:"exclude-complete-cases-prespecified"}),/does not identify a causal effect/);
 assert.throws(()=>prepareCoxphInputs({time:[1,2,3,4,5,6],status:[1,0,1,0,1,0],x:[1,1,1,1,1,1]},
  {...base,missingHandling:"no-missing-values"}),/constant after complete-case/);
});

test("executes Cox regression and validates proportional-hazards diagnostics",()=>{
 const data={time:[1,2,3,4,5,6],status:[1,0,1,0,1,0],age:[20,30,40,50,60,70]};
 const context={...coxContext,timeColumn:"time",eventColumn:"status",predictorColumns:["age"],
  predictorMeasurementTypes:{age:"continuous"},predictorLevels:{},eventLevel:"1",censorLevel:"0",
  missingHandling:"no-missing-values"};
 const fit={coefNames:["rstats_col_3"],coefficients:[0.2],var:[[0.04]],loglik:[-8,-7],
  score:2,wald:1,iter:4,means:[0],n:6,nevent:3,linearPredictors:[0,0,0,0,0,0],
  se:[0.2],z:[1],p:[0.31731050786291415],lower:[0.9],upper:[1.5],
  logtest:{statistic:2,df:1,pValue:0.15},sctest:{statistic:1.8,df:1,pValue:0.18},
  waldtest:{statistic:1,df:1,pValue:0.31731050786291415},rsq:{rsq:0.1,maxrsq:0.5},
  usedRobust:false,warnings:[],rows:[0,1,2,3,4,5]};
 let formula,options;
 const result=executeCoxphRegression(data,context,(f,d,o)=>{formula=f;options=o;return fit;},(f,o)=>({
  rowNames:["age","GLOBAL"],chisq:[1.2,1.5],df:[1,1],p:[0.27,0.22],transform:o.transform,warnings:[]
 }));
 assert.equal(formula,"Surv(rstats_col_1, rstats_col_2) ~ rstats_col_3");
 assert.equal(options.ties,"efron");
 assert.equal(options.naAction,"fail");
 assert.equal(options.control.iterMax,20);
 assert.equal(result.methodId,"cox-proportional-hazards-regression");
 assert.equal(result.fit,fit);
 assert.deepEqual(result.phDiagnostics.rowNames,["age","GLOBAL"]);
 assert.equal(result.phDiagnostics.p[1],0.22);
 assert.equal(result.eventCount,3);
 assert.equal(result.censorCount,3);
 assert.equal(result.eventsPerParameter,3);
});

test("rejects non-converged or invalid Cox fits and records unavailable PH diagnostics",()=>{
 const data={time:[1,2,3,4,5,6],status:[1,0,1,0,1,0],age:[20,30,40,50,60,70]};
 const context={...coxContext,timeColumn:"time",eventColumn:"status",predictorColumns:["age"],
  predictorMeasurementTypes:{age:"continuous"},predictorLevels:{},eventLevel:"1",censorLevel:"0",
  missingHandling:"no-missing-values"};
 const fit={coefNames:["rstats_col_3"],coefficients:[0.2],var:[[0.04]],loglik:[-8,-7],
  score:2,wald:1,iter:4,means:[0],n:6,nevent:3,linearPredictors:[0,0,0,0,0,0],
  se:[0.2],z:[1],p:[0.3],lower:[0.9],upper:[1.5],
  logtest:{statistic:2,df:1,pValue:0.15},sctest:{statistic:1.8,df:1,pValue:0.18},
  waldtest:{statistic:1,df:1,pValue:0.3},rsq:{rsq:0.1,maxrsq:0.5},
  usedRobust:false,warnings:[],rows:[0,1,2,3,4,5]};
 const run=(candidate,diagnostic=()=>({rowNames:["age","GLOBAL"],chisq:[1,1],df:[1,1],p:[0.3,0.4],warnings:[]}))=>
  executeCoxphRegression(data,context,()=>candidate,diagnostic);
 assert.throws(()=>run({...fit,warnings:["Ran out of iterations and did not converge"]}),/non-converged/);
 assert.throws(()=>run({...fit,usedRobust:true}),/non-converged/);
 const unavailable=run(fit,()=>{throw new Error("the test needs events at two or more distinct times");});
 assert.equal(unavailable.phDiagnostics,null);
 assert.match(unavailable.phDiagnosticError,/two or more distinct times/);
});


const kaplanMeierFixture=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/fixtures/kaplan-meier-rstats-1.43.0.json",import.meta.url),"utf8"));
const lungKmCase=kaplanMeierFixture.cases.find(item=>item.id==="lung-kaplan-meier-by-sex-228");
const kmContext={
 analysisPurpose:"compare-unadjusted-survival-curves",timeColumn:"time",eventColumn:"status",groupColumn:"sex",
 eventLevel:"2",censorLevel:"1",eventCodingConfirmed:true,timeUnit:"days",timeOriginDescription:"Days since diagnosis",
 timeOriginConfirmed:true,eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,
 unsupportedDesignFeatures:["none"],unsupportedDesignConfirmed:true,competingRisks:"none",independentUnitsConfirmed:true,
 recurrentEvents:false,timeVaryingOrStartStop:false,weightedDataRequired:false,additionalStrataRequired:false,
 adjustmentRequired:false,causalTarget:false,groupLevels:["1","2"],groupPrespecified:true,groupCategoriesConfirmed:true,
 hasMissingValues:false,missingHandling:"no-missing-values"
};

test("prepares the R 4.6.2 lung KM fixture with explicit event coding and stable group codes",()=>{
 const prepared=prepareKaplanMeierInputs(lungKmCase.data,kmContext);
 assert.equal(prepared.n,228);
 assert.equal(prepared.eventCount,lungKmCase.expected.logrank.chisq>0?lungKmCase.data.status.filter(value=>value===2).length:0);
 assert.equal(prepared.censorCount,228-prepared.eventCount);
 assert.deepEqual(prepared.status.slice(0,6),[1,1,0,1,1,0]);
 assert.deepEqual([...new Set(prepared.group)], [1,2]);
 assert.deepEqual(prepared.groupLevels,["1","2"]);
 assert.deepEqual(prepared.sourceRows,[...Array(228)].map((_,i)=>i+1));
 assert.equal(prepared.excludedRows.length,0);
 assert.equal(prepared.comparison,true);
});

test("maps 0/1 and logical status values, including event level zero or false",()=>{
 const base={...kmContext,timeColumn:"time",eventColumn:"status",groupColumn:null,analysisPurpose:"describe-survival-function",
  groupPrespecified:undefined,groupCategoriesConfirmed:undefined,groupLevels:[],missingHandling:"no-missing-values"};
 const numeric=prepareKaplanMeierInputs({time:[0,1,2,3],status:[0,1,0,1]}, {...base,eventLevel:0,censorLevel:1});
 assert.deepEqual(numeric.status,[1,0,1,0]);
 const logical=prepareKaplanMeierInputs({time:[0,1,2,3],status:[false,true,false,true]}, {...base,eventLevel:false,censorLevel:true});
 assert.deepEqual(logical.status,[1,0,1,0]);
 assert.equal(logical.comparison,false);
});

test("uses identical complete-case rows and rejects invalid KM event/time/group inputs",()=>{
 const base={...kmContext,timeColumn:"time",eventColumn:"status",groupColumn:"group",groupLevels:["A","B"],
  missingHandling:"exclude-complete-cases-prespecified"};
 const data={time:[0,1,2,3,4],status:[2,1,2,1,2],group:["A","A",null,"B","B"]};
 const prepared=prepareKaplanMeierInputs(data,base);
 assert.deepEqual(prepared.sourceRows,[1,2,4,5]);
 assert.deepEqual(prepared.excludedRows,[3]);
 assert.throws(()=>prepareKaplanMeierInputs({...data,time:[0,-1,2,3,4]},base),/finite and non-negative/);
 assert.throws(()=>prepareKaplanMeierInputs({...data,status:[2,1,2,3,2]},base),/additional level/);
 assert.throws(()=>prepareKaplanMeierInputs({time:[1,2,3],status:[1,1,1],group:["A","A","A"]},{...base,missingHandling:"no-missing-values"}),/No observed events/);
 assert.throws(()=>prepareKaplanMeierInputs({time:[1,2,3],status:[2,1,2],group:["A","A","A"]},{...base,missingHandling:"no-missing-values"}),/Fewer than two groups/);
 assert.throws(()=>prepareKaplanMeierInputs({time:[1,2,3],status:[2,1,2],group:["A","A",null]},base),/Fewer than two groups/);
 assert.throws(()=>prepareKaplanMeierInputs({time:[1,2,3,4,5,6],status:[2,1,2,1,2,1],group:["A","A","A","B","B","C"]},{...base,groupLevels:["A","B"]}),/do not match the confirmed group levels/);
 assert.throws(()=>prepareKaplanMeierInputs({time:[1,2,3,4,5,6],status:[2,1,2,1,2,1],group:["A","A","A","B","B","B"]},{...base,groupLevels:["A","B","C"]}),/prespecified group has no complete observations/);
 assert.throws(()=>prepareKaplanMeierInputs(data,{...base,groupLevels:["A","A"]}),/must be distinct/);
 assert.throws(()=>prepareKaplanMeierInputs(data,{...base,eventColumn:"time"}),/columns must be distinct/);
 assert.throws(()=>prepareKaplanMeierInputs(data,{...base,groupColumn:"time"}),/columns must be distinct/);
 assert.throws(()=>prepareKaplanMeierInputs(data,{...base,unsupportedDesignFeatures:["competing-risks"],unsupportedDesignConfirmed:true}),/unsupported features/);
});

test("delegates KM, risk-table, plot, and log-rank calculations to rStats.js exports",()=>{
 const data={time:[0,1,2,3,4,5],status:[2,1,2,1,2,1],sex:[1,1,1,2,2,2]};
 const fit={strata:["group=1","group=1","group=2","group=2"],time:[0,2,0,2],nRisk:[3,2,3,2],
  nEvent:[0,1,0,1],nCensor:[0,1,0,1],surv:[1,0.5,1,0.5],stdErr:[0,0.2,0,0.2],
  lower:[1,0.2,1,0.2],upper:[1,0.8,1,0.8],cumhaz:[0,0.5,0,0.5],
  median:[[2,1,3],[2,1,3]],medianRows:["group=1","group=2"],n:[3,3],events:[1,1],warnings:[]};
 const plot={layers:{steps:[{x:0,y:1,ymin:1,ymax:1,group:"group=1"}],censor:[{x:1,y:0.5,group:"group=1",n:1}],riskTable:[{x:0,group:"group=1",nRisk:3}]},meta:{groups:["group=1","group=2"],xLabel:"Time",yLabel:"Survival probability"}};
 const table={layers:{rows:[{x:0,group:"group=1",nRisk:3,nEvent:0,nCensor:0,surv:1}]},meta:{groups:["group=1","group=2"],times:[0]}};
 let fitCall,logrankCall;
 const result=executeKaplanMeier(data,kmContext,
  (time,status,options)=>{fitCall={time,status,options};return fit;},
  (time,status,group,options)=>{logrankCall={time,status,group,options};return {groups:["group=1","group=2"],n:[3,3],obs:[1,1],exp:[1,1],var:[[1,0],[0,1]],chisq:0,df:1,pvalue:1,pValue:1,warnings:[]};},
  candidate=>{assert.equal(candidate,fit);return plot;},
  candidate=>{assert.equal(candidate,fit);return table;}
 );
 assert.deepEqual(fitCall.status,[1,0,1,0,1,0]);
 assert.deepEqual(fitCall.options,{confInt:0.95,confType:"log",rmean:"none",group:[1,1,1,2,2,2]});
 assert.deepEqual(logrankCall.group,[1,1,1,2,2,2]);
 assert.deepEqual(logrankCall.options,{rho:0});
 assert.equal(result.methodId,"kaplan-meier-survival-estimation");
 assert.deepEqual(result.plotData.meta.groups,["1","2"]);
 assert.equal(result.plotData.layers.steps[0].group,"1");
 assert.equal(result.riskTable.layers.rows[0].group,"1");
 assert.deepEqual(result.logrank.groups,["1","2"]);
 assert.deepEqual(result.groupSummaries.map(row=>row.group),["1","2"]);
 assert.equal(result.groupSummaries[0].median,2);
 assert.equal(result.n,6);
 assert.equal(result.eventCount,3);
 assert.equal(result.censorCount,3);
});

test("descriptive Kaplan-Meier execution omits log-rank and preserves a not-reached median",()=>{
 const data={time:[1,2,3,4],status:[1,0,0,0]};
 const context={...kmContext,analysisPurpose:"describe-survival-function",timeColumn:"time",eventColumn:"status",
  groupColumn:null,groupLevels:[],eventLevel:"1",censorLevel:"0",groupPrespecified:undefined,groupCategoriesConfirmed:undefined};
 const fit={strata:["all"],time:[1,2,3,4],nRisk:[4,3,2,1],nEvent:[1,0,0,0],nCensor:[0,1,1,1],
  surv:[0.75,0.75,0.75,0.75],stdErr:[0.2,0.2,0.2,0.2],lower:[0.3,0.3,0.3,0.3],upper:[0.95,0.95,0.95,0.95],
  cumhaz:[0.2,0.2,0.2,0.2],median:[[NaN,NaN,NaN]],medianRows:["all"],n:[4],events:[1],warnings:[]};
 let logrankCalled=false;
 const result=executeKaplanMeier(data,context,()=>fit,()=>{logrankCalled=true;throw new Error("must not run");},
  ()=>({layers:{steps:[],censor:[],riskTable:[]},meta:{groups:["all"]}}),
  ()=>({layers:{rows:[]},meta:{groups:["all"],times:[]}}));
 assert.equal(logrankCalled,false);
 assert.equal(result.logrank,null);
 assert.equal(result.groupSummaries[0].median,NaN);
 assert.equal(result.groupSummaries[0].group,"All subjects");
});


test("rStats.js 1.47 prospective planning adapters delegate all eight design families",()=>{
 const confirmed={designConfirmed:true,targetConfirmed:true,assumptionsPrespecified:true,inputsAvailableConfirmed:true,assumptionSource:"external-evidence"};
 const run=(id,inputs)=>executeStudyPlanningMethod(id,{...confirmed,...inputs},rstatsTests);
 const mean=run("trialsize-two-independent-means-planning",{target:"equality",alpha:0.05,targetPower:0.8,pooledSd:0.1,allocationRatio:1,trueMeanDifference:0.05});
 assert.equal(mean.apiFunction,"twoSampleMeanEquality");
 assert.ok(Math.abs(mean.result-62.79103787479269)<1e-10);
 const proportion=run("trialsize-two-independent-proportions-planning",{target:"equality",alpha:0.05,targetPower:0.8,p1:0.65,p2:0.85,allocationRatio:1});
 assert.equal(proportion.apiFunction,"twoSampleProportionEquality");
 assert.ok(Math.abs(proportion.result-69.65880764234817)<1e-10);
 const survival=run("trialsize-exponential-survival-planning",{target:"equality",alpha:0.05,targetPower:0.8,controlHazard:1,testHazard:2,allocationRatio:1,totalTrialDuration:3,accrualDuration:1,entryRate:0.00001});
 assert.equal(survival.apiFunction,"twoSampleSurvivalEquality");
 assert.ok(Math.abs(survival.result-40.229258953885555)<1e-9);
 const cox=run("trialsize-cox-ph-planning",{target:"equality",alpha:0.05,targetPower:0.8,logHazardRatio:Math.log(2),allocationProportion:0.5,eventProbability:0.8});
 assert.equal(cox.apiFunction,"coxEquality");
 assert.ok(Math.abs(cox.result-81.68207407358861)<1e-9);
 const mcnemar=run("trialsize-mcnemar-approximate-sample-size",{target:"paired-binary-difference",alpha:0.05,targetPower:0.8,discordantRatio:0.2/0.5,discordantTotal:0.7});
 assert.equal(mcnemar.apiFunction,"mcnemarSampleSize");
 assert.ok(Math.abs(mcnemar.result-58.63223791061182)<1e-9);
 const repeated=run("webpower-repeated-measures-anova-planning",{target:"repeated-between",n:30,groupCount:3,measurementCount:4,cohensF:0.36,nonsphericityCorrection:0.7,alpha:0.05,targetPower:null});
 assert.equal(repeated.apiFunction,"wpRmanova");
 assert.ok(Math.abs(repeated.result.power-0.2674166631)<1e-8);
 const correlation=run("webpower-partial-correlation-planning",{target:"pearson-correlation",n:50,targetCorrelation:0.3,partialledVariableCount:0,nullCorrelation:0,alpha:0.05,targetPower:null});
 assert.equal(correlation.apiFunction,"wpCorrelation");
 assert.ok(Math.abs(correlation.result.power-0.5728731098934509)<1e-10);
 const selection=run("phase-ii-randomized-multiarm-selection-design",{target:"best-arm-selection-probability",inferiorArmResponseRate:0.2,bestArmImprovement:0.15,armCount:3,n:20});
 assert.equal(selection.apiFunction,"selectionDesign");
 assert.ok(Math.abs(selection.result.probability-0.7695876916937201)<1e-10);
});

test("prospective planning adapters reject missing provenance and post-hoc target effects",()=>{
 const inputs={target:"equality",alpha:0.05,targetPower:0.8,pooledSd:0.1,allocationRatio:1,trueMeanDifference:0.05,
  designConfirmed:true,targetConfirmed:true,assumptionsPrespecified:true,inputsAvailableConfirmed:true,assumptionSource:"observed-target-effect"};
 assert.throws(()=>executeStudyPlanningMethod("trialsize-two-independent-means-planning",inputs,rstatsTests),/target-study observed effects are not allowed/);
 inputs.assumptionSource="external-evidence";
 inputs.designConfirmed=false;
 assert.throws(()=>executeStudyPlanningMethod("trialsize-two-independent-means-planning",inputs,rstatsTests),/Confirm the design/);
});


test("TrialSize equivalence and directional-margin adapters preserve API-specific argument order",()=>{
 const confirmed={designConfirmed:true,targetConfirmed:true,assumptionsPrespecified:true,inputsAvailableConfirmed:true,assumptionSource:"external-evidence",marginDirectionConfirmed:true};
 const run=(id,inputs)=>executeStudyPlanningMethod(id,{...confirmed,...inputs},rstatsTests);
 const meanEq=run("trialsize-two-independent-means-planning",{target:"equivalence",alpha:0.1,targetPower:0.9,pooledSd:0.1,allocationRatio:1,equivalenceMargin:0.05,trueMeanDifference:0.01});
 assert.equal(meanEq.apiFunction,"twoSampleMeanEquivalence");
 assert.ok(Math.abs(meanEq.result-107.0480918833497)<1e-9);
 const meanNi=run("trialsize-two-independent-means-planning",{target:"non-inferiority",alpha:0.05,targetPower:0.8,pooledSd:0.1,allocationRatio:1,decisionMargin:-0.05,trueMeanDifference:0});
 assert.equal(meanNi.apiFunction,"twoSampleMeanNis");
 assert.ok(Math.abs(meanNi.result-49.46045785615811)<1e-9);
 const propEq=run("trialsize-two-independent-proportions-planning",{target:"equivalence",alpha:0.05,targetPower:0.8,p1:0.75,p2:0.8,allocationRatio:1,trueProportionDifference:0.01,equivalenceMargin:0.2});
 assert.equal(propEq.apiFunction,"twoSampleProportionEquivalence");
 assert.ok(Math.abs(propEq.result-82.43592671349366)<1e-9);
 const propSup=run("trialsize-two-independent-proportions-planning",{target:"superiority",alpha:0.05,targetPower:0.8,p1:0.65,p2:0.85,allocationRatio:1,trueProportionDifference:0.2,decisionMargin:0.05});
 assert.equal(propSup.apiFunction,"twoSampleProportionNis");
 assert.ok(Math.abs(propSup.result-97.54701410520067)<1e-9);
 const survivalEq=run("trialsize-exponential-survival-planning",{target:"equivalence",alpha:0.05,targetPower:0.8,controlHazard:1,testHazard:1,allocationRatio:1,totalTrialDuration:3,accrualDuration:1,entryRate:0.00001,equivalenceMargin:0.5});
 assert.equal(survivalEq.apiFunction,"twoSampleSurvivalEquivalence");
 assert.ok(Math.abs(survivalEq.result-74.92005009471055)<1e-8);
 const survivalNi=run("trialsize-exponential-survival-planning",{target:"non-inferiority",alpha:0.05,targetPower:0.8,controlHazard:1,testHazard:2,allocationRatio:1,totalTrialDuration:3,accrualDuration:1,entryRate:0.00001,decisionMargin:0.2});
 assert.equal(survivalNi.apiFunction,"twoSampleSurvivalNis");
 assert.ok(Math.abs(survivalNi.result-49.51337489836048)<1e-8);
 const coxEq=run("trialsize-cox-ph-planning",{target:"equivalence",alpha:0.05,targetPower:0.8,logHazardRatio:0.1,allocationProportion:0.5,eventProbability:0.8,equivalenceMargin:0.5});
 assert.equal(coxEq.apiFunction,"coxEquivalence");
 assert.ok(Math.abs(coxEq.result-267.6202297083741)<1e-8);
 const coxSup=run("trialsize-cox-ph-planning",{target:"superiority",alpha:0.05,targetPower:0.8,logHazardRatio:Math.log(2),allocationProportion:0.5,eventProbability:0.8,decisionMargin:0.5});
 assert.equal(coxSup.apiFunction,"coxNis");
 assert.ok(Math.abs(coxSup.result-828.6314331390628)<1e-8);
});

test("directional planning targets require explicit signed-margin confirmation",()=>{
 const inputs={target:"non-inferiority",alpha:0.05,targetPower:0.8,pooledSd:0.1,allocationRatio:1,decisionMargin:-0.05,trueMeanDifference:0,
  designConfirmed:true,targetConfirmed:true,assumptionsPrespecified:true,inputsAvailableConfirmed:true,assumptionSource:"external-evidence"};
 assert.throws(()=>executeStudyPlanningMethod("trialsize-two-independent-means-planning",inputs,rstatsTests),/Confirm the favorable direction/);
});


test("phase-II selection adapter solves for n when only target selection probability is supplied",()=>{
 const result=executeStudyPlanningMethod("phase-ii-randomized-multiarm-selection-design",{
  target:"best-arm-selection-probability",inferiorArmResponseRate:0.2,bestArmImprovement:0.15,armCount:3,targetSelectionProbability:0.9,
  designConfirmed:true,targetConfirmed:true,assumptionsPrespecified:true,inputsAvailableConfirmed:true,assumptionSource:"external-evidence"
 },rstatsTests);
 assert.equal(result.apiFunction,"selectionDesign");
 assert.equal(result.result.n,44);
 assert.equal(result.result.target,0.9);
});
