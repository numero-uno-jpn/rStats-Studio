/**
 * Guarded adapters for the priority regression, clustered-model, and meta-analysis
 * candidates added for rStats.js 1.47.0.
 *
 * These adapters validate role bindings and delegate every statistical calculation
 * to the supplied public rStats.js exports. They do not grant execution permission:
 * the catalog status remains needs-integration until numerical and browser gates pass.
 */

const META_METHODS = new Set([
  "generic-effect-size-meta-analysis",
  "continuous-outcome-meta-analysis",
  "binary-outcome-meta-analysis",
  "single-proportion-meta-analysis",
  "correlation-meta-analysis",
  "incidence-rate-meta-analysis",
]);

const META_EXPORTS = {
  "generic-effect-size-meta-analysis": "metagen",
  "continuous-outcome-meta-analysis": "metacont",
  "binary-outcome-meta-analysis": "metabin",
  "single-proportion-meta-analysis": "metaprop",
  "correlation-meta-analysis": "metacor",
  "incidence-rate-meta-analysis": "metarate",
};

const SECONDARY_EXPORTS = {
  "meta-regression-study-level-moderators": "metareg",
  "funnel-asymmetry-diagnostic": "metabias",
  "trim-and-fill-sensitivity-analysis": "trimfill",
};

const MODEL_METHODS = new Set([
  "multiple-linear-regression",
  "binary-logistic-regression",
  "linear-mixed-effects-model",
  "generalized-linear-mixed-model",
  "generalized-estimating-equations",
]);

export const PRIORITY_METHOD_EXPORTS = Object.freeze({
  "multiple-linear-regression": ["lm"],
  "binary-logistic-regression": ["glm", "glmSummary"],
  "linear-mixed-effects-model": ["lmer", "lmerSummary"],
  "generalized-linear-mixed-model": ["glmer", "glmerSummary"],
  "generalized-estimating-equations": ["geeglm", "geeSummary"],
  "generic-effect-size-meta-analysis": ["metagen"],
  "continuous-outcome-meta-analysis": ["metacont"],
  "binary-outcome-meta-analysis": ["metabin"],
  "single-proportion-meta-analysis": ["metaprop", "metapropGlmm"],
  "correlation-meta-analysis": ["metacor"],
  "incidence-rate-meta-analysis": ["metarate", "metainc"],
  "meta-regression-study-level-moderators": ["metareg"],
  "funnel-asymmetry-diagnostic": ["metabias"],
  "trim-and-fill-sensitivity-analysis": ["trimfill"],
});

export const PRIORITY_METHOD_IDS = Object.freeze([
  ...MODEL_METHODS,
  ...META_METHODS,
  ...Object.keys(SECONDARY_EXPORTS),
]);

function requireFunction(api, name) {
  if (!api || typeof api[name] !== "function") {
    throw new TypeError(`The pinned rStats.js public export is unavailable: ${name}`);
  }
  return api[name];
}

function requireArray(inputs, key, { min = 2, integer = false, positive = false, nonnegative = false, allowMissing = false } = {}) {
  const values = inputs[key];
  if (!Array.isArray(values) || values.length < min) {
    throw new RangeError(`${key} must contain at least ${min} study-aligned values.`);
  }
  for (const value of values) {
    if (typeof value !== "number" || (!Number.isFinite(value) && !(allowMissing && Number.isNaN(value))) ||
        (Number.isNaN(value) && !allowMissing) ||
        (integer && !Number.isNaN(value) && !Number.isInteger(value)) ||
        (positive && !Number.isNaN(value) && value <= 0) ||
        (nonnegative && !Number.isNaN(value) && value < 0)) {
      throw new RangeError(`${key} contains an invalid numeric value.`);
    }
  }
  return values;
}

function requireAligned(inputs, keys, options = {}) {
  const arrays = keys.map(key => requireArray(inputs, key, options));
  if (arrays.some(values => values.length !== arrays[0].length)) {
    throw new RangeError(`Study-level arrays must have identical lengths: ${keys.join(", ")}.`);
  }
  return arrays;
}

function requireMetaMissingPolicy(inputs, keys) {
  if (inputs.missingDataPolicyConfirmed !== true ||
      !["no-missing-values", "omit-incomplete-studies-prespecified"].includes(inputs.missingDataPolicy)) {
    throw new RangeError("Meta-analysis requires an explicit, prespecified missing-study policy.");
  }
  const arrays = keys.map(key => inputs[key]);
  if (arrays.some(values => !Array.isArray(values))) {
    throw new RangeError("All study-level arrays must be supplied before missing-study validation.");
  }
  const count = arrays[0].length;
  if (!Array.isArray(inputs.studyIds) || inputs.studyIds.length !== count) {
    throw new RangeError("Study identifiers must align one-to-one with every study-level input row.");
  }
  if (arrays.some(values => values.length !== count)) {
    throw new RangeError("Study-level arrays must have identical lengths before missing-study validation.");
  }
  let complete = 0;
  let hasMissing = false;
  for (let i = 0; i < count; i++) {
    const rowComplete = arrays.every(values => typeof values[i] === "number" && Number.isFinite(values[i]));
    if (rowComplete) complete++;
    else {
      hasMissing = true;
      if (arrays.some(values => typeof values[i] !== "number" ||
          (!Number.isFinite(values[i]) && !Number.isNaN(values[i])))) {
        throw new RangeError("Only NaN may represent a missing numeric study value; other invalid values are rejected.");
      }
    }
  }
  if (hasMissing && inputs.missingDataPolicy !== "omit-incomplete-studies-prespecified") {
    throw new RangeError("Missing study values may be omitted only under a prespecified policy.");
  }
  if (complete < 2) throw new RangeError("At least two complete studies are required after the prespecified missing-data policy.");
  return { allowMissing: hasMissing, completeStudyCount: complete, hasMissing };
}

function metaExecutionResult(methodId, apiFunction, inputs, result) {
  result = validateMetaResult(result, apiFunction);
  if (!Number.isInteger(result.k) || result.k < 2) {
    throw new RangeError(`rStats.js ${apiFunction} did not retain at least two analysable studies.`);
  }
  const usage = result.dataUsage;
  if (!usage || usage.unit !== "study" || usage.nInput !== inputs.studyIds.length ||
      usage.nUsed !== result.k || !Array.isArray(usage.dropped)) {
    throw new TypeError(`rStats.js ${apiFunction} returned missing or inconsistent study data-usage metadata.`);
  }
  const dropped = usage.dropped.flatMap(item => {
    if (!item || typeof item !== "object" || !Array.isArray(item.rows)) {
      throw new TypeError(`rStats.js ${apiFunction} returned an invalid study omission map.`);
    }
    return item.rows;
  });
  const droppedSet = new Set(dropped);
  if (dropped.some(index => !Number.isInteger(index) || index < 0 || index >= inputs.studyIds.length) ||
      droppedSet.size !== dropped.length ||
      droppedSet.size !== usage.nInput - usage.nUsed) {
    throw new TypeError(`rStats.js ${apiFunction} returned an incomplete or inconsistent study omission map.`);
  }
  const includedStudyIds = inputs.studyIds.filter((_, index) => !droppedSet.has(index)).map(String);
  return {
    methodId, apiFunction, poolingModel: inputs.poolingModel,
    studyIds: inputs.studyIds.map(String), includedStudyIds,
    omittedStudyIds: inputs.studyIds.filter((_, index) => droppedSet.has(index)).map(String),
    result: validateMetaResult(result, apiFunction),
    calculationStatus: "calculated",
    interpretationReviewRequired: true,
    reviewItems: ["study-inclusion", "effect-scale-and-direction", "heterogeneity", "prediction-interval", "sensitivity-analysis"],
  };
}

