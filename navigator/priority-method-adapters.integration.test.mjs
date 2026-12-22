import test from "node:test";
import assert from "node:assert/strict";
import * as rstatsTests from "@numero-uno-jpn/rstats/tests";
import * as rstatsMixed from "@numero-uno-jpn/rstats/mixed";
import * as rstatsRegression from "@numero-uno-jpn/rstats/regression";
import { executePriorityMethod } from "./priority-method-adapters.js";

const modelConfirmations = {
  designConfirmed: true,
  independentUnitsConfirmed: true,
  predictorStrategyPrespecified: true,
  missingDataPolicyConfirmed: true,
  missingDataPolicy: "omit",
  diagnosticPlanConfirmed: true,
};


test("linear regression matches an exact independent closed-form fixture", () => {
  const fit = executePriorityMethod("multiple-linear-regression", {
    ...modelConfirmations,
    data: { y: [5, 8, 11, 14, 17], x: [1, 2, 3, 4, 5] },
    columnAliases: ["y", "x"], outcomeAlias: "y",
    formula: "y ~ x", outcomeScale: "continuous", estimand: "conditional-association",
  }, rstatsTests).fit;
  assert.ok(Math.abs(fit.coefficients[0] - 2) < 1e-10);
  assert.ok(Math.abs(fit.coefficients[1] - 3) < 1e-10);
  assert.ok(Math.abs(fit.rSquared - 1) < 1e-12);
});


test("balanced intercept-only logistic regression matches the exact zero-log-odds oracle", () => {
  const result = executePriorityMethod("binary-logistic-regression", {
    ...modelConfirmations,
    data: { outcome: [0, 1, 0, 1, 1, 0, 1, 0, 1, 0] },
    columnAliases: ["outcome"], outcomeAlias: "outcome",
    formula: "outcome ~ 1", outcomeScale: "binary",
    estimand: "conditional-association", outcomeLevels: [0, 1], eventLevel: 1,
    samplingDesign: "cohort", separationReviewConfirmed: true,
    sparseDataReviewConfirmed: true, eventInformationReviewed: true,
  }, rstatsTests);
  assert.ok(Math.abs(result.fit.coefficients[0]) < 1e-10);
  assert.ok(Math.abs(result.summary.pValue[0] - 1) < 1e-10);
});

test("priority regression and clustered adapters call the actual rStats.js 1.47.0 public exports", () => {
  const aliases = ["y", "x", "subject", "cluster"];
  const data = {
    y: [3.9, 7.2, 9.9, 4.9, 8.2, 10.9, 5.9, 9.2, 11.9, 6.9, 10.2, 12.9],
    x: [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3],
    subject: ["A", "A", "A", "B", "B", "B", "C", "C", "C", "D", "D", "D"],
    cluster: ["A", "A", "A", "B", "B", "B", "C", "C", "C", "D", "D", "D"],
  };
  const linear = executePriorityMethod("multiple-linear-regression", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "y",
    formula: "y ~ x", outcomeScale: "continuous", estimand: "conditional-association",
  }, rstatsTests);
  assert.equal(linear.apiFunction, "lm");
  assert.equal(typeof linear.fit.rSquared, "number");

  const binaryData = {
    ...data,
    y: [0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
  };
  const logistic = executePriorityMethod("binary-logistic-regression", {
    ...modelConfirmations, data: binaryData, columnAliases: aliases, outcomeAlias: "y",
    formula: "y ~ x", outcomeScale: "binary", estimand: "conditional-association",
    outcomeLevels: [0, 1], eventLevel: 1, samplingDesign: "cohort",
    separationReviewConfirmed: true, sparseDataReviewConfirmed: true, eventInformationReviewed: true,
  }, rstatsTests);
  assert.equal(logistic.apiFunction, "glm");
  assert.equal(logistic.fit.family, "binomial");
  assert.equal(logistic.summaryFunction, "glmSummary");
  assert.ok(Array.isArray(logistic.summary.pValue));

  const gee = executePriorityMethod("generalized-estimating-equations", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "y",
    formula: "y ~ x", outcomeScale: "continuous", estimand: "population-average", family: "gaussian",
    clusterIndependenceConfirmed: true, smallClusterReviewConfirmed: true,
    workingCorrelation: "exchangeable", clusterIds: data.cluster,
  }, rstatsRegression);
  assert.equal(gee.apiFunction, "geeglm");
  assert.equal(gee.fit.family, "gaussian");
  assert.equal(gee.summaryFunction, "geeSummary");
  assert.ok(gee.summary.columns.includes("Pr(>|W|)"));
  assert.ok(Array.isArray(gee.summary.values));
  assert.ok(Math.abs(gee.fit.coefficients[1] - 3) < 1e-6);
  assert.equal(gee.diagnostics.independentClusterCount, 4);
  assert.equal(gee.diagnostics.smallClusterInferenceCaution, true);
  assert.ok(gee.diagnostics.automaticReviewReasons.includes("small-cluster-inference-review"));

  const ar1 = executePriorityMethod("generalized-estimating-equations", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "y",
    formula: "y ~ x", outcomeScale: "continuous", estimand: "population-average", family: "gaussian",
    clusterIndependenceConfirmed: true, smallClusterReviewConfirmed: true,
    workingCorrelation: "ar1", clusterIds: data.cluster,
    withinClusterOrderConfirmed: true, waves: [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3],
  }, rstatsRegression);
  assert.equal(ar1.apiFunction, "geeglm");
  assert.equal(ar1.fit.corstr, "ar1");
  assert.ok(Math.abs(ar1.fit.coefficients[1] - 3) < 1e-6);
});


