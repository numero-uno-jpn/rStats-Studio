import test from "node:test";
import assert from "node:assert/strict";
import {
  applyQuestionAnswer,
  buildRecommendations,
  createInitialStudyContext,
  evaluateExpression,
  getGroupingCandidates,
  getNextQuestion,
  getOutcomeCandidates,
  getOutcomeMeasurementOptions,
  getEstimandCandidates,
  resolveOptionsSource,
  synchronizeContext
} from "./decision-engine.js";

const profile = {
  rowCount: 8,
  columnCount: 3,
  columns: [
    { id: "column:score", name: "score", storageType: "number", inferredMeasurement: "continuous", nValid: 8, nMissing: 0, nUnique: 8, observedLevels: [1,2,3,4,5,6,7,8], numericSummary: { min: 1, max: 10 }, possibleRoleSignals: ["name-suggests-outcome"], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:arm", name: "arm", storageType: "string", inferredMeasurement: "binary", nValid: 8, nMissing: 0, nUnique: 2, observedLevels: ["control","treatment"], possibleRoleSignals: ["name-suggests-group-or-condition"], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:subject_id", name: "subject_id", storageType: "string", inferredMeasurement: "identifier", nValid: 8, nMissing: 0, nUnique: 4, observedLevels: ["s1","s2","s3","s4"], possibleRoleSignals: ["name-suggests-identifier"], possibleIdentifierSignals: ["identifier-like-column-name"], distributionSignals: [] }
  ],
  dataQuality: {
    possibleIdColumns: ["subject_id"],
    possibleRepeatedUnitColumns: ["subject_id"],
    possibleTimeColumns: [],
    possibleWideLongSignals: []
  }
};

const questions = [
  { id: "analysis-purpose", stage: "intake", priority: 200, answerType: "single-select", studyContextPath: "studyContext.analysisPurpose", optionsSource: "profile.analysisPurposeCandidates", allowNotSure: true, notSureBehavior: "store-unsure" },
  { id: "research-question", stage: "intake", priority: 195, answerType: "text", studyContextPath: "studyContext.researchQuestion", when: { all: [{ path: "studyContext.analysisPurpose", op: "exists", value: true }, { not: { path: "studyContext.researchQuestion", op: "exists", value: true } }] } },
  { id: "primary-outcome-column", stage: "intake", priority: 190, answerType: "single-select", studyContextPath: "studyContext.primaryOutcome.columnId", optionsSource: "profile.outcomeCandidates", when: { not: { path: "studyContext.primaryOutcome.columnId", op: "exists", value: true } } },
  { id: "comparison-structure", stage: "intake", priority: 185, answerType: "single-select", studyContextPath: "studyContext.design.comparisonStructure", optionsSource: "profile.comparisonStructureCandidates", when: { not: { path: "studyContext.design.comparisonStructure", op: "exists", value: true } } },
  { id: "grouping-variable", stage: "intake", priority: 180, answerType: "single-select", studyContextPath: "studyContext.design.groupColumnId", optionsSource: "profile.groupingCandidates", when: { path: "studyContext.design.comparisonStructure", op: "in", value: ["two-independent-groups","multiple-independent-groups"] } },
  { id: "estimand-kind", stage: "intake", priority: 175, answerType: "single-select", studyContextPath: "studyContext.estimand.kind", optionsSource: "profile.estimandCandidates", when: { path: "studyContext.primaryOutcome.columnId", op: "exists", value: true } },
  { id: "study-design-dependence", stage: "intake", priority: 170, answerType: "composite", fields: [{ id: "dependence", type: "single-select", studyContextPath: "studyContext.design.dependence", required: true }, { id: "confirmed", type: "single-select", studyContextPath: "studyContext.design.dependenceConfirmed", required: true }], when: { path: "studyContext.design.groupColumnId", op: "exists", value: true } },
  { id: "multi-group-comparison-scope", stage: "adaptive", priority: 100, answerType: "single-select", studyContextPath: "studyContext.multiplicityContext.requestedComparisonScope", options: [{ value: "all-pairs", label: { en: "All pairs", ja: "全ペア" } }] }
];

