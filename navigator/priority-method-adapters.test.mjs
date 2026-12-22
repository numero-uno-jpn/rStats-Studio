import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { executePriorityMethod, PRIORITY_METHOD_IDS, PRIORITY_METHOD_EXPORTS } from "./priority-method-adapters.js";

const modelBase = {
  data: { outcome: [1, 2, 3, 4], age: [20, 30, 40, 50], sex: ["F", "M", "F", "M"],
    subject: ["A", "A", "B", "B"], cluster: ["C1", "C1", "C2", "C2"] },
  columnAliases: ["outcome", "age", "sex", "subject", "cluster"],
  outcomeAlias: "outcome",
  formula: "outcome ~ age + sex",
  designConfirmed: true,
  independentUnitsConfirmed: true,
  predictorStrategyPrespecified: true,
  missingDataPolicyConfirmed: true,
  missingDataPolicy: "omit",
  diagnosticPlanConfirmed: true,
  outcomeScale: "continuous",
  estimand: "conditional-association",
};

const metaBase = {
  studyIds: ["S1", "S2", "S3"],
  studyIndependenceConfirmed: true,
  oneEffectPerStudyConfirmed: true,
  duplicateCohortReview: "no-overlap",
  missingDataPolicyConfirmed: true,
  missingDataPolicy: "no-missing-values",
  poolingModel: "random",
  methodTau: "REML",
  methodTauCi: "QP",
  methodRandomCi: "HK",
};


test("priority adapter IDs exactly match the intended catalog methods and remain non-runnable", () => {
  const catalog = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/method-knowledge.v0.json", import.meta.url), "utf8"));
  const rules = JSON.parse(readFileSync(new URL("../docs/statistical-method-navigator/decision-rules.v0.json", import.meta.url), "utf8"));
  const methods = new Map(catalog.methods.map(method => [method.id, method]));
  assert.equal(PRIORITY_METHOD_IDS.length, 14);
  for (const id of PRIORITY_METHOD_IDS) {
    assert.ok(methods.has(id), `catalog is missing adapter method ${id}`);
    assert.equal(methods.get(id).implementation.studioExecutionStatus, "not-integrated");
    assert.equal(methods.get(id).implementation.status, "needs-integration");
    const declaredExports = methods.get(id).implementation.export.split(/[\s/,]+/);
    assert.ok(PRIORITY_METHOD_EXPORTS[id].some(name => declaredExports.includes(name)),
      `catalog export contract does not match adapter for ${id}`);
    assert.ok(rules.rules.some(rule => rule.action === "prefer" && rule.methodIds?.includes(id)),
      `decision catalog has no preferred candidate route for ${id}`);
  }
});

test("linear regression delegates a safe formula and preserves the complete fit", () => {
  let call;
  const fit = { coefficients: [1, 2], rows: 30, warnings: [] };
  const result = executePriorityMethod("multiple-linear-regression", modelBase, {
    lm: (...args) => { call = args; return fit; },
  });
  assert.equal(call[0], "outcome ~ age + sex");
  assert.equal(result.fit, fit);
  assert.equal(result.apiFunction, "lm");
});