test("priority LMM and binomial GLMM adapters call the actual mixed-model exports", () => {
  const subject = [], x = [], y = [], binary = [];
  const offsets = [-0.9, -0.5, -0.2, 0.1, 0.35, 0.6, 0.85, 1.1, -0.7, 0.25, 0.5, -0.1];
  for (let s = 0; s < offsets.length; s++) {
    for (let j = 0; j < 5; j++) {
      subject.push(`S${s + 1}`);
      x.push(j);
      y.push(3 + 0.35 * j + offsets[s] + [-0.04, 0.02, 0.04, 0.02, -0.04][j]);
      binary.push(((s * 7 + j * 3 + (j > 2 ? 2 : 0)) % 7) < 3 ? 1 : 0);
    }
  }
  const counts = [];
  for (let s = 0; s < offsets.length; s++) {
    for (let j = 0; j < 5; j++) counts.push(Math.max(0, j + (s % 3) + (j % 2)));
  }
  const data = { y, binary, counts, x, subject };
  const aliases = ["y", "binary", "counts", "x", "subject"];
  const lmm = executePriorityMethod("linear-mixed-effects-model", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "y",
    formula: "y ~ x + (1 | subject)", outcomeScale: "continuous",
    estimand: "conditional-subject-specific", groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated observations within participant.",
  }, rstatsMixed);
  assert.equal(lmm.apiFunction, "lmer");
  assert.ok(lmm.fit.varCorr);
  assert.equal(lmm.summaryFunction, "lmerSummary");
  assert.ok(Array.isArray(lmm.summary.pValue));
  assert.ok(Math.abs(lmm.fit.coefTable.estimate[1] - 0.35) < 1e-6);

  const glmm = executePriorityMethod("generalized-linear-mixed-model", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "binary",
    formula: "binary ~ x + (1 | subject)", outcomeScale: "binary",
    estimand: "conditional-subject-specific", family: "binomial",
    outcomeLevels: [0, 1], eventLevel: 1,
    groupingStructureConfirmed: true, groupingAlias: "subject", randomEffectsRationale: "Repeated binary observations within participant.",
  }, rstatsMixed);
  assert.equal(glmm.apiFunction, "glmer");
  assert.equal(glmm.fit.family, "binomial");
  assert.equal(glmm.summaryFunction, "glmerSummary");
  assert.equal(glmm.diagnostics.independentClusterCount, offsets.length);
  assert.equal(glmm.diagnostics.smallClusterInferenceCaution, true);
  assert.ok(Array.isArray(glmm.summary.pValue));

  const poisson = executePriorityMethod("generalized-linear-mixed-model", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "counts",
    formula: "counts ~ x + (1 | subject)", outcomeScale: "count",
    estimand: "conditional-subject-specific", family: "poisson",
    groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated event counts within participant.",
    exposureHandling: "equal-exposure",
  }, rstatsMixed);
  assert.equal(poisson.apiFunction, "glmer");
  assert.equal(poisson.fit.family, "poisson");
  assert.equal(poisson.summaryFunction, "glmerSummary");

  const poissonOffset = executePriorityMethod("generalized-linear-mixed-model", {
    ...modelConfirmations, data, columnAliases: aliases, outcomeAlias: "counts",
    formula: "counts ~ x + (1 | subject)", outcomeScale: "count",
    estimand: "conditional-subject-specific", family: "poisson",
    groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated event counts with known exposure.",
    exposureHandling: "validated-offset", offsetScale: "log-exposure", options: { offset: Array(data.counts.length).fill(0) },
  }, rstatsMixed);
  assert.equal(poissonOffset.apiFunction, "glmer");
  assert.equal(poissonOffset.fit.family, "poisson");
});





