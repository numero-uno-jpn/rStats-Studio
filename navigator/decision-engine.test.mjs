import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  applyQuestionAnswer,
  buildRecommendations,
  createInitialStudyContext,
  evaluateExpression,
  evaluateRules,
  getAnalysisPurposeCandidates,
  getComparisonStructureCandidates,
  getPairedMeanColumnCandidates,
  getDiagnosticBinaryCandidates,
  getDiagnosticReferenceCandidates,
  getDiagnosticIndexPositiveLevels,
  getDiagnosticReferencePositiveLevels,
  getCategoricalAssociationCandidates,
  getSelectedAssociationVariableCandidates,
  getCorrelationVariableCandidates,
  getCorrelationSelectedVariableCandidates,
  getCorrelationTargetOptions,
  getCorrelationMeasurementOptions,
  getCorrelationOrdinalLevelCandidates,
  getIndependentProportionsGroupCandidates,
  getIndependentProportionsOutcomeCandidates,
  getIndependentProportionsEventLevelCandidates,
  getWilcoxonRankSumTargetPerspectiveCandidates,
  getIndependentProportionsReferenceGroupCandidates,
  getFleissRaterCandidates,
  getCronbachItemCandidates,
  getIccRatingCandidates,
  getAssociationOutcomeLevelCandidates,
  getAssociationGroupLevelCandidates,
  getAssociationPairedLevelCandidates,
  getAgreementRaterCandidates,
  getAgreementCategoryCandidates,
  getGroupingCandidates,
  getNextQuestion,
  getOutcomeCandidates,
  getOutcomeMeasurementOptions,
  getOrdinalPredictorCandidates,
  getMultinomialPredictorCandidates,
  getMultinomialOutcomeLevels,
  getCoxTimeCandidates,
  getCoxEventCandidates,
  getCoxPredictorCandidates,
  getCoxEventLevelCandidates,
  getKaplanMeierTimeCandidates,
  getKaplanMeierEventCandidates,
  getKaplanMeierGroupCandidates,
  getKaplanMeierEventLevelCandidates,
  parseMultinomialPredictorLevelsText,
  parseOrdinalPredictorLevelsText,
  getPoissonPredictorCandidates,
  getPositiveExposureCandidates,
  getEstimandCandidates,
  getUnitIdCandidates,
  getRepeatedYSubjectCandidates,
  resolveOptionsSource,
  resolveQuestion,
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



const associationProfile = {
  rowCount: 12,
  columnCount: 3,
  columns: [
    { id: "column:exposure", name: "exposure", storageType: "string", inferredMeasurement: "binary", nValid: 12, nMissing: 0, nUnique: 2, observedLevels: ["no", "yes"], possibleRoleSignals: [], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:response", name: "response", storageType: "string", inferredMeasurement: "nominal", nValid: 12, nMissing: 0, nUnique: 3, observedLevels: ["A", "B", "C"], possibleRoleSignals: [], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:score", name: "score", storageType: "number", inferredMeasurement: "continuous", nValid: 12, nMissing: 0, nUnique: 12, observedLevels: [], numericSummary: { min: 1, max: 12 }, possibleRoleSignals: [], possibleIdentifierSignals: [], distributionSignals: [] }
  ]
};

const agreementQuestions = [
  { id: "agreement-rater-a-column", stage: "intake", priority: 190, answerType: "single-select", studyContextPath: "studyContext.agreement.raterAColumnId", optionsSource: "profile.agreementRaterCandidates", when: { not: { path: "studyContext.agreement.raterAColumnId", op: "exists", value: true } } },
  { id: "agreement-rater-b-column", stage: "intake", priority: 189, answerType: "single-select", studyContextPath: "studyContext.agreement.raterBColumnId", optionsSource: "profile.agreementRaterCandidates", when: { all: [{ path: "studyContext.agreement.raterAColumnId", op: "exists", value: true }, { not: { path: "studyContext.agreement.raterBColumnId", op: "exists", value: true } }] } },
  { id: "agreement-same-units-confirmation", stage: "intake", priority: 188, answerType: "single-select", studyContextPath: "studyContext.agreement.sameUnitsConfirmed", options: [{ value: true }, { value: false }], when: { all: [{ path: "studyContext.agreement.raterAColumnId", op: "exists", value: true }, { path: "studyContext.agreement.raterBColumnId", op: "exists", value: true }, { not: { path: "studyContext.agreement.sameUnitsConfirmed", op: "exists", value: true } }] } },
  { id: "agreement-category-alignment", stage: "intake", priority: 187, answerType: "single-select", studyContextPath: "studyContext.agreement.categoryLabelsConfirmed", options: [{ value: true }, { value: false }], when: { all: [{ path: "studyContext.agreement.sameUnitsConfirmed", op: "eq", value: true }, { path: "studyContext.agreement.categoryLevelsMatch", op: "eq", value: true }, { not: { path: "studyContext.agreement.categoryLabelsConfirmed", op: "exists", value: true } }] } },
  { id: "agreement-scale-type", stage: "intake", priority: 186, answerType: "single-select", studyContextPath: "studyContext.agreement.measurementScale", options: [{ value: "nominal" }, { value: "ordinal" }], when: { all: [{ path: "studyContext.agreement.categoryLabelsConfirmed", op: "eq", value: true }, { not: { path: "studyContext.agreement.measurementScale", op: "exists", value: true } }] } },
  { id: "agreement-ordinal-order-confirmation", stage: "intake", priority: 185, answerType: "composite", when: { all: [{ path: "studyContext.agreement.measurementScale", op: "eq", value: "ordinal" }, { not: { path: "studyContext.agreement.categoryOrderConfirmed", op: "eq", value: true } }] }, fields: [{ id: "orderedLevelsText" }, { id: "categoryOrderConfirmed" }] },
  { id: "agreement-kappa-weight", stage: "intake", priority: 184, answerType: "single-select", studyContextPath: "studyContext.agreement.weight", options: [{ value: "equal" }, { value: "squared" }], when: { all: [{ path: "studyContext.agreement.measurementScale", op: "eq", value: "ordinal" }, { path: "studyContext.agreement.categoryOrderConfirmed", op: "eq", value: true }, { not: { path: "studyContext.agreement.weight", op: "exists", value: true } }] } }
];

for (const question of agreementQuestions) {
  const purpose = { path: "studyContext.analysisPurpose", op: "eq", value: "agreement" };
  question.when = question.when?.all
    ? { all: [purpose, ...question.when.all] }
    : { all: [purpose, question.when] };
}

const associationQuestions = [
  { id: "analysis-purpose", stage: "intake", priority: 200, answerType: "single-select", studyContextPath: "studyContext.analysisPurpose", optionsSource: "profile.analysisPurposeCandidates" },
  { id: "research-question", stage: "intake", priority: 195, answerType: "text", studyContextPath: "studyContext.researchQuestion", when: { not: { path: "studyContext.researchQuestion", op: "exists", value: true } } },
  { id: "association-first-variable", stage: "intake", priority: 189, answerType: "single-select", studyContextPath: "studyContext.association.variableAColumnId", optionsSource: "profile.categoricalAssociationCandidates", when: { all: [{ path: "studyContext.analysisPurpose", op: "eq", value: "association" }, { not: { path: "studyContext.association.variableAColumnId", op: "exists", value: true } }] } },
  { id: "association-second-variable", stage: "intake", priority: 188, answerType: "single-select", studyContextPath: "studyContext.association.variableBColumnId", optionsSource: "profile.categoricalAssociationCandidates", when: { all: [{ path: "studyContext.association.variableAColumnId", op: "exists", value: true }, { not: { path: "studyContext.association.variableBColumnId", op: "exists", value: true } }] } },
  { id: "association-dependence-confirmation", stage: "intake", priority: 187, answerType: "composite", fields: [{ id: "dependence", studyContextPath: "studyContext.association.dependence", required: true }, { id: "dependenceConfirmed", studyContextPath: "studyContext.association.dependenceConfirmed", required: true }], when: { all: [{ path: "studyContext.association.variableAColumnId", op: "exists", value: true }, { path: "studyContext.association.variableBColumnId", op: "exists", value: true }, { not: { path: "studyContext.association.dependenceConfirmed", op: "eq", value: true } }] } },
  { id: "association-paired-records-confirmation", stage: "intake", priority: 186, answerType: "single-select", studyContextPath: "studyContext.association.pairedRecordsConfirmed", options: [{ value: true }, { value: false }], when: { all: [{ path: "studyContext.association.dependence", op: "eq", value: "paired" }, { path: "studyContext.association.dependenceConfirmed", op: "eq", value: true }, { path: "studyContext.association.categoryCountA", op: "eq", value: 2 }, { path: "studyContext.association.categoryCountB", op: "eq", value: 2 }, { not: { path: "studyContext.association.pairedRecordsConfirmed", op: "eq", value: true } }] } },
  { id: "association-boschloo-variable-roles", stage: "intake", priority: 185, answerType: "single-select", studyContextPath: "studyContext.association.groupColumnId", optionsSource: "profile.associationSelectedVariables", when: { all: [{ path: "studyContext.association.inferenceFramework", op: "eq", value: "independent-binomial-samples" }, { not: { path: "studyContext.association.groupColumnId", op: "exists", value: true } }] } },
  { id: "association-boschloo-event-level", stage: "intake", priority: 184, answerType: "single-select", studyContextPath: "studyContext.association.eventLevel", optionsSource: "profile.associationOutcomeLevels", when: { all: [{ path: "studyContext.association.inferenceFramework", op: "eq", value: "independent-binomial-samples" }, { path: "studyContext.association.groupColumnId", op: "exists", value: true }, { path: "studyContext.association.outcomeColumnId", op: "exists", value: true }, { not: { path: "studyContext.association.eventLevel", op: "exists", value: true } }] } },
  { id: "association-boschloo-reference-group", stage: "intake", priority: 183, answerType: "single-select", studyContextPath: "studyContext.association.referenceGroupLevel", optionsSource: "profile.associationGroupLevels", when: { all: [{ path: "studyContext.association.eventLevel", op: "exists", value: true }, { not: { path: "studyContext.association.referenceGroupLevel", op: "exists", value: true } }] } },
  { id: "association-boschloo-alternative", stage: "intake", priority: 182, answerType: "single-select", studyContextPath: "studyContext.association.alternative", options: [{ value: "two.sided" }, { value: "less" }, { value: "greater" }], when: { all: [{ path: "studyContext.association.referenceGroupLevel", op: "exists", value: true }, { not: { path: "studyContext.association.alternative", op: "exists", value: true } }] } },
  { id: "association-mcnemar-category-alignment", stage: "intake", priority: 187, answerType: "single-select", studyContextPath: "studyContext.association.pairedCategoriesAligned", options: [{ value: true }, { value: false }], when: { all: [{ path: "studyContext.association.dependence", op: "eq", value: "paired" }, { path: "studyContext.association.pairedRecordsConfirmed", op: "eq", value: true }, { path: "studyContext.association.pairedCategoryLevelsMatch", op: "eq", value: true }, { not: { path: "studyContext.association.pairedCategoriesAligned", op: "exists", value: true } }] } },
  { id: "association-mcnemar-baseline-variable", stage: "intake", priority: 186, answerType: "single-select", studyContextPath: "studyContext.association.baselineColumnId", optionsSource: "profile.associationSelectedVariables", when: { all: [{ path: "studyContext.association.pairedCategoriesAligned", op: "eq", value: true }, { not: { path: "studyContext.association.baselineColumnId", op: "exists", value: true } }] } },
  { id: "association-mcnemar-positive-level", stage: "intake", priority: 185, answerType: "single-select", studyContextPath: "studyContext.association.positiveLevel", optionsSource: "profile.associationPairedLevels", when: { all: [{ path: "studyContext.association.baselineColumnId", op: "exists", value: true }, { path: "studyContext.association.followUpColumnId", op: "exists", value: true }, { not: { path: "studyContext.association.positiveLevel", op: "exists", value: true } }] } },
  { id: "association-inference-framework", stage: "intake", priority: 186, answerType: "single-select", studyContextPath: "studyContext.association.inferenceFramework", options: [{ value: "conditional-on-both-margins" }, { value: "independent-binomial-samples" }, { value: "unknown" }], when: { all: [{ path: "studyContext.association.dependence", op: "eq", value: "independent-units" }, { path: "studyContext.association.dependenceConfirmed", op: "eq", value: true }, { path: "studyContext.association.categoryCountA", op: "eq", value: 2 }, { path: "studyContext.association.categoryCountB", op: "eq", value: 2 }, { not: { path: "studyContext.association.inferenceFramework", op: "exists", value: true } }] } }
];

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

const diagnosticProfile = {
  rowCount: 10,
  columnCount: 4,
  columns: [
    { id: "column:index", name: "index_test", storageType: "string", inferredMeasurement: "binary", nValid: 9, nMissing: 1, nUnique: 2, observedLevels: ["positive", "negative"], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:reference", name: "reference", storageType: "string", inferredMeasurement: "binary", nValid: 10, nMissing: 0, nUnique: 2, observedLevels: ["disease", "no-disease"], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:score", name: "score", storageType: "number", inferredMeasurement: "continuous", nValid: 10, nMissing: 0, nUnique: 10, observedLevels: [], possibleIdentifierSignals: [], distributionSignals: [] },
    { id: "column:subject", name: "subject_id", storageType: "string", inferredMeasurement: "identifier", nValid: 10, nMissing: 0, nUnique: 10, observedLevels: [], possibleIdentifierSignals: ["identifier-like-column-name"], distributionSignals: [] }
  ],
  dataQuality: { possibleIdColumns: ["subject_id"], possibleRepeatedUnitColumns: ["subject_id"] }
};

test("offers Wilcoxon location-shift interpretation only for confirmed quantitative outcomes", () => {
  const continuousContext = {
    primaryOutcome: { columnId: "column:score", measurementType: "continuous", measurementTypeConfirmed: true }
  };
  assert.deepEqual(
    getWilcoxonRankSumTargetPerspectiveCandidates(profile, continuousContext).map(option => option.value),
    ["distributional", "common-shape-location-shift", "unsure"]
  );
  const ordinalProfile = {
    ...profile,
    columns: profile.columns.map(column => column.id === "column:score"
      ? { ...column, storageType: "string", inferredMeasurement: "ordinal", observedLevels: ["low", "medium", "high"] }
      : column)
  };
  const ordinalContext = {
    primaryOutcome: { columnId: "column:score", measurementType: "ordinal", measurementTypeConfirmed: true }
  };
  assert.deepEqual(
    getWilcoxonRankSumTargetPerspectiveCandidates(ordinalProfile, ordinalContext).map(option => option.value),
    ["distributional", "unsure"]
  );
  assert.deepEqual(
    resolveOptionsSource("profile.wilcoxonRankSumTargetPerspectiveCandidates", ordinalProfile, ordinalContext).map(option => option.value),
    ["distributional", "unsure"]
  );
});

test("diagnostic profile candidates expose only two-level binary non-identifier columns", () => {
  const candidates = getDiagnosticBinaryCandidates(diagnosticProfile);
  assert.deepEqual(candidates.map(x => x.value), ["column:index", "column:reference"]);
  assert.equal(getAnalysisPurposeCandidates(diagnosticProfile).some(x => x.value === "diagnostic-accuracy"), true);
  const referenceCandidates = getDiagnosticReferenceCandidates(diagnosticProfile, {
    roleBindings: { indexTestColumnId: "column:index" }
  });
  assert.deepEqual(referenceCandidates.map(x => x.value), ["column:reference"]);
  assert.deepEqual(getDiagnosticIndexPositiveLevels(diagnosticProfile, {
    roleBindings: { indexTestColumnId: "column:index" }
  }).map(x => x.value), ["positive", "negative"]);
  assert.deepEqual(getDiagnosticReferencePositiveLevels(diagnosticProfile, {
    roleBindings: { referenceStandardColumnId: "column:reference" }
  }).map(x => x.value), ["disease", "no-disease"]);
});

test("diagnostic profile synchronization derives column types and missingness without guessing positive levels", () => {
  const context = synchronizeContext({
    analysisPurpose: "diagnostic-accuracy",
    roleBindings: {
      indexTestColumnId: "column:index",
      referenceStandardColumnId: "column:reference"
    },
    measurementContext: {
      positiveIndexTestLevel: "positive",
      positiveReferenceStandardLevel: "disease"
    }
  }, diagnosticProfile);
  assert.equal(context.measurementContext.indexTestMeasurementType, "binary");
  assert.equal(context.measurementContext.referenceStandardMeasurementType, "binary");
  assert.equal(context.diagnosticAccuracy.indexTestMissingCount, 1);
  assert.equal(context.diagnosticAccuracy.referenceStandardMissingCount, 0);
  assert.equal(context.diagnosticAccuracy.hasMissingValues, true);
  assert.equal(context.diagnosticAccuracy.columnsDistinct, true);
  assert.equal(context.measurementContext.positiveIndexTestLevel, "positive");
  assert.equal(context.measurementContext.positiveReferenceStandardLevel, "disease");
});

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
  assert.deepEqual(options.map(x => x.value), ["continuous","positive-continuous","nominal","ordinal","count"]);
  assert.match(options.find(x => x.value === "count").help.en, /integer scores and category codes are not counts/i);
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



test("paired comparison is offered from two quantitative columns without a categorical group column",()=>{
  const wideProfile={rowCount:5,columns:[
    {id:"column:first",name:"first",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:0,nUnique:5,observedLevels:[1,2,3,4,5],possibleIdentifierSignals:[],distributionSignals:[]},
    {id:"column:second",name:"second",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:0,nUnique:5,observedLevels:[1.1,2.1,3.1,4.1,5.1],possibleIdentifierSignals:[],distributionSignals:[]}
  ]};
  const options=getComparisonStructureCandidates(wideProfile,{primaryOutcome:{columnId:"column:first"}});
  assert.equal(options.some(option=>option.value==="paired-two-conditions"),true);
  assert.equal(options.some(option=>option.value==="two-independent-groups"),false);
});