test("mixed-model summary must describe the same analyzed rows as its fit", () => {
  const inputs = {
    ...modelBase, estimand: "conditional-subject-specific",
    formula: "outcome ~ age + (1 | subject)",
    groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated observations within subject.",
  };
  assert.throws(() => executePriorityMethod("linear-mixed-effects-model", inputs, {
    lmer: () => ({ dataUsage: { unit: "row", nInput: 4, nUsed: 4 }, warnings: [], messages: [], singular: false }),
    lmerSummary: () => ({ dataUsage: { unit: "row", nInput: 4, nUsed: 3, dropped: [{ rows: [1] }] }, warnings: [] }),
  }), /summary does not match the fitted model's data usage/);
});


test("model result metadata rejects malformed diagnostics and mismatched omitted rows", () => {
  const malformedWarnings = executePriorityMethod.bind(null, "multiple-linear-regression", modelBase);
  assert.throws(() => malformedWarnings({ lm: () => ({ warnings: "convergence warning" }) }),
    /warnings/);
  assert.throws(() => malformedWarnings({ lm: () => ({ converged: "yes", warnings: [] }) }),
    /invalid convergence metadata/);
  assert.throws(() => executePriorityMethod("linear-mixed-effects-model", {
    ...modelBase, estimand: "conditional-subject-specific",
    formula: "outcome ~ age + (1 | subject)", groupingStructureConfirmed: true,
    groupingAlias: "subject", randomEffectsRationale: "Repeated observations within subject.",
  }, {
    lmer: () => ({ dataUsage: { unit: "row", nInput: 4, nUsed: 3, dropped: [{ rows: [0] }] }, warnings: [], messages: [], singular: false }),
    lmerSummary: () => ({ dataUsage: { unit: "row", nInput: 4, nUsed: 3, dropped: [{ rows: [1] }] } }),
  }), /summary does not match the fitted model's data usage/);
});

test("clean model fits still require explicit post-fit diagnostic review", () => {
  const result = executePriorityMethod("multiple-linear-regression", modelBase, {
    lm: () => ({ coefficients: [1, 2], warnings: [], messages: [] }),
  });
  assert.equal(result.calculationStatus, "calculated-needs-review");
  assert.equal(result.diagnostics.postFitReviewRequired, true);
  assert.equal(result.diagnostics.requiresReview, true);
  assert.deepEqual(result.diagnostics.automaticReviewReasons, []);
});

test("model results preserve data usage and require review for warnings or aliased terms", () => {
  const result = executePriorityMethod("multiple-linear-regression", modelBase, {
    lm: () => ({
      coefficients: [NaN, 1], coefNames: ["(Intercept)", "age"],
      warnings: ["rank-deficient model matrix"], messages: ["aliased coefficient"],
      rows: [0, 1, 2, 3],
      dataUsage: { unit: "row", nInput: 4, nUsed: 4, dropped: [] },
    }),
  });
  assert.equal(result.calculationStatus, "calculated-needs-review");
  assert.equal(result.diagnostics.requiresReview, true);
  assert.deepEqual(result.diagnostics.aliased, ["(Intercept)"]);
  assert.equal(result.dataUsage.nUsed, 4);
  assert.match(result.messages[0], /aliased/);
});

test("model adapters reject mismatched or mixed-type DataFrame columns", () => {
  const api = { lm: () => ({ rows: 2 }) };
  assert.throws(() => executePriorityMethod("multiple-linear-regression", {
    ...modelBase, data: { outcome: [1, 2], age: [20], sex: ["F", "M"], subject: ["A", "B"], cluster: ["C1", "C2"] },
  }, api), /same row count/);
  assert.throws(() => executePriorityMethod("multiple-linear-regression", {
    ...modelBase, data: { ...modelBase.data, age: [20, "30", 40, 50] },
  }, api), /mixes storage types/);
});

test("model adapters enforce finite continuous outcomes and non-negative integer Poisson counts", () => {
  let called = false;
  assert.throws(() => executePriorityMethod("multiple-linear-regression", {
    ...modelBase, data: { ...modelBase.data, outcome: ["1", "2", "3", "4"] },
  }, { lm: () => { called = true; return {}; } }), /finite numeric values/);
  assert.throws(() => executePriorityMethod("multiple-linear-regression", {
    ...modelBase, data: { ...modelBase.data, age: [20, 30, Infinity, 50] },
  }, { lm: () => { called = true; return {}; } }), /non-finite value/);
  const poisson = {
    ...modelBase, outcomeScale: "count", estimand: "conditional-subject-specific",
    family: "poisson", groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated count observations within subject.",
    formula: "outcome ~ age + (1 | subject)", exposureHandling: "equal-exposure",
  };
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...poisson, data: { ...modelBase.data, outcome: [0, 1.5, 2, 3] },
  }, { glmer: () => { called = true; return {}; } }), /non-negative integers/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...poisson, data: { ...modelBase.data, outcome: [0, -1, 2, 3] },
  }, { glmer: () => { called = true; return {}; } }), /non-negative integers/);
  assert.equal(called, false);
});