test("actual binary meta-analysis retains sparse zero-cell studies with explicit correction", () => {
  const result = executePriorityMethod("binary-outcome-meta-analysis", {
    studyIds: ["Z1", "Z2", "Z3", "Z4"],
    studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "no-missing-values", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    e1: [0, 1, 2, 0], n1: [40, 42, 44, 46],
    e2: [2, 2, 1, 3], n2: [40, 42, 44, 46],
    effectMeasure: "OR", poolingMethod: "MH", methodIncr: "only0", incr: 0.5,
  }, rstatsTests);
  assert.equal(result.result.k, 4);
  assert.ok(Number.isFinite(result.result["TE.random"]));
});

test("primary meta-analysis families match exact null-effect and equal-rate oracles", () => {
  const run = (id, inputs) => executePriorityMethod(id, {
    studyIds: ["N1", "N2", "N3", "N4"],
    studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "no-missing-values", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    ...inputs,
  }, rstatsTests);

  const binary = run("binary-outcome-meta-analysis", {
    e1: [5, 5, 5, 5], n1: [10, 10, 10, 10],
    e2: [5, 5, 5, 5], n2: [10, 10, 10, 10],
    effectMeasure: "RR", poolingMethod: "MH",
  });
  assert.ok(Math.abs(binary.result["TE.common"]) < 1e-12);

  const proportion = run("single-proportion-meta-analysis", {
    event: [5, 5, 5, 5], n: [10, 10, 10, 10], transformation: "PLOGIT",
  });
  assert.ok(Math.abs(proportion.result["TE.common"]) < 1e-12);

  const correlation = run("correlation-meta-analysis", {
    cor: [0, 0, 0, 0], n: [20, 20, 20, 20],
    correlationTypeConfirmed: true, adjustmentStatusConfirmed: true,
  });
  assert.ok(Math.abs(correlation.result["TE.common"]) < 1e-12);

  const rate = run("incidence-rate-meta-analysis", {
    rateType: "single", event: [1, 1, 1, 1], time: [10, 10, 10, 10],
  });
  assert.ok(Math.abs(rate.result["TE.common"] - Math.log(0.1)) < 1e-10);

  const incidence = run("incidence-rate-meta-analysis", {
    rateType: "two-group",
    e1: [1, 1, 1, 1], t1: [10, 10, 10, 10],
    e2: [1, 1, 1, 1], t2: [10, 10, 10, 10],
    effectMeasure: "IRR",
  });
  assert.ok(Math.abs(incidence.result["TE.common"]) < 1e-12);
});


test("actual metacont omits a prespecified incomplete study and preserves its identity", () => {
  const studyIds = ["C1", "C2", "C3", "C4"];
  const result = executePriorityMethod("continuous-outcome-meta-analysis", {
    studyIds, studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "omit-incomplete-studies-prespecified", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    n1: [20, 22, 24, NaN], m1: [4, 5, 6, 7], sd1: [1, 1.1, 1.2, 1.3],
    n2: [20, 22, 24, 26], m2: [3, 4, 5, 6], sd2: [1, 1.1, 1.2, 1.3],
    effectMeasure: "MD",
  }, rstatsTests);
  assert.equal(result.result.k, 3);
  assert.deepEqual(result.includedStudyIds, ["C1", "C2", "C3"]);
  assert.deepEqual(result.omittedStudyIds, ["C4"]);
  assert.equal(result.result.dataUsage.nInput, 4);
  assert.equal(result.result.dataUsage.nUsed, 3);
});