test("evaluates nested rule expressions and the supported comparison operators", () => {
  const context = { design: { n: 3, labels: ["A","B"] }, analysisPurpose: "test-hypothesis" };
  assert.equal(evaluateExpression({ all: [
    { path: "studyContext.analysisPurpose", op: "eq", value: "test-hypothesis" },
    { any: [
      { path: "studyContext.design.n", op: "gte", value: 3 },
      { path: "studyContext.design.labels", op: "contains", value: "C" }
    ]},
    { not: { path: "studyContext.design.missing", op: "exists", value: true } }
  ] }, context), true);
  assert.equal(evaluateExpression({ path: "studyContext.analysisPurpose", op: "not-in", value: ["describe","explore"] }, context), true);
});

test("derives outcome and grouping candidates without assigning scientific roles", () => {
  assert.deepEqual(getOutcomeCandidates(profile).map(x => x.value), ["column:score", "column:arm"]);
  assert.deepEqual(getGroupingCandidates(profile).map(x => x.value), ["column:arm"]);
  const context = { primaryOutcome: { columnId: "column:score" }, design: { comparisonStructure: "two-independent-groups" } };
  assert.deepEqual(getGroupingCandidates(profile, context).map(x => x.value), ["column:arm"]);
});

test("resolves options from the selected group and binary outcome columns", () => {
  const context = { design: { groupColumnId: "column:arm" }, primaryOutcome: { columnId: "column:arm" } };
  assert.deepEqual(resolveOptionsSource("profile.selectedGroupLevels", profile, context).map(x => x.value), ["control","treatment"]);
  assert.deepEqual(resolveOptionsSource("profile.binaryOutcomeLevels", profile, context).map(x => x.value), ["control","treatment"]);
});

test("applies answers and synchronizes role bindings from confirmed columns", () => {
  let context = createInitialStudyContext();
  const outcomeQuestion = questions.find(x => x.id === "primary-outcome-column");
  let result = applyQuestionAnswer(context, outcomeQuestion, "column:score", profile);
  context = result.studyContext;
  assert.equal(context.primaryOutcome.measurementType, "continuous");
  assert.equal(context.primaryOutcome.roleConfirmed, true);
  assert.deepEqual(context.roleBindings.outcomeColumnIds, ["column:score"]);

  const groupQuestion = questions.find(x => x.id === "grouping-variable");
  result = applyQuestionAnswer(context, groupQuestion, "column:arm", profile, result.answeredQuestionIds);
  context = result.studyContext;
  assert.deepEqual(context.roleBindings.groupColumnIds, ["column:arm"]);
  assert.equal(context.design.numberOfGroups, 2);
  assert.deepEqual(context.design.groupLevelIds, ["control","treatment"]);
});