test("formula aliases reject raw user column labels before calling rStats.js", () => {
  let called = false;
  assert.throws(() => executePriorityMethod("multiple-linear-regression", {
    ...modelBase, columnAliases: ["outcome", "age"], formula: "outcome ~ blood pressure",
  }, { lm: () => { called = true; return {}; } }), /unsupported syntax|not a confirmed generated column alias|DataFrame columns/);
  assert.equal(called, false);
});

test("logistic regression requires an explicit observed event level and sets response order", () => {
  let call;
  const inputs = {
    ...modelBase, data: { ...modelBase.data, outcome: ["No", "Yes", "No", "Yes"] },
    outcomeScale: "binary", outcomeLevels: ["No", "Yes"], eventLevel: "Yes",
    samplingDesign: "cohort", separationReviewConfirmed: true, sparseDataReviewConfirmed: true,
    eventInformationReviewed: true, options: { maxit: 50 },
  };
  executePriorityMethod("binary-logistic-regression", inputs, {
    glm: (...args) => { call = args; return { rows: 20, warnings: [], converged: true }; },
    glmSummary: () => ({ warnings: [], messages: [] }),
  });
  assert.deepEqual(call[2], { maxit: 50, naAction: "omit", family: "binomial", levels: { outcome: ["No", "Yes"] } });
  assert.throws(() => executePriorityMethod("binary-logistic-regression", {
    ...inputs, eventLevel: undefined,
  }, { glm: () => ({}) }), /explicitly selected event level/);
});


test("case-control logistic output is explicitly limited to odds-ratio interpretation", () => {
  const inputs = {
    ...modelBase, data: { ...modelBase.data, outcome: [0, 1, 0, 1] },
    outcomeScale: "binary", outcomeLevels: [0, 1], eventLevel: 1,
    samplingDesign: "case-control", separationReviewConfirmed: true,
    sparseDataReviewConfirmed: true, eventInformationReviewed: true,
    interpretRisk: false,
  };
  const result = executePriorityMethod("binary-logistic-regression", inputs, {
    glm: () => ({ family: "binomial", warnings: [], converged: true }),
    glmSummary: () => ({ warnings: [], messages: [] }),
  });
  assert.match(result.interpretationWarning, /odds ratios.*does not directly identify population risks/);
  assert.throws(() => executePriorityMethod("binary-logistic-regression", {
    ...inputs, interpretRisk: true,
  }, { glm: () => ({}) }), /does not directly estimate population risks/);
});

test("mixed models require justified grouping and conditional estimands", () => {
  let called = false;
  const inputs = {
    ...modelBase, estimand: "conditional-subject-specific",
    groupingStructureConfirmed: true, groupingAlias: "subject", randomEffectsRationale: "Repeated measures within subject.",
    formula: "outcome~age+(1|subject)",
  };
  const result = executePriorityMethod("linear-mixed-effects-model", inputs, {
    lmer: () => { called = true; return { rows: 40, warnings: [], messages: [], singular: false }; },
    lmerSummary: () => ({ warnings: [], messages: [] }),
  });
  assert.equal(called, true);
  assert.equal(result.apiFunction, "lmer");
  assert.equal(result.diagnostics.convergenceStatusAvailable, false);
  assert.ok(result.diagnostics.automaticReviewReasons.includes(
    "optimizer-convergence-status-not-exposed-by-rstats-1.47.0"));
  assert.throws(() => executePriorityMethod("linear-mixed-effects-model", {
    ...inputs, randomEffectsRationale: "",
  }, { lmer: () => ({}) }), /justified, confirmed grouping/);
});