test("actual Harbord and Peters funnel tests use aligned binary study counts", () => {
  const studyIds = Array.from({ length: 12 }, (_, i) => `F${i + 1}`);
  const counts = {
    e1: [4, 5, 6, 7, 8, 4, 6, 5, 7, 8, 5, 6],
    n1: [40, 42, 44, 46, 48, 40, 44, 42, 46, 48, 42, 44],
    e2: [8, 9, 10, 11, 12, 7, 9, 8, 10, 11, 8, 9],
    n2: [40, 42, 44, 46, 48, 40, 44, 42, 46, 48, 42, 44],
  };
  const primary = executePriorityMethod("binary-outcome-meta-analysis", {
    studyIds, studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "no-missing-values", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    ...counts, effectMeasure: "OR", poolingMethod: "MH",
  }, rstatsTests);
  for (const method of ["Harbord", "Peters"]) {
    const diagnostic = executePriorityMethod("funnel-asymmetry-diagnostic", {
      metaResult: primary.result, method, lowPowerAcknowledged: true,
      binaryCountsConfirmed: true, counts, countsStudyIds: studyIds,
    }, rstatsTests);
    assert.equal(typeof diagnostic.result.method, "string");
    assert.ok(diagnostic.result.method.length > 0);
    assert.ok(Number.isFinite(diagnostic.result.pValue));
  }
});

test("actual metagen omits a prespecified missing study and reports its identity", () => {
  const studyIds = ["M1", "M2", "M3", "M4"];
  const result = executePriorityMethod("generic-effect-size-meta-analysis", {
    studyIds, studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "omit-incomplete-studies-prespecified",
    poolingModel: "random", methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    TE: [0.1, 0.2, NaN, 0.4], seTE: [0.1, 0.12, 0.11, 0.13],
    effectScaleConfirmed: true, effectMeasure: "OR",
  }, rstatsTests);
  assert.equal(result.result.k, 3);
  assert.deepEqual(result.includedStudyIds, ["M1", "M2", "M4"]);
  assert.deepEqual(result.omittedStudyIds, ["M3"]);
  assert.equal(result.result.dataUsage.nInput, 4);
  assert.equal(result.result.dataUsage.nUsed, 3);
});

test("secondary meta-analysis adapters call the actual rStats.js diagnostics and sensitivity exports", () => {
  const studyIds = Array.from({ length: 12 }, (_, i) => `Study-${i + 1}`);
  const primary = executePriorityMethod("generic-effect-size-meta-analysis", {
    studyIds, studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "no-missing-values", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    TE: [0.02, 0.08, 0.11, 0.14, 0.18, 0.2, 0.23, 0.27, 0.31, 0.34, 0.38, 0.42],
    seTE: [0.08, 0.09, 0.1, 0.11, 0.09, 0.1, 0.12, 0.11, 0.1, 0.12, 0.13, 0.12],
    effectScaleConfirmed: true, effectMeasure: "OR",
  }, rstatsTests).result;

  const metaRegression = executePriorityMethod("meta-regression-study-level-moderators", {
    metaResult: primary,
    moderators: Array.from({ length: primary.k }, (_, i) => [i / 10]),
    moderatorStudyIds: studyIds,
    prespecifiedModeratorsConfirmed: true,
    ecologicalLimitAcknowledged: true,
  }, rstatsTests);
  assert.equal(metaRegression.apiFunction, "metareg");
  assert.match(metaRegression.interpretationWarning, /ecological/);

  const linearEffects = Array.from({ length: 12 }, (_, i) => 0.25 + 0.02 * i);
  const linearPrimary = executePriorityMethod("generic-effect-size-meta-analysis", {
    studyIds, studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "no-missing-values", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    TE: linearEffects, seTE: Array(12).fill(0.1),
    effectScaleConfirmed: true, effectMeasure: "OR",
  }, rstatsTests).result;
  const exactMetaRegression = executePriorityMethod("meta-regression-study-level-moderators", {
    metaResult: linearPrimary,
    moderators: Array.from({ length: 12 }, (_, i) => [i]),
    moderatorStudyIds: studyIds,
    prespecifiedModeratorsConfirmed: true, ecologicalLimitAcknowledged: true,
  }, rstatsTests);
  assert.ok(Math.abs(exactMetaRegression.result.beta.rows[0][0] - 0.25) < 1e-8);
  assert.ok(Math.abs(exactMetaRegression.result.beta.rows[1][0] - 0.02) < 1e-8);

  const funnel = executePriorityMethod("funnel-asymmetry-diagnostic", {
    metaResult: primary, lowPowerAcknowledged: true, method: "Egger",
  }, rstatsTests);
  assert.equal(funnel.apiFunction, "metabias");
  assert.match(funnel.interpretationWarning, /does not establish absence/);

  const trim = executePriorityMethod("trim-and-fill-sensitivity-analysis", {
    metaResult: primary, sensitivityAnalysisOnly: true,
  }, rstatsTests);
  assert.equal(trim.apiFunction, "trimfill");
  assert.match(trim.interpretationWarning, /sensitivity analysis/);
});