test("asks intake questions in data-dependent order and avoids asking for a group in a one-sample design", () => {
  let context = createInitialStudyContext();
  let answered = [];
  let next = getNextQuestion(questions, [], profile, context, answered);
  assert.equal(next.id, "analysis-purpose");
  let result = applyQuestionAnswer(context, next, "test-hypothesis", profile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(questions, [], profile, context, answered);
  assert.equal(next.id, "research-question");
  result = applyQuestionAnswer(context, next, "Compare the mean score with a reference.", profile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(questions, [], profile, context, answered);
  assert.equal(next.id, "primary-outcome-column");
  result = applyQuestionAnswer(context, next, "column:score", profile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(questions, [], profile, context, answered);
  assert.equal(next.id, "comparison-structure");
  result = applyQuestionAnswer(context, next, "one-sample-vs-reference", profile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(questions, [], profile, context, answered);
  assert.equal(next.id, "estimand-kind");
});

test("uses adaptive ask rules after intake and does not repeat an answered unsure question", () => {
  const context = { contextVersion: "0.1", analysisPurpose: "test-hypothesis", design: { numberOfGroups: 3 } };
  const rules = [{ id: "ask-scope", action: "ask", questionId: "multi-group-comparison-scope", priority: 90, when: { path: "studyContext.design.numberOfGroups", op: "gte", value: 3 } }];
  const intakeAnswered = ["analysis-purpose","research-question","primary-outcome-column","comparison-structure","grouping-variable","estimand-kind","study-design-dependence","paired-unit-confirmation","paired-unit-id-column"];
  const next = getNextQuestion(questions, rules, profile, context, intakeAnswered);
  assert.equal(next.id, "multi-group-comparison-scope");
  assert.equal(getNextQuestion(questions, rules, profile, context, [...intakeAnswered, "multi-group-comparison-scope"]), null);
});


test("offers measurement-scale alternatives and preserves a confirmed user interpretation", () => {
  const options = getOutcomeMeasurementOptions(profile, { primaryOutcome: { columnId: "column:score" } });
  assert.deepEqual(options.map(x => x.value), ["continuous","positive-continuous","nominal","ordinal"]);
  const estimands = getEstimandCandidates(profile, { primaryOutcome: { columnId: "column:score", measurementType: "positive-continuous", measurementTypeConfirmed: true } });
  assert.equal(estimands.some(x => x.value === "equivalence-of-ratio"), true);
  const scaleQuestion = { id: "scale", answerType: "composite", fields: [
    { id: "measurementType", studyContextPath: "studyContext.primaryOutcome.measurementType" },
    { id: "measurementTypeConfirmed", studyContextPath: "studyContext.primaryOutcome.measurementTypeConfirmed" }
  ] };
  const context = { primaryOutcome: { columnId: "column:score" } };
  const result = applyQuestionAnswer(context, scaleQuestion, { measurementType: "positive-continuous", measurementTypeConfirmed: true }, profile);
  assert.equal(result.studyContext.primaryOutcome.measurementType, "positive-continuous");
  assert.equal(result.studyContext.primaryOutcome.measurementTypeConfirmed, true);
});



test("keeps ambiguous small-integer numeric columns available for semantic confirmation", () => {
  const ambiguous = { ...profile, columns: [...profile.columns, {
    id: "column:likert", name: "likert", storageType: "number", inferredMeasurement: "unknown",
    nValid: 8, nMissing: 0, nUnique: 5, observedLevels: [1,2,3,4,5],
    numericSummary: { min: 1, max: 5 }, possibleRoleSignals: [], possibleIdentifierSignals: [], distributionSignals: []
  }] };
  assert.equal(getOutcomeCandidates(ambiguous).some(x => x.value === "column:likert"), true);
  const options = getOutcomeMeasurementOptions(ambiguous, { primaryOutcome: { columnId: "column:likert" } });
  assert.equal(options.some(x => x.value === "ordinal"), true);
  assert.equal(options.some(x => x.value === "nominal"), true);
});

test("does not use repeated rows as independent sample size without a verified unit ID", () => {
  const noId = synchronizeContext({
    primaryOutcome: { columnId: "column:score" },
    design: { groupColumnId: "column:arm", dependence: "paired", dependenceConfirmed: true }
  }, profile);
  assert.equal(noId.design.sampleSize, undefined);
  const withId = synchronizeContext({
    primaryOutcome: { columnId: "column:score" },
    design: { groupColumnId: "column:arm", unitIdColumnId: "column:subject_id", dependence: "paired", dependenceConfirmed: true }
  }, profile);
  assert.equal(withId.design.sampleSize, 4);
});


test("does not offer continuous scale for a two-level numeric outcome", () => {
  const binaryProfile = { ...profile, columns: [{
    id: "column:event", name: "event", storageType: "number", inferredMeasurement: "binary",
    nValid: 8, nMissing: 0, nUnique: 2, observedLevels: [0,1],
    numericSummary: { min: 0, max: 1 }, possibleIdentifierSignals: [], distributionSignals: []
  }] };
  const options = getOutcomeMeasurementOptions(binaryProfile, { primaryOutcome: { columnId: "column:event" } });
  assert.equal(options.some(x => x.value === "continuous"), false);
  assert.equal(options.some(x => x.value === "binary"), true);
});

test("a hard global abstention suppresses every method candidate", () => {
  const methods = [{ id: "m1", implementation: { status: "implemented" } }];
  const rules = [{ id: "global-gate", action: "abstain", hardConstraint: true, priority: 100, when: { path: "studyContext.scaleConfirmed", op: "eq", value: false } }];
  const result = buildRecommendations(methods, rules, { scaleConfirmed: false });
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.length, 1);
});

test("abstention rules suppress otherwise preferred methods and keep methods non-runnable until integrated", () => {
  const methods = [{ id: "m1", implementation: { status: "needs-integration" } }];
  const rules = [
    { id: "prefer-m1", action: "prefer", methodIds: ["m1"], priority: 10, when: { path: "studyContext.flag", op: "eq", value: true } },
    { id: "abstain-m1", action: "abstain", methodIds: ["m1"], priority: 20, when: { path: "studyContext.block", op: "eq", value: true } }
  ];
  const result = buildRecommendations(methods, rules, { flag: true, block: true });
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.length, 1);
});