function requireStudyIdentity(inputs, count) {
  if (!Array.isArray(inputs.studyIds) || inputs.studyIds.length !== count ||
      inputs.studyIds.some(value => value === null || value === undefined || String(value).trim() === "")) {
    throw new RangeError("A non-empty study identifier is required for every pooled study.");
  }
  if (inputs.studyIndependenceConfirmed !== true || inputs.oneEffectPerStudyConfirmed !== true) {
    throw new RangeError("Confirm independent studies and one independent effect per study before pooling.");
  }
  if (inputs.duplicateCohortReview !== "no-overlap" && inputs.duplicateCohortReview !== "resolved") {
    throw new RangeError("Resolve overlapping or duplicate cohorts before pooling.");
  }
  if (new Set(inputs.studyIds.map(String)).size !== count) {
    throw new RangeError("Each pooled row must represent a distinct study identifier.");
  }
}

function requirePoolingChoices(inputs, { glmmProportion = false } = {}) {
  if (!["common", "random"].includes(inputs.poolingModel)) {
    throw new RangeError("Explicitly select the common-effect or random-effects pooling target.");
  }
  if (glmmProportion && inputs.poolingModel !== "random") {
    throw new RangeError("The single-proportion GLMM route estimates a random-intercept model only.");
  }
  if (!["classic", "HK"].includes(inputs.methodRandomCi)) {
    throw new RangeError("Meta-analysis requires an explicit random-effects interval method.");
  }
  if (!glmmProportion && !["REML", "DL", "PM", "ML", "SJ", "HE", "EB", "HS"].includes(inputs.methodTau)) {
    throw new RangeError("Meta-analysis requires an explicit tau estimator because the public result includes random-effects estimates.");
  }
  if (!glmmProportion && !["QP", "J", "BJ"].includes(inputs.methodTauCi)) {
    throw new RangeError("Meta-analysis requires an explicit between-study variance interval method.");
  }
}

function validateMetaResult(result, exportName) {
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new TypeError(`rStats.js ${exportName} returned an invalid result object.`);
  }
  for (const key of ["warnings", "messages"]) {
    if (result[key] !== undefined &&
        (!Array.isArray(result[key]) || result[key].some(value => typeof value !== "string"))) {
      throw new TypeError(`rStats.js ${exportName} returned invalid ${key} metadata.`);
    }
  }
  if (result.dataUsage !== undefined && (result.dataUsage === null || typeof result.dataUsage !== "object")) {
    throw new TypeError(`rStats.js ${exportName} returned invalid data-usage metadata.`);
  }
  return result;
}

function requireColumnData(data, aliases) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A validated rStats.js DataFrame is required.");
  }
  if (!Array.isArray(aliases) || aliases.length === 0 ||
      aliases.some(alias => typeof alias !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(alias))) {
    throw new RangeError("A complete generated column-alias list is required.");
  }
  const keys = Object.keys(data);
  const aliasSet = new Set(aliases);
  if (keys.length === 0 || keys.length !== aliasSet.size || keys.some(key => !aliasSet.has(key))) {
    throw new RangeError("DataFrame columns must exactly match the confirmed generated aliases.");
  }
  let rowCount = null;
  for (const key of keys) {
    const column = data[key];
    if (!Array.isArray(column) && !(column instanceof Float64Array)) {
      throw new TypeError(`DataFrame column ${key} must be an array or Float64Array.`);
    }
    if (rowCount === null) rowCount = column.length;
    if (column.length !== rowCount) throw new RangeError("All DataFrame columns must have the same row count.");
    let columnType = null;
    for (const value of column) {
      if (value === null || value === undefined || (typeof value === "number" && Number.isNaN(value))) continue;
      if (!["number", "string", "boolean"].includes(typeof value) ||
          (typeof value === "number" && !Number.isFinite(value))) {
        throw new TypeError(`DataFrame column ${key} contains an unsupported or non-finite value.`);
      }
      if (columnType === null) columnType = typeof value;
      if (typeof value !== columnType) throw new TypeError(`DataFrame column ${key} mixes storage types.`);
    }
  }
  if (rowCount < 2) throw new RangeError("At least two observations are required for model fitting.");
  return data;
}

function requireNumericOutcome(data, alias, { count = false } = {}) {
  const values = data[alias];
  let observed = 0;
  for (const value of values) {
    if (value === null || value === undefined || (typeof value === "number" && Number.isNaN(value))) continue;
    if (typeof value !== "number" || !Number.isFinite(value) ||
        (count && (!Number.isInteger(value) || value < 0))) {
      throw new RangeError(count
        ? "Poisson count outcomes must be finite non-negative integers."
        : "A continuous model outcome must contain only finite numeric values or missing values.");
    }
    observed++;
  }
  if (observed < 2) throw new RangeError("At least two non-missing numeric outcome observations are required.");
}

function formulaHasGroupingAlias(formula, alias) {
  if (typeof alias !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(alias)) return false;
  return new RegExp(`\\|\\s*${alias}(?:\\s|\\)|/|$)`).test(formula);
}

function requireFormula(formula, aliases, randomEffects = false) {
  if (typeof formula !== "string" || formula.trim() === "") {
    throw new TypeError("A formula generated from confirmed variable roles is required.");
  }
  // Only allow formula syntax and safe generated aliases; raw labels must never be interpolated.
  const allowed = randomEffects
    ? /^[A-Za-z0-9_ .+*:/()|~\\-]+$/
    : /^[A-Za-z0-9_ .+*:/()~\\-]+$/;
  if (!allowed.test(formula)) throw new SyntaxError("Formula contains unsupported syntax or an unsafe column label.");
  const aliasSet = Array.isArray(aliases) ? new Set(aliases) : null;
  if (!aliasSet || aliasSet.size === 0 || aliasSet.size !== aliases.length ||
      [...aliasSet].some(alias => typeof alias !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(alias))) {
    throw new RangeError("A verified generated-alias map is required for formula-based execution.");
  }
  const tokens = formula.match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
  const reserved = new Set(["I", "log", "sqrt", "poly", "factor"]);
  for (const token of tokens) {
    if (!aliasSet.has(token) && !reserved.has(token)) {
      throw new RangeError(`Formula term is not a confirmed generated column alias: ${token}`);
    }
  }
}