test("priority primary meta-analysis adapters call actual rStats.js 1.47.0 exports", () => {
  const common = {
    studyIds: ["S1", "S2", "S3", "S4"],
    studyIndependenceConfirmed: true,
    oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap",
    missingDataPolicyConfirmed: true, missingDataPolicy: "no-missing-values",
    poolingModel: "random",
    methodTau: "REML",
    methodTauCi: "QP",
    methodRandomCi: "HK",
  };
  const run = (id, inputs) => executePriorityMethod(id, { ...common, ...inputs }, rstatsTests);

  const generic = run("generic-effect-size-meta-analysis", {
    TE: [0.2, 0.2, 0.2, 0.2], seTE: [0.1, 0.12, 0.11, 0.13],
    effectScaleConfirmed: true, effectMeasure: "OR",
  });
  assert.equal(generic.apiFunction, "metagen");
  assert.equal(generic.result.k, 4);
  assert.ok(Math.abs(generic.result["TE.common"] - 0.2) < 1e-12);
  assert.ok(Math.abs(generic.result["TE.random"] - 0.2) < 1e-12);
  assert.equal(generic.poolingModel, "random");

  const continuous = run("continuous-outcome-meta-analysis", {
    n1: [20, 22, 24, 26], m1: [4, 5, 6, 5], sd1: [1, 1.2, 1.1, 1.3],
    n2: [20, 22, 24, 26], m2: [3, 4, 5, 4], sd2: [1, 1.1, 1.2, 1.2],
    effectMeasure: "MD",
  });
  assert.equal(continuous.apiFunction, "metacont");
  assert.equal(continuous.result.k, 4);
  assert.ok(Math.abs(continuous.result["TE.common"] - 1) < 1e-12);

  const binary = run("binary-outcome-meta-analysis", {
    e1: [4, 5, 6, 7], n1: [40, 42, 44, 46], e2: [8, 9, 10, 11], n2: [40, 42, 44, 46],
    effectMeasure: "RR", poolingMethod: "MH",
  });
  assert.equal(binary.apiFunction, "metabin");
  assert.equal(binary.result.k, 4);

  const proportion = run("single-proportion-meta-analysis", {
    event: [4, 5, 6, 7], n: [40, 42, 44, 46], transformation: "PLOGIT",
  });
  assert.equal(proportion.apiFunction, "metaprop");
  assert.equal(proportion.result.k, 4);

  const proportionGlmm = run("single-proportion-meta-analysis", {
    event: [4, 5, 6, 7], n: [40, 42, 44, 46], model: "glmm",
  });
  assert.equal(proportionGlmm.apiFunction, "metapropGlmm");
  assert.equal(proportionGlmm.result.k, 4);

  const correlation = run("correlation-meta-analysis", {
    cor: [0.1, 0.2, 0.15, 0.3], n: [20, 22, 24, 26],
    correlationTypeConfirmed: true, adjustmentStatusConfirmed: true,
  });
  assert.equal(correlation.apiFunction, "metacor");
  assert.equal(correlation.result.k, 4);

  const incidence = run("incidence-rate-meta-analysis", {
    rateType: "single", event: [4, 5, 6, 7], time: [40, 42, 44, 46],
  });
  assert.equal(incidence.apiFunction, "metarate");
  assert.equal(incidence.result.k, 4);
});


test("binomial and Poisson GLMM intercepts match balanced exact outcome oracles", () => {
  const subject = [], binary = [], counts = [];
  for (let s = 0; s < 12; s++) {
    for (const value of [0, 1, 0, 1]) {
      subject.push(`S${s + 1}`);
      binary.push(value);
    }
    for (const value of [1, 2, 1, 2]) counts.push(value);
  }
  const common = {
    ...modelConfirmations,
    data: { subject, binary, counts },
    columnAliases: ["subject", "binary", "counts"],
    groupingStructureConfirmed: true, groupingAlias: "subject",
    randomEffectsRationale: "Repeated observations within participant.",
    estimand: "conditional-subject-specific",
  };
  const binomial = executePriorityMethod("generalized-linear-mixed-model", {
    ...common, outcomeAlias: "binary",
    formula: "binary ~ 1 + (1 | subject)", outcomeScale: "binary",
    family: "binomial", outcomeLevels: [0, 1], eventLevel: 1,
  }, rstatsMixed);
  assert.ok(Math.abs(binomial.fit.fixef[0]) < 1e-6);

  const poisson = executePriorityMethod("generalized-linear-mixed-model", {
    ...common, outcomeAlias: "counts",
    formula: "counts ~ 1 + (1 | subject)", outcomeScale: "count",
    family: "poisson", exposureHandling: "equal-exposure",
  }, rstatsMixed);
  assert.ok(Math.abs(poisson.fit.fixef[0] - Math.log(1.5)) < 1e-5);
});