test("Poisson GLMM requires an explicit exposure policy and validated offset", () => {
  const inputs = {
    ...modelBase, outcomeAlias: "outcome", outcomeScale: "count",
    estimand: "conditional-subject-specific", family: "poisson",
    groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated event counts within subject.",
    formula: "outcome ~ age + (1 | subject)",
    exposureHandling: "validated-offset", offsetScale: "log-exposure",
    options: { offset: [0, 0.1, 0.2, 0.3] },
  };
  const result = executePriorityMethod("generalized-linear-mixed-model", inputs, {
    glmer: (_formula, _data, options) => ({ family: options.family, warnings: [], messages: [], singular: false }),
    glmerSummary: () => ({ warnings: [], messages: [] }),
  });
  assert.equal(result.fit.family, "poisson");
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs, offsetScale: "raw-exposure",
  }, { glmer: () => ({}) }), /explicitly confirmed as log-exposure/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs, exposureHandling: "not-confirmed",
  }, { glmer: () => ({}) }), /validated exposure offset or explicit equal-exposure/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs, exposureHandling: "equal-exposure",
  }, { glmer: () => ({}) }), /cannot be combined with an offset/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs, options: {},
  }, { glmer: () => ({}) }), /exposure offset must be supplied/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs,
    data: { ...inputs.data, exposureLabel: ["low", "high", "low", "high"] },
    columnAliases: [...inputs.columnAliases, "exposureLabel"],
    options: { offset: "exposureLabel" },
  }, { glmer: () => ({}) }), /offset column must contain finite numeric values/);
});

test("GEE requires population-average target, cluster IDs, and explicit AR(1) order", () => {
  let call;
  const inputs = {
    ...modelBase, estimand: "population-average", family: "gaussian",
    clusterIndependenceConfirmed: true, smallClusterReviewConfirmed: true,
    workingCorrelation: "ar1", clusterIds: ["A", "A", "B", "B"],
    withinClusterOrderConfirmed: true, waves: [1, 2, 1, 2],
  };
  executePriorityMethod("generalized-estimating-equations", inputs, {
    geeglm: (...args) => { call = args; return { rows: 4, warnings: [], converged: true }; },
    geeSummary: () => ({ warnings: [], messages: [] }),
  });
  assert.equal(call[2].id, inputs.clusterIds);
  assert.equal(call[2].corstr, "ar1");
  assert.equal(call[2]["std.err"], "san.se");
  assert.throws(() => executePriorityMethod("generalized-estimating-equations", {
    ...inputs, withinClusterOrderConfirmed: false,
  }, { geeglm: () => ({}) }), /within-cluster waves and confirmed ordering|within-cluster ordering/);
  assert.throws(() => executePriorityMethod("generalized-estimating-equations", {
    ...inputs, waves: [1, 1, 1, 2],
  }, { geeglm: () => ({}) }), /unique within-cluster wave values/);
  assert.throws(() => executePriorityMethod("generalized-estimating-equations", {
    ...inputs, waves: "sex",
  }, { geeglm: () => ({}) }), /finite numeric values/);
});

test("generic effect-size meta-analysis validates study identity and delegates pooling", () => {
  let call;
  const inputs = {
    ...metaBase, TE: [0.1, 0.2, 0.3], seTE: [0.05, 0.06, 0.07],
    effectScaleConfirmed: true, effectMeasure: "logOR",
  };
  const pooled = { k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } };
  const result = executePriorityMethod("generic-effect-size-meta-analysis", inputs, {
    metagen: (...args) => { call = args; return pooled; },
  });
  assert.deepEqual(call[0], inputs.TE);
  assert.equal(call[2].sm, "logOR");
  assert.equal(result.result, pooled);
  assert.equal(result.interpretationReviewRequired, true);
  assert.ok(result.reviewItems.includes("heterogeneity"));
  assert.throws(() => executePriorityMethod("generic-effect-size-meta-analysis", {
    ...inputs, studyIds: ["S1", "S1", "S3"],
  }, { metagen: () => pooled }), /distinct study identifier/);
});