function requireConfirmedModelInputs(inputs, family) {
  if (inputs.designConfirmed !== true || inputs.independentUnitsConfirmed !== true ||
      inputs.predictorStrategyPrespecified !== true || inputs.missingDataPolicyConfirmed !== true ||
      !["omit", "exclude", "fail"].includes(inputs.missingDataPolicy) ||
      inputs.diagnosticPlanConfirmed !== true) {
    throw new RangeError(`${family} requires confirmed design, independent units, prespecified predictors, missing-data policy, and a plan to review post-fit diagnostics.`);
  }
  if (inputs.predictorSelection === "stepwise" || inputs.predictorSelection === "p-value-driven") {
    throw new RangeError("Post-hoc stepwise or p-value-driven predictor selection is not supported.");
  }
}

function preserveModelResult(result, methodId, apiFunction, summaryFunction, summary) {
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new TypeError(`rStats.js ${apiFunction} returned an invalid model fit.`);
  }
  if (!Array.isArray(result.warnings) || result.warnings.some(value => typeof value !== "string")) {
    throw new TypeError(`rStats.js ${apiFunction} omitted or malformed required fit warnings.`);
  }
  if (["binary-logistic-regression", "generalized-estimating-equations"].includes(methodId) &&
      typeof result.converged !== "boolean") {
    throw new TypeError(`rStats.js ${apiFunction} omitted its required convergence status.`);
  }
  if (["linear-mixed-effects-model", "generalized-linear-mixed-model"].includes(methodId) &&
      (typeof result.singular !== "boolean" || !Array.isArray(result.messages) ||
       result.messages.some(value => typeof value !== "string"))) {
    throw new TypeError(`rStats.js ${apiFunction} omitted or malformed required singular-fit diagnostics.`);
  }
  for (const [source, label] of [[result, "fit"], [summary, "summary"]]) {
    if (!source) continue;
    for (const key of ["warnings", "messages"]) {
      if (source[key] !== undefined &&
          (!Array.isArray(source[key]) || source[key].some(value => typeof value !== "string"))) {
        throw new TypeError(`rStats.js ${apiFunction} returned invalid ${label} ${key} metadata.`);
      }
    }
  }
  if (result.converged !== undefined && typeof result.converged !== "boolean") {
    throw new TypeError(`rStats.js ${apiFunction} returned invalid convergence metadata.`);
  }
  if (result.singular !== undefined && typeof result.singular !== "boolean") {
    throw new TypeError(`rStats.js ${apiFunction} returned invalid singular-fit metadata.`);
  }
  for (const [usage, label] of [[result.dataUsage, "fit"], [summary?.dataUsage, "summary"]]) {
    if (usage !== undefined && (!usage || typeof usage !== "object" || Array.isArray(usage) ||
        typeof usage.unit !== "string" || !Number.isInteger(usage.nInput) || usage.nInput < 0 ||
        !Number.isInteger(usage.nUsed) || usage.nUsed < 0 || usage.nUsed > usage.nInput)) {
      throw new TypeError(`rStats.js ${apiFunction} returned invalid ${label} data-usage metadata.`);
    }
    if (usage !== undefined && (usage.dropped !== undefined || usage.nInput > usage.nUsed)) {
      if (!Array.isArray(usage.dropped)) {
        throw new TypeError(`rStats.js ${apiFunction} returned incomplete ${label} omission metadata.`);
      }
      const rows = usage.dropped.flatMap(item => {
        if (!item || typeof item !== "object" || !Array.isArray(item.rows)) {
          throw new TypeError(`rStats.js ${apiFunction} returned invalid ${label} omitted-row metadata.`);
        }
        return item.rows;
      });
      const uniqueRows = new Set(rows);
      if (rows.some(index => !Number.isInteger(index) || index < 0 || index >= usage.nInput) ||
          uniqueRows.size !== rows.length || uniqueRows.size !== usage.nInput - usage.nUsed) {
        throw new TypeError(`rStats.js ${apiFunction} returned inconsistent ${label} omitted-row metadata.`);
      }
    }
  }
  if (summary?.dataUsage && result.dataUsage) {
    const droppedRows = usage => {
      if (usage.dropped === undefined) return null;
      if (!Array.isArray(usage.dropped)) throw new TypeError(`rStats.js ${apiFunction} returned invalid dropped-row metadata.`);
      const rows = usage.dropped.flatMap(item => {
        if (!item || typeof item !== "object" || !Array.isArray(item.rows) ||
            item.rows.some(index => !Number.isInteger(index) || index < 0 || index >= usage.nInput)) {
          throw new TypeError(`rStats.js ${apiFunction} returned invalid dropped-row metadata.`);
        }
        return item.rows;
      });
      return [...new Set(rows)].sort((a, b) => a - b);
    };
    const fitDropped = droppedRows(result.dataUsage);
    const summaryDropped = droppedRows(summary.dataUsage);
    if (summary.dataUsage.unit !== result.dataUsage.unit ||
        summary.dataUsage.nInput !== result.dataUsage.nInput ||
        summary.dataUsage.nUsed !== result.dataUsage.nUsed ||
        (fitDropped !== null && summaryDropped !== null &&
          JSON.stringify(fitDropped) !== JSON.stringify(summaryDropped))) {
      throw new TypeError(`rStats.js ${summaryFunction} summary does not match the fitted model's data usage.`);
    }
  }
  const warnings = [
    ...(result.warnings ?? []),
    ...(summary?.warnings ?? []),
  ];
  const messages = [
    ...(result.messages ?? []),
    ...(summary?.messages ?? []),
  ];
  const coefficients = Array.isArray(result.coefficients) ? result.coefficients : [];
  const aliased = coefficients.map((value, index) =>
    typeof value === "number" && !Number.isFinite(value) ? (result.coefNames?.[index] ?? String(index)) : null
  ).filter(value => value !== null);
  const converged = result.converged ?? null;
  const singular = result.singular ?? null;
  const boundary = result.boundary ?? null;
  const convergenceStatusAvailable = typeof result.converged === "boolean";
  const automaticReviewReasons = [];
  if (converged === false) automaticReviewReasons.push("non-convergence");
  if (singular === true) automaticReviewReasons.push("singular-fit");
  if (boundary === true) automaticReviewReasons.push("boundary-fit");
  if (["linear-mixed-effects-model", "generalized-linear-mixed-model"].includes(methodId)) {
    automaticReviewReasons.push("optimizer-convergence-status-not-exposed-by-rstats-1.47.0");
  }
  if (aliased.length > 0) automaticReviewReasons.push("aliased-coefficients");
  if (warnings.length > 0) automaticReviewReasons.push("fit-or-summary-warnings");
  if (messages.length > 0) automaticReviewReasons.push("fit-or-summary-messages");
  // Every fit remains pending post-fit diagnostic review, even when no automatic flag fires.
  const requiresReview = true;
  return {
    methodId, apiFunction, fit: result,
    ...(summaryFunction ? { summaryFunction, summary } : {}),
    warnings: [...new Set(warnings)], messages: [...new Set(messages)],
    rows: result.rows ?? null,
    dataUsage: result.dataUsage ?? null,
    summaryDataUsage: summary?.dataUsage ?? null,
    diagnostics: {
      convergence: converged,
      convergenceStatusAvailable,
      singular,
      boundary,
      aliased,
      requiresReview,
      automaticReviewReasons,
      postFitReviewRequired: true,
    },
    calculationStatus: "calculated-needs-review",
  };
}