test("paired tTOST leaves the second measurement unset until the user selects it",()=>{
  const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
  const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
  const pairedProfile={rowCount:4,columns:[
    {id:"column:first",name:"first",storageType:"number",inferredMeasurement:"continuous",nValid:4,nMissing:0,nUnique:4,observedLevels:[1,2,3,4],possibleIdentifierSignals:[],distributionSignals:[]},
    {id:"column:second",name:"second",storageType:"number",inferredMeasurement:"continuous",nValid:3,nMissing:1,nUnique:3,observedLevels:[1.1,2.1,3.1],possibleIdentifierSignals:[],distributionSignals:[]},
    {id:"column:arm",name:"arm",storageType:"string",inferredMeasurement:"binary",nValid:4,nMissing:0,nUnique:2,observedLevels:["A","B"],possibleRoleSignals:["name-suggests-group-or-condition"],possibleIdentifierSignals:[],distributionSignals:[]}
  ]};
  const context=synchronizeContext({
    analysisPurpose:"test-hypothesis",
    estimand:{kind:"equivalence-of-means"},
    primaryOutcome:{columnId:"column:first",measurementType:"continuous",measurementTypeConfirmed:true},
    design:{comparisonStructure:"paired-two-conditions",groupColumnId:"column:arm"}
  },pairedProfile);
  assert.equal(Object.hasOwn(context.tostMean,"secondColumnId"),false);
  assert.deepEqual(getPairedMeanColumnCandidates(pairedProfile,"column:first").map(option=>option.value),["column:second"]);
  const selectedContext={...context,tostMean:{...context.tostMean,secondColumnId:"column:second",validatedSecondColumnId:"column:second",
    pairingStructure:"same-unit-one-pair-per-row",independentPairsConfirmed:true,sameConstructConfirmed:true,
    missingHandling:"exclude-complete-pairs-prespecified"}};
  const retained=synchronizeContext(selectedContext,pairedProfile);
  assert.equal(retained.tostMean.missingHandling,"exclude-complete-pairs-prespecified");
  const wrongPolicy=synchronizeContext({...selectedContext,tostMean:{...selectedContext.tostMean,missingHandling:"exclude-complete-cases-prespecified"}},pairedProfile);
  assert.equal(wrongPolicy.tostMean.missingHandling,undefined);
  const answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure","grouping-variable","estimand-kind"];
  const next=getNextQuestion(questions,rules,pairedProfile,context,answered);
  assert.equal(next.id,"tost-mean-paired-second-column");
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

test("offers association as a purpose only when two usable nominal/binary columns exist", () => {
  assert.equal(getAnalysisPurposeCandidates(associationProfile).some(x => x.value === "association"), true);
  const oneCategorical = { ...associationProfile, columns: associationProfile.columns.filter(x => x.id !== "column:response") };
  assert.equal(getAnalysisPurposeCandidates(oneCategorical).some(x => x.value === "association"), false);
  assert.deepEqual(getCategoricalAssociationCandidates(associationProfile).map(x => x.value), ["column:exposure", "column:response"]);
});

test("asks for two distinct categorical variables, then confirms dependence and 2x2 sampling framework", () => {
  let context = createInitialStudyContext();
  let answered = [];
  let next = getNextQuestion(associationQuestions, [], associationProfile, context, answered);
  assert.equal(next.id, "analysis-purpose");
  let result = applyQuestionAnswer(context, next, "association", associationProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(associationQuestions, [], associationProfile, context, answered);
  assert.equal(next.id, "research-question");
  result = applyQuestionAnswer(context, next, "Are exposure and response category associated?", associationProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(associationQuestions, [], associationProfile, context, answered);
  assert.equal(next.id, "association-first-variable");
  result = applyQuestionAnswer(context, next, "column:exposure", associationProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  next = getNextQuestion(associationQuestions, [], associationProfile, context, answered);
  assert.equal(next.id, "association-second-variable");
  assert.deepEqual(next.options.map(x => x.value), ["column:response"]);
  result = applyQuestionAnswer(context, next, "column:response", associationProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  assert.equal(context.association.categoryCountA, 2);
  assert.equal(context.association.categoryCountB, 3);
  next = getNextQuestion(associationQuestions, [], associationProfile, context, answered);
  assert.equal(next.id, "association-dependence-confirmation");
  result = applyQuestionAnswer(context, next, { dependence: "independent-units", dependenceConfirmed: true }, associationProfile, answered);
  context = result.studyContext; answered = result.answeredQuestionIds;
  assert.equal(getNextQuestion(associationQuestions, [], associationProfile, context, answered), null);
});

test("loads categorical association rules and routes 2x2 methods by design and sampling framework", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const context = (dependence, inferenceFramework, categoryCountA = 2, categoryCountB = 2, dependenceConfirmed = true) => ({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:a", variableBColumnId: "column:b",
      variableMeasurementA: "binary", variableMeasurementB: "binary",
      categoryCountA, categoryCountB, dependence, dependenceConfirmed, inferenceFramework
    }
  });
  const ids = value => buildRecommendations(methods, rules, value).recommendations.map(x => x.methodId);
  assert.deepEqual(ids(context("independent-units", "conditional-on-both-margins")), ["fisher-exact-conditional-2x2"]);
  const boschlooContext = context("independent-units", "independent-binomial-samples");
  boschlooContext.association.groupColumnId = "column:a";
  boschlooContext.association.outcomeColumnId = "column:b";
  boschlooContext.association.eventLevel = "yes";
  boschlooContext.association.referenceGroupLevel = "A";
  boschlooContext.association.alternative = "less";
  assert.deepEqual(ids(boschlooContext), ["boschloo-unconditional-two-proportions"]);
  const missingBoschlooRoles = buildRecommendations(methods, rules, context("independent-units", "independent-binomial-samples"));
  assert.equal(missingBoschlooRoles.recommendations.length, 0);
  assert.equal(missingBoschlooRoles.abstentions.some(x => x.id === "categorical-association-abstain-boschloo-roles-unconfirmed"), true);
  const missingEvent = context("independent-units", "independent-binomial-samples");
  missingEvent.association.groupColumnId = "column:a";
  missingEvent.association.outcomeColumnId = "column:b";
  const missingEventResult = buildRecommendations(methods, rules, missingEvent);
  assert.equal(missingEventResult.recommendations.length, 0);
  assert.equal(missingEventResult.abstentions.some(x => x.id === "categorical-association-abstain-boschloo-event-level-unconfirmed"), true);
  const missingReference = context("independent-units", "independent-binomial-samples");
  Object.assign(missingReference.association, { groupColumnId: "column:a", outcomeColumnId: "column:b", eventLevel: "yes" });
  const missingReferenceResult = buildRecommendations(methods, rules, missingReference);
  assert.equal(missingReferenceResult.recommendations.length, 0);
  assert.equal(missingReferenceResult.abstentions.some(x => x.id === "categorical-association-abstain-boschloo-reference-group-unconfirmed"), true);
  const missingAlternative = context("independent-units", "independent-binomial-samples");
  Object.assign(missingAlternative.association, { groupColumnId: "column:a", outcomeColumnId: "column:b", eventLevel: "yes", referenceGroupLevel: "A" });
  const missingAlternativeResult = buildRecommendations(methods, rules, missingAlternative);
  assert.equal(missingAlternativeResult.recommendations.length, 0);
  assert.equal(missingAlternativeResult.abstentions.some(x => x.id === "categorical-association-abstain-boschloo-alternative-unconfirmed"), true);
  const unknownFramework = buildRecommendations(methods, rules, context("independent-units", "unknown"));
  assert.equal(unknownFramework.recommendations.length, 0);
  assert.equal(unknownFramework.abstentions.some(x => x.id === "categorical-association-abstain-unknown-2x2-framework"), true);
  const confirmedMcNemar = context("paired", undefined);
  Object.assign(confirmedMcNemar.association, {
    pairedRecordsConfirmed: true, pairedCategoryLevelsMatch: true, pairedCategoriesAligned: true,
    baselineColumnId: "column:a", followUpColumnId: "column:b", positiveLevel: "yes"
  });
  assert.deepEqual(ids(confirmedMcNemar), ["mcnemar-paired-binary", "exact-mcnemar-binomial"]);
  const unverifiedPairing = buildRecommendations(methods, rules, context("paired", undefined));
  assert.equal(unverifiedPairing.recommendations.length, 0);
  assert.equal(unverifiedPairing.abstentions.some(x => x.id === "categorical-association-abstain-unverified-pairing"), true);
  const abstained = buildRecommendations(methods, rules, context("clustered", undefined));
  assert.equal(abstained.recommendations.length, 0);
  assert.equal(abstained.abstentions.some(x => x.id === "categorical-association-abstain-unknown-or-complex-dependence"), true);
  const general = ids(context("independent-units", undefined, 2, 3));
  assert.deepEqual(general, ["pearson-chi-square-independence"]);
  const multinomial2x2 = context("independent-units", "independent-multinomial-sample");
  multinomial2x2.association.variableMeasurementA = "binary";
  multinomial2x2.association.variableMeasurementB = "binary";
  assert.deepEqual(ids(multinomial2x2), ["pearson-chi-square-independence"]);
  const missingMultinomialFramework = context("independent-units", undefined);
  assert.equal(ids(missingMultinomialFramework).length, 0, "2x2 Pearson must not be inferred without an explicit sampling framework");
});


test("production question catalog completes categorical association intake without guessing the 2x2 framework", () => {
  const questionCatalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8"));
  const ruleCatalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8"));
  const methodCatalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8"));
  const answer = (state, expectedId, value, dataProfile) => {
    const question = getNextQuestion(questionCatalog.questions, ruleCatalog.rules, dataProfile, state.context, state.answered);
    assert.equal(question?.id, expectedId);
    const result = applyQuestionAnswer(state.context, question, value, dataProfile, state.answered);
    state.context = result.studyContext;
    state.answered = result.answeredQuestionIds;
  };
  const start = () => ({ context: createInitialStudyContext(), answered: [] });

  const generalTableState = start();
  answer(generalTableState, "analysis-purpose", "association", associationProfile);
  answer(generalTableState, "research-question", "Are exposure and response associated?", associationProfile);
  answer(generalTableState, "association-first-variable", "column:exposure", associationProfile);
  answer(generalTableState, "association-second-variable", "column:response", associationProfile);
  answer(generalTableState, "association-dependence-confirmation", {
    dependence: "independent-units", dependenceConfirmed: true
  }, associationProfile);
  assert.equal(getNextQuestion(questionCatalog.questions, ruleCatalog.rules, associationProfile,
    generalTableState.context, generalTableState.answered), null);
  assert.deepEqual(
    buildRecommendations(methodCatalog.methods, ruleCatalog.rules, generalTableState.context).recommendations.map(item => item.methodId),
    ["pearson-chi-square-independence"]
  );

  const twoByTwoProfile = {
    ...associationProfile,
    columns: associationProfile.columns.map(column => column.id === "column:response"
      ? { ...column, nUnique: 2, observedLevels: ["A", "B"] } : column)
  };
  const twoByTwoState = start();
  answer(twoByTwoState, "analysis-purpose", "association", twoByTwoProfile);
  answer(twoByTwoState, "research-question", "Are exposure and response associated?", twoByTwoProfile);
  answer(twoByTwoState, "association-first-variable", "column:exposure", twoByTwoProfile);
  answer(twoByTwoState, "association-second-variable", "column:response", twoByTwoProfile);
  answer(twoByTwoState, "association-dependence-confirmation", {
    dependence: "independent-units", dependenceConfirmed: true
  }, twoByTwoProfile);
  const frameworkQuestion = getNextQuestion(questionCatalog.questions, ruleCatalog.rules,
    twoByTwoProfile, twoByTwoState.context, twoByTwoState.answered);
  assert.equal(frameworkQuestion?.id, "association-inference-framework");
  const frameworkResult = applyQuestionAnswer(twoByTwoState.context, frameworkQuestion,
    "unknown", twoByTwoProfile, twoByTwoState.answered);
  twoByTwoState.context = frameworkResult.studyContext;
  twoByTwoState.answered = frameworkResult.answeredQuestionIds;
  const decision = buildRecommendations(methodCatalog.methods, ruleCatalog.rules, twoByTwoState.context);
  assert.equal(decision.recommendations.length, 0);
  assert.ok(decision.abstentions.some(rule => rule.id === "categorical-association-abstain-unknown-2x2-framework"));
});

test("resets dependent categorical-association answers when either selected variable changes", () => {
  const profileWithThird = {
    ...associationProfile,
    columnCount: 4,
    columns: [...associationProfile.columns, {
      id: "column:site", name: "site", storageType: "string", inferredMeasurement: "nominal",
      nValid: 12, nMissing: 0, nUnique: 2, observedLevels: ["north", "south"],
      possibleRoleSignals: [], possibleIdentifierSignals: [], distributionSignals: []
    }]
  };
  const answered = [
    "analysis-purpose", "research-question", "association-second-variable",
    "association-dependence-confirmation", "association-inference-framework",
    "association-paired-records-confirmation", "association-boschloo-variable-roles",
    "association-boschloo-event-level", "association-boschloo-reference-group",
    "association-boschloo-alternative", "association-mcnemar-category-alignment",
    "association-mcnemar-baseline-variable", "association-mcnemar-positive-level"
  ];
  const context = {
    analysisPurpose: "association",
    researchQuestion: "Are exposure and response associated?",
    association: {
      variableAColumnId: "column:exposure",
      variableBColumnId: "column:response",
      dependence: "independent-units",
      dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples",
      groupColumnId: "column:exposure",
      outcomeColumnId: "column:response",
      eventLevel: "A",
      referenceGroupLevel: "no",
      alternative: "two.sided"
    }
  };
  const firstQuestion = associationQuestions.find(question => question.id === "association-first-variable");
  const changedFirst = applyQuestionAnswer(context, firstQuestion, "column:site", profileWithThird, answered);
  assert.equal(changedFirst.studyContext.association.variableAColumnId, "column:site");
  assert.equal(changedFirst.studyContext.association.variableBColumnId, undefined);
  assert.equal(changedFirst.studyContext.association.dependence, undefined);
  assert.equal(changedFirst.studyContext.association.inferenceFramework, undefined);
  assert.ok(!changedFirst.answeredQuestionIds.includes("association-second-variable"));
  assert.ok(!changedFirst.answeredQuestionIds.includes("association-dependence-confirmation"));
  assert.equal(
    getNextQuestion(associationQuestions, [], profileWithThird, changedFirst.studyContext, changedFirst.answeredQuestionIds).id,
    "association-second-variable"
  );

  const secondQuestion = associationQuestions.find(question => question.id === "association-second-variable");
  const changedSecond = applyQuestionAnswer(context, secondQuestion, "column:site", profileWithThird, answered);
  assert.equal(changedSecond.studyContext.association.variableBColumnId, "column:site");
  assert.equal(changedSecond.studyContext.association.dependence, undefined);
  assert.ok(!changedSecond.answeredQuestionIds.includes("association-dependence-confirmation"));
});


test("resets categorical-association branch answers when dependence and sampling framework change", () => {
  const answered = [
    "association-inference-framework", "association-boschloo-variable-roles",
    "association-boschloo-event-level", "association-boschloo-reference-group",
    "association-boschloo-alternative", "association-paired-records-confirmation",
    "association-mcnemar-category-alignment", "association-mcnemar-baseline-variable",
    "association-mcnemar-positive-level"
  ];
  const dependentContext = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "independent-units", dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples",
      groupColumnId: "column:exposure", outcomeColumnId: "column:response",
      eventLevel: "A", referenceGroupLevel: "no", alternative: "less",
      pairedRecordsConfirmed: true, pairedCategoriesAligned: true,
      baselineColumnId: "column:exposure", followUpColumnId: "column:response",
      positiveLevel: "yes", pairedMultiCategoryTarget: "symmetry"
    }
  };
  const dependenceQuestion = associationQuestions.find(question => question.id === "association-dependence-confirmation");
  const changedDesign = applyQuestionAnswer(dependentContext, dependenceQuestion, {
    dependence: "paired", dependenceConfirmed: true
  }, associationProfile, answered);
  assert.equal(changedDesign.studyContext.association.dependence, "paired");
  for (const field of [
    "inferenceFramework", "groupColumnId", "outcomeColumnId", "eventLevel",
    "referenceGroupLevel", "alternative", "pairedRecordsConfirmed",
    "pairedCategoriesAligned", "baselineColumnId", "followUpColumnId",
    "positiveLevel", "pairedMultiCategoryTarget"
  ]) assert.equal(changedDesign.studyContext.association[field], undefined, field);
  assert.ok(!changedDesign.answeredQuestionIds.includes("association-inference-framework"));
  assert.ok(!changedDesign.answeredQuestionIds.includes("association-paired-records-confirmation"));

  const frameworkContext = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "independent-units", dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples",
      groupColumnId: "column:exposure", outcomeColumnId: "column:response",
      eventLevel: "A", referenceGroupLevel: "no", alternative: "less"
    }
  };
  const frameworkQuestion = associationQuestions.find(question => question.id === "association-inference-framework");
  const changedFramework = applyQuestionAnswer(frameworkContext, frameworkQuestion,
    "conditional-on-both-margins", associationProfile, answered);
  assert.equal(changedFramework.studyContext.association.inferenceFramework, "conditional-on-both-margins");
  for (const field of ["groupColumnId", "outcomeColumnId", "eventLevel", "referenceGroupLevel", "alternative"]) {
    assert.equal(changedFramework.studyContext.association[field], undefined, field);
  }
  assert.ok(!changedFramework.answeredQuestionIds.includes("association-boschloo-variable-roles"));
  assert.ok(!changedFramework.answeredQuestionIds.includes("association-boschloo-alternative"));
});

test("resets paired and Boschloo downstream choices when their parent answer changes", () => {
  const answered = [
    "association-mcnemar-category-alignment", "association-mcnemar-baseline-variable",
    "association-mcnemar-positive-level", "association-boschloo-event-level",
    "association-boschloo-reference-group", "association-boschloo-alternative"
  ];
  const pairedContext = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true,
      pairedCategoriesAligned: true, baselineColumnId: "column:exposure",
      followUpColumnId: "column:response", positiveLevel: "yes",
      pairedMultiCategoryTarget: "symmetry"
    }
  };
  const pairedRecordsQuestion = associationQuestions.find(question => question.id === "association-paired-records-confirmation");
  const changedPairing = applyQuestionAnswer(pairedContext, pairedRecordsQuestion, false, associationProfile, answered);
  for (const field of ["pairedCategoriesAligned", "baselineColumnId", "followUpColumnId", "positiveLevel", "pairedMultiCategoryTarget"]) {
    assert.equal(changedPairing.studyContext.association[field], undefined, field);
  }
  assert.ok(!changedPairing.answeredQuestionIds.includes("association-mcnemar-category-alignment"));
  assert.ok(!changedPairing.answeredQuestionIds.includes("association-mcnemar-positive-level"));

  const baselineQuestion = associationQuestions.find(question => question.id === "association-mcnemar-baseline-variable");
  const changedBaseline = applyQuestionAnswer({
    ...pairedContext,
    association: { ...pairedContext.association, positiveLevel: "yes" }
  }, baselineQuestion, "column:response", associationProfile, answered);
  assert.equal(changedBaseline.studyContext.association.baselineColumnId, "column:response");
  assert.equal(changedBaseline.studyContext.association.followUpColumnId, "column:exposure");
  assert.equal(changedBaseline.studyContext.association.positiveLevel, undefined);
  assert.ok(!changedBaseline.answeredQuestionIds.includes("association-mcnemar-positive-level"));

  const roleQuestion = associationQuestions.find(question => question.id === "association-boschloo-variable-roles");
  const changedRoles = applyQuestionAnswer({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "independent-units", dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples",
      groupColumnId: "column:exposure", outcomeColumnId: "column:response",
      eventLevel: "A", referenceGroupLevel: "no", alternative: "less"
    }
  }, roleQuestion, "column:response", associationProfile, answered);
  assert.equal(changedRoles.studyContext.association.groupColumnId, "column:response");
  assert.equal(changedRoles.studyContext.association.outcomeColumnId, "column:exposure");
  for (const field of ["eventLevel", "referenceGroupLevel", "alternative"]) {
    assert.equal(changedRoles.studyContext.association[field], undefined, field);
  }
  assert.ok(!changedRoles.answeredQuestionIds.includes("association-boschloo-event-level"));
  assert.ok(!changedRoles.answeredQuestionIds.includes("association-boschloo-alternative"));

  const alignmentQuestion = associationQuestions.find(question => question.id === "association-mcnemar-category-alignment");
  const changedAlignment = applyQuestionAnswer({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true,
      pairedCategoriesAligned: false, baselineColumnId: "column:exposure",
      followUpColumnId: "column:response", positiveLevel: "yes"
    }
  }, alignmentQuestion, true, associationProfile, answered);
  assert.equal(changedAlignment.studyContext.association.pairedCategoriesAligned, true);
  assert.equal(changedAlignment.studyContext.association.baselineColumnId, undefined);
  assert.equal(changedAlignment.studyContext.association.positiveLevel, undefined);
  assert.ok(!changedAlignment.answeredQuestionIds.includes("association-mcnemar-baseline-variable"));

  const eventQuestion = associationQuestions.find(question => question.id === "association-boschloo-event-level");
  const changedEvent = applyQuestionAnswer({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "independent-units", dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples",
      groupColumnId: "column:exposure", outcomeColumnId: "column:response",
      eventLevel: "A", referenceGroupLevel: "no", alternative: "less"
    }
  }, eventQuestion, "B", associationProfile, answered);
  assert.equal(changedEvent.studyContext.association.eventLevel, "B");
  assert.equal(changedEvent.studyContext.association.referenceGroupLevel, undefined);
  assert.equal(changedEvent.studyContext.association.alternative, undefined);
  assert.ok(!changedEvent.answeredQuestionIds.includes("association-boschloo-reference-group"));

  const referenceQuestion = associationQuestions.find(question => question.id === "association-boschloo-reference-group");
  const changedReference = applyQuestionAnswer({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "independent-units", dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples",
      groupColumnId: "column:exposure", outcomeColumnId: "column:response",
      eventLevel: "A", referenceGroupLevel: "no", alternative: "less"
    }
  }, referenceQuestion, "yes", associationProfile, answered);
  assert.equal(changedReference.studyContext.association.referenceGroupLevel, "yes");
  assert.equal(changedReference.studyContext.association.alternative, undefined);
  assert.ok(!changedReference.answeredQuestionIds.includes("association-boschloo-alternative"));

  const multiProfile = {
    ...associationProfile,
    columns: associationProfile.columns.map(column => column.id === "column:exposure"
      ? { ...column, inferredMeasurement: "nominal", nUnique: 3, observedLevels: ["A", "B", "C"] }
      : column)
  };
  const multiAlignmentQuestion = {
    id: "association-paired-multicategory-alignment",
    answerType: "single-select",
    studyContextPath: "studyContext.association.pairedCategoriesAligned"
  };
  const changedMultiAlignment = applyQuestionAnswer({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true,
      pairedCategoriesAligned: false, baselineColumnId: "column:exposure",
      followUpColumnId: "column:response", pairedMultiCategoryTarget: "symmetry"
    }
  }, multiAlignmentQuestion, true, multiProfile, [
    "association-mcnemar-baseline-variable", "association-paired-multicategory-target"
  ]);
  assert.equal(changedMultiAlignment.studyContext.association.pairedCategoriesAligned, true);
  assert.equal(changedMultiAlignment.studyContext.association.baselineColumnId, undefined);
  assert.equal(changedMultiAlignment.studyContext.association.followUpColumnId, undefined);
  assert.equal(changedMultiAlignment.studyContext.association.pairedMultiCategoryTarget, undefined);
  assert.ok(!changedMultiAlignment.answeredQuestionIds.includes("association-mcnemar-baseline-variable"));
  assert.ok(!changedMultiAlignment.answeredQuestionIds.includes("association-paired-multicategory-target"));
});

test("synchronization rejects duplicate or stale categorical association columns and clears their design answers", () => {
  for (const variableBColumnId of ["column:exposure", "column:removed"]) {
    const context = synchronizeContext({
      analysisPurpose: "association",
      association: {
        variableAColumnId: "column:exposure",
        variableBColumnId,
        dependence: "independent-units",
        dependenceConfirmed: true,
        inferenceFramework: "conditional-on-both-margins",
        pairedCategoryLevelsMatch: true,
        baselineColumnId: "column:exposure",
        positiveLevel: "yes"
      }
    }, associationProfile);
    assert.equal(context.association.variableAColumnId, "column:exposure");
    assert.equal(context.association.variableBColumnId, undefined);
    assert.equal(context.association.dependence, undefined);
    assert.equal(context.association.inferenceFramework, undefined);
    assert.equal(context.association.categoryCountA, undefined);
    assert.equal(context.association.pairedCategoryLevelsMatch, undefined);
    assert.equal(context.association.followUpColumnId, undefined);
  }
  const sameColumnContext = {
    analysisPurpose: "association",
    association: { variableAColumnId: "column:exposure", variableBColumnId: "column:exposure" }
  };
  const synchronized = synchronizeContext(sameColumnContext, associationProfile);
  const next = getNextQuestion(
    associationQuestions, [], associationProfile, synchronized,
    ["analysis-purpose", "research-question", "association-first-variable"]
  );
  assert.equal(next.id, "association-second-variable");
  assert.deepEqual(next.options.map(option => option.value), ["column:response"]);
});

test("requires explicit row-level matching before asking to use McNemar for paired binary columns", () => {
  const pairedProfile = { ...associationProfile, columns: associationProfile.columns.map(column => {
    if (column.id === "column:exposure") return { ...column, nUnique: 2, observedLevels: ["A", "B"] };
    if (column.id === "column:response") return { ...column, nUnique: 2, observedLevels: ["no", "yes"] };
    return column;
  }) };
  let context = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "paired", dependenceConfirmed: true
    }
  };
  const next = getNextQuestion(associationQuestions, [], pairedProfile, context, [
    "analysis-purpose", "research-question", "association-first-variable", "association-second-variable", "association-dependence-confirmation"
  ]);
  assert.equal(next.id, "association-paired-records-confirmation");
  const answer = applyQuestionAnswer(context, next, true, pairedProfile);
  assert.equal(answer.studyContext.association.pairedRecordsConfirmed, true);
});