test("common-effect selection still fixes the random-effects estimator returned by rStats.js", () => {
  let call;
  const inputs = {
    ...metaBase, poolingModel: "common", TE: [0.1, 0.2, 0.3], seTE: [0.1, 0.1, 0.1],
    effectScaleConfirmed: true, effectMeasure: "OR",
  };
  const result = executePriorityMethod("generic-effect-size-meta-analysis", inputs, {
    metagen: (...args) => {
      call = args;
      return { k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } };
    },
  });
  assert.equal(call[2].methodTau, "REML");
  assert.equal(call[2].methodTauCi, "QP");
  assert.equal(call[2].methodRandomCi, "HK");
  assert.equal(call[2].level, 0.95);
  assert.equal(call[2].levelMa, 0.95);
  assert.equal(call[2].levelPredict, 0.95);
  assert.equal(result.poolingModel, "common");
});

test("meta-analysis rejects study labels that do not align with input arrays", () => {
  assert.throws(() => executePriorityMethod("generic-effect-size-meta-analysis", {
    ...metaBase, studyIds: ["S1", "S2"], TE: [0.1, 0.2, 0.3], seTE: [0.1, 0.1, 0.1],
    effectScaleConfirmed: true, effectMeasure: "OR",
  }, { metagen: () => ({}) }), /Study identifiers must align one-to-one/);
});

test("meta-analysis requires prespecified missing handling and maps omitted study IDs", () => {
  const inputs = {
    ...metaBase, TE: [0.1, NaN, 0.3], seTE: [0.1, 0.2, 0.1],
    effectScaleConfirmed: true, effectMeasure: "OR",
    missingDataPolicy: "omit-incomplete-studies-prespecified",
  };
  let call;
  const result = executePriorityMethod("generic-effect-size-meta-analysis", inputs, {
    metagen: (...args) => {
      call = args;
      return {
        k: 2, studlab: ["S1", "S3"], warnings: [],
        dataUsage: { unit: "study", nInput: 3, nUsed: 2,
          dropped: [{ reason: "missing", rows: [1], count: 1 }] },
      };
    },
  });
  assert.ok(Number.isNaN(call[0][1]));
  assert.deepEqual(result.includedStudyIds, ["S1", "S3"]);
  assert.deepEqual(result.omittedStudyIds, ["S2"]);
  assert.throws(() => executePriorityMethod("generic-effect-size-meta-analysis", {
    ...inputs, missingDataPolicy: "no-missing-values",
  }, { metagen: () => ({}) }), /omitted only under a prespecified policy/);
});

test("continuous meta-analysis permits prespecified NaN rows and maps omitted studies", () => {
  const inputs = {
    ...metaBase, missingDataPolicy: "omit-incomplete-studies-prespecified",
    n1: [20, NaN, 24], m1: [4, 5, 6], sd1: [1, 1.1, 1.2],
    n2: [20, 22, 24], m2: [3, 4, 5], sd2: [1, 1.1, 1.2],
    effectMeasure: "MD",
  };
  const pooled = { k: 2, warnings: [],
    dataUsage: { unit: "study", nInput: 3, nUsed: 2, dropped: [{ rows: [1] }] } };
  const result = executePriorityMethod("continuous-outcome-meta-analysis", inputs, {
    metacont: () => pooled,
  });
  assert.deepEqual(result.includedStudyIds, ["S1", "S3"]);
  assert.deepEqual(result.omittedStudyIds, ["S2"]);
});

test("continuous and binary meta-analysis reject invalid study summaries", () => {
  const continuous = {
    ...metaBase, n1: [10, 12, 14], m1: [2, 3, 4], sd1: [1, 1, 1],
    n2: [10, 12, 14], m2: [1, 2, 3], sd2: [1, 1, 1], effectMeasure: "MD",
  };
  let continuousCalled = false;
  executePriorityMethod("continuous-outcome-meta-analysis", continuous, {
    metacont: () => { continuousCalled = true; return { k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } }; },
  });
  assert.equal(continuousCalled, true);

  const binary = {
    ...metaBase, e1: [2, 3, 4], n1: [10, 10, 10], e2: [1, 2, 3], n2: [10, 10, 10],
    effectMeasure: "RR", poolingMethod: "MH",
  };
  let binaryCall;
  executePriorityMethod("binary-outcome-meta-analysis", binary, {
    metabin: (...args) => { binaryCall = args; return {
      k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] },
    }; },
  });
  assert.equal(binaryCall[4].incr, 0.5);
  assert.equal(binaryCall[4].methodIncr, "only0");
  assert.equal(binaryCall[4].allstudies, false);
  assert.throws(() => executePriorityMethod("binary-outcome-meta-analysis", {
    ...binary, effectMeasure: "RR", poolingMethod: "Peto",
  }, { metabin: () => ({}) }), /Peto is OR only|compatible, explicit/);
});