/**
 * Execute one of the guarded priority candidates. The caller supplies only public
 * exports from the pinned package subpaths. Every family has explicit preconditions.
 */
export function executePriorityMethod(methodId, inputs, api) {
  if (!inputs || typeof inputs !== "object" || Array.isArray(inputs)) {
    throw new TypeError("Explicit method inputs are required.");
  }

  if (MODEL_METHODS.has(methodId)) {
    const data = requireColumnData(inputs.data, inputs.columnAliases);
    const mixed = methodId === "linear-mixed-effects-model" ||
      methodId === "generalized-linear-mixed-model";
    requireFormula(inputs.formula, inputs.columnAliases, mixed);
    if (typeof inputs.outcomeAlias !== "string" || !inputs.columnAliases.includes(inputs.outcomeAlias) ||
        !Object.hasOwn(data, inputs.outcomeAlias)) {
      throw new RangeError("The outcome must be bound to a confirmed DataFrame alias.");
    }
    requireConfirmedModelInputs(inputs, methodId);
    let result, apiFunction;

    if (methodId === "multiple-linear-regression") {
      if (inputs.outcomeScale !== "continuous" || !["conditional-association", "prediction"].includes(inputs.estimand)) {
        throw new RangeError("Multiple linear regression requires a confirmed continuous outcome and explicit analysis target.");
      }
      requireNumericOutcome(data, inputs.outcomeAlias);
      apiFunction = "lm";
      result = requireFunction(api, apiFunction)(inputs.formula, data, {
        ...(inputs.options || {}), naAction: inputs.missingDataPolicy,
      });
    } else if (methodId === "binary-logistic-regression") {
      const observedOutcomeLevels = [...new Set(data[inputs.outcomeAlias]
        .filter(value => value !== null && value !== undefined &&
          !(typeof value === "number" && Number.isNaN(value)))
        .map(String))];
      const declaredOutcomeLevels = Array.isArray(inputs.outcomeLevels)
        ? inputs.outcomeLevels.map(String)
        : [];
      if (inputs.outcomeScale !== "binary" || declaredOutcomeLevels.length !== 2 ||
          new Set(declaredOutcomeLevels).size !== 2 || observedOutcomeLevels.length !== 2 ||
          declaredOutcomeLevels.some(level => !observedOutcomeLevels.includes(level)) ||
          observedOutcomeLevels.some(level => !declaredOutcomeLevels.includes(level)) ||
          inputs.eventLevel === undefined ||
          !declaredOutcomeLevels.includes(String(inputs.eventLevel))) {
        throw new RangeError("Binary logistic regression requires exactly two distinct observed outcome levels and an explicitly selected event level.");
      }
      if (inputs.separationReviewConfirmed !== true || inputs.sparseDataReviewConfirmed !== true ||
          inputs.eventInformationReviewed !== true) {
        throw new RangeError("Logistic regression requires explicit separation, sparse-data, and event-information review.");
      }
      if (inputs.samplingDesign === "case-control" && inputs.interpretRisk === true) {
        throw new RangeError("Case-control logistic regression does not directly estimate population risks.");
      }
      apiFunction = "glm";
      result = requireFunction(api, apiFunction)(inputs.formula, data, {
        ...(inputs.options || {}), naAction: inputs.missingDataPolicy, family: "binomial",
        levels: { [inputs.outcomeAlias]: [
          String(inputs.outcomeLevels.find(x => String(x) !== String(inputs.eventLevel))), String(inputs.eventLevel),
        ] },
      });
    } else if (methodId === "linear-mixed-effects-model") {
      if (inputs.outcomeScale !== "continuous" || inputs.estimand !== "conditional-subject-specific" ||
          !inputs.formula.includes("|") || inputs.groupingStructureConfirmed !== true ||
          typeof inputs.groupingAlias !== "string" || !inputs.columnAliases.includes(inputs.groupingAlias) ||
          !formulaHasGroupingAlias(inputs.formula, inputs.groupingAlias) ||
          new Set(data[inputs.groupingAlias].filter(value => value !== null && value !== undefined).map(String)).size < 2 ||
          typeof inputs.randomEffectsRationale !== "string" || !inputs.randomEffectsRationale.trim()) {
        throw new RangeError("LMM requires a conditional estimand and a justified, confirmed grouping/random-effects structure.");
      }
      requireNumericOutcome(data, inputs.outcomeAlias);
      apiFunction = "lmer";
      result = requireFunction(api, apiFunction)(inputs.formula, data, {
        ...(inputs.options || {}), naAction: inputs.missingDataPolicy,
      });
    } else if (methodId === "generalized-linear-mixed-model") {
      if (inputs.estimand !== "conditional-subject-specific" ||
          !["binomial", "poisson"].includes(inputs.family) ||
          (inputs.family === "binomial" && inputs.outcomeScale !== "binary") ||
          (inputs.family === "poisson" && inputs.outcomeScale !== "count") ||
          inputs.groupingStructureConfirmed !== true || !inputs.formula.includes("|") ||
          typeof inputs.groupingAlias !== "string" || !inputs.columnAliases.includes(inputs.groupingAlias) ||
          !formulaHasGroupingAlias(inputs.formula, inputs.groupingAlias) ||
          new Set(data[inputs.groupingAlias].filter(value => value !== null && value !== undefined).map(String)).size < 2 ||
          typeof inputs.randomEffectsRationale !== "string" || !inputs.randomEffectsRationale.trim()) {
        throw new RangeError("GLMM requires a conditional estimand, supported family, and justified grouping/random-effects structure.");
      }
      if (inputs.family === "binomial") {
        const observedOutcomeLevels = [...new Set(data[inputs.outcomeAlias]
          .filter(value => value !== null && value !== undefined &&
            !(typeof value === "number" && Number.isNaN(value)))
          .map(String))];
        const declaredOutcomeLevels = Array.isArray(inputs.outcomeLevels)
          ? inputs.outcomeLevels.map(String)
          : [];
        if (declaredOutcomeLevels.length !== 2 || new Set(declaredOutcomeLevels).size !== 2 ||
            observedOutcomeLevels.length !== 2 ||
            declaredOutcomeLevels.some(level => !observedOutcomeLevels.includes(level)) ||
            observedOutcomeLevels.some(level => !declaredOutcomeLevels.includes(level)) ||
            inputs.eventLevel === undefined || !declaredOutcomeLevels.includes(String(inputs.eventLevel))) {
          throw new RangeError("Binomial GLMM requires exactly two distinct observed outcome levels and explicit event-level coding.");
        }
      }
      if (inputs.family === "poisson") requireNumericOutcome(data, inputs.outcomeAlias, { count: true });
      if (inputs.family === "poisson" &&
          !["validated-offset", "equal-exposure"].includes(inputs.exposureHandling)) {
        throw new RangeError("Poisson GLMM requires a validated exposure offset or explicit equal-exposure confirmation.");
      }
      if (inputs.family === "poisson" && inputs.exposureHandling === "equal-exposure" &&
          inputs.options?.offset !== undefined) {
        throw new RangeError("Equal-exposure confirmation cannot be combined with an offset; choose one exposure specification.");
      }
      if (inputs.family === "poisson" && inputs.exposureHandling === "validated-offset") {
        if (inputs.offsetScale !== "log-exposure") {
          throw new RangeError("The Poisson offset must be explicitly confirmed as log-exposure, not raw exposure.");
        }
        const offset = inputs.options?.offset;
        const rowCount = Object.values(data)[0].length;
        if (typeof offset === "string") {
          if (!inputs.columnAliases.includes(offset) || !Object.hasOwn(data, offset)) {
            throw new RangeError("The Poisson offset column must be a confirmed DataFrame alias.");
          }
          const offsetColumn = data[offset];
          if ((!Array.isArray(offsetColumn) && !(offsetColumn instanceof Float64Array)) ||
              offsetColumn.length !== rowCount ||
              Array.from(offsetColumn).some(value => typeof value !== "number" || !Number.isFinite(value))) {
            throw new RangeError("The Poisson offset column must contain finite numeric values aligned with all model rows.");
          }
        } else if (Array.isArray(offset) || offset instanceof Float64Array) {
          if (offset.length !== rowCount || Array.from(offset).some(value => typeof value !== "number" || !Number.isFinite(value))) {
            throw new RangeError("The Poisson offset vector must be finite and aligned with all model rows.");
          }
        } else {
          throw new RangeError("A validated Poisson exposure offset must be supplied to glmer.");
        }
      }
      apiFunction = "glmer";
      result = requireFunction(api, apiFunction)(inputs.formula, data, {
        ...(inputs.options || {}), naAction: inputs.missingDataPolicy, family: inputs.family,
        ...(inputs.family === "binomial" ? {
          levels: { [inputs.outcomeAlias]: [
            String(inputs.outcomeLevels.find(x => String(x) !== String(inputs.eventLevel))), String(inputs.eventLevel),
          ] },
        } : {}),
      });
    } else {
      if (inputs.outcomeScale !== "continuous" || inputs.estimand !== "population-average" || inputs.clusterIndependenceConfirmed !== true ||
          inputs.smallClusterReviewConfirmed !== true ||
          !["independence", "exchangeable", "ar1", "unstructured"].includes(inputs.workingCorrelation)) {
        throw new RangeError("GEE requires a population-average target, independent clusters, small-cluster review, and explicit supported working correlation.");
      }
      if (inputs.workingCorrelation === "ar1" &&
          (inputs.withinClusterOrderConfirmed !== true || inputs.waves === undefined)) {
        throw new RangeError("AR(1) GEE requires explicit, row-aligned within-cluster waves and confirmed ordering.");
      }
      if (inputs.family !== "gaussian") {
        throw new RangeError("Only the audited Gaussian GEE route is enabled.");
      }
      const observationCount = Object.values(data)[0].length;
      if (!Array.isArray(inputs.clusterIds) || inputs.clusterIds.length !== observationCount ||
          inputs.clusterIds.some(value => !["number", "string", "boolean"].includes(typeof value) ||
            (typeof value === "string" && value.trim() === "") || (typeof value === "number" && !Number.isFinite(value)))) {
        throw new RangeError("GEE requires a non-empty cluster ID for every observation.");
      }
      if (new Set(inputs.clusterIds.map(String)).size < 2) throw new RangeError("GEE requires at least two independent clusters.");
      if (inputs.waves !== undefined) {
        let waveValues;
        if (typeof inputs.waves === "string") {
          if (!inputs.columnAliases.includes(inputs.waves) || !Object.hasOwn(data, inputs.waves)) {
            throw new RangeError("GEE wave column must be a confirmed DataFrame alias.");
          }
          waveValues = data[inputs.waves];
        } else if (Array.isArray(inputs.waves) && inputs.waves.length === inputs.clusterIds.length) {
          waveValues = inputs.waves;
        } else {
          throw new RangeError("GEE waves must be finite numeric values aligned with cluster IDs.");
        }
        if (waveValues.some(value => typeof value !== "number" || !Number.isFinite(value))) {
          throw new RangeError("GEE within-cluster waves must be finite numeric values.");
        }
        if (inputs.workingCorrelation === "ar1") {
          const seenWaves = new Set();
          for (let i = 0; i < waveValues.length; i++) {
            const key = JSON.stringify([String(inputs.clusterIds[i]), waveValues[i]]);
            if (seenWaves.has(key)) {
              throw new RangeError("AR(1) GEE requires unique within-cluster wave values; duplicate cluster/time positions are ambiguous.");
            }
            seenWaves.add(key);
          }
        }
      }
      requireNumericOutcome(data, inputs.outcomeAlias);
      apiFunction = "geeglm";
      result = requireFunction(api, apiFunction)(inputs.formula, data, {
        ...(inputs.options || {}), naAction: inputs.missingDataPolicy, id: inputs.clusterIds,
        ...(inputs.waves ? { waves: inputs.waves } : {}),
        family: "gaussian", corstr: inputs.workingCorrelation, "std.err": "san.se",
      });
    }
    const summaryExports = {
      "binary-logistic-regression": "glmSummary",
      "linear-mixed-effects-model": "lmerSummary",
      "generalized-linear-mixed-model": "glmerSummary",
      "generalized-estimating-equations": "geeSummary",
    };
    const summaryFunction = summaryExports[methodId];
    let summary;
    if (summaryFunction) {
      const summaryOptions = methodId === "linear-mixed-effects-model"
        ? { ddf: inputs.summaryDdf ?? "Satterthwaite" }
        : undefined;
      if (methodId === "linear-mixed-effects-model" &&
          !["Satterthwaite", "lme4"].includes(summaryOptions.ddf)) {
        throw new RangeError("LMM summary degrees-of-freedom method must be Satterthwaite or lme4.");
      }
      summary = requireFunction(api, summaryFunction)(result, summaryOptions);
      if (!summary || typeof summary !== "object" || Array.isArray(summary)) {
        throw new TypeError(`rStats.js ${summaryFunction} returned an invalid model summary.`);
      }
    }
    const modelResult = preserveModelResult(result, methodId, apiFunction, summaryFunction, summary);
    if (methodId === "generalized-linear-mixed-model" || methodId === "generalized-estimating-equations") {
      const clusterValues = methodId === "generalized-estimating-equations"
        ? inputs.clusterIds
        : data[inputs.groupingAlias];
      const usage = result.dataUsage;
      let usedClusterValues = clusterValues;
      let clusterCount = null;
      if (usage && usage.unit === "row" && usage.nInput === clusterValues.length &&
          Number.isInteger(usage.nUsed) && usage.nUsed >= 0 && usage.nUsed <= usage.nInput &&
          Array.isArray(usage.dropped)) {
        const droppedRows = usage.dropped.flatMap(item => {
          if (!item || typeof item !== "object" || !Array.isArray(item.rows)) {
            throw new TypeError(`rStats.js ${apiFunction} returned an invalid cluster omission map.`);
          }
          return item.rows;
        });
        const droppedSet = new Set(droppedRows);
        if (droppedRows.some(index => !Number.isInteger(index) || index < 0 || index >= usage.nInput) ||
            droppedSet.size !== droppedRows.length || droppedSet.size !== usage.nInput - usage.nUsed) {
          throw new TypeError(`rStats.js ${apiFunction} returned an inconsistent cluster omission map.`);
        }
        usedClusterValues = clusterValues.filter((_, index) => !droppedSet.has(index));
        clusterCount = new Set(usedClusterValues
          .filter(value => value !== null && value !== undefined)
          .map(value => JSON.stringify([typeof value, value]))).size;
      } else if (usage && usage.nUsed === usage.nInput && usage.nInput === clusterValues.length) {
        clusterCount = new Set(clusterValues
          .filter(value => value !== null && value !== undefined)
          .map(value => JSON.stringify([typeof value, value]))).size;
      }
      const cautionThreshold = methodId === "generalized-estimating-equations" ? 50 : 40;
      modelResult.diagnostics.independentClusterCount = clusterCount;
      modelResult.diagnostics.smallClusterCautionThreshold = cautionThreshold;
      modelResult.diagnostics.smallClusterInferenceCaution =
        clusterCount === null || clusterCount < cautionThreshold;
      if (clusterCount === null) modelResult.diagnostics.automaticReviewReasons.push("cluster-count-unavailable");
      if (clusterCount === null || clusterCount < cautionThreshold) {
        modelResult.diagnostics.automaticReviewReasons.push("small-cluster-inference-review");
        modelResult.interpretationWarning = methodId === "generalized-estimating-equations"
          ? "Fewer than 50 independent clusters, or the effective cluster count is unavailable: uncorrected sandwich standard errors may be biased downward; small-sample corrected inference is not supplied by this adapter."
          : "Fewer than 40 independent clusters, or the effective cluster count is unavailable: asymptotic GLMM inference may be unreliable; small-sample corrected inference is not supplied by this adapter.";
      }
    }
    if (methodId === "binary-logistic-regression") {
      modelResult.interpretationWarning = inputs.samplingDesign === "case-control"
        ? "Interpret coefficients as odds ratios; case-control sampling does not directly identify population risks."
        : "Logistic coefficients are on the log-odds scale; exponentiated coefficients are odds ratios, not risk ratios.";
    }
    return modelResult;
  }

  if (META_METHODS.has(methodId)) {
    const exportName = META_EXPORTS[methodId];
    const studyCount = Array.isArray(inputs.studyIds) ? inputs.studyIds.length :
      (Array.isArray(inputs.TE) ? inputs.TE.length :
      (Array.isArray(inputs.event) ? inputs.event.length : undefined));
    if (!Number.isInteger(studyCount) || studyCount < 2) throw new RangeError("At least two identified studies are required.");
    requireStudyIdentity(inputs, studyCount);
    requirePoolingChoices(inputs, methodId === "single-proportion-meta-analysis" && inputs.model === "glmm"
      ? { glmmProportion: true } : {});
    // rStats.js returns both common- and random-effects estimates; poolingModel
    // selects the prespecified estimand for downstream presentation, not an API flag.
    const level = inputs.options?.level ?? 0.95;
    const levelMa = inputs.options?.levelMa ?? level;
    const levelPredict = inputs.options?.levelPredict ?? levelMa;
    if ([level, levelMa, levelPredict].some(value =>
      typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value >= 1)) {
      throw new RangeError("Meta-analysis confidence and prediction levels must be finite probabilities between 0 and 1.");
    }
    const options = {
      ...(inputs.options || {}),
      ...(methodId === "single-proportion-meta-analysis" && inputs.model === "glmm" ? {} : {
        methodTau: inputs.methodTau, methodTauCi: inputs.methodTauCi,
      }),
      methodRandomCi: inputs.methodRandomCi,
      level, levelMa, levelPredict,
      studlab: inputs.studyIds.map(String),
    };
    let args;
    let missingPolicy;
    switch (methodId) {
      case "generic-effect-size-meta-analysis":
        missingPolicy = requireMetaMissingPolicy(inputs, ["TE", "seTE"]);
        requireAligned(inputs, ["TE", "seTE"], { min: 2, positive: false, allowMissing: missingPolicy.allowMissing });
        if (inputs.seTE.some(value => !Number.isNaN(value) && value <= 0)) {
          throw new RangeError("Generic meta-analysis standard errors must be strictly positive.");
        }
        if (inputs.effectScaleConfirmed !== true || typeof inputs.effectMeasure !== "string" || !inputs.effectMeasure) {
          throw new RangeError("Generic meta-analysis requires an explicitly confirmed common effect scale.");
        }
        args = [inputs.TE, inputs.seTE, { ...options, sm: inputs.effectMeasure }];
        break;
      case "continuous-outcome-meta-analysis":
        missingPolicy = requireMetaMissingPolicy(inputs, ["n1", "m1", "sd1", "n2", "m2", "sd2"]);
        requireAligned(inputs, ["n1", "m1", "sd1", "n2", "m2", "sd2"], { min: 2, allowMissing: missingPolicy.allowMissing });
        if (inputs.effectMeasure && !["MD", "SMD", "ROM"].includes(inputs.effectMeasure)) throw new RangeError("Unsupported continuous effect measure.");
        if (inputs.effectMeasure === "ROM" && [...inputs.m1, ...inputs.m2].some(x => x <= 0)) throw new RangeError("ROM requires strictly positive group means.");
        if ([...inputs.n1, ...inputs.n2].some(x => !Number.isNaN(x) && (!Number.isInteger(x) || x <= 0)) ||
            [...inputs.sd1, ...inputs.sd2].some(x => !Number.isNaN(x) && x < 0)) {
          throw new RangeError("Continuous study sample sizes and SDs are invalid.");
        }
        args = [inputs.n1, inputs.m1, inputs.sd1, inputs.n2, inputs.m2, inputs.sd2, { ...options, sm: inputs.effectMeasure || "MD" }];
        break;
      case "binary-outcome-meta-analysis":
        missingPolicy = requireMetaMissingPolicy(inputs, ["e1", "n1", "e2", "n2"]);
        requireAligned(inputs, ["e1", "n1", "e2", "n2"], { min: 2, integer: true, nonnegative: true, allowMissing: missingPolicy.allowMissing });
        if (!["RR", "OR", "RD"].includes(inputs.effectMeasure) ||
            !["MH", "Inverse", "Peto"].includes(inputs.poolingMethod) ||
            !["only0", "all", "if0all"].includes(inputs.methodIncr ?? "only0") ||
            (inputs.poolingMethod === "Peto" && inputs.effectMeasure !== "OR")) {
          throw new RangeError("Binary meta-analysis requires a compatible, explicit effect measure and pooling method.");
        }
        for (let i = 0; i < studyCount; i++) if (inputs.n1[i] <= 0 || inputs.n2[i] <= 0 || inputs.e1[i] > inputs.n1[i] || inputs.e2[i] > inputs.n2[i]) throw new RangeError("Binary event counts must satisfy 0 <= events <= positive totals.");
        const increment = inputs.incr ?? 0.5;
        if (typeof increment !== "number" || !Number.isFinite(increment) || increment < 0) {
          throw new RangeError("Binary meta-analysis continuity correction must be a finite non-negative number.");
        }
        args = [inputs.e1, inputs.n1, inputs.e2, inputs.n2, {
          ...options, sm: inputs.effectMeasure, method: inputs.poolingMethod,
          incr: increment, methodIncr: inputs.methodIncr ?? "only0",
          allstudies: inputs.allstudies ?? false, MHexact: inputs.MHexact ?? false,
        }];
        break;
      case "single-proportion-meta-analysis":
        missingPolicy = requireMetaMissingPolicy(inputs, ["event", "n"]);
        requireAligned(inputs, ["event", "n"], { min: 2, integer: true, nonnegative: true, allowMissing: missingPolicy.allowMissing });
        for (let i = 0; i < studyCount; i++) if (inputs.n[i] <= 0 || inputs.event[i] > inputs.n[i]) throw new RangeError("Single-proportion counts must satisfy 0 <= events <= positive totals.");
        if (inputs.model === "glmm") {
          const glmmOptions = { ...(inputs.options || {}),
            methodRandomCi: options.methodRandomCi, level: options.level, levelMa: options.levelMa,
            levelPredict: options.levelPredict, studlab: inputs.studyIds.map(String) };
          delete glmmOptions.methodTau;
          delete glmmOptions.methodTauCi;
          args = [inputs.event, inputs.n, glmmOptions];
          return metaExecutionResult(methodId, "metapropGlmm", inputs,
            requireFunction(api, "metapropGlmm")(...args));
        }
        if (inputs.transformation !== undefined && !["PLOGIT", "PFT", "PAS", "PRAW", "PLN"].includes(inputs.transformation)) {
          throw new RangeError("Unsupported single-proportion transformation.");
        }
        args = [inputs.event, inputs.n, { ...options, sm: inputs.transformation || "PLOGIT" }];
        break;
      case "correlation-meta-analysis":
        missingPolicy = requireMetaMissingPolicy(inputs, ["cor", "n"]);
        requireAligned(inputs, ["cor", "n"], { min: 2, allowMissing: missingPolicy.allowMissing });
        if (inputs.correlationTypeConfirmed !== true || inputs.adjustmentStatusConfirmed !== true ||
            inputs.cor.some(x => !Number.isNaN(x) && (x <= -1 || x >= 1)) ||
            inputs.n.some(x => !Number.isNaN(x) && (!Number.isInteger(x) || x <= 3))) {
          throw new RangeError("Correlation meta-analysis requires harmonized correlations strictly inside (-1, 1), sample sizes > 3, and confirmed correlation/adjustment definitions.");
        }
        if (inputs.transformation !== undefined && !["ZCOR", "COR"].includes(inputs.transformation)) {
          throw new RangeError("Unsupported correlation meta-analysis scale.");
        }
        args = [inputs.cor, inputs.n, { ...options, sm: inputs.transformation || "ZCOR" }];
        break;
      case "incidence-rate-meta-analysis":
        if (inputs.rateType === "single") {
          missingPolicy = requireMetaMissingPolicy(inputs, ["event", "time"]);
          requireAligned(inputs, ["event", "time"], { min: 2, nonnegative: true, allowMissing: missingPolicy.allowMissing });
          if (inputs.event.some(value => !Number.isNaN(value) && !Number.isInteger(value))) throw new RangeError("Incidence events must be integer counts.");
          if (inputs.time.some(x => x <= 0)) throw new RangeError("Person-time must be strictly positive.");
          if (inputs.transformation !== undefined && !["IRLN", "IR", "IRS", "IRFT"].includes(inputs.transformation)) {
            throw new RangeError("Unsupported single-rate transformation.");
          }
          args = [inputs.event, inputs.time, { ...options, sm: inputs.transformation || "IRLN" }];
        } else if (inputs.rateType === "two-group") {
          missingPolicy = requireMetaMissingPolicy(inputs, ["e1", "t1", "e2", "t2"]);
          requireAligned(inputs, ["e1", "t1", "e2", "t2"], { min: 2, nonnegative: true, allowMissing: missingPolicy.allowMissing });
          if ([...inputs.e1, ...inputs.e2].some(value => !Number.isNaN(value) && !Number.isInteger(value))) throw new RangeError("Incidence events must be integer counts.");
          if ([...inputs.t1, ...inputs.t2].some(x => x <= 0)) throw new RangeError("Both group person-times must be strictly positive.");
          if (inputs.effectMeasure !== undefined && !["IRR", "IRD"].includes(inputs.effectMeasure)) {
            throw new RangeError("Unsupported two-group incidence-rate effect measure.");
          }
          args = [inputs.e1, inputs.t1, inputs.e2, inputs.t2, { ...options, sm: inputs.effectMeasure || "IRR" }];
          return metaExecutionResult(methodId, "metainc", inputs, requireFunction(api, "metainc")(...args));
        } else {
          throw new RangeError("Choose single-rate or two-group incidence-rate inputs explicitly.");
        }
        break;
    }
    return metaExecutionResult(methodId, exportName, inputs, requireFunction(api, exportName)(...args));
  }

  if (Object.hasOwn(SECONDARY_EXPORTS, methodId)) {
    if (methodId === "meta-regression-study-level-moderators") {
      if (inputs.prespecifiedModeratorsConfirmed !== true || inputs.ecologicalLimitAcknowledged !== true ||
          !inputs.metaResult || !Array.isArray(inputs.moderators)) {
        throw new RangeError("Meta-regression requires a pooled result, prespecified study-level moderators, and ecological-inference acknowledgement.");
      }
      const studyIds = inputs.metaStudyIds ?? inputs.metaResult.studlab;
      if (!Array.isArray(inputs.metaResult.studlab) || !Array.isArray(studyIds) ||
          studyIds.length !== inputs.metaResult.studlab.length ||
          !Array.isArray(inputs.moderatorStudyIds) || inputs.moderatorStudyIds.length !== studyIds.length ||
          !Array.isArray(inputs.moderators) || inputs.moderators.length !== studyIds.length) {
        throw new RangeError("Meta-regression requires one moderator row and one study ID for every study in the primary meta-analysis input.");
      }
      if (studyIds.map(String).join("\\0") !== inputs.metaResult.studlab.map(String).join("\\0") ||
          studyIds.map(String).join("\\0") !== inputs.moderatorStudyIds.map(String).join("\\0")) {
        throw new RangeError("Meta-regression moderator rows must follow the exact original study order of the primary meta-analysis.");
      }
      const k = inputs.metaResult.k;
      const usage = inputs.metaResult.dataUsage;
      if (!usage || usage.unit !== "study" || usage.nInput !== studyIds.length ||
          usage.nUsed !== k || !Array.isArray(usage.dropped)) {
        throw new RangeError("Meta-regression requires complete primary-analysis study-usage metadata.");
      }
      const droppedRows = usage.dropped.flatMap(item => {
        if (!item || typeof item !== "object" || !Array.isArray(item.rows)) {
          throw new RangeError("Meta-regression requires a complete primary-analysis omission map.");
        }
        return item.rows;
      });
      const droppedSet = new Set(droppedRows);
      if (droppedRows.some(index => !Number.isInteger(index) || index < 0 || index >= studyIds.length) ||
          droppedSet.size !== droppedRows.length || droppedSet.size !== studyIds.length - k) {
        throw new RangeError("Meta-regression requires a complete primary-analysis omission map.");
      }
      const expectedIncludedStudyIds = studyIds.filter((_, index) => !droppedSet.has(index)).map(String);
      const metaIncludedStudyIds = inputs.metaIncludedStudyIds ?? expectedIncludedStudyIds;
      if (!Array.isArray(metaIncludedStudyIds) || metaIncludedStudyIds.length !== k ||
          metaIncludedStudyIds.map(String).join("\\0") !== expectedIncludedStudyIds.join("\\0")) {
        throw new RangeError("Meta-regression included-study IDs must exactly match the primary meta-analysis omission map and study order.");
      }
      const moderatorCount = inputs.moderators[0]?.length ?? 0;
      const includedSet = new Set(expectedIncludedStudyIds);
      if (!Number.isInteger(k) || moderatorCount < 1 || metaIncludedStudyIds.length <= moderatorCount + 1 ||
          inputs.moderators.some((row, index) => !Array.isArray(row) || row.length !== moderatorCount ||
            row.some(value => typeof value !== "number" ||
              (!Number.isFinite(value) && !(Number.isNaN(value) && !includedSet.has(String(studyIds[index]))))))) {
        throw new RangeError("Meta-regression requires a complete finite moderator matrix and positive residual degrees of freedom (included k > moderators + 1).");
      }
      const result = requireFunction(api, "metareg")(inputs.metaResult, inputs.moderators);
      return { methodId, apiFunction: "metareg", result: validateMetaResult(result, "metareg"), calculationStatus: "calculated",
        interpretationWarning: "Study-level associations are ecological and do not establish individual-level or causal effects.",
        interpretationReviewRequired: true };
    }
    if (!inputs.metaResult || !Number.isInteger(inputs.metaResult.k) || inputs.metaResult.k < 2) {
      throw new RangeError("A valid primary meta-analysis result is required.");
    }
    if (methodId === "funnel-asymmetry-diagnostic") {
      if (inputs.metaResult.k < 10 || inputs.lowPowerAcknowledged !== true ||
          !["Egger", "Begg", "Thompson", "Harbord", "Peters"].includes(inputs.method)) {
        throw new RangeError("Funnel asymmetry testing requires at least ten studies, an explicit method, and low-power acknowledgement.");
      }
      const options = { ...(inputs.options || {}), method: inputs.method };
      if (["Harbord", "Peters"].includes(inputs.method)) {
        if (inputs.binaryCountsConfirmed !== true || !inputs.counts ||
            !Array.isArray(inputs.metaResult.studlab) || !Array.isArray(inputs.countsStudyIds) ||
            inputs.metaResult.k !== inputs.metaResult.studlab.length ||
            inputs.countsStudyIds.map(String).join("\\0") !== inputs.metaResult.studlab.map(String).join("\\0")) {
          throw new RangeError("Harbord/Peters require confirmed binary 2x2 counts aligned to every included study; primary-analysis omissions must be resolved first.");
        }
        const countKeys = ["e1", "n1", "e2", "n2"];
        const arrays = countKeys.map(key => inputs.counts[key]);
        const nStudies = inputs.metaResult.studlab.length;
        if (arrays.some(values => !Array.isArray(values) || values.length !== nStudies ||
            values.some(value => typeof value !== "number" || !Number.isInteger(value) || value < 0))) {
          throw new RangeError("Harbord/Peters counts must be finite non-negative integer arrays aligned to all studies.");
        }
        if (inputs.counts.e1.some((value, i) => value > inputs.counts.n1[i]) ||
            inputs.counts.e2.some((value, i) => value > inputs.counts.n2[i]) ||
            inputs.counts.n1.some(value => value <= 0) || inputs.counts.n2.some(value => value <= 0)) {
          throw new RangeError("Harbord/Peters counts must have positive denominators and events no greater than totals.");
        }
        if (!["OR", "RR"].includes(inputs.metaResult.sm)) {
          throw new RangeError("Harbord/Peters require a binary odds-ratio or risk-ratio meta-analysis.");
        }
        options.counts = inputs.counts;
      }
      const result = requireFunction(api, "metabias")(inputs.metaResult, options);
      return { methodId, apiFunction: "metabias", result: validateMetaResult(result, "metabias"), calculationStatus: "calculated",
        interpretationWarning: "A non-significant test does not establish absence of publication bias.",
        interpretationReviewRequired: true };
    }
    if (inputs.sensitivityAnalysisOnly !== true) throw new RangeError("Trim-and-fill is available only as a sensitivity analysis.");
    if (inputs.metaResult.k < 3) throw new RangeError("Trim-and-fill requires at least three studies with usable weight.");
    if (!Array.isArray(inputs.metaResult.seTE) ||
        new Set(inputs.metaResult.seTE.filter(value => typeof value === "number" && Number.isFinite(value))).size < 2) {
      throw new RangeError("Trim-and-fill requires variation in the included studies' standard errors for its asymmetry regression.");
    }
    const result = requireFunction(api, "trimfill")(inputs.metaResult, { ...(inputs.options || {}) });
    return { methodId, apiFunction: "trimfill", result: validateMetaResult(result, "trimfill"), calculationStatus: "calculated",
      interpretationWarning: "Trim-and-fill is a sensitivity analysis, not a definitive correction for publication bias.",
      interpretationReviewRequired: true };
  }

  throw new RangeError(`Unsupported priority method: ${String(methodId)}`);
}