test("asks which binary variable defines groups before recommending Boschloo", () => {
  const pairedProfile = { ...associationProfile, columns: associationProfile.columns.map(column => {
    if (column.id === "column:exposure") return { ...column, nUnique: 2, observedLevels: ["A", "B"] };
    if (column.id === "column:response") return { ...column, nUnique: 2, observedLevels: ["no", "yes"] };
    return column;
  }) };
  let context = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "independent-units", dependenceConfirmed: true,
      inferenceFramework: "independent-binomial-samples"
    }
  };
  const answered = [
    "analysis-purpose", "research-question", "association-first-variable", "association-second-variable",
    "association-dependence-confirmation", "association-inference-framework"
  ];
  const next = getNextQuestion(associationQuestions, [], pairedProfile, context, answered);
  assert.equal(next.id, "association-boschloo-variable-roles");
  assert.deepEqual(getSelectedAssociationVariableCandidates(pairedProfile, context).map(x => x.value), ["column:exposure", "column:response"]);
  const answer = applyQuestionAnswer(context, next, "column:exposure", pairedProfile, answered);
  assert.equal(answer.studyContext.association.groupColumnId, "column:exposure");
  assert.equal(answer.studyContext.association.outcomeColumnId, "column:response");
  const eventQuestion = getNextQuestion(associationQuestions, [], pairedProfile, answer.studyContext, answer.answeredQuestionIds);
  assert.equal(eventQuestion.id, "association-boschloo-event-level");
  assert.deepEqual(getAssociationOutcomeLevelCandidates(pairedProfile, answer.studyContext).map(x => x.value), ["no", "yes"]);
  const eventAnswer = applyQuestionAnswer(answer.studyContext, eventQuestion, "yes", pairedProfile, answer.answeredQuestionIds);
  assert.equal(eventAnswer.studyContext.association.eventLevel, "yes");
  const referenceQuestion = getNextQuestion(associationQuestions, [], pairedProfile, eventAnswer.studyContext, eventAnswer.answeredQuestionIds);
  assert.equal(referenceQuestion.id, "association-boschloo-reference-group");
  assert.deepEqual(getAssociationGroupLevelCandidates(pairedProfile, eventAnswer.studyContext).map(x => x.value), ["A", "B"]);
  const referenceAnswer = applyQuestionAnswer(eventAnswer.studyContext, referenceQuestion, "A", pairedProfile, eventAnswer.answeredQuestionIds);
  const alternativeQuestion = getNextQuestion(associationQuestions, [], pairedProfile, referenceAnswer.studyContext, referenceAnswer.answeredQuestionIds);
  assert.equal(alternativeQuestion.id, "association-boschloo-alternative");
  const alternativeAnswer = applyQuestionAnswer(referenceAnswer.studyContext, alternativeQuestion, "less", pairedProfile, referenceAnswer.answeredQuestionIds);
  assert.equal(alternativeAnswer.studyContext.association.alternative, "less");
});

test("requires aligned paired categories, baseline/follow-up roles, and positive level before McNemar", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const ids = value => buildRecommendations(methods, rules, value).recommendations.map(x => x.methodId);
  const pairedProfile = { ...associationProfile, columns: associationProfile.columns.map(column => {
    if (column.id === "column:exposure") return { ...column, nUnique: 2, observedLevels: ["no", "yes"] };
    if (column.id === "column:response") return { ...column, nUnique: 2, observedLevels: ["no", "yes"] };
    return column;
  }) };
  const context = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true
    }
  };
  const answered = ["analysis-purpose", "research-question", "association-first-variable", "association-second-variable",
    "association-dependence-confirmation", "association-paired-records-confirmation"];
  const aligned = getNextQuestion(associationQuestions, [], pairedProfile, context, answered);
  assert.equal(aligned.id, "association-mcnemar-category-alignment");
  let state = applyQuestionAnswer(context, aligned, true, pairedProfile, answered);
  const baseline = getNextQuestion(associationQuestions, [], pairedProfile, state.studyContext, state.answeredQuestionIds);
  assert.equal(baseline.id, "association-mcnemar-baseline-variable");
  state = applyQuestionAnswer(state.studyContext, baseline, "column:exposure", pairedProfile, state.answeredQuestionIds);
  assert.equal(state.studyContext.association.followUpColumnId, "column:response");
  const positive = getNextQuestion(associationQuestions, [], pairedProfile, state.studyContext, state.answeredQuestionIds);
  assert.equal(positive.id, "association-mcnemar-positive-level");
  assert.deepEqual(getAssociationPairedLevelCandidates(pairedProfile, state.studyContext).map(x => x.value), ["no", "yes"]);
  state = applyQuestionAnswer(state.studyContext, positive, "yes", pairedProfile, state.answeredQuestionIds);
  assert.equal(state.studyContext.association.positiveLevel, "yes");
  assert.deepEqual(ids(state.studyContext), ["mcnemar-paired-binary", "exact-mcnemar-binomial"]);
});

test("abstains from McNemar when paired category labels differ", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = { ...associationProfile, columns: associationProfile.columns.map(column =>
    column.id === "column:response" ? { ...column, nUnique: 2, observedLevels: ["positive", "negative"] } : column
  ) };
  const mismatchContext = synchronizeContext({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:exposure", variableBColumnId: "column:response",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true,
      pairedCategoriesAligned: true, baselineColumnId: "column:exposure",
      followUpColumnId: "column:response", positiveLevel: "yes"
    }
  }, profile);
  const result = buildRecommendations(methods, rules, mismatchContext);
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(x => x.id === "categorical-association-abstain-mcnemar-category-labels-mismatch"), true);
});

test("routes continuous correlation by the prespecified estimand and independent-pair design", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const correlationProfile = {
    rowCount: 12,
    columns: [
      { id: "column:x", name: "x", storageType: "number", inferredMeasurement: "continuous", nValid: 12, nUnique: 12, observedLevels: [1,2,3,4,5,6,7,8,9,10,11,12], numericSummary: { min: 1, max: 12 }, distributionSignals: [] },
      { id: "column:y", name: "y", storageType: "number", inferredMeasurement: "continuous", nValid: 12, nUnique: 12, observedLevels: [2,4,6,8,10,12,14,16,18,20,22,24], numericSummary: { min: 2, max: 24 }, distributionSignals: [] }
    ]
  };
  assert.equal(getAnalysisPurposeCandidates(correlationProfile).some(option => option.value === "correlation"), true);
  assert.deepEqual(getCorrelationVariableCandidates(correlationProfile).map(x => x.value), ["column:x", "column:y"]);
  const textScaleProfile = { columns: [{ id: "column:category", name: "category", storageType: "string", inferredMeasurement: "nominal", nValid: 3, nUnique: 3, observedLevels: ["low", "medium", "high"] }] };
  assert.deepEqual(getCorrelationMeasurementOptions(textScaleProfile, { correlation: { variableAColumnId: "column:category" } }, "A").map(x => x.value), ["ordinal", "nominal"]);
  let context = { analysisPurpose: "correlation", researchQuestion: "Is x linearly associated with y?" };
  let answered = ["analysis-purpose", "research-question"];
  let question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-first-variable");
  context = applyQuestionAnswer(context, question, "column:x", correlationProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-second-variable");
  assert.deepEqual(getCorrelationSelectedVariableCandidates(correlationProfile, context).map(x => x.value), ["column:y"]);
  context = applyQuestionAnswer(context, question, "column:y", correlationProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-variable-a-measurement-confirmation");
  assert.deepEqual(question.options.map(option => option.value), ["continuous", "positive-continuous", "ordinal", "nominal"]);
  context = applyQuestionAnswer(context, question, "continuous", correlationProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-variable-b-measurement-confirmation");
  context = applyQuestionAnswer(context, question, "continuous", correlationProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-independent-pairs-confirmation");
  context = applyQuestionAnswer(context, question, true, correlationProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-adjustment-confirmation");
  context = applyQuestionAnswer(context, question, "unadjusted", correlationProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, correlationProfile, context, answered);
  assert.equal(question.id, "correlation-target-confirmation");
  assert.deepEqual(getCorrelationTargetOptions(correlationProfile, context).map(x => x.value), ["linear", "monotonic", "concordance", "non-monotonic"]);
  context = applyQuestionAnswer(context, question, "linear", correlationProfile, answered).studyContext;
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["pearson-correlation"]);
});

test("requires explicit ordinal order before recommending Spearman or Kendall", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const ordinalProfile = {
    rowCount: 9,
    columns: [
      { id: "column:severity", name: "severity", storageType: "string", inferredMeasurement: "ordinal", nValid: 9, nUnique: 3, observedLevels: ["low", "medium", "high"], distributionSignals: [] },
      { id: "column:function", name: "function", storageType: "string", inferredMeasurement: "ordinal", nValid: 9, nUnique: 3, observedLevels: ["poor", "fair", "good"], distributionSignals: [] }
    ]
  };
  let context = synchronizeContext({
    analysisPurpose: "correlation",
    researchQuestion: "Are severity and function monotonically associated?",
    correlation: {
      variableAColumnId: "column:severity", variableBColumnId: "column:function",
      measurementA: "ordinal", measurementB: "ordinal", measurementAConfirmed: true, measurementBConfirmed: true,
      independentPairsConfirmed: true, adjustmentTarget: "unadjusted", target: "monotonic"
    }
  }, ordinalProfile);
  let answered = ["analysis-purpose", "research-question", "correlation-first-variable", "correlation-second-variable",
    "correlation-independent-pairs-confirmation", "correlation-adjustment-confirmation", "correlation-target-confirmation"];
  let question = getNextQuestion(questions, rules, ordinalProfile, context, answered);
  assert.equal(question.id, "correlation-ordinal-order-a-confirmation");
  assert.deepEqual(getCorrelationOrdinalLevelCandidates(ordinalProfile, context, "A").map(x => x.value), ["low", "medium", "high"]);
  context = applyQuestionAnswer(context, question,
    { orderedLevelsText: "low > medium > high", categoryOrderConfirmed: true }, ordinalProfile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, ordinalProfile, context, answered);
  assert.equal(question.id, "correlation-ordinal-order-b-confirmation");
  assert.deepEqual(getCorrelationOrdinalLevelCandidates(ordinalProfile, context, "B").map(x => x.value), ["poor", "fair", "good"]);
  context = applyQuestionAnswer(context, question,
    { orderedLevelsText: "poor > fair > good", categoryOrderConfirmed: true }, ordinalProfile, answered).studyContext;
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["spearman-rank-correlation"]);
  const unconfirmed = synchronizeContext({
    ...context,
    correlation: { ...context.correlation, orderedLevelsB: [] }
  }, ordinalProfile);
  const result = buildRecommendations(methods, rules, unconfirmed);
  const numericProfile = { ...ordinalProfile, columns: ordinalProfile.columns.map(column => ({ ...column, inferredMeasurement: "continuous" })) };
  const withoutStoredOrder = { ...context, correlation: { ...context.correlation } };
  delete withoutStoredOrder.correlation.orderedLevelsA;
  delete withoutStoredOrder.correlation.orderedLevelsB;
  const numericContext = synchronizeContext(withoutStoredOrder, numericProfile);
  const changedBackToOrdinal = synchronizeContext(numericContext, ordinalProfile);
  assert.equal(changedBackToOrdinal.correlation.ordinalOrderAConfirmed, false);
  assert.equal(result.recommendations.length, 0);
  assert.equal(result.abstentions.some(x => x.id === "correlation-abstain-unconfirmed-ordinal-order"), true);
});

test("abstains from ordinary correlation for dependent pairs, adjustment, or a non-monotonic target", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const base = {
    analysisPurpose: "correlation",
    correlation: {
      variableAColumnId: "x", variableBColumnId: "y",
      measurementA: "continuous", measurementB: "continuous", measurementAConfirmed: true, measurementBConfirmed: true,
      ordinalOrderAConfirmed: true, ordinalOrderBConfirmed: true
    }
  };
  for (const [patch, expectedRule] of [
    [{ independentPairsConfirmed: false, adjustmentTarget: "unadjusted", target: "linear" }, "correlation-abstain-dependent-or-unknown-pairs"],
    [{ independentPairsConfirmed: true, adjustmentTarget: "adjusted", target: "linear" }, "correlation-abstain-adjustment-required"],
    [{ independentPairsConfirmed: true, adjustmentTarget: "unadjusted", target: "non-monotonic" }, "correlation-abstain-nonmonotonic-target"]
  ]) {
    const result = buildRecommendations(methods, rules, { ...base, correlation: { ...base.correlation, ...patch } });
    assert.equal(result.recommendations.length, 0);
    assert.equal(result.abstentions.some(x => x.id === expectedRule), true);
  }
  const nominal = buildRecommendations(methods, rules, {
    ...base,
    correlation: { ...base.correlation, measurementA: "nominal", measurementAConfirmed: true,
      independentPairsConfirmed: true, adjustmentTarget: "unadjusted", target: "linear" }
  });
  assert.equal(nominal.recommendations.length, 0);
  assert.equal(nominal.abstentions.some(x => x.id === "correlation-abstain-nonquantitative-or-nominal-scale"), true);
});

test("supports boolean group/outcome columns and excludes explicitly nominal binary outcomes", () => {
  const profile = {
    rowCount: 8,
    columns: [
      { id: "boolean-group", name: "boolean_group", storageType: "boolean", inferredMeasurement: "binary", nValid: 8, nUnique: 2, observedLevels: [false, true] },
      { id: "boolean-outcome", name: "boolean_outcome", storageType: "boolean", inferredMeasurement: "binary", nValid: 8, nUnique: 2, observedLevels: [false, true] },
      { id: "nominal-outcome", name: "nominal_outcome", storageType: "string", inferredMeasurement: "nominal", nValid: 8, nUnique: 2, observedLevels: ["A", "B"] }
    ]
  };
  assert.deepEqual(
    getIndependentProportionsGroupCandidates(profile).map(option => option.value),
    ["boolean-group", "boolean-outcome", "nominal-outcome"]
  );
  assert.deepEqual(
    getIndependentProportionsOutcomeCandidates(profile, {
      independentProportions: { groupColumnId: "boolean-group" }
    }).map(option => option.value),
    ["boolean-outcome"]
  );
  assert.deepEqual(
    getIndependentProportionsEventLevelCandidates(profile, {
      independentProportions: { outcomeColumnId: "boolean-outcome" }
    }).map(option => option.value),
    ["false", "true"]
  );
  assert.deepEqual(
    getIndependentProportionsEventLevelCandidates(profile, {
      independentProportions: { outcomeColumnId: "nominal-outcome" }
    }),
    []
  );
});

test("routes independent proportions by binary event, independent units, and group count", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = {
    rowCount: 12,
    columns: [
      { id: "column:group", name: "group", storageType: "string", inferredMeasurement: "nominal", nValid: 12, nUnique: 3, observedLevels: ["A", "B", "C"] },
      { id: "column:outcome", name: "outcome", storageType: "string", inferredMeasurement: "binary", nValid: 12, nUnique: 2, observedLevels: ["event", "none"] }
    ]
  };
  assert.equal(getAnalysisPurposeCandidates(profile).some(option => option.value === "independent-proportions"), true);
  assert.deepEqual(getIndependentProportionsGroupCandidates(profile).map(x => x.value), ["column:group", "column:outcome"]);
  assert.deepEqual(getIndependentProportionsOutcomeCandidates(profile).map(x => x.value), ["column:outcome"]);
  let context = { analysisPurpose: "independent-proportions", researchQuestion: "Are event proportions equal across groups?" };
  let answered = ["analysis-purpose", "research-question"];
  let question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "independent-proportions-group-column");
  context = applyQuestionAnswer(context, question, "column:group", profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "independent-proportions-outcome-column");
  context = applyQuestionAnswer(context, question, "column:outcome", profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "independent-proportions-event-level");
  assert.deepEqual(getIndependentProportionsEventLevelCandidates(profile, context).map(x => x.value), ["event", "none"]);
  context = applyQuestionAnswer(context, question, "event", profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "independent-proportions-independent-units-confirmation");
  context = applyQuestionAnswer(context, question, true, profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "independent-proportions-inference-framework");
  context = applyQuestionAnswer(context, question, "asymptotic-chi-square", profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "independent-proportions-omnibus-target");
  context = applyQuestionAnswer(context, question, "omnibus-equality", profile, answered).studyContext;
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["independent-proportions-test"]);
});

test("requires an explicit first group for two-group risk difference and abstains for unsupported targets", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = {
    rowCount: 8,
    columns: [
      { id: "column:group", name: "group", storageType: "string", inferredMeasurement: "binary", nValid: 8, nUnique: 2, observedLevels: ["control", "treated"] },
      { id: "column:outcome", name: "outcome", storageType: "string", inferredMeasurement: "binary", nValid: 8, nUnique: 2, observedLevels: ["event", "none"] }
    ]
  };
  let context = synchronizeContext({
    analysisPurpose: "independent-proportions",
    independentProportions: {
      groupColumnId: "column:group", outcomeColumnId: "column:outcome", eventLevel: "event",
      independentUnitsConfirmed: true, inferenceFramework: "asymptotic-chi-square",
      referenceGroupLevel: "control", effectTarget: "risk-difference"
    }
  }, profile);
  assert.deepEqual(getIndependentProportionsReferenceGroupCandidates(profile, context).map(x => x.value), ["control", "treated"]);
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["independent-proportions-test"]);
  for (const [patch, expectedRule] of [
    [{ independentUnitsConfirmed: false }, "independent-proportions-abstain-dependent-units"],
    [{ inferenceFramework: "exact" }, "independent-proportions-abstain-exact-framework"],
    [{ effectTarget: "risk-ratio" }, "independent-proportions-abstain-non-risk-difference-target"]
  ]) {
    const result = buildRecommendations(methods, rules, {
      ...context, independentProportions: { ...context.independentProportions, ...patch }
    });
    assert.equal(result.recommendations.length, 0);
    assert.equal(result.abstentions.some(x => x.id === expectedRule), true);
  }
  const multigroupProfile = {
    rowCount: 12,
    columns: [
      { id: "column:group", name: "group", storageType: "string", inferredMeasurement: "nominal", nValid: 12, nUnique: 3, observedLevels: ["A", "B", "C"] },
      { id: "column:outcome", name: "outcome", storageType: "string", inferredMeasurement: "binary", nValid: 12, nUnique: 2, observedLevels: ["event", "none"] }
    ]
  };
  const pairwise = synchronizeContext({
    analysisPurpose: "independent-proportions",
    independentProportions: {
      groupColumnId: "column:group", outcomeColumnId: "column:outcome", eventLevel: "event",
      independentUnitsConfirmed: true, inferenceFramework: "asymptotic-chi-square", omnibusTarget: "pairwise"
    }
  }, multigroupProfile);
  const pairwiseResult = buildRecommendations(methods, rules, pairwise);
  assert.equal(pairwiseResult.recommendations.length, 0);
  assert.equal(pairwiseResult.abstentions.some(x => x.id === "independent-proportions-abstain-pairwise-multigroup"), true);
});

test("routes paired multi-category marginal homogeneity and symmetry to distinct methods", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = {
    rowCount: 86,
    columns: [
      { id: "column:before", name: "before", storageType: "string", inferredMeasurement: "nominal", nValid: 86, nUnique: 3, observedLevels: ["A", "B", "C"] },
      { id: "column:after", name: "after", storageType: "string", inferredMeasurement: "nominal", nValid: 86, nUnique: 3, observedLevels: ["A", "B", "C"] }
    ]
  };
  let context = synchronizeContext({
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:before", variableBColumnId: "column:after",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true
    }
  }, profile);
  assert.equal(context.association.pairedCategoryLevelsMatch, true);
  assert.equal(context.association.categoryCountA, 3);
  let answered = ["analysis-purpose", "research-question", "association-first-variable", "association-second-variable",
    "association-dependence-confirmation", "association-paired-records-confirmation"];
  let question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "association-paired-multicategory-alignment");
  context = applyQuestionAnswer(context, question, true, profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "association-mcnemar-baseline-variable");
  context = applyQuestionAnswer(context, question, "column:before", profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "association-paired-multicategory-target");
  context = applyQuestionAnswer(context, question, "marginal-homogeneity", profile, answered).studyContext;
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["stuart-maxwell-marginal-homogeneity"]);

  const bowker = synchronizeContext({
    ...context, association: { ...context.association, pairedMultiCategoryTarget: "symmetry" }
  }, profile);
  assert.deepEqual(buildRecommendations(methods, rules, bowker).recommendations.map(x => x.methodId), ["bowker-symmetry-test"]);
});

test("abstains when paired multi-category sets, meanings, baseline, or target are unresolved", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const base = {
    analysisPurpose: "association",
    association: {
      variableAColumnId: "column:before", variableBColumnId: "column:after",
      dependence: "paired", dependenceConfirmed: true, pairedRecordsConfirmed: true,
      pairedCategoriesAligned: true, baselineColumnId: "column:before",
      pairedMultiCategoryTarget: "marginal-homogeneity"
    }
  };
  const profile = { columns: [
    { id: "column:before", name: "before", storageType: "string", inferredMeasurement: "nominal", nValid: 10, nUnique: 3, observedLevels: ["A", "B", "C"] },
    { id: "column:after", name: "after", storageType: "string", inferredMeasurement: "nominal", nValid: 10, nUnique: 3, observedLevels: ["A", "B", "C"] }
  ] };
  const mismatchProfile = { columns: [profile.columns[0], { ...profile.columns[1], nUnique: 3, observedLevels: ["A", "B", "D"] }] };
  const mismatch = synchronizeContext(base, mismatchProfile);
  assert.equal(buildRecommendations(methods, rules, mismatch).abstentions.some(x => x.id === "categorical-association-abstain-multicategory-level-set-mismatch"), true);
  for (const [patch, expectedRule] of [
    [{ pairedRecordsConfirmed: false }, "categorical-association-abstain-multicategory-pair-records-unconfirmed"],
    [{ pairedCategoriesAligned: false }, "categorical-association-abstain-multicategory-meaning-unconfirmed"],
    [{ baselineColumnId: undefined }, "categorical-association-abstain-multicategory-baseline-unconfirmed"],
    [{ pairedMultiCategoryTarget: "unsure" }, "categorical-association-abstain-multicategory-target-uncertain"]
  ]) {
    const context = synchronizeContext({ ...base, association: { ...base.association, ...patch } }, profile);
    const result = buildRecommendations(methods, rules, context);
    assert.equal(result.recommendations.length, 0);
    assert.equal(result.abstentions.some(x => x.id === expectedRule), true);
  }
});