test("single-proportion GLMM adapter omits unsupported tau-estimator options", () => {
  let call;
  const inputs = {
    ...metaBase, event: [2, 3, 4], n: [10, 12, 14], model: "glmm",
    options: { methodTau: "DL", methodTauCi: "J" },
  };
  executePriorityMethod("single-proportion-meta-analysis", inputs, {
    metapropGlmm: (...args) => { call = args; return { k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } }; },
  });
  assert.equal(Object.hasOwn(call[2], "methodTau"), false);
  assert.equal(Object.hasOwn(call[2], "methodTauCi"), false);
  assert.deepEqual(call[2].studlab, metaBase.studyIds);
});

test("single-proportion, correlation, and incidence meta-analysis validate denominators", () => {
  const prop = { ...metaBase, event: [2, 3, 4], n: [10, 12, 14] };
  assert.equal(executePriorityMethod("single-proportion-meta-analysis", prop, {
    metaprop: () => ({ k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } }),
  }).apiFunction, "metaprop");
  assert.throws(() => executePriorityMethod("single-proportion-meta-analysis", {
    ...prop, event: [12, 3, 4],
  }, { metaprop: () => ({}) }), /counts must satisfy/);

  const corr = { ...metaBase, cor: [0.2, 0.3, 0.4], n: [20, 25, 30],
    correlationTypeConfirmed: true, adjustmentStatusConfirmed: true };
  assert.equal(executePriorityMethod("correlation-meta-analysis", corr, {
    metacor: () => ({ k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } }),
  }).apiFunction, "metacor");

  const rate = { ...metaBase, rateType: "single", event: [1, 2, 3], time: [10, 12, 14] };
  assert.equal(executePriorityMethod("incidence-rate-meta-analysis", rate, {
    metarate: () => ({ k: 3, warnings: [], dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } }),
  }).apiFunction, "metarate");
});


test("binary logistic regression rejects duplicate, unobserved, or non-binary declared levels", () => {
  const base = {
    ...modelBase, outcomeAlias: "outcome", formula: "outcome ~ age",
    outcomeScale: "binary", estimand: "conditional-association",
    outcomeLevels: [0, 1], eventLevel: 1, samplingDesign: "cohort",
    separationReviewConfirmed: true, sparseDataReviewConfirmed: true,
    eventInformationReviewed: true,
  };
  const api = { glm: () => ({ coefficients: [0], warnings: [], converged: true }) };
  assert.throws(() => executePriorityMethod("binary-logistic-regression", {
    ...base, outcomeLevels: [0, 0],
  }, api), /exactly two distinct observed outcome levels/);
  assert.throws(() => executePriorityMethod("binary-logistic-regression", {
    ...base, outcomeLevels: [0, 2],
  }, api), /exactly two distinct observed outcome levels/);
  assert.throws(() => executePriorityMethod("binary-logistic-regression", {
    ...base, data: { ...base.data, outcome: [0, 0, 0, 0] },
  }, api), /exactly two distinct observed outcome levels/);
});