test("actual meta-regression preserves primary-study omission identity", () => {
  const studyIds = ["M1", "M2", "M3", "M4"];
  const primary = executePriorityMethod("generic-effect-size-meta-analysis", {
    studyIds, studyIndependenceConfirmed: true, oneEffectPerStudyConfirmed: true,
    duplicateCohortReview: "no-overlap", missingDataPolicyConfirmed: true,
    missingDataPolicy: "omit-incomplete-studies-prespecified", poolingModel: "random",
    methodTau: "REML", methodTauCi: "QP", methodRandomCi: "HK",
    TE: [0.1, NaN, 0.3, 0.4], seTE: [0.1, 0.1, 0.1, 0.1],
    effectScaleConfirmed: true, effectMeasure: "OR",
  }, rstatsTests);
  assert.deepEqual(primary.includedStudyIds, ["M1", "M3", "M4"]);
  const regression = executePriorityMethod("meta-regression-study-level-moderators", {
    metaResult: primary.result, metaStudyIds: studyIds,
    moderators: [[0.1], [NaN], [0.3], [0.4]],
    moderatorStudyIds: studyIds, metaIncludedStudyIds: primary.includedStudyIds,
    prespecifiedModeratorsConfirmed: true, ecologicalLimitAcknowledged: true,
  }, rstatsTests);
  assert.equal(regression.result.k, 3);
});


test("actual LMM and GEE preserve row omission mappings under the explicit missing policy", () => {
  const subject = [], x = [], y = [];
  for (let s = 0; s < 12; s++) for (let j = 0; j < 5; j++) {
    subject.push(`S${s + 1}`); x.push(j);
    y.push(3 + 0.35 * j + (s - 5.5) * 0.03 + [-0.04, 0.02, 0.04, 0.02, -0.04][j]);
  }
  y[7] = NaN;
  const lmm = executePriorityMethod("linear-mixed-effects-model", {
    ...modelConfirmations, data: { subject, x, y },
    columnAliases: ["subject", "x", "y"], outcomeAlias: "y",
    formula: "y ~ x + (1 | subject)", outcomeScale: "continuous",
    estimand: "conditional-subject-specific", groupingStructureConfirmed: true,
    groupingAlias: "subject", randomEffectsRationale: "Repeated observations within participant.",
  }, rstatsMixed);
  assert.equal(lmm.fit.dataUsage.nInput, 60);
  assert.equal(lmm.fit.dataUsage.nUsed, 59);
  assert.equal(lmm.fit.rows.length, 59);
  assert.equal(lmm.summaryDataUsage.nUsed, 59);

  const clusterIds = [], waves = [], geeX = [], geeY = [];
  for (let s = 0; s < 12; s++) for (let j = 0; j < 3; j++) {
    clusterIds.push(`G${s + 1}`); waves.push(j + 1); geeX.push(j);
    geeY.push(2 + 1.5 * j + (s % 2 ? 0.1 : -0.1));
  }
  geeY[0] = NaN; geeY[1] = NaN; geeY[2] = NaN;
  const gee = executePriorityMethod("generalized-estimating-equations", {
    ...modelConfirmations, data: { x: geeX, y: geeY },
    columnAliases: ["x", "y"], outcomeAlias: "y", formula: "y ~ x",
    outcomeScale: "continuous", estimand: "population-average", family: "gaussian",
    clusterIndependenceConfirmed: true, smallClusterReviewConfirmed: true,
    workingCorrelation: "ar1", clusterIds, waves, withinClusterOrderConfirmed: true,
  }, rstatsRegression);
  assert.equal(gee.fit.dataUsage.nInput, 36);
  assert.equal(gee.fit.dataUsage.nUsed, 33);
  assert.equal(gee.fit.rows.length, 33);
  assert.equal(gee.diagnostics.independentClusterCount, 11);
});