test("routes complete nominal ratings from three or more raters to Fleiss kappa", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = {
    rowCount: 5,
    columns: ["r1", "r2", "r3"].map(name => ({
      id: "column:" + name, name, storageType: "number", inferredMeasurement: "nominal",
      nValid: 5, nUnique: 3, observedLevels: [1, 2, 3]
    }))
  };
  assert.equal(getAnalysisPurposeCandidates(profile).some(x => x.value === "multi-rater-agreement"), true);
  assert.deepEqual(getFleissRaterCandidates(profile).map(x => x.value), ["column:r1", "column:r2", "column:r3"]);
  const numericCodes = { rowCount: 5, columns: profile.columns.map(column => ({ ...column, inferredMeasurement: "continuous" })) };
  assert.equal(getFleissRaterCandidates(numericCodes).length, 3,
    "low-cardinality numeric codes remain eligible for explicit nominal-scale confirmation");
  let context = { analysisPurpose: "multi-rater-agreement", researchQuestion: "What is agreement across the three raters?" };
  let answered = ["analysis-purpose", "research-question"];
  let question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "agreement-fleiss-rater-columns");
  context = applyQuestionAnswer(context, question, ["column:r1", "column:r2", "column:r3"], profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "agreement-fleiss-independent-subjects");
  context = applyQuestionAnswer(context, question, true, profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "agreement-fleiss-nominal-scale");
  context = applyQuestionAnswer(context, question, true, profile, answered).studyContext;
  answered = [...answered, question.id];
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "agreement-fleiss-common-categories");
  context = applyQuestionAnswer(context, question, true, profile, answered).studyContext;
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["fleiss-kappa-multiple-raters"]);
});

test("abstains from Fleiss kappa for missing ratings, mismatched categories, dependence, or ordinal targets", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = {
    rowCount: 5,
    columns: ["r1", "r2", "r3"].map(name => ({
      id: "column:" + name, name, storageType: "number", inferredMeasurement: "nominal",
      nValid: 5, nUnique: 3, observedLevels: [1, 2, 3]
    }))
  };
  const base = synchronizeContext({
    analysisPurpose: "multi-rater-agreement",
    fleiss: {
      raterColumnIds: ["column:r1", "column:r2", "column:r3"],
      independentSubjectsConfirmed: true, nominalScaleConfirmed: true, commonCategoriesConfirmed: true
    }
  }, profile);
  assert.deepEqual(buildRecommendations(methods, rules, base).recommendations.map(x => x.methodId), ["fleiss-kappa-multiple-raters"]);
  for (const [patch, expectedRule] of [
    [{ hasMissingRatings: true }, "multi-rater-agreement-abstain-missing-ratings"],
    [{ categorySetsMatch: false }, "multi-rater-agreement-abstain-category-set-mismatch"],
    [{ independentSubjectsConfirmed: false }, "multi-rater-agreement-abstain-dependent-subjects"],
    [{ nominalScaleConfirmed: false }, "multi-rater-agreement-abstain-nominal-scale"],
    [{ commonCategoriesConfirmed: false }, "multi-rater-agreement-abstain-common-category-meaning"]
  ]) {
    const context = { ...base, fleiss: { ...base.fleiss, ...patch } };
    const result = buildRecommendations(methods, rules, context);
    assert.equal(result.recommendations.length, 0);
    assert.equal(result.abstentions.some(x => x.id === expectedRule), true);
  }
  const unsure = { ...base, fleiss: { ...base.fleiss, raterColumnIds: "unsure", raterCount: 0 } };
  const unsureResult = buildRecommendations(methods, rules, unsure);
  assert.equal(unsureResult.recommendations.length, 0);
  assert.equal(unsureResult.abstentions.some(x => x.id === "multi-rater-agreement-abstain-too-few-raters-or-uncertain-selection"), true);
});

test("offers agreement purpose and guides nominal Cohen kappa with paired raters", () => {
  const agreementIntakeProfile = { ...associationProfile, columns: associationProfile.columns.map(column => {
    if (column.id === "column:exposure") return { ...column, id: "column:rater_a", name: "rater_a", inferredMeasurement: "nominal", observedLevels: ["low", "medium", "high"], nUnique: 3 };
    if (column.id === "column:response") return { ...column, id: "column:rater_b", name: "rater_b", inferredMeasurement: "nominal", observedLevels: ["low", "medium", "high"], nUnique: 3 };
    return column;
  }) };
  const intakeQuestions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const afterResearchQuestion = getNextQuestion(intakeQuestions, [], agreementIntakeProfile,
    { analysisPurpose: "agreement", researchQuestion: "Assess inter-rater agreement for the same subjects." },
    ["analysis-purpose", "research-question"]);
  assert.equal(afterResearchQuestion.id, "agreement-rater-a-column");
  assert.notEqual(afterResearchQuestion.id, "primary-outcome-column");

  const agreementProfile = { ...associationProfile, columns: associationProfile.columns.map(column => {
    if (column.id === "column:exposure") return { ...column, id: "column:rater_a", name: "rater_a", inferredMeasurement: "nominal", observedLevels: ["low", "medium", "high"], nUnique: 3 };
    if (column.id === "column:response") return { ...column, id: "column:rater_b", name: "rater_b", inferredMeasurement: "nominal", observedLevels: ["low", "medium", "high"], nUnique: 3 };
    return column;
  }) };
  assert.equal(getAnalysisPurposeCandidates(agreementProfile).some(x => x.value === "agreement"), true);
  assert.equal(getNextQuestion(agreementQuestions, [], agreementProfile, { analysisPurpose: "test-hypothesis" }, []), null);
  let context = { analysisPurpose: "agreement" };
  let answered = ["analysis-purpose"];
  const raterA = getNextQuestion(agreementQuestions, [], agreementProfile, context, answered);
  assert.equal(raterA.id, "agreement-rater-a-column");
  context = applyQuestionAnswer(context, raterA, "column:rater_a", agreementProfile, answered).studyContext;
  answered = [...answered, raterA.id];
  const raterB = getNextQuestion(agreementQuestions, [], agreementProfile, context, answered);
  assert.equal(raterB.id, "agreement-rater-b-column");
  assert.deepEqual(getAgreementRaterCandidates(agreementProfile, context).map(x => x.value), ["column:rater_b"]);
  context = applyQuestionAnswer(context, raterB, "column:rater_b", agreementProfile, answered).studyContext;
  answered = [...answered, raterB.id];
  assert.deepEqual(getAgreementCategoryCandidates(agreementProfile, context).map(x => x.value), ["low", "medium", "high"]);
  const sameUnits = getNextQuestion(agreementQuestions, [], agreementProfile, context, answered);
  context = applyQuestionAnswer(context, sameUnits, true, agreementProfile, [...answered, sameUnits.id]).studyContext;
  const alignment = getNextQuestion(agreementQuestions, [], agreementProfile, context, [...answered, sameUnits.id]);
  context = applyQuestionAnswer(context, alignment, true, agreementProfile, [...answered, sameUnits.id, alignment.id]).studyContext;
  const scale = getNextQuestion(agreementQuestions, [], agreementProfile, context, [...answered, sameUnits.id, alignment.id]);
  context = applyQuestionAnswer(context, scale, "nominal", agreementProfile, [...answered, sameUnits.id, alignment.id, scale.id]).studyContext;
  assert.equal(context.agreement.weight, "unweighted");
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  assert.deepEqual(buildRecommendations(methods, rules, synchronizeContext(context, agreementProfile)).recommendations.map(x => x.methodId), ["cohen-kappa-two-raters"]);
});

test("requires a validated ordinal order and explicit weighting for weighted Cohen kappa", () => {
  const agreementProfile = { ...associationProfile, columns: associationProfile.columns.map(column => {
    if (column.id === "column:exposure") return { ...column, id: "column:rater_a", name: "rater_a", inferredMeasurement: "ordinal", observedLevels: ["low", "medium", "high"], nUnique: 3 };
    if (column.id === "column:response") return { ...column, id: "column:rater_b", name: "rater_b", inferredMeasurement: "ordinal", observedLevels: ["low", "medium", "high"], nUnique: 3 };
    return column;
  }) };
  let context = { analysisPurpose: "agreement", agreement: { raterAColumnId: "column:rater_a", raterBColumnId: "column:rater_b", sameUnitsConfirmed: true, categoryLabelsConfirmed: true, measurementScale: "ordinal" } };
  context = synchronizeContext(context, agreementProfile);
  const orderQuestion = getNextQuestion(agreementQuestions, [], agreementProfile, context, []);
  assert.equal(orderQuestion.id, "agreement-ordinal-order-confirmation");
  context = applyQuestionAnswer(context, orderQuestion, { orderedLevelsText: "low > medium > high", categoryOrderConfirmed: true }, agreementProfile, [orderQuestion.id]).studyContext;
  assert.deepEqual(context.agreement.orderedLevels, ["low", "medium", "high"]);
  const weightQuestion = getNextQuestion(agreementQuestions, [], agreementProfile, context, [orderQuestion.id]);
  assert.equal(weightQuestion.id, "agreement-kappa-weight");
  context = applyQuestionAnswer(context, weightQuestion, "squared", agreementProfile, [orderQuestion.id, weightQuestion.id]).studyContext;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  assert.deepEqual(buildRecommendations(methods, rules, context).recommendations.map(x => x.methodId), ["cohen-kappa-two-raters"]);
});



test("Cronbach item candidates require numeric score columns but retain constant items for explicit review", () => {
  const scaleProfile = {
    rowCount: 5,
    columns: [
      { id: "column:item_a", name: "item_a", storageType: "number", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5, observedLevels: [1, 2, 3, 4, 5], possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:item_b", name: "item_b", storageType: "number", inferredMeasurement: "continuous", nValid: 5, nMissing: 0, nUnique: 5, observedLevels: [2, 3, 4, 5, 6], possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:constant_item", name: "constant_item", storageType: "number", inferredMeasurement: "unknown", nValid: 5, nMissing: 0, nUnique: 1, observedLevels: [1], possibleIdentifierSignals: [], distributionSignals: ["zero-variance"] },
      { id: "column:text_item", name: "text_item", storageType: "string", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5, observedLevels: ["low", "mid", "high"], possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:nominal_code", name: "nominal_code", storageType: "number", inferredMeasurement: "nominal", nValid: 5, nMissing: 0, nUnique: 3, observedLevels: [1, 2, 3], possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:subject_id", name: "subject_id", storageType: "number", inferredMeasurement: "identifier", nValid: 5, nMissing: 0, nUnique: 5, observedLevels: [1, 2, 3, 4, 5], possibleIdentifierSignals: ["identifier-like-column-name"], distributionSignals: [] }
    ]
  };
  const candidates = getCronbachItemCandidates(scaleProfile);
  assert.deepEqual(candidates.map(option => option.value), ["column:item_a", "column:item_b", "column:constant_item"]);
  assert.ok(getAnalysisPurposeCandidates(scaleProfile).some(option => option.value === "internal-consistency"));
  assert.deepEqual(
    resolveOptionsSource("profile.cronbachItemCandidates", scaleProfile, {}).map(option => option.value),
    ["column:item_a", "column:item_b", "column:constant_item"]
  );
  assert.deepEqual(getCronbachItemCandidates({ ...scaleProfile, rowCount: 1 }), []);
});

test("synchronizes selected Cronbach item count, respondent count, numeric storage, and completeness from the profile", () => {
  const scaleProfile = {
    rowCount: 5,
    columns: [
      { id: "column:item_a", name: "item_a", storageType: "number", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5 },
      { id: "column:item_b", name: "item_b", storageType: "number", inferredMeasurement: "continuous", nValid: 5, nMissing: 0, nUnique: 5 }
    ]
  };
  const complete = synchronizeContext({
    scaleReliability: { itemColumnIds: ["column:item_a", "column:item_b"] }
  }, scaleProfile).scaleReliability;
  assert.equal(complete.itemCount, 2);
  assert.equal(complete.subjectCount, 5);
  assert.equal(complete.selectedItemsAvailable, true);
  assert.equal(complete.numericItems, true);
  assert.equal(complete.completeData, true);
  assert.equal(complete.hasMissingItems, false);

  const incompleteProfile = {
    ...scaleProfile,
    columns: scaleProfile.columns.map(column => column.id === "column:item_b"
      ? { ...column, nValid: 4, nMissing: 1 }
      : column)
  };
  const incomplete = synchronizeContext({
    scaleReliability: { itemColumnIds: ["column:item_a", "column:item_b"] }
  }, incompleteProfile).scaleReliability;
  assert.equal(incomplete.completeData, false);
  assert.equal(incomplete.hasMissingItems, true);

  const unavailable = synchronizeContext({
    scaleReliability: { itemColumnIds: ["column:item_a", "column:missing"] }
  }, scaleProfile).scaleReliability;
  assert.equal(unavailable.selectedItemsAvailable, false);
  assert.equal(unavailable.completeData, false);
});


test("ICC candidates expose numeric quantitative rating columns and omit nominal or identifier columns", () => {
  const iccProfile = {
    rowCount: 5,
    columns: [
      { id: "column:rater_a", name: "rater_a", storageType: "number", inferredMeasurement: "continuous", nValid: 5, nMissing: 0, nUnique: 5, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:rater_b", name: "rater_b", storageType: "number", inferredMeasurement: "positive-continuous", nValid: 5, nMissing: 0, nUnique: 5, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:rater_c", name: "rater_c", storageType: "number", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:count_score", name: "count_score", storageType: "number", inferredMeasurement: "count", nValid: 5, nMissing: 0, nUnique: 5, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:unknown_score", name: "unknown_score", storageType: "number", inferredMeasurement: "unknown", nValid: 5, nMissing: 0, nUnique: 3, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:binary_score", name: "binary_score", storageType: "number", inferredMeasurement: "binary", nValid: 5, nMissing: 0, nUnique: 2, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:category", name: "category", storageType: "number", inferredMeasurement: "nominal", nValid: 5, nMissing: 0, nUnique: 3, possibleIdentifierSignals: [], distributionSignals: [] },
      { id: "column:subject_id", name: "subject_id", storageType: "number", inferredMeasurement: "identifier", nValid: 5, nMissing: 0, nUnique: 5, possibleIdentifierSignals: ["identifier-like-column-name"], distributionSignals: [] },
      { id: "column:text_rating", name: "text_rating", storageType: "string", inferredMeasurement: "ordinal", nValid: 5, nMissing: 0, nUnique: 5, possibleIdentifierSignals: [], distributionSignals: [] }
    ]
  };
  const candidates = getIccRatingCandidates(iccProfile);
  assert.deepEqual(candidates.map(option => option.value), ["column:rater_a", "column:rater_b", "column:rater_c", "column:count_score", "column:unknown_score"]);
  assert.ok(getAnalysisPurposeCandidates(iccProfile).some(option => option.value === "quantitative-reliability"));
  assert.deepEqual(
    resolveOptionsSource("profile.iccRatingCandidates", iccProfile, {}).map(option => option.value),
    ["column:rater_a", "column:rater_b", "column:rater_c", "column:count_score", "column:unknown_score"]
  );
  assert.deepEqual(getIccRatingCandidates({ ...iccProfile, rowCount: 1 }), []);
});

test("synchronizes ICC rating matrix size, numeric storage, availability, and completeness from the loaded profile", () => {
  const iccProfile = {
    rowCount: 5,
    columns: [
      { id: "column:rater_a", name: "rater_a", storageType: "number", inferredMeasurement: "continuous", nValid: 5, nMissing: 0, nUnique: 5 },
      { id: "column:rater_b", name: "rater_b", storageType: "number", inferredMeasurement: "continuous", nValid: 5, nMissing: 0, nUnique: 5 }
    ]
  };
  const complete = synchronizeContext({
    iccReliability: { ratingColumnIds: ["column:rater_a", "column:rater_b"] }
  }, iccProfile).iccReliability;
  assert.equal(complete.raterCount, 2);
  assert.equal(complete.subjectCount, 5);
  assert.equal(complete.selectedColumnsAvailable, true);
  assert.equal(complete.numericRatings, true);
  assert.equal(complete.completeData, true);
  assert.equal(complete.hasMissingRatings, false);

  const incompleteProfile = {
    ...iccProfile,
    columns: iccProfile.columns.map(column => column.id === "column:rater_b"
      ? { ...column, nValid: 4, nMissing: 1 }
      : column)
  };
  const incomplete = synchronizeContext({
    iccReliability: { ratingColumnIds: ["column:rater_a", "column:rater_b"] }
  }, incompleteProfile).iccReliability;
  assert.equal(incomplete.completeData, false);
  assert.equal(incomplete.hasMissingRatings, true);

  const unavailable = synchronizeContext({
    iccReliability: { ratingColumnIds: ["column:rater_a", "column:missing"] }
  }, iccProfile).iccReliability;
  assert.equal(unavailable.selectedColumnsAvailable, false);
  assert.equal(unavailable.completeData, false);
});