test("binomial GLMM sets the explicit event level and requires a random-effects term", () => {
  let call;
  const inputs = {
    ...modelBase, data: { ...modelBase.data, outcome: ["0", "1", "0", "1"] },
    estimand: "conditional-subject-specific", outcomeScale: "binary",
    family: "binomial", outcomeLevels: ["0", "1"], eventLevel: "1",
    groupingStructureConfirmed: true, groupingAlias: "cluster", randomEffectsRationale: "Patients nested in clinics.",
    formula: "outcome ~ age + (1 | cluster)",
  };
  executePriorityMethod("generalized-linear-mixed-model", inputs, {
    glmer: (...args) => { call = args; return { rows: 50, warnings: [], messages: [], singular: false }; },
    glmerSummary: () => ({ warnings: [], messages: [] }),
  });
  assert.equal(call[2].family, "binomial");
  assert.deepEqual(call[2].levels, { outcome: ["0", "1"] });
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs, formula: "outcome ~ age",
  }, { glmer: () => ({}) }), /GLMM requires.*grouping/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...inputs,
    data: { ...inputs.data, clusterExtra: ["X1", "X1", "X2", "X2"] },
    columnAliases: [...inputs.columnAliases, "clusterExtra"],
    formula: "outcome ~ age + (1 | clusterExtra)",
  }, { glmer: () => ({}) }), /GLMM requires.*grouping/);
});

test("binomial GLMM rejects declared levels that do not match two observed outcome levels", () => {
  const base = {
    ...modelBase, data: { ...modelBase.data, outcome: [0, 1, 0, 1] },
    outcomeAlias: "outcome", formula: "outcome ~ age + (1 | cluster)",
    outcomeScale: "binary", estimand: "conditional-subject-specific", family: "binomial",
    outcomeLevels: [0, 1], eventLevel: 1,
    groupingStructureConfirmed: true, groupingAlias: "cluster",
    randomEffectsRationale: "Repeated observations within cluster.",
  };
  const api = { glmer: () => ({ warnings: [], messages: [], singular: false }) };
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...base, outcomeLevels: [0, 0],
  }, api), /exactly two distinct observed outcome levels/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...base, outcomeLevels: [0, 2],
  }, api), /exactly two distinct observed outcome levels/);
  assert.throws(() => executePriorityMethod("generalized-linear-mixed-model", {
    ...base, data: { ...base.data, outcome: [1, 1, 1, 1] },
  }, api), /exactly two distinct observed outcome levels/);
});

test("two-group incidence meta-analysis dispatches to metainc with aligned positive person-time", () => {
  let call;
  const inputs = {
    ...metaBase, rateType: "two-group", e1: [1, 2, 3], t1: [10, 20, 30],
    e2: [2, 3, 4], t2: [12, 22, 32], effectMeasure: "IRR",
  };
  const result = executePriorityMethod("incidence-rate-meta-analysis", inputs, {
    metainc: (...args) => { call = args; return { k: 3, warnings: [],
      dataUsage: { unit: "study", nInput: 3, nUsed: 3, dropped: [] } }; },
  });
  assert.equal(result.apiFunction, "metainc");
  assert.equal(call[4].sm, "IRR");
  assert.throws(() => executePriorityMethod("incidence-rate-meta-analysis", {
    ...inputs, t1: [10, 0, 30],
  }, { metainc: () => ({}) }), /person-times must be strictly positive/);
});

test("meta-analysis rejects incomplete, duplicate, and spurious study omission maps", () => {
  const inputs = {
    ...metaBase, TE: [0.1, 0.2, 0.3], seTE: [0.1, 0.1, 0.1],
    effectScaleConfirmed: true, effectMeasure: "OR",
  };
  const result = usage => executePriorityMethod("generic-effect-size-meta-analysis", inputs, {
    metagen: () => ({ k: usage.nUsed, warnings: [], dataUsage: usage }),
  });
  assert.throws(() => result({ unit: "study", nInput: 3, nUsed: 2, dropped: [] }),
    /incomplete or inconsistent study omission map/);
  assert.throws(() => result({ unit: "study", nInput: 3, nUsed: 2, dropped: [{ rows: [1, 1] }] }),
    /incomplete or inconsistent study omission map/);
  assert.throws(() => result({ unit: "study", nInput: 3, nUsed: 3, dropped: [{ rows: [1] }] }),
    /incomplete or inconsistent study omission map/);
});