test("repeated-measures Bland–Altman asks for subject and true-value structure before estimator-specific options", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const profile = {
    rowCount: 8,
    columns: [
      { id: "column:x", name: "x", storageType: "number", inferredMeasurement: "continuous", nValid: 8, nMissing: 0, nUnique: 8, possibleIdentifierSignals: [] },
      { id: "column:y", name: "y", storageType: "number", inferredMeasurement: "continuous", nValid: 8, nMissing: 0, nUnique: 8, possibleIdentifierSignals: [] },
      { id: "column:subject_id", name: "subject_id", storageType: "string", inferredMeasurement: "identifier", nValid: 8, nMissing: 0, nUnique: 4, possibleIdentifierSignals: ["identifier-like-column-name"] },
      { id: "column:x_subject", name: "x_subject", storageType: "string", inferredMeasurement: "identifier", nValid: 8, nMissing: 0, nUnique: 4, possibleIdentifierSignals: ["identifier-like-column-name"] },
      { id: "column:y_subject", name: "y_subject", storageType: "string", inferredMeasurement: "identifier", nValid: 8, nMissing: 0, nUnique: 4, possibleIdentifierSignals: ["identifier-like-column-name"] }
    ],
    dataQuality: {
      possibleIdColumns: ["subject_id", "x_subject", "y_subject"],
      possibleRepeatedUnitColumns: ["subject_id", "x_subject", "y_subject"]
    }
  };
  assert.deepEqual(getUnitIdCandidates(profile).map(option => option.value), [
    "column:subject_id", "column:x_subject", "column:y_subject"
  ]);
  assert.deepEqual(getRepeatedYSubjectCandidates(profile, {
    methodComparison: { subjectIdColumnId: "column:x_subject" }
  }).map(option => option.value), ["same-as-x", "column:subject_id", "column:y_subject"]);
  assert.deepEqual(resolveOptionsSource("profile.repeatedYSubjectCandidates", profile, {
    methodComparison: { subjectIdColumnId: "column:x_subject" }
  }).map(option => option.value), ["same-as-x", "column:subject_id", "column:y_subject"]);

  let context = { analysisPurpose: "method-comparison-agreement" };
  let answered = ["analysis-purpose", "research-question"];
  let question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-first-measurement");
  context = applyQuestionAnswer(context, question, "column:x", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-second-measurement");
  context = applyQuestionAnswer(context, question, "column:y", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-same-quantity-confirmation");
  context = applyQuestionAnswer(context, question, true, profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-pairing-design");
  context = applyQuestionAnswer(context, question, "repeated-pairs-per-subject", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-repeated-subject-id");
  context = applyQuestionAnswer(context, question, "column:subject_id", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-repeated-true-value");
  context = applyQuestionAnswer(context, question, "varying", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-difference-direction");
  context = applyQuestionAnswer(context, question, "x-minus-y", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-acceptable-margin");
  context = applyQuestionAnswer(context, question, 0.5, profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-repeated-method");
  context = applyQuestionAnswer(context, question, "zou", profile, answered).studyContext;
  answered.push(question.id);
  question = getNextQuestion(questions, rules, profile, context, answered);
  assert.equal(question.id, "method-comparison-repeated-confidence-level");
  context = applyQuestionAnswer(context, question, 0.95, profile, answered).studyContext;
  context = synchronizeContext(context, profile);
  assert.equal(context.methodComparison.subjectIdAvailable, true);
  assert.equal(buildRecommendations(methods, rules, context).recommendations[0]?.methodId, "bland-altman-repeated-measurements");

  let constant = { analysisPurpose: "method-comparison-agreement" };
  let constantAnswered = ["analysis-purpose", "research-question"];
  for (const [id, value] of [
    ["method-comparison-first-measurement", "column:x"],
    ["method-comparison-second-measurement", "column:y"],
    ["method-comparison-same-quantity-confirmation", true],
    ["method-comparison-pairing-design", "unpaired-replicates-per-subject"],
    ["method-comparison-repeated-subject-id", "column:x_subject"],
    ["method-comparison-repeated-true-value", "constant"],
    ["method-comparison-repeated-y-subject-id", "column:y_subject"]
  ]) {
    question = getNextQuestion(questions, rules, profile, constant, constantAnswered);
    assert.equal(question.id, id);
    constant = applyQuestionAnswer(constant, question, value, profile, constantAnswered).studyContext;
    constantAnswered.push(question.id);
  }
  question = getNextQuestion(questions, rules, profile, constant, constantAnswered);
  assert.equal(question.id, "method-comparison-difference-direction");
  constant = applyQuestionAnswer(constant, question, "y-minus-x", profile, constantAnswered).studyContext;
  constantAnswered.push(question.id);
  question = getNextQuestion(questions, rules, profile, constant, constantAnswered);
  assert.equal(question.id, "method-comparison-acceptable-margin");
  constant = applyQuestionAnswer(constant, question, 1, profile, constantAnswered).studyContext;
  constantAnswered.push(question.id);
  question = getNextQuestion(questions, rules, profile, constant, constantAnswered);
  assert.equal(question.id, "method-comparison-repeated-confidence-level");
  constant = applyQuestionAnswer(constant, question, 0.95, profile, constantAnswered).studyContext;
  constant = synchronizeContext(constant, profile);
  assert.equal(constant.methodComparison.ySubjectIdAvailable, true);
  assert.equal(buildRecommendations(methods, rules, constant).recommendations[0]?.methodId, "bland-altman-repeated-measurements");
});

test("asks profile-driven diagnostic accuracy questions and gates optional prevalence/missing handling", () => {
  const catalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8"));
  const allQuestions = catalog.questions;
  let context = createInitialStudyContext();
  let answered = [];
  const answer = (expectedId, value) => {
    const next = getNextQuestion(allQuestions, [], diagnosticProfile, context, answered);
    assert.equal(next?.id, expectedId);
    const applied = applyQuestionAnswer(context, next, value, diagnosticProfile, answered);
    context = applied.studyContext;
    answered = applied.answeredQuestionIds;
    return next;
  };

  answer("analysis-purpose", "diagnostic-accuracy");
  answer("research-question", "Evaluate the binary index test against the reference standard.");
  answer("diagnostic-index-test-column", "column:index");
  const reference = answer("diagnostic-reference-standard-column", "column:reference");
  assert.deepEqual(reference.options.map(option => option.value), ["column:reference"]);
  answer("diagnostic-reference-standard-definition", "Histopathology reviewed by two pathologists.");
  answer("diagnostic-index-positive-level", "positive");
  answer("diagnostic-reference-positive-level", "disease");
  answer("diagnostic-independent-subjects-confirmation", "independent-one-row-per-subject");
  answer("diagnostic-reference-standard-verification", "all-participants-same-reference");
  answer("diagnostic-sampling-framework", "case-control-or-enriched");
  answer("diagnostic-target-prevalence", 0.1);
  answer("diagnostic-missing-pair-handling", "exclude-complete-pairs-prespecified");
  answer("diagnostic-interval-method", "exact");
  answer("diagnostic-confidence-level", 0.95);

  assert.equal(context.roleBindings.indexTestColumnId, "column:index");
  assert.equal(context.roleBindings.referenceStandardColumnId, "column:reference");
  assert.equal(context.measurementContext.positiveIndexTestLevel, "positive");
  assert.equal(context.measurementContext.positiveReferenceStandardLevel, "disease");
  assert.equal(context.diagnosticAccuracy.targetPrevalence, 0.1);
  assert.equal(context.diagnosticAccuracy.missingHandling, "exclude-complete-pairs-prespecified");
  assert.equal(context.primaryOutcome?.columnId, undefined);
});


test("diagnostic binary candidates include boolean columns but continue to exclude identifier-like columns", () => {
  const booleanProfile = {
    ...diagnosticProfile,
    columnCount: diagnosticProfile.columnCount + 1,
    columns: [...diagnosticProfile.columns, {
      id: "column:boolean-flag", name: "boolean_flag", storageType: "boolean",
      inferredMeasurement: "binary", nValid: 10, nMissing: 0, nUnique: 2,
      observedLevels: [true, false], possibleIdentifierSignals: [], distributionSignals: []
    }]
  };
  assert.deepEqual(
    getDiagnosticBinaryCandidates(booleanProfile).map(option => option.value),
    ["column:index", "column:reference", "column:boolean-flag"]
  );
});

test("diagnostic role changes clear dependent answers and remove stale answered-question IDs", () => {
  const context = {
    analysisPurpose: "diagnostic-accuracy",
    roleBindings: { indexTestColumnId: "column:index", referenceStandardColumnId: "column:reference" },
    measurementContext: {
      indexTestMeasurementType: "binary", referenceStandardMeasurementType: "binary",
      positiveIndexTestLevel: "positive", positiveReferenceStandardLevel: "disease",
      referenceStandardDescription: "Histopathology review"
    },
    diagnosticAccuracy: {
      independentSubjectsConfirmed: "independent-one-row-per-subject",
      referenceStandardVerification: "all-participants-same-reference",
      samplingFramework: "case-control-or-enriched", targetPrevalence: 0.1,
      missingHandling: "exclude-complete-pairs-prespecified", intervalMethod: "exact", confLevel: 0.95
    }
  };
  const answered = [
    "analysis-purpose", "research-question", "diagnostic-index-test-column",
    "diagnostic-reference-standard-column", "diagnostic-reference-standard-definition",
    "diagnostic-index-positive-level", "diagnostic-reference-positive-level",
    "diagnostic-independent-subjects-confirmation", "diagnostic-reference-standard-verification",
    "diagnostic-sampling-framework", "diagnostic-target-prevalence",
    "diagnostic-missing-pair-handling", "diagnostic-interval-method", "diagnostic-confidence-level"
  ];
  const result = applyQuestionAnswer(context, {
    id: "diagnostic-index-test-column", studyContextPath: "roleBindings.indexTestColumnId"
  }, "column:reference", diagnosticProfile, answered);
  assert.equal(result.studyContext.roleBindings.indexTestColumnId, "column:reference");
  assert.equal(result.studyContext.roleBindings.referenceStandardColumnId, undefined);
  assert.equal(result.studyContext.measurementContext.positiveIndexTestLevel, undefined);
  assert.equal(result.studyContext.measurementContext.positiveReferenceStandardLevel, undefined);
  assert.equal(result.studyContext.measurementContext.referenceStandardDescription, undefined);
  assert.equal(result.studyContext.diagnosticAccuracy.independentSubjectsConfirmed, undefined);
  assert.equal(result.answeredQuestionIds.includes("diagnostic-reference-standard-column"), false);
  assert.equal(result.answeredQuestionIds.includes("diagnostic-confidence-level"), false);
  assert.equal(result.answeredQuestionIds.includes("diagnostic-index-test-column"), true);
});

test("diagnostic questions stop after an unresolved positive index-test category", () => {
  const catalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8"));
  const questions = catalog.questions;
  let context = createInitialStudyContext();
  let answered = [];
  for (const [id, value] of [
    ["analysis-purpose", "diagnostic-accuracy"],
    ["research-question", "Assess the index test against the reference standard."],
    ["diagnostic-index-test-column", "column:index"],
    ["diagnostic-reference-standard-column", "column:reference"],
    ["diagnostic-reference-standard-definition", "Histopathology review."],
    ["diagnostic-index-positive-level", "unsure"]
  ]) {
    const next = getNextQuestion(questions, [], diagnosticProfile, context, answered);
    assert.equal(next?.id, id);
    const applied = applyQuestionAnswer(context, next, value, diagnosticProfile, answered);
    context = applied.studyContext;
    answered = applied.answeredQuestionIds;
  }
  assert.equal(getNextQuestion(questions, [], diagnosticProfile, context, answered), null);
});

test("diagnostic role questions require explicit column selection", () => {
  const catalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8"));
  const indexQuestion = catalog.questions.find(question => question.id === "diagnostic-index-test-column");
  const referenceQuestion = catalog.questions.find(question => question.id === "diagnostic-reference-standard-column");
  assert.equal(indexQuestion.allowNotSure, false);
  assert.equal(referenceQuestion.allowNotSure, false);
});


test("paired mean purpose is offered only with two usable quantitative measurement columns",()=>{
 const pairedProfile={rowCount:6,columns:[
  {id:"column:before",name:"before",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,observedLevels:[1,2,3,4,5,6],possibleIdentifierSignals:[],possibleRoleSignals:[],distributionSignals:[]},
  {id:"column:after",name:"after",storageType:"number",inferredMeasurement:"unknown",nValid:6,nMissing:0,nUnique:6,observedLevels:[2,3,4,5,6,7],possibleIdentifierSignals:["all-present-values-unique"],possibleRoleSignals:[],distributionSignals:[]},
  {id:"column:participant_id",name:"participant_id",storageType:"number",inferredMeasurement:"identifier",nValid:6,nMissing:0,nUnique:6,observedLevels:[1,2,3,4,5,6],possibleIdentifierSignals:["name-suggests-id"],possibleRoleSignals:[],distributionSignals:[]}
 ],dataQuality:{}};
 assert.deepEqual(getPairedMeanColumnCandidates(pairedProfile).map(option=>option.value),["column:before","column:after"]);
 assert.equal(getAnalysisPurposeCandidates(pairedProfile).some(option=>option.value==="compare-paired-means"),true);
 assert.deepEqual(
  resolveOptionsSource("profile.pairedMeanSecondColumnCandidates",pairedProfile,{primaryOutcome:{columnId:"column:before"}}).map(option=>option.value),
  ["column:after"]
 );
 const single={...pairedProfile,columns:pairedProfile.columns.slice(0,1)};
 assert.equal(getAnalysisPurposeCandidates(single).some(option=>option.value==="compare-paired-means"),false);
});


test("synchronizes one-sample mean missingness from the selected outcome profile",()=>{
 const profileWithMissing={rowCount:5,columns:[{id:"column:score",storageType:"number",inferredMeasurement:"continuous",nValid:4,nMissing:1,nUnique:4,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const base={
  analysisPurpose:"test-hypothesis",
  estimand:{kind:"mean-difference",referenceValue:5},
  primaryOutcome:{columnId:"column:score",measurementType:"continuous",measurementTypeConfirmed:true},
  design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true}
 };
 const missing=synchronizeContext(base,profileWithMissing);
 assert.equal(missing.oneSampleMean.outcomeColumnId,"column:score");
 assert.equal(missing.oneSampleMean.missingCount,1);
 assert.equal(missing.oneSampleMean.hasMissingValues,true);
 assert.equal(missing.oneSampleMean.missingHandling,undefined);
 const complete=synchronizeContext({...base,oneSampleMean:{missingHandling:"exclude-complete-cases-prespecified"}},{
  rowCount:5,columns:[{...profileWithMissing.columns[0],nValid:5,nMissing:0}]
 });
 assert.equal(complete.oneSampleMean.hasMissingValues,false);
 assert.equal(complete.oneSampleMean.missingCount,0);
 assert.equal(complete.oneSampleMean.missingHandling,"no-missing-values");
});

test("changing the one-sample outcome clears downstream t-test answers",()=>{
 const profile={rowCount:3,columns:[{id:"column:score",storageType:"number",inferredMeasurement:"continuous",nValid:3,nMissing:0,nUnique:3,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={
  analysisPurpose:"test-hypothesis",
  primaryOutcome:{columnId:"column:score",measurementType:"continuous",measurementTypeConfirmed:true},
  estimand:{kind:"mean-difference",referenceValue:5},
  design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},
  oneSampleMean:{outcomeColumnId:"column:score",alternative:"greater",missingHandling:"no-missing-values",confLevel:0.95}
 };
 const question={id:"primary-outcome-column",studyContextPath:"studyContext.primaryOutcome.columnId"};
 const answered=["one-sample-t-alternative","one-sample-t-missing-policy","one-sample-t-confidence-level"];
 const result=applyQuestionAnswer(context,question,"column:other",profile,answered);
 assert.equal(result.studyContext.oneSampleMean.alternative,undefined);
 assert.equal(result.studyContext.oneSampleMean.missingHandling,undefined);
 assert.equal(result.studyContext.oneSampleMean.confLevel,undefined);
 for(const id of answered)assert.equal(result.answeredQuestionIds.includes(id),false);
});


test("asks the dedicated binomial-equivalence missingness and margin questions in order",()=>{
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const profile={rowCount:4,columns:[
  {id:"column:outcome",name:"outcome",storageType:"string",inferredMeasurement:"binary",nValid:4,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:group",name:"group",storageType:"string",inferredMeasurement:"nominal",nValid:4,nMissing:0,nUnique:2,observedLevels:["A","B"],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"equivalence-of-proportions"},
  primaryOutcome:{columnId:"column:outcome",measurementType:"binary",measurementTypeConfirmed:true},
  design:{comparisonStructure:"two-independent-groups",groupColumnId:"column:group"},
  independentProportions:{autoContextFor:"equivalence-of-proportions",outcomeColumnId:"column:outcome",groupColumnId:"column:group",eventLevel:"yes",independentUnitsConfirmed:true,referenceGroupLevel:"A"}};
 const synced=synchronizeContext(context,profile);
 const answered=questions.filter(q=>q.stage==="intake").map(q=>q.id);
 const margin=getNextQuestion(questions,rules,profile,synced,answered);
 assert.equal(margin?.id,"binomial-equivalence-margin");
 const missingProfile={...profile,rowCount:5,columns:profile.columns.map((column,index)=>index===0?{...column,nValid:4,nMissing:1}:{...column,nValid:5,nMissing:0})};
 const missing=synchronizeContext(synced,missingProfile);
 const missingQuestion=getNextQuestion(questions,rules,missingProfile,missing,answered);
 assert.equal(missingQuestion?.id,"binomial-equivalence-missing-policy");
});

test("multi-group profile asks for missingness policy before Kruskal-Wallis routing",()=>{
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const profile={rowCount:6,columns:[
  {id:"column:score",name:"score",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:1,nUnique:5,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:group",name:"group",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:3,observedLevels:["A","B","C"],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 const context={
  analysisPurpose:"test-hypothesis",estimand:{kind:"rank-based-comparison"},
  primaryOutcome:{columnId:"column:score",measurementType:"continuous",measurementTypeConfirmed:true},
  design:{comparisonStructure:"multiple-independent-groups",groupColumnId:"column:group",dependence:"independent-units",dependenceConfirmed:true},
  multiplicityContext:{requestedComparisonScope:"omnibus"}
 };
 let synced=synchronizeContext(context,profile);
 assert.equal(synced.multiGroupComparison.hasMissingValues,true);
 assert.equal(synced.multiGroupComparison.missingHandling,undefined);
 const answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation",
  "comparison-structure","grouping-variable","estimand-kind","study-design-dependence","multi-group-comparison-scope"];
 let question=getNextQuestion(questions,rules,profile,synced,answered);
 assert.equal(question?.id,"multi-group-missing-policy");
 const result=applyQuestionAnswer(synced,question,"exclude-complete-cases-prespecified",profile,answered);
 synced=result.studyContext;
 assert.equal(synced.multiGroupComparison.missingHandling,"exclude-complete-cases-prespecified");
 assert.equal(evaluateRules(rules,synced).some(x=>x.id==="kruskal-wallis-independent-rank-omnibus"),true);
});

test("ordinal Kruskal-Wallis intake validates the complete scientific category order",()=>{
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const profile={rowCount:6,columns:[
  {id:"column:score",name:"score",storageType:"string",inferredMeasurement:"ordinal",nValid:6,nMissing:0,nUnique:3,observedLevels:["low","medium","high"],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:group",name:"group",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:3,observedLevels:["A","B","C"],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 const context={
  analysisPurpose:"test-hypothesis",estimand:{kind:"rank-based-comparison"},
  primaryOutcome:{columnId:"column:score",measurementType:"ordinal",measurementTypeConfirmed:true},
  design:{comparisonStructure:"multiple-independent-groups",groupColumnId:"column:group",dependence:"independent-units",dependenceConfirmed:true},
  multiplicityContext:{requestedComparisonScope:"omnibus"},
  measurementContext:{categoryOrderConfirmed:false}
 };
 const synced=synchronizeContext(context,profile);
 const answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation",
  "comparison-structure","grouping-variable","estimand-kind","study-design-dependence","multi-group-comparison-scope"];
 const question=getNextQuestion(questions,rules,profile,synced,answered);
 assert.equal(question?.id,"ordinal-category-order-confirmation");
 const result=applyQuestionAnswer(synced,question,{orderedLevelsText:"low > medium > high",categoryOrderConfirmed:true},profile,answered);
 assert.deepEqual(result.studyContext.measurementContext.orderedLevels,["low","medium","high"]);
 assert.equal(result.studyContext.measurementContext.categoryOrderConfirmed,true);
 assert.equal(evaluateRules(rules,result.studyContext).some(x=>x.id==="kruskal-wallis-independent-rank-omnibus"),true);
});


test("synchronizes one-sample proportion missingness only for a confirmed binary outcome",()=>{
 const profile={rowCount:5,columns:[{id:"column:event",storageType:"string",inferredMeasurement:"binary",nValid:4,nMissing:1,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const base={estimand:{kind:"proportion-difference",referenceValue:0.5},primaryOutcome:{columnId:"column:event",measurementType:"binary",measurementTypeConfirmed:true},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},oneSampleMean:{outcomeColumnId:"column:score",hasMissingValues:false,missingHandling:"no-missing-values",alternative:"two.sided",confLevel:0.95}};
 const missing=synchronizeContext(base,profile);
 assert.equal(missing.oneSampleProportion.outcomeColumnId,"column:event");assert.equal(missing.oneSampleProportion.missingCount,1);assert.equal(missing.oneSampleProportion.hasMissingValues,true);assert.equal(missing.oneSampleProportion.missingHandling,undefined);
 const complete=synchronizeContext({...base,oneSampleProportion:{trialModelConfirmation:"independent-common-probability",alternative:"greater",confLevel:0.99,missingHandling:"exclude-complete-cases-prespecified"}},{rowCount:5,columns:[{...profile.columns[0],nValid:5,nMissing:0}]});
 assert.equal(complete.oneSampleProportion.hasMissingValues,false);assert.equal(complete.oneSampleProportion.missingHandling,"no-missing-values");assert.equal(complete.oneSampleProportion.alternative,"greater");
 const unconfirmed=synchronizeContext({...base,primaryOutcome:{...base.primaryOutcome,measurementTypeConfirmed:false}},profile);assert.equal(unconfirmed.oneSampleProportion,undefined);
});

test("changing the one-sample binary outcome clears downstream binomial confirmations",()=>{
 const profile={rowCount:4,columns:[{id:"column:event",storageType:"string",inferredMeasurement:"binary",nValid:4,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={estimand:{kind:"proportion-difference",referenceValue:0.5},primaryOutcome:{columnId:"column:event",measurementType:"binary",measurementTypeConfirmed:true},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},oneSampleProportion:{outcomeColumnId:"column:event",trialModelConfirmation:"independent-common-probability",alternative:"greater",confLevel:0.95,missingHandling:"no-missing-values"}};
 const question={id:"primary-outcome-column",studyContextPath:"studyContext.primaryOutcome.columnId"};
 const answered=["one-sample-binomial-trial-model","one-sample-binomial-missing-policy","one-sample-binomial-alternative","one-sample-binomial-confidence-level"];
 const result=applyQuestionAnswer(context,question,"column:other",profile,answered);assert.equal(result.studyContext.oneSampleProportion,undefined);
 for(const id of answered)assert.equal(result.answeredQuestionIds.includes(id),false);
});


test("one-sample exact binomial intake collects Bernoulli model, missingness, alternative, and interval level",()=>{
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const binomialQuestions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions.filter(question=>question.id.startsWith("one-sample-binomial-"));
 const profile={rowCount:54,columns:[{id:"column:event",name:"event",storageType:"string",inferredMeasurement:"binary",nValid:54,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],possibleRoleSignals:[],distributionSignals:[]}]};
 let context={analysisPurpose:"test-hypothesis",estimand:{kind:"proportion-difference",referenceValue:0.5},primaryOutcome:{columnId:"column:event",roleConfirmed:true,measurementType:"binary",measurementTypeConfirmed:true,expectedSuccessesAtReference:27,expectedFailuresAtReference:27},roleBindings:{outcomeColumnIds:["column:event"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true,sampleSize:54},measurementContext:{positiveOutcomeLevel:"yes"}};
 let answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure","estimand-kind","study-design-dependence","one-sample-reference-value","one-sample-binary-positive-level"];
 const step=(id,value)=>{const question=getNextQuestion(binomialQuestions,rules,profile,context,answered);assert.equal(question?.id,id);const result=applyQuestionAnswer(context,question,value,profile,answered);context=result.studyContext;answered=result.answeredQuestionIds;};
 step("one-sample-binomial-trial-model","independent-common-probability");
 step("one-sample-binomial-alternative","two.sided");
 step("one-sample-binomial-confidence-level",0.95);
 const methods=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods;
 const result=buildRecommendations(methods,rules,context);
 assert.equal(result.recommendations.some(x=>x.methodId==="one-sample-exact-binomial"),true);
});

test("one-sample binomial intake asks for missingness policy before alternative when outcomes are missing",()=>{
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const binomialQuestions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions.filter(question=>question.id.startsWith("one-sample-binomial-"));
 const profile={rowCount:54,columns:[{id:"column:event",name:"event",storageType:"string",inferredMeasurement:"binary",nValid:52,nMissing:2,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],possibleRoleSignals:[],distributionSignals:[]}]};
 let context={analysisPurpose:"test-hypothesis",estimand:{kind:"proportion-difference",referenceValue:0.5},primaryOutcome:{columnId:"column:event",roleConfirmed:true,measurementType:"binary",measurementTypeConfirmed:true},roleBindings:{outcomeColumnIds:["column:event"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true,sampleSize:52},measurementContext:{positiveOutcomeLevel:"yes"}};
 let answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure","estimand-kind","study-design-dependence","one-sample-reference-value","one-sample-binary-positive-level"];
 let question=getNextQuestion(binomialQuestions,rules,profile,context,answered);assert.equal(question?.id,"one-sample-binomial-trial-model");
 let result=applyQuestionAnswer(context,question,"independent-common-probability",profile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(binomialQuestions,rules,profile,context,answered);assert.equal(question?.id,"one-sample-binomial-missing-policy");
 result=applyQuestionAnswer(context,question,"exclude-complete-cases-prespecified",profile,answered);context=result.studyContext;answered=result.answeredQuestionIds;
 question=getNextQuestion(binomialQuestions,rules,profile,context,answered);assert.equal(question?.id,"one-sample-binomial-alternative");
});

test("one-sample binomial abstains for dependent trials, unprespecified missingness, and an unsure alternative",()=>{
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const methods=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods;
 const base={analysisPurpose:"test-hypothesis",estimand:{kind:"proportion-difference",referenceValue:0.5},primaryOutcome:{roleConfirmed:true,measurementType:"binary",measurementTypeConfirmed:true},roleBindings:{outcomeColumnIds:["event"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true,sampleSize:12},measurementContext:{positiveOutcomeLevel:"yes"}};
 for(const patch of [
  {trialModelConfirmation:"not-independent-or-heterogeneous",hasMissingValues:false,missingHandling:"no-missing-values",alternative:"two.sided",confLevel:0.95},
  {trialModelConfirmation:"independent-common-probability",hasMissingValues:true,missingHandling:"not-prespecified",alternative:"two.sided",confLevel:0.95},
  {trialModelConfirmation:"independent-common-probability",hasMissingValues:false,missingHandling:"no-missing-values",alternative:"unsure",confLevel:0.95}
 ]){
  const context={...base,oneSampleProportion:{outcomeColumnId:"event",missingCount:patch.hasMissingValues?1:0,...patch}};
  const result=buildRecommendations(methods,rules,context);
  assert.equal(result.recommendations.some(x=>x.methodId==="one-sample-exact-binomial"),false);
 }
});


test("changing the one-sample dependence design clears binomial trial-model confirmation",()=>{
 const profile={rowCount:4,columns:[{id:"column:event",storageType:"string",inferredMeasurement:"binary",nValid:4,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"proportion-difference",referenceValue:0.5},primaryOutcome:{columnId:"column:event",measurementType:"binary",measurementTypeConfirmed:true},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},measurementContext:{positiveOutcomeLevel:"yes"},oneSampleProportion:{outcomeColumnId:"column:event",trialModelConfirmation:"independent-common-probability",alternative:"greater",confLevel:0.95,missingHandling:"no-missing-values"}};
 const question={id:"study-design-dependence",studyContextPath:"studyContext.design.dependence"};
 const answered=["one-sample-binomial-trial-model","one-sample-binomial-alternative","one-sample-binomial-confidence-level"];
 const result=applyQuestionAnswer(context,question,"paired",profile,answered);
 assert.equal(result.studyContext.oneSampleProportion.trialModelConfirmation,undefined);
 assert.equal(result.studyContext.oneSampleProportion.alternative,undefined);
 assert.equal(result.studyContext.oneSampleProportion.confLevel,undefined);
 for(const id of answered)assert.equal(result.answeredQuestionIds.includes(id),false);
});

test("one-sample binomial rejects a reference probability outside [0, 1]",()=>{
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const methods=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods;
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"proportion-difference",referenceValue:1.2},primaryOutcome:{roleConfirmed:true,measurementType:"binary",measurementTypeConfirmed:true},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},measurementContext:{positiveOutcomeLevel:"yes"}};
 const result=buildRecommendations(methods,rules,context);
 assert.equal(result.recommendations.some(x=>["one-sample-exact-binomial","one-sample-proportion-chi-square"].includes(x.methodId)),false);
 assert.equal(result.abstentions.some(x=>x.id==="one-sample-binomial-abstain-reference-probability"),true);
});


test("synchronizes expected one-sample proportion counts from complete n and the reference probability",()=>{
 const profile={rowCount:170,columns:[{id:"column:event",storageType:"string",inferredMeasurement:"binary",nValid:170,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={estimand:{kind:"proportion-difference",referenceValue:0.183},primaryOutcome:{columnId:"column:event",measurementType:"binary",measurementTypeConfirmed:true},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true}};
 const synced=synchronizeContext(context,profile);assert.ok(Math.abs(synced.primaryOutcome.expectedSuccessesAtReference-31.11)<1e-10);assert.ok(Math.abs(synced.primaryOutcome.expectedFailuresAtReference-138.89)<1e-10);
 const invalid=synchronizeContext({...context,estimand:{kind:"proportion-difference",referenceValue:1.2}},profile);assert.equal(invalid.primaryOutcome.expectedSuccessesAtReference,undefined);assert.equal(invalid.primaryOutcome.expectedFailuresAtReference,undefined);
});

test("synchronizes missingness and preserves event/reference choices for two-proportion equivalence",()=>{
 const profile={rowCount:6,columns:[
  {id:"outcome",storageType:"string",inferredMeasurement:"binary",nValid:5,nMissing:1,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"group",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:2,observedLevels:["A","B"],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"equivalence-of-proportions"},
  primaryOutcome:{columnId:"outcome",measurementType:"binary",measurementTypeConfirmed:true},
  design:{comparisonStructure:"two-independent-groups",groupColumnId:"group",dependence:"independent-units",dependenceConfirmed:true}};
 const synced=synchronizeContext(context,profile);
 assert.equal(synced.design.numberOfGroups,2);
 assert.equal(synced.independentProportions.hasMissingValues,true);
 assert.equal(synced.independentProportions.outcomeMissingCount,1);
 assert.equal(synced.independentProportions.missingHandling,undefined);
 const answered={...synced,independentProportions:{...synced.independentProportions,eventLevel:"yes",referenceGroupLevel:"A",independentUnitsConfirmed:true,missingHandling:"exclude-complete-cases-prespecified"}};
 const preserved=synchronizeContext(answered,profile);
 assert.equal(preserved.independentProportions.eventLevel,"yes");
 assert.equal(preserved.independentProportions.referenceGroupLevel,"A");
 assert.equal(preserved.independentProportions.independentUnitsConfirmed,true);
 assert.equal(preserved.independentProportions.missingHandling,"exclude-complete-cases-prespecified");
 const complete={...profile,rowCount:6,columns:profile.columns.map(column=>({...column,nValid:6,nMissing:0}))};
 const noMissing=synchronizeContext(preserved,complete);
 assert.equal(noMissing.independentProportions.hasMissingValues,false);
 assert.equal(noMissing.independentProportions.missingHandling,"no-missing-values");
});

test("resolves two-proportion equivalence event, reference-group, and margin questions from the loaded profile",()=>{
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
 const profile={rowCount:4,columns:[
  {id:"outcome",storageType:"string",inferredMeasurement:"binary",nValid:4,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"group",storageType:"string",inferredMeasurement:"nominal",nValid:4,nMissing:0,nUnique:2,observedLevels:["A","B"],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 let context=synchronizeContext({analysisPurpose:"test-hypothesis",estimand:{kind:"equivalence-of-proportions"},
  primaryOutcome:{columnId:"outcome",measurementType:"binary",measurementTypeConfirmed:true},
  design:{comparisonStructure:"two-independent-groups",groupColumnId:"group",dependence:"independent-units",dependenceConfirmed:true}},profile);
 const event=questions.find(q=>q.id==="binomial-equivalence-event-level");
 const reference=questions.find(q=>q.id==="binomial-equivalence-reference-group");
 assert.equal(evaluateExpression(event.when,context),true);
 const eventContext={...context,independentProportions:{...context.independentProportions,eventLevel:"yes",independentUnitsConfirmed:true}};
 assert.equal(evaluateExpression(reference.when,eventContext),true);
 assert.deepEqual(resolveQuestion(event,profile,context).options.map(x=>x.value),["no","yes"]);
 assert.deepEqual(resolveQuestion(reference,profile,eventContext).options.map(x=>x.value),["A","B"]);
 const marginContext={...eventContext,independentProportions:{...eventContext.independentProportions,referenceGroupLevel:"A"}};
 const margin=questions.find(q=>q.id==="binomial-equivalence-margin");
 assert.equal(evaluateExpression(margin.when,marginContext),true);
 const genericDependence=questions.find(q=>q.id==="study-design-dependence");
 assert.equal(evaluateExpression(genericDependence.when,marginContext),false);
 assert.equal(margin.fields.find(field=>field.id==="margin").required,true);
 assert.equal(margin.fields.find(field=>field.id==="source").required,true);
});

test("asks for asymptotic propTest prespecification only when both null expected counts are adequate",()=>{
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions.filter(x=>x.id==="one-sample-proportion-asymptotic-prespecification");
 const profile={rowCount:170,columns:[{id:"column:event",storageType:"string",inferredMeasurement:"binary",nValid:170,nMissing:0,nUnique:2,observedLevels:["no","yes"],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"proportion-difference",referenceValue:0.183},primaryOutcome:{columnId:"column:event",roleConfirmed:true,measurementType:"binary",measurementTypeConfirmed:true},roleBindings:{outcomeColumnIds:["column:event"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},measurementContext:{positiveOutcomeLevel:"yes"},oneSampleProportion:{trialModelConfirmation:"independent-common-probability",alternative:"greater",confLevel:0.99,missingHandling:"no-missing-values"}};
 const question=getNextQuestion(questions,rules,profile,context,[]);assert.equal(question?.id,"one-sample-proportion-asymptotic-prespecification");
 const result=applyQuestionAnswer(context,question,"no",profile,[]);assert.equal(result.studyContext.oneSampleProportion.asymptoticProcedurePrespecified,"no");
 const sparseProfile={...profile,rowCount:8,columns:[{...profile.columns[0],nValid:8}]};const sparseContext={...context,design:{...context.design,sampleSize:8},oneSampleProportion:{...context.oneSampleProportion}};
 const sparseQuestion=getNextQuestion(questions,rules,sparseProfile,sparseContext,[]);assert.equal(sparseQuestion,null);
});


test("asks whether population SD is externally known before choosing one-sample t or z",()=>{
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions.filter(x=>x.id==="known-population-sd-provenance");
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const profile={rowCount:10,columns:[{id:"column:score",storageType:"number",inferredMeasurement:"continuous",nValid:10,nMissing:0,nUnique:10,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={analysisPurpose:"test-hypothesis",estimand:{kind:"mean-difference",referenceValue:0},primaryOutcome:{columnId:"column:score",roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true},roleBindings:{outcomeColumnIds:["column:score"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true},oneSampleMean:{outcomeColumnId:"column:score",hasMissingValues:false,missingHandling:"no-missing-values",alternative:"two.sided",confLevel:0.95}};
 const first=getNextQuestion(questions,rules,profile,context,[]);assert.equal(first?.id,"known-population-sd-provenance");
 const no=applyQuestionAnswer(context,first,{knownPopulationSDConfirmed:false},profile,[]);
 const matchedRules=evaluateRules(rules,no.studyContext).map(x=>x.id);
 assert.ok(matchedRules.includes("one-sample-t-mean-reference"),JSON.stringify({studyContext:no.studyContext,matchedRules},null,2));
 const recommendations=buildRecommendations(JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods,rules,no.studyContext);
 assert.equal(recommendations.recommendations.some(x=>x.methodId==="one-sample-t-test"),true,JSON.stringify({studyContext:no.studyContext,matchedRules,recommendations},null,2));
 assert.equal(recommendations.recommendations.some(x=>x.methodId==="one-sample-z-test-known-sigma"),false);
});

test("known-SD provenance changes clear the confirmation when the outcome column changes",()=>{
 const profile={rowCount:4,columns:[{id:"column:a",storageType:"number",inferredMeasurement:"continuous",nValid:4,nMissing:0,nUnique:4,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={estimand:{kind:"mean-difference",referenceValue:0},primaryOutcome:{columnId:"column:a",roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true,knownPopulationSD:1},roleBindings:{outcomeColumnIds:["column:a"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true,sampleSize:4},measurementContext:{knownPopulationSDConfirmed:true,knownPopulationSDSource:"external validation"},oneSampleMean:{alternative:"greater",missingHandling:"no-missing-values",confLevel:0.95}};
 const result=applyQuestionAnswer(context,{id:"primary-outcome-column",studyContextPath:"studyContext.primaryOutcome.columnId"},"column:b",profile,["known-population-sd-provenance"]);
 assert.equal(result.studyContext.primaryOutcome.knownPopulationSD,undefined);assert.equal(result.studyContext.measurementContext.knownPopulationSDConfirmed,undefined);assert.equal(result.studyContext.measurementContext.knownPopulationSDSource,undefined);assert.equal(result.answeredQuestionIds.includes("known-population-sd-provenance"),false);
});


test("does not infer a grouping column when no grouping variable is selected",()=>{
 const profile={rowCount:3,columns:[{id:"column:x",storageType:"number",inferredMeasurement:"continuous",nValid:3,nMissing:0,nUnique:3,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const synced=synchronizeContext({design:{}},profile);
 assert.equal(synced.roleBindings?.groupColumnIds,undefined);
 assert.equal(synced.design.groupLevelIds,undefined);
});


test("offers signed-rank location estimand for continuous scales but not arbitrary ordinal codes",()=>{
 const profile={rowCount:5,columns:[{id:"column:x",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:0,nUnique:5,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const continuous=resolveOptionsSource("profile.estimandCandidates",profile,{primaryOutcome:{columnId:"column:x",measurementTypeConfirmed:true,measurementType:"continuous"}}).map(x=>x.value);
 assert.ok(continuous.includes("signed-rank-location-shift"));
 const positive=resolveOptionsSource("profile.estimandCandidates",profile,{primaryOutcome:{columnId:"column:x",measurementTypeConfirmed:true,measurementType:"positive-continuous"}}).map(x=>x.value);
 assert.ok(positive.includes("signed-rank-location-shift"));
 const ordinal=resolveOptionsSource("profile.estimandCandidates",profile,{primaryOutcome:{columnId:"column:x",measurementTypeConfirmed:true,measurementType:"ordinal"}}).map(x=>x.value);
 assert.equal(ordinal.includes("signed-rank-location-shift"),false);
});

test("synchronizes one-sample signed-rank profile and clears stale symmetry confirmation when reference changes",()=>{
 const profile={rowCount:20,columns:[{id:"column:score",storageType:"number",inferredMeasurement:"continuous",nValid:18,nMissing:2,nUnique:18,observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}]};
 const context={estimand:{kind:"signed-rank-location-shift",referenceValue:10},primaryOutcome:{columnId:"column:score",roleConfirmed:true,measurementType:"continuous",measurementTypeConfirmed:true},roleBindings:{outcomeColumnIds:["column:score"]},design:{comparisonStructure:"one-sample-vs-reference",dependence:"independent-units",dependenceConfirmed:true,sampleSize:18},measurementContext:{symmetryAssumptionConfirmed:true}};
 const synced=synchronizeContext(context,profile);assert.equal(synced.oneSampleRank.outcomeColumnId,"column:score");assert.equal(synced.oneSampleRank.missingCount,2);assert.equal(synced.oneSampleRank.hasMissingValues,true);
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
 const referenceQuestion=questions.find(x=>x.id==="one-sample-reference-value");
 const changed=applyQuestionAnswer(synced,referenceQuestion,12,profile,["one-sample-signed-rank-symmetry"]);
 assert.equal(changed.studyContext.measurementContext.symmetryAssumptionConfirmed,undefined);assert.equal(changed.answeredQuestionIds.includes("one-sample-signed-rank-symmetry"),false);
});
test("guides and gates the two-independent-group Wilcoxon rank-sum route", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const context = {
    analysisPurpose: "test-hypothesis",
    estimand: { kind: "rank-based-comparison" },
    primaryOutcome: { columnId: "column:score", measurementType: "continuous", measurementTypeConfirmed: true },
    design: { comparisonStructure: "two-independent-groups", groupColumnId: "column:arm", dependence: "independent-units", dependenceConfirmed: true }
  };
  const intakeAnswered = ["analysis-purpose", "research-question", "primary-outcome-column", "comparison-structure", "grouping-variable", "study-design-dependence", "estimand-kind"];
  const dependencePending = synchronizeContext({
    ...context,
    design: { comparisonStructure: "two-independent-groups", groupColumnId: "column:arm" }
  }, profile);
  assert.equal(
    getNextQuestion(questions, rules, profile, dependencePending, intakeAnswered.filter(id => id !== "study-design-dependence")).id,
    "study-design-dependence"
  );
  let current = synchronizeContext(context, profile);
  assert.equal(current.wilcoxonRankSum.hasMissingValues, false);
  assert.equal(current.wilcoxonRankSum.missingHandling, "no-missing-values");
  let answered = [...intakeAnswered];
  let next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "wilcoxon-rank-sum-target-perspective");
  let applied = applyQuestionAnswer(current, next, "distributional", profile, answered);
  current = applied.studyContext; answered = applied.answeredQuestionIds;
  next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "wilcoxon-rank-sum-first-group");
  applied = applyQuestionAnswer(current, next, "control", profile, answered);
  current = applied.studyContext; answered = applied.answeredQuestionIds;
  next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "wilcoxon-rank-sum-alternative");
  applied = applyQuestionAnswer(current, next, "two.sided", profile, answered);
  current = applied.studyContext; answered = applied.answeredQuestionIds;
  assert.equal(getNextQuestion(questions, rules, profile, current, answered), null);
  const decisions = buildRecommendations(methods, rules, current);
  const recommendation = decisions.recommendations.find(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups");
  assert.ok(recommendation);
  assert.equal(recommendation.runnable, true);
});

test("requires a prespecified missing-row policy and abstains when rank-sum independence is unsure", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const missingProfile = {
    ...profile,
    columns: profile.columns.map(column => column.id === "column:score" || column.id === "column:arm"
      ? { ...column, nValid: 7, nMissing: 1 }
      : column)
  };
  const context = {
    analysisPurpose: "test-hypothesis",
    estimand: { kind: "rank-based-comparison" },
    primaryOutcome: { columnId: "column:score", measurementType: "continuous", measurementTypeConfirmed: true },
    design: { comparisonStructure: "two-independent-groups", groupColumnId: "column:arm", dependence: "independent-units", dependenceConfirmed: true },
    wilcoxonRankSum: { targetPerspective: "distributional", firstGroupLevel: "control", alternative: "two.sided" }
  };
  let current = synchronizeContext(context, missingProfile);
  assert.equal(current.wilcoxonRankSum.hasMissingValues, true);
  assert.equal(current.wilcoxonRankSum.missingHandling, undefined);
  let answered = ["analysis-purpose", "research-question", "primary-outcome-column", "comparison-structure", "grouping-variable", "estimand-kind",
    "study-design-dependence", "wilcoxon-rank-sum-target-perspective",
    "wilcoxon-rank-sum-first-group", "wilcoxon-rank-sum-alternative"];
  const next = getNextQuestion(questions, rules, missingProfile, current, answered);
  assert.equal(next.id, "wilcoxon-rank-sum-missing-policy");
  const unsure = synchronizeContext({
    ...context,
    design: { comparisonStructure: "two-independent-groups", groupColumnId: "column:arm", dependence: "unknown", dependenceConfirmed: false },
    wilcoxonRankSum: { targetPerspective: "distributional", firstGroupLevel: "control", alternative: "two.sided" }
  }, profile);
  const decisions = buildRecommendations(methods, rules, unsure);
  assert.equal(decisions.recommendations.some(item => item.methodId === "wilcoxon-rank-sum-two-independent-groups"), false);
  assert.ok(decisions.abstentions.some(rule => rule.id === "wilcoxon-rank-sum-uncertain-independence-abstains"));
});

test("asks for a confidence level only for a quantitative common-shape location-shift interval", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const context = {
    analysisPurpose: "test-hypothesis",
    estimand: { kind: "rank-based-comparison" },
    primaryOutcome: { columnId: "column:score", measurementType: "continuous", measurementTypeConfirmed: true },
    design: { comparisonStructure: "two-independent-groups", groupColumnId: "column:arm", dependence: "independent-units", dependenceConfirmed: true },
    wilcoxonRankSum: {
      targetPerspective: "common-shape-location-shift",
      firstGroupLevel: "control", alternative: "two.sided"
    }
  };
  const current = synchronizeContext(context, profile);
  const answered = ["analysis-purpose", "research-question", "primary-outcome-column", "comparison-structure", "grouping-variable", "estimand-kind",
    "study-design-dependence", "wilcoxon-rank-sum-target-perspective",
    "wilcoxon-rank-sum-first-group", "wilcoxon-rank-sum-alternative"];
  const next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "wilcoxon-rank-sum-confidence-level");
});

test("guides and gates Brunner-Munzel for an explicitly prespecified relative-effect target", () => {
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const context = {
    analysisPurpose: "test-hypothesis",
    estimand: { kind: "relative-effect" },
    primaryOutcome: { columnId: "column:score", measurementType: "continuous", measurementTypeConfirmed: true },
    design: { comparisonStructure: "two-independent-groups", groupColumnId: "column:arm", dependence: "independent-units", dependenceConfirmed: true }
  };
  const intakeAnswered = ["analysis-purpose", "research-question", "primary-outcome-column", "comparison-structure", "grouping-variable", "study-design-dependence", "estimand-kind"];
  let current = synchronizeContext(context, profile);
  assert.equal(current.brunnerMunzel.hasMissingValues, false);
  assert.equal(current.brunnerMunzel.missingHandling, "no-missing-values");
  let answered = [...intakeAnswered];
  let next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "brunner-munzel-first-group");
  let applied = applyQuestionAnswer(current, next, "control", profile, answered);
  current = applied.studyContext; answered = applied.answeredQuestionIds;
  next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "brunner-munzel-alternative");
  applied = applyQuestionAnswer(current, next, "less", profile, answered);
  current = applied.studyContext; answered = applied.answeredQuestionIds;
  next = getNextQuestion(questions, rules, profile, current, answered);
  assert.equal(next.id, "brunner-munzel-confidence-level");
  applied = applyQuestionAnswer(current, next, 0.95, profile, answered);
  current = applied.studyContext; answered = applied.answeredQuestionIds;
  const recommendation = buildRecommendations(methods, rules, current).recommendations.find(item => item.methodId === "brunner-munzel-relative-effect");
  assert.ok(recommendation);
  assert.equal(recommendation.runnable, true);
  const changedProfile = {
    ...profile,
    columns: profile.columns.map(column => column.id === "column:arm"
      ? { ...column, observedLevels: ["control", "placebo"] }
      : column)
  };
  const changed = synchronizeContext(current, changedProfile);
  assert.equal(changed.brunnerMunzel.firstGroupLevel, undefined);
  assert.equal(changed.brunnerMunzel.alternative, undefined);
});

test("Brunner-Munzel does not route when independence is not confirmed", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const context = {
    analysisPurpose: "test-hypothesis",
    estimand: { kind: "relative-effect" },
    primaryOutcome: { roleConfirmed: true, measurementType: "ordinal", measurementTypeConfirmed: true },
    design: { comparisonStructure: "two-independent-groups", numberOfGroups: 2, dependence: "paired", dependenceConfirmed: true }
  };
  const decisions = buildRecommendations(methods, rules, context);
  assert.equal(decisions.recommendations.some(item => item.methodId === "brunner-munzel-relative-effect"), false);
  assert.equal(decisions.abstentions.some(item => item.id === "brunner-munzel-abstain-unconfirmed-independence"), true);
});

test("guides paired Wilcoxon from wide paired columns through target, symmetry, and null decisions", () => {
  const pairedProfile = {
    ...profile,
    columnCount: 5,
    columns: [...profile.columns,
      { id: "column:before", name: "before", storageType: "number", inferredMeasurement: "continuous", nValid: 8, nMissing: 0, nUnique: 8, possibleRoleSignals: [], possibleIdentifierSignals: [] },
      { id: "column:after", name: "after", storageType: "number", inferredMeasurement: "continuous", nValid: 8, nMissing: 0, nUnique: 8, possibleRoleSignals: [], possibleIdentifierSignals: [] }
    ]
  };
  assert.equal(getAnalysisPurposeCandidates(pairedProfile).some(item => item.value === "compare-paired-location-shifts"), true);
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  let context = { analysisPurpose: "compare-paired-location-shifts" };
  let answered = ["analysis-purpose"];
  let next = getNextQuestion(questions, rules, pairedProfile, context, answered);
  assert.equal(next.id, "paired-wilcoxon-first-column");
  let applied = applyQuestionAnswer(context, next, "column:before", pairedProfile, answered);
  context = applied.studyContext; answered = applied.answeredQuestionIds;
  next = getNextQuestion(questions, rules, pairedProfile, context, answered);
  assert.equal(next.id, "research-question");
  applied = applyQuestionAnswer(context, next, "Estimate the prespecified paired pseudomedian location shift.", pairedProfile, answered);
  context = applied.studyContext; answered = applied.answeredQuestionIds;
  next = getNextQuestion(questions, rules, pairedProfile, context, answered);
  assert.equal(next.id, "paired-wilcoxon-second-column");
  applied = applyQuestionAnswer(context, next, "column:after", pairedProfile, answered);
  context = applied.studyContext; answered = applied.answeredQuestionIds;
  const answers = [
    ["paired-wilcoxon-pairing-structure", "same-unit-one-pair-per-row"],
    ["paired-wilcoxon-first-scale", "meaningful-quantitative-scale"],
    ["paired-wilcoxon-second-scale", "meaningful-quantitative-scale"],
    ["paired-wilcoxon-same-construct", true],
    ["paired-wilcoxon-independent-pairs", true],
    ["paired-wilcoxon-target", "signed-rank-location-shift"],
    ["paired-wilcoxon-symmetry", true],
    ["paired-wilcoxon-causal-intent", "descriptive-association"],
    ["paired-wilcoxon-reference-value", 0],
    ["paired-wilcoxon-alternative", "two.sided"],
    ["paired-wilcoxon-confidence-level", 0.95]
  ];
  for (const [id, value] of answers) {
    next = getNextQuestion(questions, rules, pairedProfile, context, answered);
    assert.ok(next, `No next question for ${id}; answered=${answered.join(",")}; context=${JSON.stringify(context.pairedWilcoxon)}`);
    assert.equal(next.id, id);
    applied = applyQuestionAnswer(context, next, value, pairedProfile, answered);
    context = applied.studyContext; answered = applied.answeredQuestionIds;
  }
  assert.equal(context.pairedWilcoxon.missingHandling, "no-missing-values");
  assert.equal(context.pairedWilcoxon.measurementType, "continuous");
  const recommendation = buildRecommendations(methods, rules, context).recommendations.find(item => item.methodId === "paired-wilcoxon-signed-rank");
  assert.ok(recommendation);
  assert.equal(recommendation.runnable, true);
  const changed = applyQuestionAnswer(context, questions.find(q => q.id === "paired-wilcoxon-first-column"), "column:after", pairedProfile, answered);
  assert.equal(changed.studyContext.pairedWilcoxon.secondColumnId, undefined);
  assert.equal(changed.studyContext.pairedWilcoxon.alternative, undefined);
});

test("paired Wilcoxon abstains when symmetry or pair independence is not justified", () => {
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const methods = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8")).methods;
  const context = {
    analysisPurpose: "compare-paired-location-shifts",
    pairedWilcoxon: { pairingStructure: "same-unit-one-pair-per-row", independentPairsConfirmed: false,
      symmetryAssumptionConfirmed: "unsure", targetConfirmation: "signed-rank-location-shift" }
  };
  const result = buildRecommendations(methods, rules, context);
  assert.equal(result.recommendations.some(item => item.methodId === "paired-wilcoxon-signed-rank"), false);
  assert.equal(result.abstentions.some(item => item.id === "paired-wilcoxon-abstain-invalid-pairing-or-symmetry"), true);
});

test("asks the shared multi-group missingness policy before Dunn all-pairs assumptions", () => {
  const dunnProfile = {
    rowCount: 12,
    columns: [
      { id: "column:outcome", name: "outcome", storageType: "number", inferredMeasurement: "continuous", nValid: 11, nMissing: 1, nUnique: 11, possibleRoleSignals: [], possibleIdentifierSignals: [] },
      { id: "column:group", name: "group", storageType: "string", inferredMeasurement: "nominal", nValid: 12, nMissing: 0, nUnique: 3, observedLevels: ["A","B","C"], possibleRoleSignals: [], possibleIdentifierSignals: [] }
    ]
  };
  const questions = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json", import.meta.url), "utf8")).questions;
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8")).rules;
  const context = {
    analysisPurpose:"test-hypothesis",primaryOutcome:{columnId:"column:outcome",measurementType:"continuous",measurementTypeConfirmed:true},
    design:{comparisonStructure:"multiple-independent-groups",groupColumnId:"column:group",dependence:"independent-units",dependenceConfirmed:true},
    estimand:{kind:"rank-based-comparison"},multiGroupComparison:{hasMissingValues:true}
  };
  const synchronized=synchronizeContext(context,dunnProfile);
  const answered=["analysis-purpose","research-question","primary-outcome-column","outcome-measurement-type-confirmation",
    "comparison-structure","grouping-variable","estimand-kind","study-design-dependence"];
  let next=getNextQuestion(questions,rules,dunnProfile,synchronized,answered);
  assert.equal(next.id,"multi-group-comparison-scope");
  let applied=applyQuestionAnswer(synchronized,next,"all-pairs",dunnProfile,answered);
  next=getNextQuestion(questions,rules,dunnProfile,applied.studyContext,applied.answeredQuestionIds);
  assert.equal(next.id,"multi-group-missing-policy");
  applied=applyQuestionAnswer(applied.studyContext,next,"exclude-complete-cases-prespecified",dunnProfile,applied.answeredQuestionIds);
  next=getNextQuestion(questions,rules,dunnProfile,applied.studyContext,applied.answeredQuestionIds);
  assert.equal(next.id,"rank-all-pairs-procedure");
  applied=applyQuestionAnswer(applied.studyContext,next,"dunn",dunnProfile,applied.answeredQuestionIds);
  next=getNextQuestion(questions,rules,dunnProfile,applied.studyContext,applied.answeredQuestionIds);
  assert.equal(next.id,"dunn-all-pairs-target");
});


test("synchronizes ratio-equivalence design and derives missingness without inferring pairing",()=>{
 const ratioProfile={rowCount:6,columnCount:2,columns:[
  {id:"column:measure",name:"measure",storageType:"number",inferredMeasurement:"positive-continuous",nValid:6,nMissing:0,nUnique:5,observedLevels:[],numericSummary:{min:1,max:8}},
  {id:"column:arm",name:"arm",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:2,observedLevels:["A","B"]}
 ]};
 const context=synchronizeContext({analysisPurpose:"test-hypothesis",
  primaryOutcome:{columnId:"column:measure",measurementType:"positive-continuous",measurementTypeConfirmed:true},
  estimand:{kind:"equivalence-of-ratio"},
  design:{comparisonStructure:"two-independent-groups",dependence:"independent-units",dependenceConfirmed:true,groupColumnId:"column:arm"}},ratioProfile);
 assert.equal(context.logTostRatio.design,"two-independent-groups");
 assert.deepEqual(context.logTostRatio.groupLevels,["A","B"]);
 assert.equal(context.logTostRatio.hasMissingValues,false);
 assert.equal(context.logTostRatio.missingHandling,"no-missing-values");
 assert.equal(context.logTostRatio.group1Level,undefined);
});

test("preserves explicit refusal of incomplete-pair exclusion in ratio-equivalence context",()=>{
 const ratioProfile={rowCount:3,columnCount:2,columns:[
  {id:"column:first",name:"first",storageType:"number",inferredMeasurement:"positive-continuous",nValid:2,nMissing:1,nUnique:2},
  {id:"column:second",name:"second",storageType:"number",inferredMeasurement:"positive-continuous",nValid:2,nMissing:1,nUnique:2}
 ]};
 const context=synchronizeContext({analysisPurpose:"test-hypothesis",
  primaryOutcome:{columnId:"column:first",measurementType:"positive-continuous",measurementTypeConfirmed:true},
  estimand:{kind:"equivalence-of-ratio"},
  design:{comparisonStructure:"paired-two-conditions",dependence:"paired",dependenceConfirmed:true},
  logTostRatio:{autoContextFor:"ratio-equivalence",design:"paired-two-conditions",outcomeColumnId:"column:first",groupColumnId:null,
   secondColumnId:"column:second",missingHandling:"not-prespecified"}},ratioProfile);
 assert.equal(context.logTostRatio.hasMissingValues,true);
 assert.equal(context.logTostRatio.missingHandling,"not-prespecified");
});


test("offers the ratio-equivalence Group 1 question from the live profile and confirmed design",()=>{
 const catalog=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8"));
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const ratioProfile={rowCount:6,columnCount:2,columns:[
  {id:"column:measure",name:"measure",storageType:"number",inferredMeasurement:"positive-continuous",nValid:6,nMissing:0,nUnique:5,observedLevels:[],numericSummary:{min:1,max:8}},
  {id:"column:arm",name:"arm",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:2,observedLevels:["A","B"]}
 ]};
 const context={analysisPurpose:"test-hypothesis",primaryOutcome:{columnId:"column:measure",measurementType:"positive-continuous",measurementTypeConfirmed:true},
  estimand:{kind:"equivalence-of-ratio"},design:{comparisonStructure:"two-independent-groups",dependence:"independent-units",dependenceConfirmed:true,groupColumnId:"column:arm"}};
 const answered=catalog.questions.filter(q=>q.stage==="intake"&&q.id!=="log-tost-ratio-group1-level").map(q=>q.id);
 const next=getNextQuestion(catalog.questions,rules,ratioProfile,context,answered);
 assert.equal(next.id,"log-tost-ratio-group1-level");
 assert.deepEqual(next.options.map(option=>option.value),["A","B"]);
});


test("asks for complete positive ratio bounds and their source before ratio-equivalence recommendation",()=>{
 const catalog=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8"));
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const ratioProfile={rowCount:6,columnCount:1,columns:[{id:"column:measure",name:"measure",storageType:"number",inferredMeasurement:"positive-continuous",nValid:6,nMissing:0,nUnique:6,numericSummary:{min:1,max:8}}]};
 const context={analysisPurpose:"test-hypothesis",primaryOutcome:{columnId:"column:measure",roleConfirmed:true,measurementType:"positive-continuous",measurementTypeConfirmed:true},estimand:{kind:"equivalence-of-ratio"}};
 const answered=catalog.questions.filter(q=>q.stage==="intake").map(q=>q.id);
 const next=getNextQuestion(catalog.questions,rules,ratioProfile,context,answered);
 assert.equal(next.id,"ratio-equivalence-bounds");
 assert.deepEqual(next.fields.map(field=>field.required),[true,true,true,true,true]);
 assert.equal(next.fields[3].options[0].value,"ratio");
});


test("offers a count/rate modeling purpose and filters Poisson predictor and exposure candidates", () => {
 const poissonProfile={rowCount:6,columnCount:5,columns:[
  {id:"Days",name:"Days",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:4,observedLevels:[0,1,2,3],numericSummary:{min:0,max:3},possibleIdentifierSignals:[]},
  {id:"Eth",name:"Eth",storageType:"string",inferredMeasurement:"binary",nValid:6,nMissing:0,nUnique:2,observedLevels:["A","N"],possibleIdentifierSignals:[]},
  {id:"Age",name:"Age",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,observedLevels:[20,30,40,50,60,70],numericSummary:{min:20,max:70},possibleIdentifierSignals:[]},
  {id:"personTime",name:"personTime",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,observedLevels:[1,2,3,4,5,6],numericSummary:{min:1,max:6},possibleIdentifierSignals:[]},
  {id:"subject_id",name:"subject_id",storageType:"string",inferredMeasurement:"identifier",nValid:6,nMissing:0,nUnique:6,observedLevels:["a","b","c","d","e","f"],possibleIdentifierSignals:["identifier-like-column-name"]}
 ]};
 const purposes=getAnalysisPurposeCandidates(poissonProfile);
 assert.ok(purposes.some(option=>option.value==="model-count-rate"));
 assert.ok(getOutcomeMeasurementOptions(poissonProfile,{primaryOutcome:{columnId:"Days"}}).some(option=>option.value==="count"));
 const context={primaryOutcome:{columnId:"Days"},poissonCount:{predictorColumnIds:["Eth"]}};
 assert.deepEqual(getPoissonPredictorCandidates(poissonProfile,context).map(x=>x.value),["Eth","Age","personTime"]);
 assert.deepEqual(getPositiveExposureCandidates(poissonProfile,context).map(x=>x.value),["Age","personTime"]);
 assert.deepEqual(resolveOptionsSource("profile.countPredictorCandidates",poissonProfile,context).map(x=>x.value),["Eth","Age","personTime"]);
 assert.deepEqual(resolveOptionsSource("profile.positiveExposureCandidates",poissonProfile,context).map(x=>x.value),["Age","personTime"]);
});

test("synchronizes Poisson missingness and only recommends the prespecified independent count model", () => {
 const poissonProfile={rowCount:5,columns:[
  {id:"Days",name:"Days",storageType:"number",inferredMeasurement:"count",nValid:5,nMissing:0,nUnique:4,observedLevels:[0,1,2,3],numericSummary:{min:0,max:3}},
  {id:"arm",name:"arm",storageType:"string",inferredMeasurement:"binary",nValid:5,nMissing:0,nUnique:2,observedLevels:["A","B"]},
  {id:"personTime",name:"personTime",storageType:"number",inferredMeasurement:"continuous",nValid:4,nMissing:1,nUnique:4,observedLevels:[1,2,3,4],numericSummary:{min:1,max:4}}
 ]};
 const docs=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8"));
 const methods=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods;
 const context={analysisPurpose:"model-count-rate",primaryOutcome:{columnId:"Days",roleConfirmed:true,measurementType:"count",measurementTypeConfirmed:true},
  design:{dependence:"independent-units",dependenceConfirmed:true},
  poissonCount:{autoContextFor:"poisson-count-rate",outcomeColumnId:"Days",target:"event-rate",countOutcomeConfirmed:true,
   predictorColumnIds:["arm"],exposureColumnId:"personTime",poissonModelPrespecified:true}};
 const synchronized=synchronizeContext(context,poissonProfile);
 assert.equal(synchronized.poissonCount.hasMissingValues,true);
 assert.equal(synchronized.poissonCount.missingHandling,undefined);
 assert.equal(synchronized.roleBindings.exposureDenominatorColumnId,"personTime");
 synchronized.poissonCount.missingHandling="exclude-complete-cases-prespecified";
 const rate=buildRecommendations(methods,docs.rules,synchronized).recommendations;
 assert.ok(rate.some(item=>item.methodId==="poisson-count-regression"));
 synchronized.poissonCount.target="expected-count";
 delete synchronized.poissonCount.exposureColumnId;
 synchronized.poissonCount.hasMissingValues=false;
 synchronized.poissonCount.missingHandling="no-missing-values";
 const count=buildRecommendations(methods,docs.rules,synchronized).recommendations;
 assert.ok(count.some(item=>item.methodId==="poisson-count-regression"));
 synchronized.design.dependence="repeated-within-unit";
 assert.ok(!buildRecommendations(methods,docs.rules,synchronized).recommendations.some(item=>item.methodId==="poisson-count-regression"));
});

test("offers measured continuous and categorical predictors for ordinal CLM while excluding outcome and identifiers", () => {
 const candidateProfile={rowCount:6,columns:[
  {id:"y",name:"rating",storageType:"string",inferredMeasurement:"ordinal",nValid:6,nMissing:0,observedLevels:["low","middle","high"]},
  {id:"x",name:"dose",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,numericSummary:{min:1,max:6},possibleIdentifierSignals:[]},
  {id:"arm",name:"arm",storageType:"string",inferredMeasurement:"binary",nValid:6,nMissing:0,nUnique:2,observedLevels:["A","B"],possibleIdentifierSignals:["repeated-identifier-values"]},
  {id:"id",name:"subject_id",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,numericSummary:{min:1,max:6},possibleIdentifierSignals:["identifier-like-column-name"]}
 ]};
 const context={primaryOutcome:{columnId:"y"}};
 assert.ok(getAnalysisPurposeCandidates(candidateProfile).some(option=>option.value==="model-ordinal-outcome"));
 assert.deepEqual(getOrdinalPredictorCandidates(candidateProfile,context).map(option=>option.value),["x","arm"]);
 assert.deepEqual(resolveOptionsSource("profile.ordinalPredictorCandidates",candidateProfile,context).map(option=>option.value),["x","arm"]);
});


test("parses explicit ordinal predictor level orders without guessing reference categories", () => {
 assert.deepEqual(parseOrdinalPredictorLevelsText("temp=cold>warm; contact=no>yes"), {
  temp:["cold","warm"],contact:["no","yes"]
 });
 assert.deepEqual(parseOrdinalPredictorLevelsText(""), {});
 assert.throws(() => parseOrdinalPredictorLevelsText("temp=cold"), /at least two distinct ordered levels/);
 assert.throws(() => parseOrdinalPredictorLevelsText("temp=cold>warm; temp=warm>cold"), /unique column name/);
});

test("synchronizes ordinal CLM predictors, factor orders, and missingness without inferring assumptions", () => {
 const ordinalProfile={rowCount:6,columns:[
  {id:"rating",name:"rating",storageType:"string",inferredMeasurement:"ordinal",nValid:6,nMissing:0,nUnique:3,observedLevels:["low","middle","high"]},
  {id:"dose",name:"dose",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:1,nUnique:5,numericSummary:{min:1,max:5},possibleIdentifierSignals:[]},
  {id:"arm",name:"arm",storageType:"string",inferredMeasurement:"binary",nValid:6,nMissing:0,nUnique:2,observedLevels:["A","B"]}
 ]};
 const context={analysisPurpose:"model-ordinal-outcome",
  primaryOutcome:{columnId:"rating",measurementType:"ordinal",measurementTypeConfirmed:true},
  ordinalClm:{autoContextFor:"ordinal-cumulative-link-regression",outcomeColumnId:"rating",predictorColumnIds:["dose","arm"],
   independentUnitsConfirmed:true,proportionalOddsConfirmed:true}};
 const synchronized=synchronizeContext(context,ordinalProfile);
 assert.deepEqual(synchronized.ordinalClm.predictorColumnIds,["dose","arm"]);
 assert.equal(synchronized.ordinalClm.hasCategoricalPredictors,true);
 assert.equal(synchronized.ordinalClm.predictorLevels,undefined);
 assert.equal(synchronized.ordinalClm.predictorLevelsConfirmed,false);
 assert.equal(synchronized.ordinalClm.hasMissingValues,true);
 assert.equal(synchronized.ordinalClm.missingHandling,undefined);
 synchronized.ordinalClm.predictorLevelsText="arm=A>B";
 synchronized.ordinalClm.missingHandling="exclude-complete-cases-prespecified";
 const retained=synchronizeContext(synchronized,ordinalProfile);
 assert.deepEqual(retained.ordinalClm.predictorLevels,{arm:["A","B"]});
 assert.equal(retained.ordinalClm.predictorLevelsConfirmed,true);
 assert.equal(retained.ordinalClm.predictorLevelOrderError,undefined);
 assert.equal(retained.ordinalClm.missingHandling,"exclude-complete-cases-prespecified");
 const complete=synchronizeContext({...context,ordinalClm:{...context.ordinalClm,predictorColumnIds:["dose"]}},
  {...ordinalProfile,columns:ordinalProfile.columns.map(column=>column.id==="dose"?{...column,nValid:6,nMissing:0}:column)});
 assert.equal(complete.ordinalClm.hasCategoricalPredictors,false);
 assert.deepEqual(complete.ordinalClm.predictorLevels,{});
 assert.equal(complete.ordinalClm.predictorLevelsConfirmed,true);
 assert.equal(complete.ordinalClm.hasMissingValues,false);
 assert.equal(complete.ordinalClm.missingHandling,"no-missing-values");
});


test("recommends ordinal CLM only after outcome order, independent units, proportional odds, predictors, and missingness are confirmed", () => {
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8"));
 const methods=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods;
 const base={analysisPurpose:"model-ordinal-outcome",
  primaryOutcome:{columnId:"rating",roleConfirmed:true,measurementType:"ordinal",measurementTypeConfirmed:true},
  roleBindings:{outcomeColumnIds:["rating"]},
  measurementContext:{categoryOrderConfirmed:true,orderedLevels:["low","middle","high"]},
  ordinalClm:{predictorColumnIds:["dose"],independentUnitsConfirmed:true,proportionalOddsConfirmed:true,
   hasCategoricalPredictors:false,predictorLevelsConfirmed:true,missingHandling:"no-missing-values"}};
 const ordinalRule=rules.rules.find(rule=>rule.id==="ordinal-outcome-cumulative-link");
 assert.deepEqual(ordinalRule.when.all.filter(condition=>!evaluateExpression(condition,base)),[]);
 const recommend=context=>buildRecommendations(methods,rules.rules,context).recommendations.some(item=>item.methodId==="ordinal-cumulative-link-regression");
 assert.equal(recommend(base),true);
 assert.equal(recommend({...base,measurementContext:{...base.measurementContext,categoryOrderConfirmed:false}}),false);
 assert.equal(recommend({...base,ordinalClm:{...base.ordinalClm,independentUnitsConfirmed:false}}),false);
 assert.equal(recommend({...base,ordinalClm:{...base.ordinalClm,proportionalOddsConfirmed:false}}),false);
 assert.equal(recommend({...base,ordinalClm:{...base.ordinalClm,predictorColumnIds:undefined}}),false);
 assert.equal(recommend({...base,ordinalClm:{...base.ordinalClm,missingHandling:undefined}}),false);
 assert.equal(recommend({...base,ordinalClm:{...base.ordinalClm,hasCategoricalPredictors:true,predictorLevelsConfirmed:false}}),false);
 assert.equal(recommend({...base,ordinalClm:{...base.ordinalClm,hasCategoricalPredictors:true,predictorLevelsText:"dose=A>B",predictorLevelsConfirmed:true}}),true);
});


test("offers nominal multinomial analysis only as a candidate and exposes explicit predictor/reference options",()=>{
 const nominalProfile={rowCount:6,columns:[
  {id:"outcome",name:"diagnosis",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:3,observedLevels:["control","type A","type B"],possibleIdentifierSignals:[]},
  {id:"age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,numericSummary:{min:20,max:70},possibleIdentifierSignals:[]},
  {id:"arm",name:"arm",storageType:"string",inferredMeasurement:"binary",nValid:6,nMissing:0,nUnique:2,observedLevels:["usual","new"],possibleIdentifierSignals:[]},
  {id:"id",name:"subject_id",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,numericSummary:{min:1,max:6},possibleIdentifierSignals:["identifier-like-column-name"]}
 ]};
 const context={analysisPurpose:"model-nominal-outcome",
  primaryOutcome:{columnId:"outcome",measurementType:"nominal",measurementTypeConfirmed:true},
  measurementContext:{meaningfulCategoryOrder:false}};
 assert.ok(getAnalysisPurposeCandidates(nominalProfile).some(option=>option.value==="model-nominal-outcome"));
 assert.deepEqual(getMultinomialPredictorCandidates(nominalProfile,context).map(option=>option.value),["age","arm"]);
 assert.deepEqual(getMultinomialOutcomeLevels(nominalProfile,context).map(option=>option.value),["control","type A","type B"]);
 assert.deepEqual(resolveOptionsSource("profile.multinomialPredictorCandidates",nominalProfile,context).map(option=>option.value),["age","arm"]);
 assert.deepEqual(resolveOptionsSource("profile.multinomialOutcomeLevels",nominalProfile,context).map(option=>option.value),["control","type A","type B"]);
 assert.deepEqual(parseMultinomialPredictorLevelsText("arm=new>usual"),{arm:["new","usual"]});
 assert.deepEqual(getMultinomialOutcomeLevels(nominalProfile,{...context,measurementContext:{meaningfulCategoryOrder:true}}),[]);
});


test("synchronizes multinomial predictors, explicit reference levels, and missingness without inferring design",()=>{
 const profile={rowCount:6,columns:[
  {id:"outcome",name:"diagnosis",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:3,observedLevels:["control","type A","type B"],possibleIdentifierSignals:[]},
  {id:"age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:1,nUnique:5,numericSummary:{min:20,max:70},possibleIdentifierSignals:[]},
  {id:"arm",name:"arm",storageType:"string",inferredMeasurement:"binary",nValid:6,nMissing:0,nUnique:2,observedLevels:["usual","new"],possibleIdentifierSignals:[]}
 ]};
 const input={analysisPurpose:"model-nominal-outcome",
  primaryOutcome:{columnId:"outcome",measurementType:"nominal",measurementTypeConfirmed:true},
  measurementContext:{meaningfulCategoryOrder:false},
  design:{dependence:"independent-units",dependenceConfirmed:true},
  multinomial:{predictorColumnIds:["age","arm"],independentUnitsConfirmed:true,referenceLevel:"control",predictorLevelsText:"arm=usual>new"}};
 const synced=synchronizeContext(input,profile);
 assert.deepEqual(synced.multinomial.predictorMeasurementTypes,{age:"continuous",arm:"binary"});
 assert.deepEqual(synced.multinomial.predictorLevels,{arm:["usual","new"]});
 assert.equal(synced.multinomial.predictorLevelsConfirmed,true);
 assert.equal(synced.multinomial.referenceLevelConfirmed,true);
 assert.equal(synced.multinomial.hasCategoricalPredictors,true);
 assert.equal(synced.multinomial.hasMissingValues,true);
 assert.equal(synced.multinomial.missingHandling,undefined);
 const changed=synchronizeContext({...synced,multinomial:{...synced.multinomial,referenceLevel:"not-a-category"}},profile);
 assert.equal(changed.multinomial.referenceLevel,undefined);
 assert.equal(changed.multinomial.referenceLevelConfirmed,undefined);
 const noFactor=synchronizeContext({...input,multinomial:{predictorColumnIds:["age"],independentUnitsConfirmed:true}},profile);
 assert.equal(noFactor.multinomial.predictorLevelsConfirmed,true);
 assert.deepEqual(noFactor.multinomial.predictorLevels,{});
});


test("recommends multinomial regression only after nominal, reference, predictor, independence, and missingness gates",()=>{
 const nominalProfile={rowCount:6,columns:[
  {id:"outcome",name:"diagnosis",storageType:"string",inferredMeasurement:"nominal",nValid:6,nMissing:0,nUnique:3,observedLevels:["control","type A","type B"],possibleIdentifierSignals:[]},
  {id:"age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:6,nMissing:0,nUnique:6,numericSummary:{min:20,max:70},possibleIdentifierSignals:[]}
 ]};
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const methods=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json",import.meta.url),"utf8")).methods;
 const context={analysisPurpose:"model-nominal-outcome",
  primaryOutcome:{columnId:"outcome",measurementType:"nominal",measurementTypeConfirmed:true,categoryCount:3},
  measurementContext:{meaningfulCategoryOrder:false},
  design:{dependence:"independent-units",dependenceConfirmed:true},
  multinomial:{autoContextFor:"multinomial-logistic-regression",outcomeColumnId:"outcome",predictorColumnIds:["age"],
   independentUnitsConfirmed:true,referenceLevel:"control",predictorLevelsConfirmed:true,hasMissingValues:false,target:"adjusted-association"}};
 const synced=synchronizeContext(context,nominalProfile);
 assert.equal(synced.multinomial.referenceLevelConfirmed,true);
 assert.equal(synced.multinomial.missingHandling,"no-missing-values");
 assert.ok(buildRecommendations(methods,rules,synced).recommendations.some(item=>item.methodId==="multinomial-logistic-regression"));
 const missing={...synced,multinomial:{...synced.multinomial,hasMissingValues:true,missingHandling:"not-prespecified"}};
 assert.ok(!buildRecommendations(methods,rules,missing).recommendations.some(item=>item.methodId==="multinomial-logistic-regression"));
 const allowedMissing={...missing,multinomial:{...missing.multinomial,missingHandling:"exclude-complete-cases-prespecified"}};
 assert.ok(buildRecommendations(methods,rules,allowedMissing).recommendations.some(item=>item.methodId==="multinomial-logistic-regression"));
 const dependent={...synced,design:{dependence:"clustered",dependenceConfirmed:true}};
 assert.ok(!buildRecommendations(methods,rules,dependent).recommendations.some(item=>item.methodId==="multinomial-logistic-regression"));
 const noReference={...synced,multinomial:{...synced.multinomial,referenceLevel:undefined,referenceLevelConfirmed:false}};
 assert.ok(!buildRecommendations(methods,rules,noReference).recommendations.some(item=>item.methodId==="multinomial-logistic-regression"));
 assert.ok(buildRecommendations(methods,rules,noReference).abstentions.some(rule=>rule.id==="multinomial-reference-unconfirmed-abstain"));
 const ordered={...synced,measurementContext:{meaningfulCategoryOrder:true}};
 assert.ok(buildRecommendations(methods,rules,ordered).abstentions.some(rule=>rule.id==="multinomial-ordered-outcome-abstain"));
 const nonIndependent={...synced,multinomial:{...synced.multinomial,independentUnitsConfirmed:false}};
 assert.ok(buildRecommendations(methods,rules,nonIndependent).abstentions.some(rule=>rule.id==="multinomial-non-independent-abstain"));
 const invalidFactors={...synced,multinomial:{...synced.multinomial,hasCategoricalPredictors:true,predictorLevelsConfirmed:false}};
 assert.ok(buildRecommendations(methods,rules,invalidFactors).abstentions.some(rule=>rule.id==="multinomial-factor-levels-unconfirmed-abstain"));
 const binary={...synced,primaryOutcome:{...synced.primaryOutcome,categoryCount:2}};
 assert.ok(buildRecommendations(methods,rules,binary).abstentions.some(rule=>rule.id==="multinomial-too-few-categories-abstain"));
 const causal={...synced,multinomial:{...synced.multinomial,target:"causal-effect"}};
 assert.ok(buildRecommendations(methods,rules,causal).abstentions.some(rule=>rule.id==="multinomial-causal-target-abstain"));
});


test("discovers Cox-compatible time, event, and baseline predictor columns from the data profile",()=>{
 const survivalProfile={rowCount:12,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:12,nMissing:0,nUnique:12,numericSummary:{min:5,max:1022},possibleTimeSignals:["time-like-column-name"],observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:12,nMissing:0,nUnique:2,observedLevels:[1,2],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:12,nMissing:0,nUnique:12,numericSummary:{min:30,max:80},observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:sex",name:"sex",storageType:"number",inferredMeasurement:"binary",nValid:12,nMissing:0,nUnique:2,observedLevels:[1,2],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:ecog",name:"ecog",storageType:"number",inferredMeasurement:"ordinal",nValid:12,nMissing:0,nUnique:4,observedLevels:[0,1,2,3],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 assert.deepEqual(getCoxTimeCandidates(survivalProfile).map(x=>x.value),["column:time"]);
 assert.deepEqual(getCoxEventCandidates(survivalProfile).map(x=>x.value),["column:status","column:sex"]);
 assert.deepEqual(getCoxPredictorCandidates(survivalProfile,{coxph:{timeColumnId:"column:time",eventColumnId:"column:status"}}).map(x=>x.value),
  ["column:age","column:sex","column:ecog"]);
 assert.deepEqual(getCoxEventLevelCandidates(survivalProfile,{coxph:{eventColumnId:"column:status"}}).map(x=>x.value),["1","2"]);
 assert.ok(getAnalysisPurposeCandidates(survivalProfile).some(x=>x.value==="model-survival-outcome"));
});

test("discovers Kaplan-Meier time, event, and distinct grouping columns",()=>{
 const survivalProfile={rowCount:8,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:8,nMissing:0,nUnique:8,
   numericSummary:{min:0,max:21},nInfinite:0,possibleTimeSignals:["time-like-column-name"],possibleIdentifierSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,
   observedLevels:[1,2],categoryCounts:{"1":4,"2":4},possibleIdentifierSignals:[]},
  {id:"column:sex",name:"sex",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,
   observedLevels:[1,2],categoryCounts:{"1":4,"2":4},possibleIdentifierSignals:[]},
  {id:"column:subject_id",name:"subject_id",storageType:"string",inferredMeasurement:"identifier",nValid:8,nMissing:0,nUnique:8,
   observedLevels:["s1","s2","s3","s4","s5","s6","s7","s8"],possibleIdentifierSignals:["identifier-like-column-name"]}
 ]};
 assert.deepEqual(getKaplanMeierTimeCandidates(survivalProfile).map(x=>x.value),["column:time"]);
 assert.deepEqual(getKaplanMeierEventCandidates(survivalProfile).map(x=>x.value),["column:status","column:sex"]);
 assert.deepEqual(getKaplanMeierGroupCandidates(survivalProfile,{kaplanMeier:{timeColumnId:"column:time",eventColumnId:"column:status"}}).map(x=>x.value),["column:sex"]);
 assert.deepEqual(getKaplanMeierEventLevelCandidates(survivalProfile,{kaplanMeier:{eventColumnId:"column:status"}}).map(x=>x.value),["1","2"]);
 assert.ok(getAnalysisPurposeCandidates(survivalProfile).some(x=>x.value==="describe-survival-function"));
 assert.ok(getAnalysisPurposeCandidates(survivalProfile).some(x=>x.value==="compare-unadjusted-survival-curves"));
});
test("synchronizes Kaplan-Meier event coding, group levels, and selected-column missingness",()=>{
 const survivalProfile={rowCount:8,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:8,nMissing:0,nUnique:8,
   numericSummary:{min:0,max:21},nInfinite:0,possibleTimeSignals:["time-like-column-name"],possibleIdentifierSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,
   observedLevels:[1,2],categoryCounts:{"1":3,"2":5},possibleIdentifierSignals:[]},
  {id:"column:sex",name:"sex",storageType:"string",inferredMeasurement:"binary",nValid:7,nMissing:1,nUnique:2,
   observedLevels:["F","M"],categoryCounts:{'"F"':4,'"M"':3},possibleIdentifierSignals:[]}
 ]};
 const context={analysisPurpose:"compare-unadjusted-survival-curves",kaplanMeier:{
  timeColumnId:"column:time",eventColumnId:"column:status",groupColumnId:"column:sex",
  eventLevel:"2",censorLevel:"1",timeUnit:"days",timeOriginDescription:"Since enrollment",
  timeOriginConfirmed:true,eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,unsupportedDesignFeatures:["none"]
 }};
 const synced=synchronizeContext(context,survivalProfile);
 assert.equal(synced.kaplanMeier.eventCodingConfirmed,true);
 assert.equal(synced.kaplanMeier.eventCount,5);
 assert.deepEqual(synced.kaplanMeier.groupLevels,["F","M"]);
 assert.equal(synced.kaplanMeier.groupCount,2);
 assert.equal(synced.kaplanMeier.hasMissingValues,true);
 assert.equal(synced.kaplanMeier.missingHandling,undefined);
 assert.equal(synced.kaplanMeier.unsupportedDesignConfirmed,true);
 assert.equal(synced.kaplanMeier.independentUnitsConfirmed,true);
 assert.equal(synced.kaplanMeier.competingRisks,"none");
});
test("derives hard abstention flags from Kaplan-Meier unsupported design selections",()=>{
 const survivalProfile={rowCount:4,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:4,nMissing:0,nUnique:4,numericSummary:{min:0,max:3},nInfinite:0,possibleTimeSignals:["time-like-column-name"],possibleIdentifierSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:4,nMissing:0,nUnique:2,observedLevels:[0,1],categoryCounts:{"0":2,"1":2},possibleIdentifierSignals:[]}
 ]};
 const base={analysisPurpose:"describe-survival-function",kaplanMeier:{timeColumnId:"column:time",eventColumnId:"column:status",eventLevel:"1",censorLevel:"0"}};
 const unsupported=synchronizeContext({...base,kaplanMeier:{...base.kaplanMeier,unsupportedDesignFeatures:["competing-risks","clustered-repeated-subjects"]}},survivalProfile).kaplanMeier;
 assert.equal(unsupported.unsupportedDesignConfirmed,true);
 assert.equal(unsupported.competingRisks,"present");
 assert.equal(unsupported.independentUnitsConfirmed,false);
 const contradictory=synchronizeContext({...base,kaplanMeier:{...base.kaplanMeier,unsupportedDesignFeatures:["none","case-weights"]}},survivalProfile).kaplanMeier;
 assert.equal(contradictory.unsupportedDesignConfirmed,undefined);
 assert.ok(contradictory.unsupportedDesignError);
});
test("Kaplan-Meier time candidates allow zero but reject negative or infinite follow-up",()=>{
 const base={id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:3,nMissing:0,nUnique:3,
  numericSummary:{min:0,max:2},nInfinite:0,possibleTimeSignals:["time-like-column-name"],possibleIdentifierSignals:[]};
 assert.equal(getKaplanMeierTimeCandidates({columns:[base]}).length,1);
 assert.equal(getKaplanMeierTimeCandidates({columns:[{...base,numericSummary:{min:-1,max:2}}]}).length,0);
 assert.equal(getKaplanMeierTimeCandidates({columns:[{...base,nInfinite:1}]}).length,0);
});
test("accepts positive integer follow-up time when the column has a time-like signal",()=>{
 const profile={columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:0,nUnique:5,
   numericSummary:{min:1,max:5},possibleTimeSignals:["time-like-column-name"],possibleIdentifierSignals:[]},
  {id:"column:events",name:"events",storageType:"number",inferredMeasurement:"count",nValid:5,nMissing:0,nUnique:4,
   numericSummary:{min:0,max:4},possibleTimeSignals:[],possibleIdentifierSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:5,nMissing:0,nUnique:2,
   observedLevels:[0,1],possibleIdentifierSignals:[]},
  {id:"column:age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:5,nMissing:0,nUnique:5,
   possibleIdentifierSignals:[]}
 ]};
 assert.deepEqual(getCoxTimeCandidates(profile).map(option=>option.value),["column:time"]);
});

test("synchronizes Cox event coding, categorical references, and missingness",()=>{
 const survivalProfile={rowCount:8,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:8,nMissing:0,nUnique:8,numericSummary:{min:1,max:8},possibleTimeSignals:["time-like-column-name"],observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,observedLevels:[1,2],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:8,nMissing:0,nUnique:8,numericSummary:{min:20,max:70},observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:sex",name:"sex",storageType:"number",inferredMeasurement:"binary",nValid:8,nMissing:0,nUnique:2,observedLevels:[1,2],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 const context={analysisPurpose:"model-survival-outcome",coxph:{
  timeColumnId:"column:time",eventColumnId:"column:status",predictorColumnIds:["column:age","column:sex"],
  eventLevel:"2",censorLevel:"1",predictorLevelsText:"sex = 1 > 2",timeUnit:"days",timeOriginDescription:"Since enrollment",
  timeOriginConfirmed:true,eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,independentUnitsConfirmed:true,
  baselineCovariatesConfirmed:true,strataRequired:false,competingRisks:"none",target:"adjusted-association",ties:"efron"
 }};
 const synced=synchronizeContext(context,survivalProfile);
 assert.equal(synced.coxph.eventCodingConfirmed,true);
 assert.equal(synced.coxph.predictorLevelsConfirmed,true);
 assert.deepEqual(synced.coxph.predictorLevels,{sex:["1","2"]});
 assert.equal(synced.coxph.hasMissingValues,false);
 assert.equal(synced.coxph.missingHandling,"no-missing-values");
});


test("routes survival analysis to the Cox intake and resolves event levels from the selected status column",()=>{
 const questions=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/question-catalog.v0.json",import.meta.url),"utf8")).questions;
 const survivalProfile={rowCount:12,columns:[
  {id:"column:time",name:"time",storageType:"number",inferredMeasurement:"continuous",nValid:12,nMissing:0,nUnique:12,numericSummary:{min:5,max:1022},possibleTimeSignals:["time-like-column-name"],observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:status",name:"status",storageType:"number",inferredMeasurement:"binary",nValid:12,nMissing:0,nUnique:2,observedLevels:[1,2],possibleIdentifierSignals:[],distributionSignals:[]},
  {id:"column:age",name:"age",storageType:"number",inferredMeasurement:"continuous",nValid:12,nMissing:0,nUnique:12,numericSummary:{min:30,max:80},observedLevels:[],possibleIdentifierSignals:[],distributionSignals:[]}
 ]};
 const context={analysisPurpose:"model-survival-outcome",coxph:{eventColumnId:"column:status"}};
 const coding=resolveQuestion(questions.find(q=>q.id==="coxph-event-coding"),survivalProfile,context);
 assert.deepEqual(coding.fields.map(field=>field.options.map(option=>option.value)),[["1","2"],["1","2"]]);
 const next=getNextQuestion(questions,[],survivalProfile,context,["research-question"]);
 assert.equal(next.id,"coxph-time-event-setup");
});

test("Cox recommendation requires the complete right-censored design gate and abstains on unsupported assumptions",()=>{
 const rules=JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json",import.meta.url),"utf8")).rules;
 const context={analysisPurpose:"model-survival-outcome",coxph:{
  timeColumnId:"column:time",eventColumnId:"column:status",eventCodingConfirmed:true,predictorColumnIds:["column:age"],
  timeOriginConfirmed:true,eventDefinitionConfirmed:true,censoringMechanismConfirmed:true,independentUnitsConfirmed:true,
  baselineCovariatesConfirmed:true,strataRequired:false,competingRisks:"none",target:"adjusted-association",
  predictorLevelsConfirmed:true,missingHandling:"no-missing-values",ties:"efron"
 }};
 const matched=evaluateRules(rules,context).map(rule=>rule.id);
 assert.ok(matched.includes("coxph-right-censored-single-event"));
 assert.ok(!matched.some(id=>id.startsWith("coxph-")&&id!=="coxph-right-censored-single-event"));
 const stratified=evaluateRules(rules,{...context,coxph:{...context.coxph,strataRequired:true}}).map(rule=>rule.id);
 assert.ok(stratified.includes("coxph-stratified-baseline-hazards"));
 const competing=evaluateRules(rules,{...context,coxph:{...context.coxph,competingRisks:"present"}}).map(rule=>rule.id);
 assert.ok(competing.includes("coxph-competing-risks"));
 const causal=evaluateRules(rules,{...context,coxph:{...context.coxph,target:"causal-effect"}}).map(rule=>rule.id);
 assert.ok(causal.includes("coxph-causal-target"));
 const dependent=evaluateRules(rules,{...context,coxph:{...context.coxph,independentUnitsConfirmed:false}}).map(rule=>rule.id);
 assert.ok(dependent.includes("coxph-dependent-subjects"));
});

test("meta-analysis effect and standard-error column candidates are numeric, distinct, and exclude identifiers",()=>{
 const metaProfile={
  columns:[
   {id:"study",name:"study_id",storageType:"number",inferredMeasurement:"identifier",nValid:8,nUnique:8,possibleIdentifierSignals:["identifier-like-column-name"]},
   {id:"te",name:"effect",storageType:"number",inferredMeasurement:"continuous",nValid:8,nUnique:8,possibleIdentifierSignals:[]},
   {id:"se",name:"standard_error",storageType:"number",inferredMeasurement:"positive-continuous",nValid:8,nUnique:8,possibleIdentifierSignals:[]},
   {id:"label",name:"study_label",storageType:"string",inferredMeasurement:"nominal",nValid:8,nUnique:8,possibleIdentifierSignals:[]}
  ]
 };
 const effect=resolveOptionsSource("profile.metaAnalysisEffectCandidates",metaProfile,{roleBindings:{}});
 assert.deepEqual(effect.map(item=>item.value),["te","se"]);
 const se=resolveOptionsSource("profile.metaAnalysisSeCandidates",metaProfile,{roleBindings:{effectEstimateColumnId:"te"}});
 assert.deepEqual(se.map(item=>item.value),["se"]);
});