test("Harbord and Peters abstain when primary meta-analysis omitted studies", () => {
  const studyIds = Array.from({ length: 12 }, (_, i) => `S${i + 1}`);
  const counts = {
    e1: Array(12).fill(1), n1: Array(12).fill(20),
    e2: Array(12).fill(2), n2: Array(12).fill(20),
  };
  const metaResult = {
    k: 11, studlab: studyIds, sm: "OR",
    dataUsage: { unit: "study", nInput: 12, nUsed: 11, dropped: [{ rows: [3] }] },
  };
  assert.throws(() => executePriorityMethod("funnel-asymmetry-diagnostic", {
    metaResult, method: "Harbord", lowPowerAcknowledged: true,
    binaryCountsConfirmed: true, counts, countsStudyIds: studyIds,
  }, { metabias: () => ({}) }), /omissions must be resolved first/);
});

test("meta-regression enforces the exact primary-analysis included-study identities", () => {
  const metaResult = {
    k: 3, studlab: ["S1", "S2", "S3", "S4"],
    dataUsage: { unit: "study", nInput: 4, nUsed: 3, dropped: [{ rows: [1] }] },
  };
  const base = {
    metaResult, moderators: [[0.1], [NaN], [0.3], [0.4]],
    moderatorStudyIds: ["S1", "S2", "S3", "S4"],
    prespecifiedModeratorsConfirmed: true, ecologicalLimitAcknowledged: true,
  };
  assert.throws(() => executePriorityMethod("meta-regression-study-level-moderators", {
    ...base, metaIncludedStudyIds: ["S1", "S2", "S4"],
  }, { metareg: () => ({}) }), /exactly match the primary meta-analysis omission map/);
  const valid = executePriorityMethod("meta-regression-study-level-moderators", {
    ...base, metaIncludedStudyIds: ["S1", "S3", "S4"],
  }, { metareg: () => ({}) });
  assert.equal(valid.apiFunction, "metareg");
});

test("secondary meta-analysis procedures are guarded and carry interpretation limits", () => {
  const metaResult = {
    k: 12, studlab: Array.from({ length: 12 }, (_, i) => `S${i + 1}`), warnings: [],
    TE: Array.from({ length: 12 }, (_, i) => 0.1 + i * 0.02),
    seTE: Array.from({ length: 12 }, (_, i) => 0.05 + i * 0.01),
    dataUsage: { unit: "study", nInput: 12, nUsed: 12, dropped: [] },
  };
  const regression = executePriorityMethod("meta-regression-study-level-moderators", {
    metaResult, moderators: Array.from({ length: 12 }, (_, i) => [i]),
    moderatorStudyIds: Array.from({ length: 12 }, (_, i) => `S${i + 1}`),
    prespecifiedModeratorsConfirmed: true, ecologicalLimitAcknowledged: true,
  }, { metareg: () => ({ warnings: [] }) });
  assert.match(regression.interpretationWarning, /ecological/);
  assert.equal(regression.interpretationReviewRequired, true);

  const funnel = executePriorityMethod("funnel-asymmetry-diagnostic", {
    metaResult, lowPowerAcknowledged: true, method: "Egger",
  }, { metabias: () => ({ warnings: [] }) });
  assert.match(funnel.interpretationWarning, /does not establish absence/);
  assert.equal(funnel.interpretationReviewRequired, true);

  const trim = executePriorityMethod("trim-and-fill-sensitivity-analysis", {
    metaResult, sensitivityAnalysisOnly: true,
  }, { trimfill: () => ({ warnings: [] }) });
  assert.match(trim.interpretationWarning, /sensitivity analysis/);
  assert.equal(trim.interpretationReviewRequired, true);
  assert.throws(() => executePriorityMethod("trim-and-fill-sensitivity-analysis", {
    metaResult, sensitivityAnalysisOnly: true,
  }, { trimfill: () => ({ warnings: "not-an-array" }) }), /invalid warnings metadata/);
  assert.throws(() => executePriorityMethod("trim-and-fill-sensitivity-analysis", {
    metaResult: { ...metaResult, seTE: Array(12).fill(0.1) }, sensitivityAnalysisOnly: true,
  }, { trimfill: () => { throw new Error("must not execute"); } }), /requires variation in the included studies' standard errors/);
});
