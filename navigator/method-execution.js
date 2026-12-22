function factorValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  if (typeof value === "number" && Number.isNaN(value)) return null;
  return String(value);
}

/**
 * Execute the verified Pearson chi-square test for independence.
 * Factor preparation is limited to converting category labels to strings and
 * mapping missing cells to null; all contingency-table statistics are delegated
 * to the pinned rStats.js chisqTest implementation.
 *
 * @param {Record<string, unknown[]>} data Column-oriented data currently loaded in the browser.
 * @param {string} columnA Name of the first selected categorical column.
 * @param {string} columnB Name of the second selected categorical column.
 * @param {(x: readonly (string | null)[], y: readonly (string | null)[], options: { correct: boolean }) => object} chisqTest rStats.js public test function.
 * @returns {{ methodId: string, columnA: string, columnB: string, result: object }}
 */
export function executePearsonChiSquare(data, columnA, columnB, chisqTest) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof columnA !== "string" || !columnA || typeof columnB !== "string" || !columnB) {
    throw new TypeError("Two selected column names are required.");
  }
  if (columnA === columnB) throw new Error("Select two distinct categorical columns.");
  const x = data[columnA];
  const y = data[columnB];
  if (!Array.isArray(x) || !Array.isArray(y)) throw new Error("A selected categorical column is unavailable.");
  if (x.length !== y.length) throw new Error("Selected categorical columns have different row counts.");
  if (typeof chisqTest !== "function") throw new TypeError("The pinned rStats.js chisqTest export is unavailable.");

  const result = chisqTest(x.map(factorValue), y.map(factorValue), { correct: true });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js chisqTest returned an invalid result.");
  return { methodId: "pearson-chi-square-independence", columnA, columnB, result };
}



/**
 * Prepare per-group success/failure counts for rStats.js propTest.
 * This performs only data aggregation; the test statistic, p-value, and
 * confidence interval are calculated by propTest.
 */
export function buildIndependentProportionsTable(
  data, groupColumn, outcomeColumn, eventLevel, groupLevels, outcomeLevels, referenceGroupLevel
) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof groupColumn !== "string" || !groupColumn ||
      typeof outcomeColumn !== "string" || !outcomeColumn) {
    throw new TypeError("A group column and a binary outcome column are required.");
  }
  if (groupColumn === outcomeColumn) throw new Error("Group and outcome must be different columns.");
  const groups = data[groupColumn], outcomes = data[outcomeColumn];
  if (!Array.isArray(groups) || !Array.isArray(outcomes)) {
    throw new Error("A selected group or outcome column is unavailable.");
  }
  if (groups.length !== outcomes.length) {
    throw new Error("Selected group and outcome columns have different row counts.");
  }
  if (!Array.isArray(groupLevels) || groupLevels.length < 2 ||
      new Set(groupLevels.map(String)).size !== groupLevels.length) {
    throw new RangeError("At least two distinct observed groups are required.");
  }
  if (!Array.isArray(outcomeLevels) || outcomeLevels.length !== 2 ||
      new Set(outcomeLevels.map(String)).size !== 2) {
    throw new RangeError("The selected outcome must have exactly two observed levels.");
  }
  const event = String(eventLevel);
  const outcomeSet = new Set(outcomeLevels.map(String));
  if (!outcomeSet.has(event)) throw new RangeError("The event level is not one of the observed outcome levels.");

  let orderedGroups = groupLevels.map(String);
  if (orderedGroups.length === 2) {
    if (referenceGroupLevel === undefined || referenceGroupLevel === null) {
      throw new RangeError("Choose the first group for the two-group risk-difference contrast.");
    }
    const reference = String(referenceGroupLevel);
    if (!orderedGroups.includes(reference)) throw new RangeError("The reference group is not an observed group.");
    orderedGroups = [reference, orderedGroups.find(level => level !== reference)];
  } else if (referenceGroupLevel !== undefined && referenceGroupLevel !== null) {
    throw new RangeError("A reference group is used only for a two-group contrast.");
  }

  const summaries = orderedGroups.map(group => ({
    group, successes: 0, failures: 0, missingOutcome: 0
  }));
  const index = new Map(summaries.map((summary, i) => [summary.group, i]));
  let missingRows = 0;
  let missingGroupRows = 0;
  let missingOutcomeRows = 0;
  let completeRows = 0;
  for (let i = 0; i < groups.length; i++) {
    const group = factorValue(groups[i]);
    const outcome = factorValue(outcomes[i]);
    if (group === null) {
      missingRows++;
      missingGroupRows++;
      continue;
    }
    const groupIndex = index.get(group);
    if (groupIndex === undefined) {
      throw new RangeError("The observed group values do not match the confirmed group levels.");
    }
    if (outcome === null) {
      missingRows++;
      missingOutcomeRows++;
      summaries[groupIndex].missingOutcome++;
      continue;
    }
    if (!outcomeSet.has(outcome)) {
      throw new RangeError("The observed outcome values do not match the confirmed binary levels.");
    }
    if (outcome === event) summaries[groupIndex].successes++;
    else summaries[groupIndex].failures++;
    completeRows++;
  }
  if (summaries.some(summary => summary.successes + summary.failures === 0)) {
    throw new RangeError("Every selected group must have at least one complete binary outcome.");
  }
  return {
    table: summaries.map(summary => [summary.successes, summary.failures]),
    groupLevels: orderedGroups,
    groupSummaries: summaries.map(summary => ({
      ...summary,
      denominator: summary.successes + summary.failures
    })),
    totalRows: groups.length,
    completeRows,
    missingRows,
    missingGroupRows,
    missingOutcomeRows,
    eventLevel: event
  };
}

/**
 * Execute the asymptotic equality-of-proportions test with the pinned
 * rStats.js propTest export. The adapter does not calculate inferential
 * statistics or expected counts locally.
 */
export function executeIndependentProportions(
  data, groupColumn, outcomeColumn, eventLevel, groupLevels, outcomeLevels,
  referenceGroupLevel, propTest
) {
  if (typeof propTest !== "function") throw new TypeError("The pinned rStats.js propTest export is unavailable.");
  const prepared = buildIndependentProportionsTable(
    data, groupColumn, outcomeColumn, eventLevel, groupLevels, outcomeLevels, referenceGroupLevel
  );
  const result = propTest(prepared.table);
  if (!result || typeof result !== "object") throw new TypeError("rStats.js propTest returned an invalid result.");
  return {
    methodId: "independent-proportions-test",
    groupColumn,
    outcomeColumn,
    ...prepared,
    result
  };
}


/** Prepare two independent binary groups for a prespecified absolute risk-difference equivalence test. */
export function prepareBinomDifferenceEquivalenceInputs(
 data,groupColumn,outcomeColumn,eventLevel,groupLevels,outcomeLevels,referenceGroupLevel,
 missingHandling,independentUnitsConfirmed,measurementType,measurementTypeConfirmed,
 margin,marginConfirmed,marginSource,equivalenceScale
){
 if(measurementType!=="binary"||measurementTypeConfirmed!==true)throw new RangeError("A scientifically confirmed binary outcome is required.");
 if(independentUnitsConfirmed!==true)throw new RangeError("Two independent Bernoulli samples must be explicitly confirmed.");
 if(!Array.isArray(groupLevels)||groupLevels.length!==2)throw new RangeError("Exactly two independent groups are required.");
 if(!Array.isArray(outcomeLevels)||outcomeLevels.length!==2)throw new RangeError("The outcome must have exactly two observed binary levels.");
 if(typeof margin!=="number"||!Number.isFinite(margin)||!(margin>0&&margin<1))throw new RangeError("The risk-difference equivalence margin must be in (0, 1).");
 if(marginConfirmed!==true||typeof marginSource!=="string"||marginSource.trim()===""||equivalenceScale!=="proportion-difference")
  throw new RangeError("A justified, prespecified absolute risk-difference margin and its source are required.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(missingHandling))
  throw new RangeError("Missing rows require an explicit prespecified complete-case policy.");
 const prepared=buildIndependentProportionsTable(data,groupColumn,outcomeColumn,eventLevel,groupLevels,outcomeLevels,referenceGroupLevel);
 if(prepared.missingRows>0&&missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("Incomplete rows may be excluded only under a prespecified complete-case policy.");
 const counts=prepared.groupSummaries.map(group=>({group:group.group,successes:group.successes,failures:group.failures,denominator:group.denominator,proportion:group.successes/group.denominator}));
 return {...prepared,counts,margin,marginConfirmed,marginSource:marginSource.trim(),equivalenceScale,missingHandling,independentUnitsConfirmed:true};
}

/** Execute the Miettinen–Nurminen two-proportion TOST; all inferential calculations remain in rStats.js. */
export function executeBinomDifferenceEquivalence(
 data,groupColumn,outcomeColumn,eventLevel,groupLevels,outcomeLevels,referenceGroupLevel,
 missingHandling,independentUnitsConfirmed,measurementType,measurementTypeConfirmed,
 margin,marginConfirmed,marginSource,equivalenceScale,binomDiffEquivalenceTest
){
 if(typeof binomDiffEquivalenceTest!=="function")throw new TypeError("The pinned rStats.js binomDiffEquivalenceTest export is required.");
 const prepared=prepareBinomDifferenceEquivalenceInputs(data,groupColumn,outcomeColumn,eventLevel,groupLevels,outcomeLevels,referenceGroupLevel,
  missingHandling,independentUnitsConfirmed,measurementType,measurementTypeConfirmed,margin,marginConfirmed,marginSource,equivalenceScale);
 const first=prepared.counts[0],second=prepared.counts[1];
 const result=binomDiffEquivalenceTest(first.successes,first.denominator,second.successes,second.denominator,{margin,alpha:0.05,method:"mn"});
 const validPair=value=>Array.isArray(value)&&value.length===2&&value.every(Number.isFinite);
 if(!result||result.method!=="mn"||result.statisticName!=="z"||!validPair(result.statistic)||!validPair(result.pValues)||
  result.pValues.some(value=>value<0||value>1)||!Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||
  Math.abs(result.pValue-Math.max(...result.pValues))>1e-12||!["rejected","not rejected"].includes(result.result)||
  !validPair(result.confInt)||!(result.confInt[0]<result.confInt[1])||result.confInt[0]<-1||result.confInt[1]>1||
  result.confLevel!==0.9||result.alpha!==0.05||result.margin!==margin||
  !Number.isFinite(result.estimate)||Math.abs(result.estimate-(first.proportion-second.proportion))>1e-12||
  !Array.isArray(result.warnings)||result.warnings.some(value=>typeof value!=="string")){
  throw new TypeError("rStats.js binomDiffEquivalenceTest returned an invalid risk-difference equivalence result.");
 }
 return {methodId:"binom-difference-equivalence",groupColumn,outcomeColumn,...prepared,result};
}

/**
 * Build a square transition table from two paired categorical columns.
 * Category labels must match exactly; no sorted-position relabeling is allowed.
 */
export function buildPairedCategoricalSquareTable(
  data, baselineColumn, followUpColumn, baselineLevels, followUpLevels
) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof baselineColumn !== "string" || !baselineColumn ||
      typeof followUpColumn !== "string" || !followUpColumn) {
    throw new TypeError("Baseline and follow-up columns are required.");
  }
  if (baselineColumn === followUpColumn) throw new Error("Baseline and follow-up must be different columns.");
  const baseline = data[baselineColumn], followUp = data[followUpColumn];
  if (!Array.isArray(baseline) || !Array.isArray(followUp)) {
    throw new Error("A selected paired categorical column is unavailable.");
  }
  if (baseline.length !== followUp.length) {
    throw new Error("Paired categorical columns have different row counts.");
  }
  if (!Array.isArray(baselineLevels) || baselineLevels.length < 3 ||
      new Set(baselineLevels.map(String)).size !== baselineLevels.length) {
    throw new RangeError("At least three distinct observed categories are required.");
  }
  if (!Array.isArray(followUpLevels) ||
      baselineLevels.length !== followUpLevels.length ||
      !baselineLevels.every(level => followUpLevels.map(String).includes(String(level))) ||
      !followUpLevels.every(level => baselineLevels.map(String).includes(String(level)))) {
    throw new RangeError("Baseline and follow-up must have the same observed category set.");
  }
  const categories = baselineLevels.map(String);
  const index = new Map(categories.map((category, i) => [category, i]));
  const table = categories.map(() => categories.map(() => 0));
  let completePairs = 0;
  let missingPairs = 0;
  for (let i = 0; i < baseline.length; i++) {
    const before = factorValue(baseline[i]);
    const after = factorValue(followUp[i]);
    if (before === null || after === null) {
      missingPairs++;
      continue;
    }
    const row = index.get(before), column = index.get(after);
    if (row === undefined || column === undefined) {
      throw new RangeError("Observed paired values do not match the confirmed category set.");
    }
    table[row][column]++;
    completePairs++;
  }
  return { table, categories, completePairs, missingPairs, totalRows: baseline.length };
}

export function executeStuartMaxwell(data, baselineColumn, followUpColumn, baselineLevels, followUpLevels, stuartMaxwellTest) {
  if (typeof stuartMaxwellTest !== "function") throw new TypeError("The pinned rStats.js stuartMaxwellTest export is unavailable.");
  const prepared = buildPairedCategoricalSquareTable(data, baselineColumn, followUpColumn, baselineLevels, followUpLevels);
  const result = stuartMaxwellTest(prepared.table);
  if (!result || typeof result !== "object") throw new TypeError("rStats.js stuartMaxwellTest returned an invalid result.");
  return { methodId: "stuart-maxwell-marginal-homogeneity", baselineColumn, followUpColumn, ...prepared, result };
}

export function executeBowker(data, baselineColumn, followUpColumn, baselineLevels, followUpLevels, mcnemarTest) {
  if (typeof mcnemarTest !== "function") throw new TypeError("The pinned rStats.js mcnemarTest export is unavailable.");
  const prepared = buildPairedCategoricalSquareTable(data, baselineColumn, followUpColumn, baselineLevels, followUpLevels);
  const result = mcnemarTest(prepared.table);
  if (!result || typeof result !== "object") throw new TypeError("rStats.js mcnemarTest returned an invalid result.");
  return { methodId: "bowker-symmetry-test", baselineColumn, followUpColumn, ...prepared, result };
}


/**
 * Convert complete nominal ratings from 3+ rater columns into the numeric
 * subject-by-rater matrix required by rStats.js kappamFleiss.
 */
export function buildFleissRatingsMatrix(data, raterColumns, categoryLevelsByColumn) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (!Array.isArray(raterColumns) || raterColumns.length < 3 ||
      new Set(raterColumns).size !== raterColumns.length ||
      raterColumns.some(name => typeof name !== "string" || !name)) {
    throw new RangeError("At least three distinct rater columns are required.");
  }
  if (!Array.isArray(categoryLevelsByColumn) || categoryLevelsByColumn.length !== raterColumns.length ||
      categoryLevelsByColumn.some(levels => !Array.isArray(levels))) {
    throw new RangeError("Category-level metadata is required for every rater column.");
  }
  const columns = raterColumns.map(name => data[name]);
  if (columns.some(column => !Array.isArray(column))) {
    throw new Error("A selected rater column is unavailable.");
  }
  const subjectCount = columns[0].length;
  if (columns.some(column => column.length !== subjectCount)) {
    throw new Error("Selected rater columns have different subject counts.");
  }
  if (subjectCount < 2) throw new RangeError("At least two subjects are required.");
  const categories = categoryLevelsByColumn[0].map(String);
  if (categories.length < 2 || new Set(categories).size !== categories.length) {
    throw new RangeError("At least two distinct nominal categories are required.");
  }
  const categorySet = new Set(categories);
  for (const levels of categoryLevelsByColumn) {
    const normalized = (levels || []).map(String);
    if (normalized.length !== categories.length ||
        normalized.some(level => !categorySet.has(level)) ||
        categories.some(level => !normalized.includes(level))) {
      throw new RangeError("All selected raters must use the same observed category set.");
    }
  }
  const categoryIndex = new Map(categories.map((category, index) => [category, index]));
  const matrix = Array.from({ length: subjectCount }, () => new Array(raterColumns.length));
  for (let subject = 0; subject < subjectCount; subject++) {
    for (let rater = 0; rater < raterColumns.length; rater++) {
      const rating = factorValue(columns[rater][subject]);
      if (rating === null) {
        throw new RangeError("Fleiss kappa requires complete ratings; missing values are not allowed.");
      }
      const code = categoryIndex.get(rating);
      if (code === undefined) {
        throw new RangeError("An observed rating does not match the confirmed nominal category set.");
      }
      matrix[subject][rater] = code;
    }
  }
  return {
    matrix,
    raterColumns: [...raterColumns],
    categoryLevels: categories,
    subjectCount,
    raterCount: raterColumns.length,
    categoryCount: categories.length
  };
}

/**
 * Execute Fleiss' nominal kappa and its z test using rStats.js kappamFleiss.
 * The adapter only validates and codes labels; it performs no agreement math.
 */
export function executeFleissKappa(data, raterColumns, categoryLevelsByColumn, kappamFleiss) {
  if (typeof kappamFleiss !== "function") throw new TypeError("The pinned rStats.js kappamFleiss export is unavailable.");
  const prepared = buildFleissRatingsMatrix(data, raterColumns, categoryLevelsByColumn);
  const result = kappamFleiss(prepared.matrix, { exact: false });
  if (!result || !Number.isFinite(result.value) ||
      !Number.isFinite(result.statistic) || !Number.isFinite(result.pValue)) {
    throw new RangeError("Fleiss kappa or its z test is undefined for this ratings matrix.");
  }
  return { methodId: "fleiss-kappa-multiple-raters", ...prepared, result };
}


/**
 * Prepare paired numeric method measurements for rStats.js blandAltman.
 * Missing values become NaN so the public API applies its documented
 * complete-pair omission; no differences or limits are computed here.
 */
/**
 * Prepare a complete respondent-by-item matrix for rStats.js cronbachAlpha.
 * Item order is exactly the user's selected order. No score coercion,
 * reverse coding, imputation, or item deletion is performed.
 */
/**
 * Prepare a complete subject-by-rater matrix for the public rStats.js icc API.
 * Column order is exactly the user's selected order; no imputation or coercion.
 */
export function prepareIccRatings(data, ratingColumns) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (!Array.isArray(ratingColumns) || ratingColumns.length < 2 ||
      ratingColumns.some(name => typeof name !== "string" || !name) ||
      new Set(ratingColumns).size !== ratingColumns.length) {
    throw new RangeError("At least two distinct rating columns are required.");
  }
  const columns = ratingColumns.map(name => data[name]);
  if (columns.some(column => !Array.isArray(column))) {
    throw new Error("A selected ICC rating column is unavailable.");
  }
  const subjectCount = columns[0].length;
  if (subjectCount < 2) throw new RangeError("At least two subjects are required for ICC.");
  if (columns.some(column => column.length !== subjectCount)) {
    throw new Error("Selected ICC rating columns have different row counts.");
  }
  const matrix = Array.from({ length: subjectCount }, (_, row) =>
    columns.map(column => {
      const value = column[row];
      if (value === null || value === undefined ||
          (typeof value === "string" && value.trim() === "") ||
          (typeof value === "number" && Number.isNaN(value))) {
        throw new RangeError("The public icc API requires a complete rating matrix; missing values are not allowed.");
      }
      if (typeof value !== "number") {
        throw new TypeError("All ICC ratings must be numeric.");
      }
      if (!Number.isFinite(value)) {
        throw new RangeError("ICC ratings must be finite numbers.");
      }
      return value;
    })
  );
  return {
    matrix,
    ratingColumns: [...ratingColumns],
    subjectCount,
    raterCount: ratingColumns.length
  };
}

const ICC_FORM_MAP = Object.freeze({
  "oneway-random-agreement": {
    model: "oneway", type: "agreement", modelNumber: 1,
    modelLabel: "One-way random-effects", definitionLabel: "Absolute agreement"
  },
  "twoway-random-agreement": {
    model: "twoway", type: "agreement", modelNumber: 2,
    modelLabel: "Two-way random-effects", definitionLabel: "Absolute agreement"
  },
  "twoway-mixed-consistency": {
    model: "twoway", type: "consistency", modelNumber: 3,
    modelLabel: "Two-way mixed-effects", definitionLabel: "Consistency"
  }
});

/**
 * Map one of the six supported Shrout–Fleiss forms to the lowercase rStats.js
 * icc API. r0 is fixed at zero; all inferential quantities come from the API.
 */
export function executeIcc(data, ratingColumns, options, icc) {
  if (typeof icc !== "function") {
    throw new TypeError("The pinned rStats.js icc export is unavailable.");
  }
  const form = ICC_FORM_MAP[options?.modelForm];
  if (!form) throw new RangeError("The selected ICC model form is not supported.");
  const unit = options?.unit;
  if (!["single", "average"].includes(unit)) {
    throw new RangeError("ICC unit must be single or average.");
  }
  const confLevel = typeof options?.confLevel === "number" ? options.confLevel : Number(options?.confLevel);
  if (![0.9, 0.95, 0.99].includes(confLevel)) {
    throw new RangeError("ICC confidence level must be 0.90, 0.95, or 0.99.");
  }
  const prepared = prepareIccRatings(data, ratingColumns);
  const apiOptions = { model: form.model, type: form.type, unit, r0: 0, confLevel };
  const result = icc(prepared.matrix, apiOptions);
  const numericFields = ["value", "Fvalue", "df1", "df2", "pValue", "lbound", "ubound"];
  if (!result || typeof result !== "object" ||
      numericFields.some(field => typeof result[field] !== "number") ||
      !Array.isArray(result.warnings) || result.warnings.some(warning => typeof warning !== "string")) {
    throw new TypeError("rStats.js icc returned an invalid result.");
  }
  const unitCode = unit === "single" ? "1" : "k";
  return {
    methodId: "intraclass-correlation-reliability",
    ...prepared,
    modelForm: options.modelForm,
    model: form.model,
    type: form.type,
    unit,
    confLevel,
    r0: 0,
    iccNumber: form.modelNumber,
    iccLabel: `ICC(${form.modelNumber},${unitCode})`,
    modelLabel: form.modelLabel,
    definitionLabel: form.definitionLabel,
    result
  };
}

export function prepareCronbachAlphaItems(data, itemColumns) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (!Array.isArray(itemColumns) || itemColumns.length < 2 ||
      itemColumns.some(name => typeof name !== "string" || !name) ||
      new Set(itemColumns).size !== itemColumns.length) {
    throw new RangeError("At least two distinct item columns are required.");
  }
  const columns = itemColumns.map(name => data[name]);
  if (columns.some(column => !Array.isArray(column))) {
    throw new Error("A selected scale item column is unavailable.");
  }
  const subjectCount = columns[0].length;
  if (subjectCount < 2) throw new RangeError("At least two respondents are required.");
  if (columns.some(column => column.length !== subjectCount)) {
    throw new Error("Selected scale item columns have different row counts.");
  }
  const matrix = Array.from({ length: subjectCount }, (_, row) =>
    columns.map(column => {
      const value = column[row];
      if (value === null || value === undefined ||
          (typeof value === "string" && value.trim() === "") ||
          (typeof value === "number" && Number.isNaN(value))) {
        throw new RangeError("Cronbach alpha requires complete item scores; missing values are not allowed.");
      }
      if (typeof value !== "number") {
        throw new TypeError("All Cronbach alpha item scores must be numeric.");
      }
      if (!Number.isFinite(value)) {
        throw new RangeError("Cronbach alpha item scores must be finite numbers.");
      }
      return value;
    })
  );
  return {
    matrix,
    itemColumns: [...itemColumns],
    subjectCount,
    itemCount: itemColumns.length
  };
}

/**
 * Delegate every internal-consistency statistic to the pinned rStats.js
 * cronbachAlpha export. The adapter only validates and arranges the matrix.
 */
export function executeCronbachAlpha(data, itemColumns, cronbachAlpha) {
  if (typeof cronbachAlpha !== "function") {
    throw new TypeError("The pinned rStats.js cronbachAlpha export is unavailable.");
  }
  const prepared = prepareCronbachAlphaItems(data, itemColumns);
  const result = cronbachAlpha(prepared.matrix);
  const numericFields = ["rawAlpha", "stdAlpha", "G6", "averageR"];
  if (!result || typeof result !== "object" ||
      numericFields.some(field => typeof result[field] !== "number" || result[field] === Infinity || result[field] === -Infinity) ||
      !Array.isArray(result.alphaDrop) || result.alphaDrop.length !== prepared.itemCount ||
      result.alphaDrop.some(value => typeof value !== "number" || value === Infinity || value === -Infinity) ||
      !Array.isArray(result.warnings) || result.warnings.some(warning => typeof warning !== "string")) {
    throw new TypeError("rStats.js cronbachAlpha returned an invalid result.");
  }
  return {
    methodId: "cronbach-alpha-internal-consistency",
    ...prepared,
    result
  };
}

export function prepareBlandAltmanPairs(data, xColumn, yColumn) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof xColumn !== "string" || !xColumn || typeof yColumn !== "string" || !yColumn) {
    throw new TypeError("Two measurement columns are required.");
  }
  if (xColumn === yColumn) throw new Error("The two measurement methods must use different columns.");
  const xSource = data[xColumn], ySource = data[yColumn];
  if (!Array.isArray(xSource) || !Array.isArray(ySource)) {
    throw new Error("A selected measurement column is unavailable.");
  }
  if (xSource.length !== ySource.length) {
    throw new Error("The two measurement columns have different row counts.");
  }
  const x = [], y = [];
  let completePairs = 0, missingPairs = 0;
  for (let i = 0; i < xSource.length; i++) {
    const xv = xSource[i], yv = ySource[i];
    const xMissing = xv === null || xv === undefined || xv === "" || Number.isNaN(xv);
    const yMissing = yv === null || yv === undefined || yv === "" || Number.isNaN(yv);
    if ((!xMissing && typeof xv !== "number") || (!yMissing && typeof yv !== "number")) {
      throw new TypeError("Bland–Altman measurements must be numeric.");
    }
    if ((!xMissing && !Number.isFinite(xv)) || (!yMissing && !Number.isFinite(yv))) {
      throw new RangeError("Bland–Altman measurements must not contain infinite values.");
    }
    if (xMissing || yMissing) {
      x.push(NaN);
      y.push(NaN);
      missingPairs++;
    } else {
      x.push(xv);
      y.push(yv);
      completePairs++;
    }
  }
  return { x, y, completePairs, missingPairs, totalRows: x.length };
}

/**
 * Delegate all Bland–Altman statistics and confidence intervals to rStats.js.
 * The acceptable margin is retained for interpretation only, not passed as an
 * inferential API option.
 */
/**
 * Execute regression-based Bland–Altman limits. The API itself fits the bias
 * and absolute-residual regressions; this adapter only prepares paired arrays.
 */
export function executeBlandAltmanRegression(data, xColumn, yColumn, mode, acceptableDifference, blandAltmanRegression) {
  if (typeof blandAltmanRegression !== "function") {
    throw new TypeError("The pinned rStats.js blandAltmanRegression export is unavailable.");
  }
  if (mode !== 1 && mode !== 2) throw new RangeError("A confirmed difference direction is required.");
  if (!(typeof acceptableDifference === "number" && Number.isFinite(acceptableDifference) && acceptableDifference > 0)) {
    throw new RangeError("A positive prespecified acceptable difference is required.");
  }
  const prepared = prepareBlandAltmanPairs(data, xColumn, yColumn);
  const two = 1.96;
  const result = blandAltmanRegression(prepared.x, prepared.y, { two, mode });
  const lineFields = ["bias", "absResidual", "sd", "lower", "upper"];
  const validLine = line => line && typeof line === "object" &&
    typeof line.intercept === "number" && typeof line.slope === "number";
  const arrays = ["means", "diffs", "fitted", "lowerLimit", "upperLimit"];
  if (!result || typeof result !== "object" || result.n !== prepared.completePairs ||
      arrays.some(field => !Array.isArray(result[field]) || result[field].length !== prepared.completePairs) ||
      lineFields.some(field => !validLine(result[field])) ||
      !Array.isArray(result.warnings) || result.warnings.some(warning => typeof warning !== "string")) {
    throw new TypeError("rStats.js blandAltmanRegression returned an invalid result.");
  }
  return {
    methodId: "bland-altman-regression-agreement",
    xColumn, yColumn, mode, acceptableDifference, two,
    ...prepared, result
  };
}

function isMissingRepeatedValue(value) {
  return value === null || value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    (typeof value === "number" && Number.isNaN(value));
}

function validateRepeatedMeasurement(value, label) {
  if (isMissingRepeatedValue(value)) return null;
  if (typeof value !== "number") throw new TypeError(label + " measurements must be numeric.");
  if (!Number.isFinite(value)) throw new RangeError(label + " measurements must be finite.");
  return value;
}

function validateSubjectId(value, label) {
  if (isMissingRepeatedValue(value)) throw new RangeError(label + " subject IDs must be present for every included measurement.");
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  throw new TypeError(label + " subject IDs must be strings or finite numbers.");
}

/**
 * Prepare the two distinct data structures supported by blandAltmanRepeated.
 * Varying true values retain paired row alignment; constant true values create
 * separate x/y replicate arrays and their corresponding subject labels.
 */
export function prepareBlandAltmanRepeated(data, xColumn, yColumn, subjectColumn, trueValue, ySubjectColumn = null) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (![xColumn, yColumn, subjectColumn].every(value => typeof value === "string" && value)) {
    throw new TypeError("Two measurement columns and an x-side subject ID column are required.");
  }
  if (xColumn === yColumn) throw new Error("The two measurement methods must use different columns.");
  const xSource = data[xColumn], ySource = data[yColumn], subjectSource = data[subjectColumn];
  if (![xSource, ySource, subjectSource].every(Array.isArray)) {
    throw new Error("A selected repeated-measures column is unavailable.");
  }
  if (xSource.length !== ySource.length || xSource.length !== subjectSource.length) {
    throw new Error("Selected repeated-measures columns have different row counts.");
  }
  if (!["varying", "constant"].includes(trueValue)) {
    throw new RangeError("Repeated Bland–Altman true-value structure must be varying or constant.");
  }
  if (trueValue === "varying") {
    const prepared = prepareBlandAltmanPairs(data, xColumn, yColumn);
    const subject = [];
    const counts = new Map();
    for (let i = 0; i < xSource.length; i++) {
      if (Number.isNaN(prepared.x[i]) || Number.isNaN(prepared.y[i])) {
        subject.push(subjectSource[i] ?? null);
        continue;
      }
      const id = validateSubjectId(subjectSource[i], "x/y");
      subject.push(id);
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    const repeatedSubjects = [...counts.values()].filter(count => count > 1).length;
    if (counts.size < 2) throw new RangeError("At least two subjects with complete paired measurements are required.");
    if (repeatedSubjects < 1) throw new RangeError("At least one subject must have repeated paired measurements.");
    const countsBySubject = [...counts.values()];
    return {
      x: prepared.x, y: prepared.y, subject,
      completePairs: prepared.completePairs, missingPairs: prepared.missingPairs,
      totalRows: prepared.totalRows, subjectCount: counts.size, repeatedSubjects,
      minPairsPerSubject: Math.min(...countsBySubject), maxPairsPerSubject: Math.max(...countsBySubject),
      unbalanced: new Set(countsBySubject).size > 1
    };
  }
  const ySubjectName = ySubjectColumn || subjectColumn;
  const ySubjectSource = data[ySubjectName];
  if (!Array.isArray(ySubjectSource) || ySubjectSource.length !== ySource.length) {
    throw new Error("The y-side subject ID column is unavailable or has a different row count.");
  }
  const x = [], subject = [], y = [], ySubject = [];
  const xCounts = new Map(), yCounts = new Map();
  let missingX = 0, missingY = 0;
  for (let i = 0; i < xSource.length; i++) {
    const xv = validateRepeatedMeasurement(xSource[i], "x");
    if (xv === null) missingX++;
    else {
      const id = validateSubjectId(subjectSource[i], "x");
      x.push(xv); subject.push(id);
      xCounts.set(id, (xCounts.get(id) || 0) + 1);
    }
    const yv = validateRepeatedMeasurement(ySource[i], "y");
    if (yv === null) missingY++;
    else {
      const id = validateSubjectId(ySubjectSource[i], "y");
      y.push(yv); ySubject.push(id);
      yCounts.set(id, (yCounts.get(id) || 0) + 1);
    }
  }
  const sharedSubjects = [...xCounts.keys()].filter(id => yCounts.has(id));
  if (sharedSubjects.length < 2) {
    throw new RangeError("At least two subjects must contribute measurements to both methods.");
  }
  const xRepeats = [...xCounts.values()].filter(count => count > 1).length;
  const yRepeats = [...yCounts.values()].filter(count => count > 1).length;
  if (xRepeats + yRepeats === 0) {
    throw new RangeError("At least one method must have repeated measurements within subjects.");
  }
  const xCountsArray = [...xCounts.values()], yCountsArray = [...yCounts.values()];
  return {
    x, y, subject, ySubject,
    xCount: x.length, yCount: y.length, missingX, missingY,
    subjectCount: sharedSubjects.length, xSubjectCount: xCounts.size, ySubjectCount: yCounts.size,
    xRepeatedSubjects: xRepeats, yRepeatedSubjects: yRepeats,
    minXPerSubject: Math.min(...xCountsArray), maxXPerSubject: Math.max(...xCountsArray),
    minYPerSubject: Math.min(...yCountsArray), maxYPerSubject: Math.max(...yCountsArray),
    unbalancedX: new Set(xCountsArray).size > 1, unbalancedY: new Set(yCountsArray).size > 1,
    ySubjectColumn: ySubjectName
  };
}

/**
 * Delegate repeated-measures limits and confidence intervals to rStats.js.
 * The adapter performs only row/subject preparation and structural validation.
 */
export function executeBlandAltmanRepeated(data, xColumn, yColumn, subjectColumn, ySubjectColumn, options, blandAltmanRepeated) {
  if (typeof blandAltmanRepeated !== "function") {
    throw new TypeError("The pinned rStats.js blandAltmanRepeated export is unavailable.");
  }
  const trueValue = options?.trueValue;
  if (!["varying", "constant"].includes(trueValue)) {
    throw new RangeError("Repeated Bland–Altman true-value structure must be varying or constant.");
  }
  const mode = options?.mode;
  if (mode !== 1 && mode !== 2) throw new RangeError("A confirmed difference direction is required.");
  const acceptableDifference = options?.acceptableDifference;
  if (!(typeof acceptableDifference === "number" && Number.isFinite(acceptableDifference) && acceptableDifference > 0)) {
    throw new RangeError("A positive prespecified acceptable difference is required.");
  }
  const method = trueValue === "constant" ? "zou" : options?.method;
  if (!["anova", "zou"].includes(method)) throw new RangeError("The varying true-value branch requires ANOVA or Zou method.");
  const needsConfidenceInterval = trueValue === "constant" || method === "zou";
  const confLevel = needsConfidenceInterval
    ? (typeof options?.confLevel === "number" ? options.confLevel : Number(options?.confLevel))
    : 0.95;
  if (needsConfidenceInterval && ![0.9, 0.95, 0.99].includes(confLevel)) {
    throw new RangeError("Repeated Bland–Altman confidence level must be 0.90, 0.95, or 0.99.");
  }
  const prepared = prepareBlandAltmanRepeated(data, xColumn, yColumn, subjectColumn, trueValue, ySubjectColumn);
  const two = 1.96;
  const apiOptions = { trueValue, two, mode, method, confLevel };
  if (trueValue === "constant") apiOptions.ySubject = prepared.ySubject;
  const result = blandAltmanRepeated(prepared.x, prepared.y, prepared.subject, apiOptions);
  const numericFields = ["meanDiff", "sd", "lowerLimit", "upperLimit", "subjects", "two", "confLevel"];
  if (!result || typeof result !== "object" ||
      numericFields.some(field => typeof result[field] !== "number") ||
      result.trueValue !== trueValue || result.method !== method ||
      !result.components || typeof result.components !== "object" ||
      !Array.isArray(result.warnings) || result.warnings.some(warning => typeof warning !== "string")) {
    throw new TypeError("rStats.js blandAltmanRepeated returned an invalid result.");
  }
  if (trueValue === "varying") {
    if (result.n !== prepared.completePairs ||
        !((method === "anova" && result.lowerLimitConfInt === null && result.upperLimitConfInt === null) ||
          (method === "zou" && Array.isArray(result.lowerLimitConfInt) && result.lowerLimitConfInt.length === 2 &&
            Array.isArray(result.upperLimitConfInt) && result.upperLimitConfInt.length === 2))) {
      throw new TypeError("rStats.js blandAltmanRepeated returned an invalid varying-true-value result.");
    }
  } else if (!Array.isArray(result.n) || result.n.length !== 2 ||
      result.n[0] !== prepared.xCount || result.n[1] !== prepared.yCount ||
      !Array.isArray(result.lowerLimitConfInt) || result.lowerLimitConfInt.length !== 2 ||
      !Array.isArray(result.upperLimitConfInt) || result.upperLimitConfInt.length !== 2) {
    throw new TypeError("rStats.js blandAltmanRepeated returned an invalid constant-true-value result.");
  }
  return {
    methodId: "bland-altman-repeated-measurements",
    xColumn, yColumn, subjectColumn, ySubjectColumn: trueValue === "constant" ? prepared.ySubjectColumn : null,
    trueValue, method, mode, two, confLevel, acceptableDifference,
    ...prepared, result
  };
}

export function executeBlandAltman(data, xColumn, yColumn, mode, acceptableDifference, blandAltman) {
  if (typeof blandAltman !== "function") throw new TypeError("The pinned rStats.js blandAltman export is unavailable.");
  if (mode !== 1 && mode !== 2) throw new RangeError("A confirmed difference direction is required.");
  if (!(typeof acceptableDifference === "number" && Number.isFinite(acceptableDifference) && acceptableDifference > 0)) {
    throw new RangeError("A positive prespecified acceptable difference is required.");
  }
  const prepared = prepareBlandAltmanPairs(data, xColumn, yColumn);
  const result = blandAltman(prepared.x, prepared.y, {
    two: 1.96, mode, confLevel: 0.95, ciMethod: "exact"
  });
  if (!result || typeof result !== "object" || result.n !== prepared.completePairs ||
      !Number.isFinite(result.meanDiff) || !Number.isFinite(result.lowerLimit) ||
      !Number.isFinite(result.upperLimit) || !Array.isArray(result.means) ||
      !Array.isArray(result.diffs)) {
    throw new TypeError("rStats.js blandAltman returned an invalid result.");
  }
  return {
    methodId: "bland-altman-method-agreement",
    xColumn, yColumn, mode, acceptableDifference,
    ...prepared, result
  };
}

function correlationMissing(value) {
  return value === null || value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    (typeof value === "number" && Number.isNaN(value));
}

function prepareCorrelationColumn(values, measurement, orderedLevels, columnLabel) {
  if (!Array.isArray(values)) throw new TypeError("A selected correlation column is unavailable.");
  if (measurement === "ordinal") {
    if (!Array.isArray(orderedLevels) || orderedLevels.length < 2 ||
        new Set(orderedLevels.map(String)).size !== orderedLevels.length) {
      throw new RangeError("Ordinal correlation requires a validated order of every observed category.");
    }
    const code = new Map(orderedLevels.map((level, index) => [String(level), index + 1]));
    const observed = new Set(values.filter(value => !correlationMissing(value)).map(String));
    if (observed.size !== code.size || [...observed].some(level => !code.has(level))) {
      throw new RangeError("The observed categories in " + columnLabel + " do not match the confirmed order.");
    }
    return values.map(value => {
      if (correlationMissing(value)) return Number.NaN;
      const key = String(value);
      if (!code.has(key)) throw new RangeError("The observed categories in " + columnLabel + " do not match the confirmed order.");
      return code.get(key);
    });
  }
  if (!["continuous", "positive-continuous"].includes(measurement)) {
    throw new RangeError("Correlation requires quantitative or explicitly ordered variables.");
  }
  return values.map(value => {
    if (correlationMissing(value)) return Number.NaN;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new RangeError("Non-missing values in " + columnLabel + " must be finite numbers.");
    }
    return value;
  });
}

/**
 * Execute a prespecified Pearson, Spearman, or Kendall correlation using the
 * pinned rStats.js corTest export. This adapter only validates roles, maps
 * explicitly ordered categories to numeric ranks, and counts complete pairs;
 * the coefficient, test statistic, p-value, and confidence interval are
 * calculated by rStats.js.
 */
export function executeCorrelation(
  data, columnA, columnB, measurementA, measurementB, target,
  orderedLevelsA, orderedLevelsB, corTest
) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof columnA !== "string" || !columnA || typeof columnB !== "string" || !columnB) {
    throw new TypeError("Two selected correlation columns are required.");
  }
  if (columnA === columnB) throw new Error("Select two distinct correlation variables.");
  const valuesA = data[columnA], valuesB = data[columnB];
  if (!Array.isArray(valuesA) || !Array.isArray(valuesB)) {
    throw new Error("A selected correlation column is unavailable.");
  }
  if (valuesA.length !== valuesB.length) {
    throw new Error("Selected correlation columns have different row counts.");
  }
  if (typeof corTest !== "function") throw new TypeError("The pinned rStats.js corTest export is unavailable.");

  const methods = { linear: "pearson", monotonic: "spearman", concordance: "kendall" };
  const method = methods[target];
  if (!method) throw new RangeError("A supported correlation target must be prespecified.");
  if (target === "linear" &&
      (!["continuous", "positive-continuous"].includes(measurementA) ||
       !["continuous", "positive-continuous"].includes(measurementB))) {
    throw new RangeError("Pearson correlation requires two quantitative variables.");
  }
  const x = prepareCorrelationColumn(valuesA, measurementA, orderedLevelsA, columnA);
  const y = prepareCorrelationColumn(valuesB, measurementB, orderedLevelsB, columnB);
  const completePairs = x.reduce((count, value, index) =>
    count + (!Number.isNaN(value) && !Number.isNaN(y[index]) ? 1 : 0), 0);
  const options = method === "pearson"
    ? { method, alternative: "two.sided", confLevel: 0.95 }
    : { method, alternative: "two.sided" };
  const result = corTest(x, y, options);
  if (!result || typeof result !== "object") throw new TypeError("rStats.js corTest returned an invalid result.");
  return {
    methodId: method === "pearson" ? "pearson-correlation" :
      method === "spearman" ? "spearman-rank-correlation" : "kendall-tau-correlation",
    columnA,
    columnB,
    measurementA,
    measurementB,
    target,
    method,
    completePairs,
    totalRows: valuesA.length,
    orderedLevelsA: measurementA === "ordinal" ? [...orderedLevelsA] : [],
    orderedLevelsB: measurementB === "ordinal" ? [...orderedLevelsB] : [],
    result
  };
}

function compareCodePoints(a, b) {
  const left = [...a].map(character => character.codePointAt(0));
  const right = [...b].map(character => character.codePointAt(0));
  const length = Math.min(left.length, right.length);
  for (let i = 0; i < length; i++) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return left.length - right.length;
}

/**
 * Prepare a two-way count table for the pinned rStats.js Fisher exact test.
 * This performs only complete-pair filtering and category counting; the exact
 * conditional test, odds-ratio estimate, and interval are delegated to rStats.js.
 */
export function buildContingencyTable(data, columnA, columnB) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof columnA !== "string" || !columnA || typeof columnB !== "string" || !columnB) {
    throw new TypeError("Two selected column names are required.");
  }
  if (columnA === columnB) throw new Error("Select two distinct categorical columns.");
  const x = data[columnA], y = data[columnB];
  if (!Array.isArray(x) || !Array.isArray(y)) throw new Error("A selected categorical column is unavailable.");
  if (x.length !== y.length) throw new Error("Selected categorical columns have different row counts.");

  const factorX = x.map(factorValue), factorY = y.map(factorValue);
  const rowLevels = [...new Set(factorX.filter(value => value !== null))].sort(compareCodePoints);
  const colLevels = [...new Set(factorY.filter(value => value !== null))].sort(compareCodePoints);
  if (rowLevels.length !== 2 || colLevels.length !== 2) {
    throw new RangeError("Fisher's exact test requires exactly two observed levels in each selected variable.");
  }
  const rowIndex = new Map(rowLevels.map((level, index) => [level, index]));
  const colIndex = new Map(colLevels.map((level, index) => [level, index]));
  const table = rowLevels.map(() => colLevels.map(() => 0));
  let completePairs = 0;
  for (let i = 0; i < factorX.length; i++) {
    const row = factorX[i], column = factorY[i];
    if (row === null || column === null) continue;
    table[rowIndex.get(row)][colIndex.get(column)]++;
    completePairs++;
  }
  return { rowLevels, colLevels, table, completePairs };
}

/**
 * Execute Fisher's two-sided conditional exact test for a confirmed 2×2 table.
 * All inferential calculations are delegated to the pinned rStats.js export.
 */
export function executeFisherExact(data, columnA, columnB, fisherTest) {
  if (typeof fisherTest !== "function") throw new TypeError("The pinned rStats.js fisherTest export is unavailable.");
  const contingency = buildContingencyTable(data, columnA, columnB);
  const result = fisherTest(contingency.table, {
    alternative: "two.sided",
    confInt: true,
    confLevel: 0.95
  });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js fisherTest returned an invalid result.");
  return {
    methodId: "fisher-exact-conditional-2x2",
    columnA,
    columnB,
    ...contingency,
    result
  };
}

/**
 * Execute Boschloo's unconditional exact test using explicitly selected group,
 * event, reference-group, and alternative roles. Table construction is data
 * preparation only; p-values and nuisance-parameter optimization are delegated
 * to the pinned rStats.js implementation.
 */
export function executeBoschloo(data, groupColumn, outcomeColumn, eventLevel, referenceGroupLevel, alternative, boschlooTest) {
  if (typeof boschlooTest !== "function") throw new TypeError("The pinned rStats.js boschlooTest export is unavailable.");
  if (!["two.sided", "less", "greater"].includes(alternative)) {
    throw new RangeError("A prespecified Boschloo alternative is required.");
  }
  const contingency = buildContingencyTable(data, groupColumn, outcomeColumn);
  if (!contingency.rowLevels.includes(referenceGroupLevel)) {
    throw new Error("The selected Boschloo reference group is not an observed group level.");
  }
  if (!contingency.colLevels.includes(eventLevel)) {
    throw new Error("The selected Boschloo event level is not an observed outcome level.");
  }
  const rowLevels = [referenceGroupLevel, ...contingency.rowLevels.filter(level => level !== referenceGroupLevel)];
  const colLevels = [eventLevel, ...contingency.colLevels.filter(level => level !== eventLevel)];
  const rowIndex = new Map(contingency.rowLevels.map((level, index) => [level, index]));
  const colIndex = new Map(contingency.colLevels.map((level, index) => [level, index]));
  const table = rowLevels.map(row => colLevels.map(column =>
    contingency.table[rowIndex.get(row)][colIndex.get(column)]
  ));
  const result = boschlooTest(table, { alternative, tsmethod: "square" });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js boschlooTest returned an invalid result.");
  return {
    methodId: "boschloo-unconditional-two-proportions",
    groupColumn,
    outcomeColumn,
    eventLevel,
    referenceGroupLevel,
    alternative,
    rowLevels,
    colLevels,
    table,
    completePairs: contingency.completePairs,
    result
  };
}

/**
 * Execute McNemar's paired-binary test after explicit category and time-role
 * confirmation. The adapter validates label alignment and prepares display
 * counts; the test statistic and p-value are delegated to rStats.js.
 */
export function executeMcNemar(data, baselineColumn, followUpColumn, positiveLevel, mcnemarTest) {
  if (typeof mcnemarTest !== "function") throw new TypeError("The pinned rStats.js mcnemarTest export is unavailable.");
  const contingency = buildContingencyTable(data, baselineColumn, followUpColumn);
  if (contingency.rowLevels.length !== 2 || contingency.colLevels.length !== 2 ||
      !contingency.rowLevels.every(level => contingency.colLevels.includes(level)) ||
      !contingency.colLevels.every(level => contingency.rowLevels.includes(level))) {
    throw new Error("McNemar requires the same two observed category labels in both paired columns.");
  }
  if (!contingency.rowLevels.includes(positiveLevel)) {
    throw new Error("The selected McNemar positive level is not observed in the paired columns.");
  }
  const baseline = data[baselineColumn].map(factorValue);
  const followUp = data[followUpColumn].map(factorValue);
  const result = mcnemarTest(baseline, followUp, { correct: true });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js mcnemarTest returned an invalid result.");
  const discordantPairs = contingency.table[0][1] + contingency.table[1][0];
  return {
    methodId: "mcnemar-paired-binary",
    baselineColumn,
    followUpColumn,
    positiveLevel,
    ...contingency,
    discordantPairs,
    result
  };
}

/**
 * Exact conditional McNemar test: binomial inference on one direction among
 * discordant pairs. The binomial p-value and Clopper-Pearson interval are
 * delegated to rStats.js; concordant pairs are excluded from n.
 */
export function executeExactMcNemar(data, baselineColumn, followUpColumn, positiveLevel, binomTest) {
  if (typeof binomTest !== "function") throw new TypeError("The pinned rStats.js binomTest export is unavailable.");
  const contingency = buildContingencyTable(data, baselineColumn, followUpColumn);
  if (contingency.rowLevels.length !== 2 || contingency.colLevels.length !== 2 ||
      !contingency.rowLevels.every(level => contingency.colLevels.includes(level)) ||
      !contingency.colLevels.every(level => contingency.rowLevels.includes(level))) {
    throw new Error("Exact McNemar requires the same two observed category labels in both paired columns.");
  }
  if (!contingency.rowLevels.includes(positiveLevel)) {
    throw new Error("The selected exact McNemar positive level is not observed in the paired columns.");
  }
  const negativeLevel = contingency.rowLevels.find(level => level !== positiveLevel);
  const rowIndex = new Map(contingency.rowLevels.map((level, index) => [level, index]));
  const colIndex = new Map(contingency.colLevels.map((level, index) => [level, index]));
  const b = contingency.table[rowIndex.get(negativeLevel)][colIndex.get(positiveLevel)];
  const c = contingency.table[rowIndex.get(positiveLevel)][colIndex.get(negativeLevel)];
  const discordantPairs = b + c;
  if (discordantPairs === 0) throw new RangeError("Exact McNemar is undefined when there are no discordant pairs.");
  const result = binomTest(b, discordantPairs, { p: 0.5, alternative: "two.sided", confLevel: 0.95 });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js binomTest returned an invalid result.");
  return {
    methodId: "exact-mcnemar-binomial",
    baselineColumn,
    followUpColumn,
    positiveLevel,
    negativeLevel,
    ...contingency,
    b,
    c,
    discordantPairs,
    result
  };
}
/**
 * Prepare paired numeric category codes for rStats.js kappa2. The mapping is
 * deterministic; ordinal order is supplied and confirmed by the user. Counts
 * and observed agreement are descriptive summaries, not a kappa calculation.
 */
export function prepareAgreementRatings(data, raterAColumn, raterBColumn, measurementScale, orderedLevels = []) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new TypeError("A column-oriented dataset is required.");
  if (typeof raterAColumn !== "string" || !raterAColumn || typeof raterBColumn !== "string" || !raterBColumn) {
    throw new TypeError("Two selected rater columns are required.");
  }
  if (raterAColumn === raterBColumn) throw new Error("Select two distinct rater columns.");
  const a = data[raterAColumn], b = data[raterBColumn];
  if (!Array.isArray(a) || !Array.isArray(b)) throw new Error("A selected rater column is unavailable.");
  if (a.length !== b.length) throw new Error("Selected rater columns have different row counts.");

  const valuesA = a.map(factorValue), valuesB = b.map(factorValue);
  const levelsA = [...new Set(valuesA.filter(value => value !== null))];
  const levelsB = [...new Set(valuesB.filter(value => value !== null))];
  if (levelsA.length < 2 || levelsA.length !== levelsB.length ||
      !levelsA.every(level => levelsB.includes(level)) || !levelsB.every(level => levelsA.includes(level))) {
    throw new Error("Cohen's kappa requires the same observed category labels in both rater columns.");
  }
  let levels;
  if (measurementScale === "nominal") {
    levels = [...levelsA].sort(compareCodePoints);
  } else if (measurementScale === "ordinal") {
    levels = orderedLevels.map(String);
    if (levels.length !== levelsA.length || new Set(levels).size !== levels.length ||
        !levels.every(level => levelsA.includes(level))) {
      throw new Error("The confirmed ordinal order must contain every observed category exactly once.");
    }
    if (levels.length > 9) {
      throw new RangeError("Weighted Cohen's kappa currently supports at most nine ordinal categories to preserve numeric level order in the pinned API.");
    }
  } else {
    throw new RangeError("Choose nominal or ordinal rating scale.");
  }
  const code = new Map(levels.map((level, index) => [level, index + 1]));
  const ratings = [];
  const table = levels.map(() => levels.map(() => 0));
  let completePairs = 0;
  for (let i = 0; i < valuesA.length; i++) {
    const left = valuesA[i], right = valuesB[i];
    if (left === null || right === null) {
      ratings.push([NaN, NaN]);
      continue;
    }
    ratings.push([code.get(left), code.get(right)]);
    table[code.get(left) - 1][code.get(right) - 1]++;
    completePairs++;
  }
  if (completePairs < 2) throw new RangeError("Cohen's kappa requires at least two complete rating pairs.");
  const observedAgreement = table.reduce((sum, row, index) => sum + row[index], 0) / completePairs;
  return { levels, ratings, table, completePairs, observedAgreement };
}

/**
 * Execute Cohen's kappa using the pinned rStats.js kappa2 export.
 */
export function executeCohenKappa(data, raterAColumn, raterBColumn, measurementScale, weight, orderedLevels, kappa2) {
  if (typeof kappa2 !== "function") throw new TypeError("The pinned rStats.js kappa2 export is unavailable.");
  if (measurementScale === "nominal" && weight !== "unweighted") {
    throw new RangeError("Nominal ratings require unweighted Cohen's kappa.");
  }
  if (measurementScale === "ordinal" && !["equal", "squared"].includes(weight)) {
    throw new RangeError("Ordinal ratings require a prespecified equal or squared weight.");
  }
  const prepared = prepareAgreementRatings(data, raterAColumn, raterBColumn, measurementScale, orderedLevels);
  const result = kappa2(prepared.ratings, { weight });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js kappa2 returned an invalid result.");
  if (!Number.isFinite(result.value)) throw new RangeError("Cohen's kappa is undefined for this rating distribution.");
  return {
    methodId: "cohen-kappa-two-raters",
    raterAColumn,
    raterBColumn,
    measurementScale,
    weight,
    ...prepared,
    result
  };
}



/**
 * Build the fixed-threshold 2×2 diagnostic table. This is data aggregation only;
 * all diagnostic measures and intervals are delegated to rStats.js diagnosticTests.
 *
 * Rows are index-test positive/negative; columns are reference-standard
 * positive/negative: [[TP, FP], [FN, TN]].
 */
export function buildDiagnosticAccuracyTable(
  data, indexTestColumn, referenceStandardColumn, positiveIndexLevel, positiveReferenceLevel, missingHandling
) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof indexTestColumn !== "string" || !indexTestColumn ||
      typeof referenceStandardColumn !== "string" || !referenceStandardColumn) {
    throw new TypeError("An index-test column and a reference-standard column are required.");
  }
  if (indexTestColumn === referenceStandardColumn) {
    throw new Error("The index test and reference standard must be different columns.");
  }
  const indexValues = data[indexTestColumn], referenceValues = data[referenceStandardColumn];
  if (!Array.isArray(indexValues) || !Array.isArray(referenceValues)) {
    throw new Error("A selected diagnostic column is unavailable.");
  }
  if (indexValues.length !== referenceValues.length) {
    throw new Error("Selected diagnostic columns have different row counts.");
  }
  const indexLevels = [...new Set(indexValues.map(factorValue).filter(value => value !== null))];
  const referenceLevels = [...new Set(referenceValues.map(factorValue).filter(value => value !== null))];
  if (indexLevels.length !== 2 || referenceLevels.length !== 2) {
    throw new RangeError("The index test and reference standard must each have exactly two observed levels.");
  }
  const positiveIndex = factorValue(positiveIndexLevel);
  const positiveReference = factorValue(positiveReferenceLevel);
  if (positiveIndex === null || !indexLevels.includes(positiveIndex)) {
    throw new RangeError("The selected index-test positive level is not observed in that column.");
  }
  if (positiveReference === null || !referenceLevels.includes(positiveReference)) {
    throw new RangeError("The selected reference-standard positive level is not observed in that column.");
  }
  const negativeIndex = indexLevels.find(level => level !== positiveIndex);
  const negativeReference = referenceLevels.find(level => level !== positiveReference);
  const table = [[0, 0], [0, 0]];
  let completePairs = 0, missingPairs = 0, missingIndexTest = 0, missingReferenceStandard = 0;
  for (let i = 0; i < indexValues.length; i++) {
    const indexValue = factorValue(indexValues[i]);
    const referenceValue = factorValue(referenceValues[i]);
    if (indexValue === null) missingIndexTest++;
    if (referenceValue === null) missingReferenceStandard++;
    if (indexValue === null || referenceValue === null) {
      missingPairs++;
      continue;
    }
    if (!indexLevels.includes(indexValue) || !referenceLevels.includes(referenceValue)) {
      throw new RangeError("A diagnostic result contains an unrecognized category.");
    }
    const row = indexValue === positiveIndex ? 0 : 1;
    const column = referenceValue === positiveReference ? 0 : 1;
    table[row][column]++;
    completePairs++;
  }
  if (missingPairs > 0 && missingHandling !== "exclude-complete-pairs-prespecified") {
    throw new Error("Missing test/reference pairs require a prespecified complete-pair exclusion rule.");
  }
  if (completePairs < 1) throw new RangeError("At least one complete index-test/reference-standard pair is required.");
  const rowTotals = table.map(row => row[0] + row[1]);
  const columnTotals = [table[0][0] + table[1][0], table[0][1] + table[1][1]];
  if (rowTotals.some(total => total === 0) || columnTotals.some(total => total === 0)) {
    throw new RangeError("Both positive and negative results must be present for the index test and reference standard.");
  }
  const zeroCellCount = table.flat().filter(count => count === 0).length;
  return {
    table, rowTotals, columnTotals, indexLevels, referenceLevels,
    positiveIndexLevel: positiveIndex, negativeIndexLevel: negativeIndex,
    positiveReferenceLevel: positiveReference, negativeReferenceLevel: negativeReference,
    totalRows: indexValues.length, completePairs, missingPairs, missingIndexTest,
    missingReferenceStandard, zeroCellCount
  };
}

function validateDiagnosticTestsResult(result, method, confLevel, hasTargetPrevalence) {
  if (!result || typeof result !== "object") {
    throw new TypeError("rStats.js diagnosticTests returned an invalid result.");
  }
  const measures = [
    "sensitivity", "specificity", "ppv", "npv", "lrPos", "lrNeg",
    "accuracy", "diagnosticOR", "prevalence", "apparentPrevalence", "youden", "nnd"
  ];
  for (const name of measures) {
    const measure = result[name];
    if (!measure || typeof measure !== "object" || typeof measure.estimate !== "number" ||
        !Array.isArray(measure.confInt) || measure.confInt.length !== 2 ||
        measure.confInt.some(value => typeof value !== "number")) {
      throw new TypeError("rStats.js diagnosticTests returned an invalid " + name + " measure.");
    }
  }
  if (result.method !== method || result.confLevel !== confLevel) {
    throw new TypeError("rStats.js diagnosticTests returned unexpected interval settings.");
  }
  if (!Array.isArray(result.warnings) || result.warnings.some(warning => typeof warning !== "string")) {
    throw new TypeError("rStats.js diagnosticTests returned invalid warnings.");
  }
  if (hasTargetPrevalence &&
      (typeof result.ppvAtPrevalence !== "number" || typeof result.npvAtPrevalence !== "number")) {
    throw new TypeError("rStats.js diagnosticTests did not return prevalence-adjusted predictive values.");
  }
}

/**
 * Execute rStats.js diagnosticTests after confirming the diagnostic study design.
 * The adapter only validates categories and aggregates counts; it does not
 * calculate sensitivity, specificity, predictive values, likelihood ratios,
 * accuracy, diagnostic odds ratios, or confidence intervals.
 */
export function executeDiagnosticAccuracy(
  data, indexTestColumn, referenceStandardColumn, positiveIndexLevel, positiveReferenceLevel,
  options, diagnosticTests
) {
  if (typeof diagnosticTests !== "function") {
    throw new TypeError("The pinned rStats.js diagnosticTests export is unavailable.");
  }
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Diagnostic-accuracy study settings are required.");
  }
  if (options.independentSubjectsConfirmed !== "independent-one-row-per-subject") {
    throw new Error("Diagnostic accuracy requires one independent subject per row.");
  }
  if (options.referenceStandardVerification !== "all-participants-same-reference") {
    throw new Error("The same reference standard must be applied to all included subjects.");
  }
  if (typeof options.referenceStandardDescription !== "string" || !options.referenceStandardDescription.trim()) {
    throw new Error("Describe the reference standard before running diagnostic accuracy.");
  }
  if (!["representative-or-consecutive", "case-control-or-enriched"].includes(options.samplingFramework)) {
    throw new Error("Confirm whether the sample is representative/consecutive or case-control/enriched.");
  }
  const requestedMethod = options.intervalMethod === "unsure" ? "exact" : options.intervalMethod;
  if (!["exact", "wilson", "jeffreys"].includes(requestedMethod)) {
    throw new RangeError("Choose exact, Wilson, or Jeffreys proportion intervals.");
  }
  const confLevel = Number(options.confLevel);
  if (!(confLevel > 0 && confLevel < 1)) {
    throw new RangeError("The confidence level must be strictly between 0 and 1.");
  }
  const targetPrevalence = options.targetPrevalence === undefined ||
    options.targetPrevalence === null || options.targetPrevalence === ""
    ? undefined : Number(options.targetPrevalence);
  if (targetPrevalence !== undefined && !(targetPrevalence > 0 && targetPrevalence < 1)) {
    throw new RangeError("Target-population prevalence must be strictly between 0 and 1.");
  }
  const prepared = buildDiagnosticAccuracyTable(
    data, indexTestColumn, referenceStandardColumn,
    positiveIndexLevel, positiveReferenceLevel, options.missingHandling
  );
  const apiOptions = { method: requestedMethod, confLevel };
  if (targetPrevalence !== undefined) apiOptions.prevalence = targetPrevalence;
  const result = diagnosticTests(prepared.table, apiOptions);
  validateDiagnosticTestsResult(result, requestedMethod, confLevel, targetPrevalence !== undefined);
  const predictiveValueMode = targetPrevalence !== undefined
    ? "target-prevalence"
    : (options.samplingFramework === "representative-or-consecutive" ? "sample-prevalence" : "suppressed");
  return {
    methodId: "binary-diagnostic-accuracy",
    indexTestColumn, referenceStandardColumn,
    referenceStandardDescription: options.referenceStandardDescription,
    samplingFramework: options.samplingFramework,
    targetPrevalence,
    intervalMethod: requestedMethod,
    confLevel,
    predictiveValueMode,
    ...prepared,
    result
  };
}


/**
 * Validate a prespecified binary reference and continuous marker for ROC analysis.
 * Only complete-case preparation is local; ROC/AUC inference is delegated to rStats.js.
 */
export function prepareRocInputs(data, referenceColumn, markerColumn, controlLevel, caseLevel, direction, missingHandling) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof referenceColumn !== "string" || !referenceColumn ||
      typeof markerColumn !== "string" || !markerColumn) {
    throw new TypeError("A reference-standard column and a marker column are required.");
  }
  if (referenceColumn === markerColumn) throw new Error("Reference standard and marker must be different columns.");
  const reference = data[referenceColumn], marker = data[markerColumn];
  if (!Array.isArray(reference) || !Array.isArray(marker)) {
    throw new Error("A selected ROC reference or marker column is unavailable.");
  }
  if (reference.length !== marker.length) throw new Error("Selected ROC columns have different row counts.");
  if (controlLevel === undefined || controlLevel === null || caseLevel === undefined || caseLevel === null ||
      String(controlLevel) === String(caseLevel)) {
    throw new RangeError("Distinct control and case levels must be selected explicitly.");
  }
  if (![ "<", ">" ].includes(direction)) {
    throw new RangeError("The expected marker direction must be selected explicitly.");
  }
  if (!["exclude-complete-pairs-prespecified", "no-missing-values"].includes(missingHandling)) {
    throw new RangeError("A prespecified complete-case policy is required when preparing ROC data.");
  }
  const control = String(controlLevel), disease = String(caseLevel);
  let missingRows = 0, completeRows = 0, controls = 0, cases = 0;
  const response = [], predictor = [];
  for (let i = 0; i < reference.length; i++) {
    const label = factorValue(reference[i]);
    const value = marker[i];
    const markerMissing = value === null || value === undefined ||
      (typeof value === "string" && value.trim() === "") ||
      (typeof value === "number" && Number.isNaN(value));
    if (label === null || markerMissing) {
      missingRows++;
      continue;
    }
    if (label !== control && label !== disease) {
      throw new RangeError("Observed reference values do not match the confirmed control/case levels.");
    }
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError("The ROC marker must contain finite numeric values.");
    }
    response.push(label);
    predictor.push(value);
    if (label === control) controls++;
    else cases++;
    completeRows++;
  }
  if (missingRows > 0 && missingHandling !== "exclude-complete-pairs-prespecified") {
    throw new RangeError("Missing reference/marker pairs require a prespecified complete-case policy.");
  }
  if (controls < 2 || cases < 2) {
    throw new RangeError("At least two complete controls and two complete cases are required for DeLong inference.");
  }
  return {
    response, predictor, referenceColumn, markerColumn,
    controlLevel: control, caseLevel: disease, direction,
    totalRows: reference.length, completeRows, missingRows, controls, cases
  };
}

/**
 * Execute single-marker ROC, full AUC, and DeLong confidence interval.
 * The adapter does not calculate ROC coordinates, AUC, variance, or intervals.
 */
export function executeRoc(data, referenceColumn, markerColumn, controlLevel, caseLevel, direction, missingHandling, roc, auc, ciAuc, confLevel = 0.95) {
  if (typeof roc !== "function" || typeof auc !== "function" || typeof ciAuc !== "function") {
    throw new TypeError("The pinned rStats.js roc, auc, and ciAuc exports are required.");
  }
  if (![0.9, 0.95, 0.99].includes(Number(confLevel))) {
    throw new RangeError("ROC AUC confidence level must be 0.90, 0.95, or 0.99.");
  }
  const prepared = prepareRocInputs(
    data, referenceColumn, markerColumn, controlLevel, caseLevel, direction, missingHandling
  );
  const curve = roc(prepared.response, prepared.predictor, {
    levels: [prepared.controlLevel, prepared.caseLevel],
    direction: prepared.direction,
    naRm: false
  });
  if (!curve || typeof curve !== "object" || !Array.isArray(curve.thresholds) ||
      !Array.isArray(curve.sensitivities) || !Array.isArray(curve.specificities) ||
      !Number.isFinite(curve.auc)) {
    throw new TypeError("rStats.js roc returned an invalid curve.");
  }
  const area = auc(curve);
  const interval = ciAuc(curve, { method: "delong", confLevel: Number(confLevel) });
  if (!area || !Number.isFinite(area.auc) ||
      !interval || !Array.isArray(interval.confInt) || interval.confInt.length !== 2 ||
      interval.confInt.some(value => !Number.isFinite(value))) {
    throw new TypeError("rStats.js auc or ciAuc returned an invalid result.");
  }
  return {
    methodId: "roc-auc-continuous-marker",
    ...prepared,
    curve,
    auc: area,
    interval
  };
}


/** Prepare two continuous markers measured on the same subjects for paired ROC comparison. */
export function preparePairedRocComparisonInputs(data, referenceColumn, marker1Column, marker2Column, controlLevel, caseLevel, direction1, direction2, missingHandling) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new TypeError("A column-oriented dataset is required.");
  const names=[referenceColumn,marker1Column,marker2Column];
  if(names.some(name=>typeof name!=="string"||!name))throw new TypeError("A reference-standard column and two marker columns are required.");
  if(new Set(names).size!==3)throw new Error("The reference standard and two markers must be different columns.");
  const [reference,marker1,marker2]=names.map(name=>data[name]);
  if(![reference,marker1,marker2].every(Array.isArray))throw new Error("A selected ROC comparison column is unavailable.");
  if(reference.length!==marker1.length||reference.length!==marker2.length)throw new Error("Selected ROC comparison columns have different row counts.");
  if(controlLevel===undefined||controlLevel===null||caseLevel===undefined||caseLevel===null||String(controlLevel)===String(caseLevel))throw new RangeError("Distinct control and case levels must be selected explicitly.");
  if(!["<",">"].includes(direction1)||!["<",">"].includes(direction2))throw new RangeError("The expected direction of each marker must be selected explicitly.");
  if(direction1!==direction2)throw new RangeError("The initial paired DeLong comparison requires the same prespecified marker direction for both curves.");
  if(!["exclude-complete-pairs-prespecified","no-missing-values"].includes(missingHandling))throw new RangeError("A prespecified complete-pair policy is required when preparing the paired ROC comparison.");
  const control=String(controlLevel),disease=String(caseLevel),response=[],predictor1=[],predictor2=[];
  let missingRows=0,controls=0,cases=0;
  const missingValue=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
  for(let i=0;i<reference.length;i++){
    const label=factorValue(reference[i]),v1=marker1[i],v2=marker2[i];
    if(label===null||missingValue(v1)||missingValue(v2)){missingRows++;continue;}
    if(label!==control&&label!==disease)throw new RangeError("Observed reference values do not match the confirmed control/case levels.");
    if(typeof v1!=="number"||!Number.isFinite(v1)||typeof v2!=="number"||!Number.isFinite(v2))throw new TypeError("Both ROC markers must contain finite numeric values.");
    response.push(label);predictor1.push(v1);predictor2.push(v2);
    if(label===control)controls++;else cases++;
  }
  if(missingRows>0&&missingHandling!=="exclude-complete-pairs-prespecified")throw new RangeError("Missing reference/marker pairs require a prespecified complete-pair policy.");
  if(controls<2||cases<2)throw new RangeError("At least two complete controls and two complete cases are required for paired DeLong inference.");
  return {response,predictor1,predictor2,referenceColumn,marker1Column,marker2Column,controlLevel:control,caseLevel:disease,direction:direction1,totalRows:reference.length,completeRows:response.length,missingRows,controls,cases};
}

/** Execute paired DeLong comparison; rStats.js supplies both curves and all inference. */
export function executePairedRocComparison(data,referenceColumn,marker1Column,marker2Column,controlLevel,caseLevel,direction1,direction2,missingHandling,roc,rocTest,confLevel=0.95){
  if(typeof roc!=="function"||typeof rocTest!=="function")throw new TypeError("The pinned rStats.js roc and rocTest exports are required.");
  if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("ROC comparison confidence level must be 0.90, 0.95, or 0.99.");
  const prepared=preparePairedRocComparisonInputs(data,referenceColumn,marker1Column,marker2Column,controlLevel,caseLevel,direction1,direction2,missingHandling);
  const options={levels:[prepared.controlLevel,prepared.caseLevel],direction:prepared.direction,naRm:false};
  const curve1=roc(prepared.response,prepared.predictor1,options),curve2=roc(prepared.response,prepared.predictor2,options);
  for(const curve of [curve1,curve2])if(!curve||typeof curve!=="object"||!Array.isArray(curve.thresholds)||!Number.isFinite(curve.auc))throw new TypeError("rStats.js roc returned an invalid curve.");
  const comparison=rocTest(curve1,curve2,{method:"delong",paired:true,confLevel:Number(confLevel)});
  if(!comparison||!Array.isArray(comparison.estimate)||comparison.estimate.length!==2||comparison.estimate.some(value=>!Number.isFinite(value))||
     !Number.isFinite(comparison.pValue)||!Number.isFinite(comparison.statistic)||!Array.isArray(comparison.confInt)||comparison.confInt.length!==2||
     comparison.confInt.some(value=>!Number.isFinite(value)))throw new TypeError("rStats.js rocTest returned an invalid paired comparison.");
  return {methodId:"compare-two-roc-curves",...prepared,curve1,curve2,comparison};
}


/** Prepare two disjoint independent cohorts, each with its own reference and marker observations. */
export function prepareUnpairedRocComparisonInputs(data,referenceColumn,cohortColumn,marker1Column,marker2Column,controlLevel,caseLevel,cohort1Level,cohort2Level,direction1,direction2,missingHandling){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 const names=[referenceColumn,cohortColumn,marker1Column,marker2Column];
 if(names.some(name=>typeof name!=="string"||!name))throw new TypeError("A reference, cohort, and two marker columns are required.");
 if(new Set(names).size!==4)throw new Error("The reference, cohort, and two marker columns must be distinct.");
 const [reference,cohort,marker1,marker2]=names.map(name=>data[name]);
 if(![reference,cohort,marker1,marker2].every(Array.isArray))throw new Error("A selected unpaired ROC comparison column is unavailable.");
 if(new Set([reference.length,cohort.length,marker1.length,marker2.length]).size!==1)throw new Error("Selected unpaired ROC comparison columns have different row counts.");
 if(controlLevel==null||caseLevel==null||String(controlLevel)===String(caseLevel))throw new RangeError("Distinct control and case levels must be selected explicitly.");
 if(cohort1Level==null||cohort2Level==null||String(cohort1Level)===String(cohort2Level))throw new RangeError("Two distinct cohort levels must be selected explicitly.");
 if(!["<",">"].includes(direction1)||!["<",">"].includes(direction2))throw new RangeError("The expected direction of each marker must be selected explicitly.");
 if(direction1!==direction2)throw new RangeError("The initial unpaired DeLong comparison requires the same prespecified marker direction for both curves.");
 if(!["exclude-complete-pairs-prespecified","no-missing-values"].includes(missingHandling))throw new RangeError("A prespecified within-cohort complete-case policy is required when missing values exist.");
 const control=String(controlLevel),disease=String(caseLevel),group1=String(cohort1Level),group2=String(cohort2Level);
 const response1=[],predictor1=[],response2=[],predictor2=[];
 let missingRows1=0,missingRows2=0,controls1=0,cases1=0,controls2=0,cases2=0;
 const missingValue=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 for(let i=0;i<reference.length;i++){
  const label=factorValue(reference[i]),group=factorValue(cohort[i]),v1=marker1[i],v2=marker2[i];
  if(group===null)throw new RangeError("Every row must belong to one of the two confirmed independent cohorts.");
  if(group!==group1&&group!==group2)throw new RangeError("Observed cohort values do not match the two confirmed cohort levels.");
  const has1=!missingValue(v1),has2=!missingValue(v2);
  if(has1&&has2)throw new RangeError("The two marker columns overlap on the same rows; independent cohorts must be disjoint.");
  if(group===group1){
   if(has2)throw new RangeError("The second marker must be missing in every first-cohort row.");
   if(label===null||!has1){missingRows1++;continue;}
   if(label!==control&&label!==disease)throw new RangeError("Observed reference values do not match the confirmed control/case levels.");
   if(typeof v1!=="number"||!Number.isFinite(v1))throw new TypeError("The first cohort marker must contain finite numeric values.");
   response1.push(label);predictor1.push(v1);if(label===control)controls1++;else cases1++;
  }else{
   if(has1)throw new RangeError("The first marker must be missing in every second-cohort row.");
   if(label===null||!has2){missingRows2++;continue;}
   if(label!==control&&label!==disease)throw new RangeError("Observed reference values do not match the confirmed control/case levels.");
   if(typeof v2!=="number"||!Number.isFinite(v2))throw new TypeError("The second cohort marker must contain finite numeric values.");
   response2.push(label);predictor2.push(v2);if(label===control)controls2++;else cases2++;
  }
 }
 const missingRows=missingRows1+missingRows2;
 if(missingRows>0&&missingHandling!=="exclude-complete-pairs-prespecified")throw new RangeError("Missing reference/marker pairs require a prespecified within-cohort complete-case policy.");
 if(controls1<2||cases1<2||controls2<2||cases2<2)throw new RangeError("Each independent cohort requires at least two complete controls and two complete cases for DeLong inference.");
 return {response1,predictor1,response2,predictor2,referenceColumn,cohortColumn,marker1Column,marker2Column,controlLevel:control,caseLevel:disease,cohort1Level:group1,cohort2Level:group2,direction:direction1,totalRows:reference.length,completeRows1:response1.length,completeRows2:response2.length,missingRows1,missingRows2,missingRows,controls1,cases1,controls2,cases2};
}

/** Execute unpaired DeLong comparison on two independently constructed ROC curves. */
export function executeUnpairedRocComparison(data,referenceColumn,cohortColumn,marker1Column,marker2Column,controlLevel,caseLevel,cohort1Level,cohort2Level,direction1,direction2,missingHandling,roc,rocTest){
 if(typeof roc!=="function"||typeof rocTest!=="function")throw new TypeError("The pinned rStats.js roc and rocTest exports are required.");
 const prepared=prepareUnpairedRocComparisonInputs(data,referenceColumn,cohortColumn,marker1Column,marker2Column,controlLevel,caseLevel,cohort1Level,cohort2Level,direction1,direction2,missingHandling);
 const options={levels:[prepared.controlLevel,prepared.caseLevel],direction:prepared.direction,naRm:false};
 const curve1=roc(prepared.response1,prepared.predictor1,options),curve2=roc(prepared.response2,prepared.predictor2,options);
 for(const curve of [curve1,curve2])if(!curve||typeof curve!=="object"||!Array.isArray(curve.thresholds)||!Number.isFinite(curve.auc))throw new TypeError("rStats.js roc returned an invalid curve.");
 const comparison=rocTest(curve1,curve2,{method:"delong",paired:false});
 if(!comparison||!Array.isArray(comparison.estimate)||comparison.estimate.length!==2||comparison.estimate.some(value=>!Number.isFinite(value))||
    !Number.isFinite(comparison.pValue)||!Number.isFinite(comparison.statistic))throw new TypeError("rStats.js rocTest returned an invalid unpaired comparison.");
 return {methodId:"compare-two-roc-curves",...prepared,curve1,curve2,comparison};
}


/** Prepare two independent samples for the verified Welch mean-difference route. */
export function prepareWelchInputs(data,outcomeColumn,groupColumn,group1Level,group2Level,missingHandling){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof outcomeColumn!=="string"||!outcomeColumn||typeof groupColumn!=="string"||!groupColumn||outcomeColumn===groupColumn)throw new Error("Distinct outcome and grouping columns are required.");
 const outcome=data[outcomeColumn],group=data[groupColumn];
 if(!Array.isArray(outcome)||!Array.isArray(group))throw new Error("A selected Welch outcome or grouping column is unavailable.");
 if(outcome.length!==group.length)throw new Error("The Welch outcome and grouping columns have different row counts.");
 if(group1Level==null||group2Level==null||String(group1Level)===String(group2Level))throw new RangeError("Two distinct group levels must be selected explicitly.");
 if(!["exclude-complete-cases-prespecified","no-missing-values"].includes(missingHandling))throw new RangeError("A prespecified complete-case policy is required when values are missing.");
 const level1=String(group1Level),level2=String(group2Level),sample1=[],sample2=[];
 let missingRows=0,missingOutcome1=0,missingOutcome2=0,missingGroupRows=0;
 const missingValue=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 for(let i=0;i<outcome.length;i++){
  const rawGroup=group[i],value=outcome[i];
  if(missingValue(rawGroup)){missingRows++;missingGroupRows++;continue;}
  const label=factorValue(rawGroup);
  if(label!==level1&&label!==level2)throw new RangeError("Observed group values do not match the two confirmed levels.");
  if(missingValue(value)){missingRows++;if(label===level1)missingOutcome1++;else missingOutcome2++;continue;}
  if(typeof value!=="number"||!Number.isFinite(value))throw new TypeError("The selected Welch outcome must contain finite numeric values.");
  if(label===level1)sample1.push(value);else sample2.push(value);
 }
 if(missingRows>0&&missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Missing outcome/group rows require a prespecified complete-case policy.");
 if(sample1.length<2||sample2.length<2)throw new RangeError("Welch's two-sample t-test requires at least two complete observations in each group.");
 return {sample1,sample2,outcomeColumn,groupColumn,group1Level:level1,group2Level:level2,totalRows:outcome.length,
  completeRows:sample1.length+sample2.length,missingRows,missingOutcome1,missingOutcome2,missingGroupRows,n1:sample1.length,n2:sample2.length};
}

/** Execute Welch's two-sample t-test; all inferential calculations are delegated to rStats.js. */
export function executeWelch(data,outcomeColumn,groupColumn,group1Level,group2Level,alternative,missingHandling,tTest,confLevel=0.95){
 if(typeof tTest!=="function")throw new TypeError("The pinned rStats.js tTest export is required.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Welch confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=prepareWelchInputs(data,outcomeColumn,groupColumn,group1Level,group2Level,missingHandling);
 const result=tTest(prepared.sample1,prepared.sample2,{varEqual:false,mu:0,alternative,confLevel:Number(confLevel)});
 if(!result||!Array.isArray(result.estimate)||result.estimate.length!==2||result.estimate.some(value=>!Number.isFinite(value))||
  !Number.isFinite(result.statistic)||!Number.isFinite(result.parameter)||!Number.isFinite(result.pValue)||
  result.pValue<0||result.pValue>1||!Array.isArray(result.confInt)||result.confInt.length!==2||
  result.confInt.some(value=>Number.isNaN(value))||!Number.isFinite(result.stdErr))throw new TypeError("rStats.js tTest returned an invalid Welch result.");
 return {methodId:"welch-two-independent-means",...prepared,alternative,confLevel:Number(confLevel),result};
}


/** Shared complete-case preparation for independent-group omnibus samples. */
function prepareIndependentGroupSamples(data,outcomeColumn,groupColumn,groupLevels,missingHandling,methodName,minimumGroups,minimumPerGroup,normalizeOutcome){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof outcomeColumn!=="string"||!outcomeColumn||typeof groupColumn!=="string"||!groupColumn||outcomeColumn===groupColumn)throw new Error("Distinct outcome and grouping columns are required.");
 const outcome=data[outcomeColumn],group=data[groupColumn];
 if(!Array.isArray(outcome)||!Array.isArray(group))throw new Error("A selected "+methodName+" outcome or grouping column is unavailable.");
 if(outcome.length!==group.length)throw new Error("The "+methodName+" outcome and grouping columns have different row counts.");
 if(!Array.isArray(groupLevels))throw new TypeError("The profile-confirmed group levels are required.");
 const levels=groupLevels.map(value=>String(value));
 const numberWords={1:"one",2:"two",3:"three"};
 if(levels.length<minimumGroups||new Set(levels).size!==levels.length)throw new RangeError(methodName+" requires at least "+(numberWords[minimumGroups]||minimumGroups)+" distinct confirmed groups.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-case policy is required when values are missing.");
 const grouped=levels.map(()=>[]),counts=levels.map(level=>({level,n:0}));
 let missingRows=0,missingOutcomeRows=0,missingGroupRows=0,completeRows=0;
 for(let i=0;i<outcome.length;i++){
  const label=factorValue(group[i]),raw=outcome[i];
  if(label===null){missingRows++;missingGroupRows++;continue;}
  const groupIndex=levels.indexOf(label);
  if(groupIndex<0)throw new RangeError("Observed group values do not match the profile-confirmed group levels.");
  if(raw===null||raw===undefined||(typeof raw==="string"&&raw.trim()==="")||(typeof raw==="number"&&Number.isNaN(raw))){
   missingRows++;missingOutcomeRows++;continue;
  }
  const value=normalizeOutcome(raw);
  if(typeof value!=="number"||!Number.isFinite(value))throw new TypeError("The selected "+methodName+" outcome must map to finite numeric values.");
  grouped[groupIndex].push(value);counts[groupIndex].n++;completeRows++;
 }
 if(missingRows>0&&missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Missing outcome/group rows require a prespecified complete-case policy.");
 const insufficient=counts.filter(group=>group.n<minimumPerGroup);
 if(insufficient.length)throw new RangeError("Every confirmed group must have at least "+(numberWords[minimumPerGroup]||minimumPerGroup)+" complete observation"+(minimumPerGroup===1?"":"s")+".");
 return {groups:grouped,groupCounts:counts,outcomeColumn,groupColumn,groupLevels:levels,totalRows:outcome.length,
  completeRows,missingRows,missingOutcomeRows,missingGroupRows,numberOfGroups:levels.length};
}

function prepareOneWayMeansInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,methodName){
 return prepareIndependentGroupSamples(data,outcomeColumn,groupColumn,groupLevels,missingHandling,methodName,3,2,
  raw=>typeof raw==="number"?raw:Number(raw));
}

export function prepareWelchOneWayInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling){
 return prepareOneWayMeansInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,"Welch one-way");
}

export function prepareClassicalOneWayInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling){
 return prepareOneWayMeansInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,"classical one-way");
}

/** Prepare numeric or explicitly ordered ordinal observations for Kruskal-Wallis. */
export function prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed){
 const outcome=data?.[outcomeColumn];
 if(measurementTypeConfirmed!==true)throw new RangeError("Kruskal-Wallis requires explicit measurement-scale confirmation.");
 let normalizeOutcome,ordinalOrderApplied=false,validatedOrder=[];
 if(measurementType==="continuous"){
  normalizeOutcome=raw=>{
   if(typeof raw!=="number"||!Number.isFinite(raw))throw new TypeError("A continuous Kruskal-Wallis outcome must contain finite numeric values.");
   return raw;
  };
 }else if(measurementType==="ordinal"){
  if(categoryOrderConfirmed!==true||!Array.isArray(orderedLevels)||orderedLevels.length<2)throw new RangeError("Ordinal Kruskal-Wallis requires an explicitly confirmed complete category order.");
  validatedOrder=orderedLevels.map(value=>String(value));
  if(new Set(validatedOrder).size!==validatedOrder.length||validatedOrder.some(value=>!value))throw new RangeError("The confirmed ordinal category order contains duplicates or empty levels.");
  if(!Array.isArray(outcome))throw new Error("The selected ordinal Kruskal-Wallis outcome column is unavailable.");
  const observed=new Set(outcome.filter(value=>value!==null&&value!==undefined&&!(typeof value==="string"&&value.trim()==="")&&!(typeof value==="number"&&Number.isNaN(value))).map(value=>String(value)));
  if(observed.size!==validatedOrder.length||validatedOrder.some(value=>!observed.has(value)))throw new RangeError("The confirmed ordinal order must include every observed outcome category exactly once.");
  const codes=new Map(validatedOrder.map((value,index)=>[value,index+1]));
  normalizeOutcome=raw=>{
   const code=codes.get(String(raw));
   if(code===undefined)throw new RangeError("An observed ordinal value is absent from the confirmed category order.");
   return code;
  };
  ordinalOrderApplied=true;
 }else{
  throw new RangeError("Kruskal-Wallis requires a confirmed continuous or ordinal outcome scale.");
 }
 const prepared=prepareIndependentGroupSamples(data,outcomeColumn,groupColumn,groupLevels,missingHandling,"Kruskal-Wallis",3,1,normalizeOutcome);
 return {...prepared,measurementType,ordinalOrderApplied,orderedLevels:ordinalOrderApplied?validatedOrder:undefined,
  sparseGroupLevels:prepared.groupCounts.filter(group=>group.n<5).map(group=>group.level)};
}
/** Execute Welch's one-way omnibus test; inference is delegated to rStats.js onewayTest. */
export function executeWelchOneWay(data,outcomeColumn,groupColumn,groupLevels,missingHandling,onewayTest){
 if(typeof onewayTest!=="function")throw new TypeError("The pinned rStats.js onewayTest export is required.");
 const prepared=prepareWelchOneWayInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling);
 const result=onewayTest(prepared.groups,{varEqual:false});
 if(!result||!Number.isFinite(result.statistic)||result.statistic<0||!Array.isArray(result.parameter)||result.parameter.length!==2||
  result.parameter.some(value=>!Number.isFinite(value)||value<=0)||Math.abs(result.parameter[0]-(prepared.numberOfGroups-1))>1e-10||
  !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1){
  throw new TypeError("rStats.js onewayTest returned an invalid Welch one-way result.");
 }
 return {methodId:"welch-one-way-means",...prepared,result};
}

/** Prepare a confirmed independent-group mean all-pairs input for Tukey or Games–Howell. */
function prepareMeanAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified,expectedCommonVariance,methodLabel,apiPrefix){
 if(measurementType!=="continuous"||measurementTypeConfirmed!==true)throw new RangeError(methodLabel+" requires an explicitly confirmed continuous outcome.");
 if(commonVarianceAssumed!==expectedCommonVariance)throw new RangeError(methodLabel+" requires the matching confirmed common-variance decision.");
 if(comparisonScope!=="all-pairs"||familySpecified!=="yes")throw new RangeError(methodLabel+" requires a prespecified all-pairs family.");
 if(!Array.isArray(groupLevels)||groupLevels.length<3)throw new RangeError(methodLabel+" requires at least three independent groups.");
 const prepared=prepareIndependentGroupSamples(data,outcomeColumn,groupColumn,groupLevels,missingHandling,methodLabel,3,2,
  raw=>typeof raw==="number"?raw:NaN);
 const apiGroupOrder=prepared.groupLevels.map((_,index)=>apiPrefix+"_GROUP_"+String(index+1).padStart(4,"0"));
 const apiToUserLevel=Object.fromEntries(apiGroupOrder.map((label,index)=>[label,prepared.groupLevels[index]]));
 const x=[],g=[];
 prepared.groups.forEach((values,index)=>values.forEach(value=>{x.push(value);g.push(apiGroupOrder[index]);}));
 return {...prepared,x,g,apiGroupOrder,apiToUserLevel,commonVarianceAssumed,comparisonScope,familySpecified,
  numberOfContrasts:prepared.numberOfGroups*(prepared.numberOfGroups-1)/2};
}

/** Prepare Tukey HSD/Tukey–Kramer inputs for a prespecified common-variance all-pairs family. */
export function prepareTukeyInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified){
 return prepareMeanAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
  commonVarianceAssumed,comparisonScope,familySpecified,true,"Tukey HSD","TUKEY");
}

/** Prepare Games–Howell inputs for a prespecified unequal-variance all-pairs family. */
export function prepareGamesHowellInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified){
 return prepareMeanAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
  commonVarianceAssumed,comparisonScope,familySpecified,false,"Games–Howell","GAMES_HOWELL");
}

function executeMeanAllPairs(prepared,apiFunction,methodId,expectedMethod,expectedAdjustment){
 const apiResult=apiFunction(prepared.x,prepared.g);
 const k=prepared.numberOfGroups;
 const matrixValid=(matrix,isPValue)=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every((row,rowIndex)=>
  Array.isArray(row)&&row.length===k-1&&row.every((value,columnIndex)=>{
   if(columnIndex>rowIndex)return Number.isNaN(value);
   return Number.isFinite(value)&&(isPValue?value>=0&&value<=1:true);
  }));
 if(!apiResult||apiResult.method!==expectedMethod||apiResult.pAdjustMethod!==expectedAdjustment||
  !matrixValid(apiResult.statistic,false)||!matrixValid(apiResult.pValue,true)||
  !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
  !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==k-1||
  apiResult.rowNames.some((label,index)=>label!==prepared.apiGroupOrder[index+1])||
  apiResult.colNames.some((label,index)=>label!==prepared.apiGroupOrder[index])||
  !Array.isArray(apiResult.warnings)||apiResult.warnings.some(value=>typeof value!=="string")){
  throw new TypeError("The pinned rStats.js all-pairs mean procedure returned an invalid result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:apiResult.colNames.map(label=>prepared.apiToUserLevel[label])};
 const comparisons=[];
 for(let rowIndex=0;rowIndex<k-1;rowIndex++)for(let columnIndex=0;columnIndex<=rowIndex;columnIndex++){
  comparisons.push({group1:result.colNames[columnIndex],group2:result.rowNames[rowIndex],
   statistic:result.statistic[rowIndex][columnIndex],simultaneousPValue:result.pValue[rowIndex][columnIndex]});
 }
 return {methodId,...prepared,result,comparisons,pValueInterpretation:"simultaneous-all-pairs"};
}

/** Execute Tukey HSD/Tukey–Kramer; all inferential calculations remain in rStats.js. */
export function executeTukey(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified,tukeyTest){
 if(typeof tukeyTest!=="function")throw new TypeError("The pinned rStats.js tukeyTest export is required.");
 const prepared=prepareTukeyInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
  commonVarianceAssumed,comparisonScope,familySpecified);
 return executeMeanAllPairs(prepared,tukeyTest,"tukey-hsd-all-pairs","Tukey's test","single-step");
}

/** Execute Games–Howell; simultaneous studentized-range probabilities remain in rStats.js. */
export function executeGamesHowell(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified,gamesHowellTest){
 if(typeof gamesHowellTest!=="function")throw new TypeError("The pinned rStats.js gamesHowellTest export is required.");
 const prepared=prepareGamesHowellInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
  commonVarianceAssumed,comparisonScope,familySpecified);
 return executeMeanAllPairs(prepared,gamesHowellTest,"games-howell-all-pairs","Games-Howell test","none");
}

/** Prepare complete independent continuous groups for the prespecified all-pairs Tamhane T2 family. */
export function prepareTamhaneT2Inputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified,requestedMeanPosthocProcedure){
 if(measurementType!=="continuous"||measurementTypeConfirmed!==true)throw new RangeError("Tamhane T2 requires an explicitly confirmed continuous outcome.");
 if(commonVarianceAssumed!==false)throw new RangeError("Tamhane T2 is reserved for an explicitly accepted unequal-variance setting.");
 if(comparisonScope!=="all-pairs"||familySpecified!=="yes"||requestedMeanPosthocProcedure!=="tamhane-t2")
  throw new RangeError("Tamhane T2 requires a prespecified all-pairs family and explicit method selection.");
 const prepared=prepareIndependentGroupSamples(data,outcomeColumn,groupColumn,groupLevels,missingHandling,"Tamhane T2",3,2,
  raw=>typeof raw==="number"?raw:Number(raw));
 const apiGroupOrder=prepared.groupLevels.map((_,index)=>"TAMHANE_GROUP_"+String(index+1).padStart(4,"0"));
 const apiToUserLevel=Object.fromEntries(apiGroupOrder.map((label,index)=>[label,prepared.groupLevels[index]]));
 const x=[],g=[];
 prepared.groups.forEach((values,index)=>values.forEach(value=>{x.push(value);g.push(apiGroupOrder[index]);}));
 return {...prepared,x,g,apiGroupOrder,apiToUserLevel,comparisonScope,familySpecified,requestedMeanPosthocProcedure,commonVarianceAssumed:false};
}

/** Execute Tamhane's T2 all-pairs procedure; pairwise Welch inference and Sidak adjustment stay in rStats.js. */
export function executeTamhaneT2(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified,requestedMeanPosthocProcedure,tamhaneT2Test){
 if(typeof tamhaneT2Test!=="function")throw new TypeError("The pinned rStats.js tamhaneT2Test export is required.");
 const prepared=prepareTamhaneT2Inputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,commonVarianceAssumed,comparisonScope,familySpecified,requestedMeanPosthocProcedure);
 const apiResult=tamhaneT2Test(prepared.x,prepared.g,{welch:true});
 const k=prepared.numberOfGroups,matrixValid=matrix=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every((row,rowIndex)=>
  Array.isArray(row)&&row.length===k-1&&row.every((value,columnIndex)=>{
   if(columnIndex>rowIndex)return Number.isNaN(value);
   return Number.isFinite(value)||Number.isNaN(value);
  }));
 if(!apiResult||apiResult.method!=="Tamhane's T2-test for unequal variances"||apiResult.pAdjustMethod!=="T2 (Sidak)"||
  (apiResult.dist!==undefined&&apiResult.dist!=="t")||(apiResult.alternative!==undefined&&apiResult.alternative!=="two.sided")||
  !matrixValid(apiResult.statistic)||!matrixValid(apiResult.pValue)||
  apiResult.pValue.some((row,rowIndex)=>row.some((value,columnIndex)=>columnIndex<=rowIndex&&Number.isFinite(value)&&(value<0||value>1)))||
  !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
  !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==k-1||
  apiResult.rowNames.some((label,index)=>label!==prepared.apiGroupOrder[index+1])||
  apiResult.colNames.some((label,index)=>label!==prepared.apiGroupOrder[index])||
  !Array.isArray(apiResult.warnings)||apiResult.warnings.some(value=>typeof value!=="string")){
  throw new TypeError("rStats.js tamhaneT2Test returned an invalid Tamhane T2 result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:apiResult.colNames.map(label=>prepared.apiToUserLevel[label])};
 return {methodId:"tamhane-t2-all-pairs-unequal-variance-means",...prepared,result,welch:true};
}

/** Execute classical one-way ANOVA only after explicit acceptance of a common within-group variance model. */
export function executeClassicalOneWay(data,outcomeColumn,groupColumn,groupLevels,missingHandling,commonVarianceAssumed,onewayTest){
 if(typeof onewayTest!=="function")throw new TypeError("The pinned rStats.js onewayTest export is required.");
 if(commonVarianceAssumed!==true)throw new RangeError("Classical one-way ANOVA requires explicit acceptance of a common within-group variance model.");
 const prepared=prepareClassicalOneWayInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling);
 const result=onewayTest(prepared.groups,{varEqual:true});
 const residualDf=prepared.completeRows-prepared.numberOfGroups;
 if(!result||result.method!=="One-way analysis of means"||!Number.isFinite(result.statistic)||result.statistic<0||
  !Array.isArray(result.parameter)||result.parameter.length!==2||
  result.parameter.some(value=>!Number.isFinite(value)||value<=0)||
  Math.abs(result.parameter[0]-(prepared.numberOfGroups-1))>1e-10||
  Math.abs(result.parameter[1]-residualDf)>1e-10||
  !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1){
  throw new TypeError("rStats.js onewayTest returned an invalid classical one-way ANOVA result.");
 }
 return {methodId:"classical-one-way-anova-equal-variance",...prepared,commonVarianceAssumed:true,result};
}

/** Execute the tie-corrected asymptotic Kruskal-Wallis omnibus test via rStats.js. */
export function executeKruskalWallis(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,kruskalTest){
 if(typeof kruskalTest!=="function")throw new TypeError("The pinned rStats.js kruskalTest export is required.");
 const prepared=prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const result=kruskalTest(prepared.groups);
 if(!result||result.method!=="Kruskal-Wallis rank sum test"||!Number.isFinite(result.statistic)||result.statistic<0||
  !Number.isFinite(result.parameter)||result.parameter!==prepared.numberOfGroups-1||
  !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1){
  throw new TypeError("rStats.js kruskalTest returned an invalid Kruskal-Wallis result.");
 }
 return {methodId:"kruskal-wallis-independent-groups",...prepared,result};
}



/** Prepare pooled ranks and stable API group labels for a prespecified Dunn all-pairs family. */
export function prepareDunnAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,pAdjustMethod,alpha,independentGroupsConfirmed){
 if(allPairsFamilyPrespecified!==true||targetConfirmation!=="pooled-mean-rank-comparison")throw new RangeError("Dunn requires a prespecified all-pairs family and pooled mean-rank comparison target.");
 if(independentGroupsConfirmed!==true)throw new RangeError("Dunn all-pairs requires confirmed independent groups.");
 if(!["holm","bonferroni"].includes(pAdjustMethod))throw new RangeError("Confirmatory Dunn all-pairs adjustment must be Holm or Bonferroni.");
 if(![0.01,0.05,0.1].includes(Number(alpha)))throw new RangeError("The Kruskal-Wallis omnibus alpha must be prespecified as 0.01, 0.05, or 0.10.");
 if(!Array.isArray(groupLevels)||groupLevels.length<3)throw new RangeError("Dunn all-pairs requires at least three independent groups.");
 const prepared=prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiGroupOrder=prepared.groupLevels.map((_,index)=>"DUNN_GROUP_"+String(index+1).padStart(4,"0"));
 const apiToUserLevel=Object.fromEntries(apiGroupOrder.map((label,index)=>[label,prepared.groupLevels[index]]));
 const x=[],g=[];
 prepared.groups.forEach((values,index)=>values.forEach(value=>{x.push(value);g.push(apiGroupOrder[index]);}));
 const frequencies=new Map();
 for(const value of x)frequencies.set(value,(frequencies.get(value)||0)+1);
 const tiedGroups=[...frequencies.values()].filter(count=>count>1);
 return {
  ...prepared,x,g,apiGroupOrder,apiToUserLevel,allPairsFamilyPrespecified:true,targetConfirmation,
  pAdjustMethod,alpha:Number(alpha),independentGroupsConfirmed:true,
  numberOfContrasts:prepared.numberOfGroups*(prepared.numberOfGroups-1)/2,
  tiedValueGroups:tiedGroups.length,
  tiedObservationPairs:tiedGroups.reduce((sum,count)=>sum+count*(count-1)/2,0)
 };
}

/** Compute the Kruskal-Wallis gate and, only when rejected, execute the pinned Dunn all-pairs API. */
export function executeDunnAllPairs(
 data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
 orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,pAdjustMethod,alpha,
 independentGroupsConfirmed,kruskalTest,kwAllPairsDunnTest
){
 if(typeof kruskalTest!=="function")throw new TypeError("The pinned rStats.js kruskalTest export is required for the omnibus gate.");
 if(typeof kwAllPairsDunnTest!=="function")throw new TypeError("The pinned rStats.js kwAllPairsDunnTest export is required.");
 const prepared=prepareDunnAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,
  measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,
  pAdjustMethod,alpha,independentGroupsConfirmed);
 const omnibus=kruskalTest(prepared.groups);
 if(!omnibus||omnibus.method!=="Kruskal-Wallis rank sum test"||!Number.isFinite(omnibus.statistic)||omnibus.statistic<0||
  !Number.isFinite(omnibus.parameter)||omnibus.parameter!==prepared.numberOfGroups-1||
  !Number.isFinite(omnibus.pValue)||omnibus.pValue<0||omnibus.pValue>1){
  throw new TypeError("rStats.js kruskalTest returned an invalid Dunn omnibus-gate result.");
 }
 if(omnibus.pValue>=prepared.alpha){
  return {methodId:"dunn-all-pairs-after-kruskal",...prepared,omnibus,omnibusRejected:false,
   posthocStatus:"withheld-omnibus-not-rejected",comparisons:[],result:null};
 }
 const apiResult=kwAllPairsDunnTest(prepared.x,prepared.g,{pAdjustMethod:prepared.pAdjustMethod});
 const k=prepared.numberOfGroups;
 const matrixValid=(matrix,isPValue)=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every((row,rowIndex)=>
  Array.isArray(row)&&row.length===k-1&&row.every((value,columnIndex)=>{
   if(columnIndex>rowIndex)return Number.isNaN(value);
   return Number.isFinite(value)&&(isPValue?value>=0&&value<=1:value>=0);
  }));
 if(!apiResult||apiResult.method!=="Dunn's all-pairs test"||apiResult.pAdjustMethod!==prepared.pAdjustMethod||
  !matrixValid(apiResult.statistic,false)||!matrixValid(apiResult.pValue,true)||
  !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
  !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==k-1||
  apiResult.rowNames.some((label,index)=>label!==prepared.apiGroupOrder[index+1])||
  apiResult.colNames.some((label,index)=>label!==prepared.apiGroupOrder[index])||
  !Array.isArray(apiResult.warnings)||apiResult.warnings.some(value=>typeof value!=="string")){
  throw new TypeError("rStats.js kwAllPairsDunnTest returned an invalid all-pairs result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:apiResult.colNames.map(label=>prepared.apiToUserLevel[label])};
 const comparisons=[];
 for(let rowIndex=0;rowIndex<k-1;rowIndex++){
  for(let columnIndex=0;columnIndex<=rowIndex;columnIndex++){
   comparisons.push({
    group1:result.colNames[columnIndex],group2:result.rowNames[rowIndex],
    statistic:result.statistic[rowIndex][columnIndex],adjustedPValue:result.pValue[rowIndex][columnIndex]
   });
  }
 }
 return {methodId:"dunn-all-pairs-after-kruskal",...prepared,omnibus,omnibusRejected:true,
  posthocStatus:"executed",comparisons,result};
}


/** Prepare a prespecified Nemenyi all-pairs mean-rank comparison after Kruskal-Wallis. */
export function prepareNemenyiAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,dist,alpha,independentGroupsConfirmed){
 if(allPairsFamilyPrespecified!==true||targetConfirmation!=="pooled-mean-rank-comparison")throw new RangeError("Nemenyi requires a prespecified all-pairs family and pooled mean-rank comparison target.");
 if(independentGroupsConfirmed!==true)throw new RangeError("Nemenyi all-pairs requires confirmed independent groups.");
 if(!["Tukey","Chisquare"].includes(dist))throw new RangeError("Choose the prespecified Tukey or Chisquare Nemenyi approximation.");
 if(![0.01,0.05,0.1].includes(Number(alpha)))throw new RangeError("The Kruskal-Wallis omnibus alpha must be prespecified as 0.01, 0.05, or 0.10.");
 if(!Array.isArray(groupLevels)||groupLevels.length<3)throw new RangeError("Nemenyi all-pairs requires at least three independent groups.");
 const prepared=prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiGroupOrder=prepared.groupLevels.map((_,index)=>"NEMENYI_GROUP_"+String(index+1).padStart(4,"0"));
 const apiToUserLevel=Object.fromEntries(apiGroupOrder.map((label,index)=>[label,prepared.groupLevels[index]]));
 const x=[],g=[];
 prepared.groups.forEach((values,index)=>values.forEach(value=>{x.push(value);g.push(apiGroupOrder[index]);}));
 const frequencies=new Map();
 for(const value of x)frequencies.set(value,(frequencies.get(value)||0)+1);
 const tiedGroups=[...frequencies.values()].filter(count=>count>1);
 return {
  ...prepared,x,g,apiGroupOrder,apiToUserLevel,allPairsFamilyPrespecified:true,targetConfirmation,
  dist,alpha:Number(alpha),independentGroupsConfirmed:true,
  numberOfContrasts:prepared.numberOfGroups*(prepared.numberOfGroups-1)/2,
  tiedValueGroups:tiedGroups.length,
  tiedObservationPairs:tiedGroups.reduce((sum,count)=>sum+count*(count-1)/2,0)
 };
}

/** Compute the prespecified Kruskal-Wallis gate, then execute the selected Nemenyi approximation only if rejected. */
export function executeNemenyiAllPairs(
 data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
 orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,dist,alpha,
 independentGroupsConfirmed,kruskalTest,kwAllPairsNemenyiTest
){
 if(typeof kruskalTest!=="function")throw new TypeError("The pinned rStats.js kruskalTest export is required for the omnibus gate.");
 if(typeof kwAllPairsNemenyiTest!=="function")throw new TypeError("The pinned rStats.js kwAllPairsNemenyiTest export is required.");
 const prepared=prepareNemenyiAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,
  measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,
  dist,alpha,independentGroupsConfirmed);
 const omnibus=kruskalTest(prepared.groups);
 if(!omnibus||omnibus.method!=="Kruskal-Wallis rank sum test"||!Number.isFinite(omnibus.statistic)||omnibus.statistic<0||
  !Number.isFinite(omnibus.parameter)||omnibus.parameter!==prepared.numberOfGroups-1||
  !Number.isFinite(omnibus.pValue)||omnibus.pValue<0||omnibus.pValue>1){
  throw new TypeError("rStats.js kruskalTest returned an invalid Nemenyi omnibus-gate result.");
 }
 if(omnibus.pValue>=prepared.alpha){
  return {methodId:"nemenyi-all-pairs-after-kruskal",...prepared,omnibus,omnibusRejected:false,
   posthocStatus:"withheld-omnibus-not-rejected",comparisons:[],result:null};
 }
 const apiResult=kwAllPairsNemenyiTest(prepared.x,prepared.g,{dist:prepared.dist});
 const k=prepared.numberOfGroups;
 const expectedMethod=prepared.dist==="Tukey"
  ?"Tukey-Kramer-Nemenyi all-pairs test with Tukey-Dist approximation"
  :"Nemenyi's all-pairs test with chi-square approximation";
 const expectedDist=prepared.dist==="Tukey"?"q":"X^2";
 const matrixValid=(matrix,isPValue)=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every((row,rowIndex)=>
  Array.isArray(row)&&row.length===k-1&&row.every((value,columnIndex)=>{
   if(columnIndex>rowIndex)return Number.isNaN(value);
   return Number.isFinite(value)&&(isPValue?value>=0&&value<=1:value>=0);
  }));
 if(!apiResult||apiResult.method!==expectedMethod||apiResult.pAdjustMethod!=="single-step"||
  apiResult.dist!==expectedDist||apiResult.alternative!=="two.sided"||
  !matrixValid(apiResult.statistic,false)||!matrixValid(apiResult.pValue,true)||
  !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
  !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==k-1||
  apiResult.rowNames.some((label,index)=>label!==prepared.apiGroupOrder[index+1])||
  apiResult.colNames.some((label,index)=>label!==prepared.apiGroupOrder[index])||
  !Array.isArray(apiResult.warnings)||apiResult.warnings.some(value=>typeof value!=="string")){
  throw new TypeError("rStats.js kwAllPairsNemenyiTest returned an invalid all-pairs result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:apiResult.colNames.map(label=>prepared.apiToUserLevel[label])};
 const comparisons=[];
 for(let rowIndex=0;rowIndex<k-1;rowIndex++){
  for(let columnIndex=0;columnIndex<=rowIndex;columnIndex++){
   comparisons.push({
    group1:result.colNames[columnIndex],group2:result.rowNames[rowIndex],
    statistic:result.statistic[rowIndex][columnIndex],pValue:result.pValue[rowIndex][columnIndex]
   });
  }
 }
 return {methodId:"nemenyi-all-pairs-after-kruskal",...prepared,omnibus,omnibusRejected:true,
  posthocStatus:"executed",comparisons,result};
}


/** Prepare a prespecified Conover all-pairs mean-rank comparison after Kruskal-Wallis. */
export function prepareConoverAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,pAdjustMethod,alpha,independentGroupsConfirmed){
 if(allPairsFamilyPrespecified!==true||targetConfirmation!=="mean-rank-residual-contrast")throw new RangeError("Conover requires a prespecified all-pairs family and mean-rank residual contrast target.");
 if(independentGroupsConfirmed!==true)throw new RangeError("Conover all-pairs requires confirmed independent groups.");
 if(!["single-step","holm"].includes(pAdjustMethod))throw new RangeError("Choose the prespecified single-step or Holm Conover procedure.");
 if(![0.01,0.05,0.1].includes(Number(alpha)))throw new RangeError("The Kruskal-Wallis omnibus alpha must be prespecified as 0.01, 0.05, or 0.10.");
 if(!Array.isArray(groupLevels)||groupLevels.length<3)throw new RangeError("Conover all-pairs requires at least three independent groups.");
 const prepared=prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiGroupOrder=prepared.groupLevels.map((_,index)=>"CONOVER_GROUP_"+String(index+1).padStart(4,"0"));
 const apiToUserLevel=Object.fromEntries(apiGroupOrder.map((label,index)=>[label,prepared.groupLevels[index]]));
 const x=[],g=[];
 prepared.groups.forEach((values,index)=>values.forEach(value=>{x.push(value);g.push(apiGroupOrder[index]);}));
 const frequencies=new Map();
 for(const value of x)frequencies.set(value,(frequencies.get(value)||0)+1);
 const tiedGroups=[...frequencies.values()].filter(count=>count>1);
 return {...prepared,x,g,apiGroupOrder,apiToUserLevel,allPairsFamilyPrespecified:true,targetConfirmation,
  pAdjustMethod,alpha:Number(alpha),independentGroupsConfirmed:true,
  numberOfContrasts:prepared.numberOfGroups*(prepared.numberOfGroups-1)/2,
  tiedValueGroups:tiedGroups.length,
  tiedObservationPairs:tiedGroups.reduce((sum,count)=>sum+count*(count-1)/2,0)};
}

/** Compute the prespecified Kruskal-Wallis gate, then execute Conover all-pairs only if rejected. */
export function executeConoverAllPairs(
 data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
 orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,pAdjustMethod,alpha,
 independentGroupsConfirmed,kruskalTest,kwAllPairsConoverTest
){
 if(typeof kruskalTest!=="function")throw new TypeError("The pinned rStats.js kruskalTest export is required for the omnibus gate.");
 if(typeof kwAllPairsConoverTest!=="function")throw new TypeError("The pinned rStats.js kwAllPairsConoverTest export is required.");
 const prepared=prepareConoverAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,
  measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,
  pAdjustMethod,alpha,independentGroupsConfirmed);
 const omnibus=kruskalTest(prepared.groups);
 if(!omnibus||omnibus.method!=="Kruskal-Wallis rank sum test"||!Number.isFinite(omnibus.statistic)||omnibus.statistic<0||
  !Number.isFinite(omnibus.parameter)||omnibus.parameter!==prepared.numberOfGroups-1||
  !Number.isFinite(omnibus.pValue)||omnibus.pValue<0||omnibus.pValue>1){
  throw new TypeError("rStats.js kruskalTest returned an invalid Conover omnibus-gate result.");
 }
 if(omnibus.pValue>=prepared.alpha){
  return {methodId:"conover-all-pairs-after-kruskal",...prepared,omnibus,omnibusRejected:false,
   posthocStatus:"withheld-omnibus-not-rejected",comparisons:[],result:null};
 }
 const apiResult=kwAllPairsConoverTest(prepared.x,prepared.g,{pAdjustMethod:prepared.pAdjustMethod});
 const k=prepared.numberOfGroups,df=prepared.completeRows-k;
 const expectedDist=prepared.pAdjustMethod==="single-step"?"q":"t";
 const expectedParameter=prepared.pAdjustMethod==="single-step"?[k,df]:[df];
 const matrixValid=(matrix,isPValue)=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every((row,rowIndex)=>
  Array.isArray(row)&&row.length===k-1&&row.every((value,columnIndex)=>{
   if(columnIndex>rowIndex)return Number.isNaN(value);
   return Number.isFinite(value)&&(isPValue?value>=0&&value<=1:true);
  }));
 if(!apiResult||apiResult.method!=="Conover's all-pairs test"||apiResult.pAdjustMethod!==prepared.pAdjustMethod||
  apiResult.dist!==expectedDist||!Array.isArray(apiResult.parameter)||
  apiResult.parameter.length!==expectedParameter.length||apiResult.parameter.some((value,index)=>value!==expectedParameter[index])||
  !matrixValid(apiResult.statistic,false)||!matrixValid(apiResult.pValue,true)||
  !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
  !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==k-1||
  apiResult.rowNames.some((label,index)=>label!==prepared.apiGroupOrder[index+1])||
  apiResult.colNames.some((label,index)=>label!==prepared.apiGroupOrder[index])||
  !Array.isArray(apiResult.warnings)||apiResult.warnings.some(value=>typeof value!=="string")){
  throw new TypeError("rStats.js kwAllPairsConoverTest returned an invalid all-pairs result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:apiResult.colNames.map(label=>prepared.apiToUserLevel[label])};
 const comparisons=[];
 for(let rowIndex=0;rowIndex<k-1;rowIndex++)for(let columnIndex=0;columnIndex<=rowIndex;columnIndex++){
  comparisons.push({group1:result.colNames[columnIndex],group2:result.rowNames[rowIndex],
   statistic:result.statistic[rowIndex][columnIndex],pValue:result.pValue[rowIndex][columnIndex]});
 }
 return {methodId:"conover-all-pairs-after-kruskal",...prepared,omnibus,omnibusRejected:true,posthocStatus:"executed",comparisons,result};
}


/** Prepare a prespecified DSCF all-pairs family; unlike Dunn/Nemenyi/Conover, no omnibus gate is imposed. */
export function prepareDscfAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,procedurePrespecified,independentGroupsConfirmed){
 if(allPairsFamilyPrespecified!==true||targetConfirmation!=="pairwise-mann-whitney-distribution"||procedurePrespecified!==true){
  throw new RangeError("DSCF requires a prespecified all-pairs family, pairwise Mann-Whitney distribution target, and method choice.");
 }
 if(independentGroupsConfirmed!==true)throw new RangeError("DSCF all-pairs requires confirmed independent groups.");
 if(!Array.isArray(groupLevels)||groupLevels.length<3)throw new RangeError("DSCF all-pairs requires at least three independent groups.");
 const prepared=prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiGroupOrder=prepared.groupLevels.map((_,index)=>"DSCF_GROUP_"+String(index+1).padStart(4,"0"));
 const apiToUserLevel=Object.fromEntries(apiGroupOrder.map((label,index)=>[label,prepared.groupLevels[index]]));
 const x=[],g=[];
 prepared.groups.forEach((values,index)=>values.forEach(value=>{x.push(value);g.push(apiGroupOrder[index]);}));
 const frequencies=new Map();
 for(const value of x)frequencies.set(value,(frequencies.get(value)||0)+1);
 const tiedGroups=[...frequencies.values()].filter(count=>count>1);
 return {...prepared,x,g,apiGroupOrder,apiToUserLevel,allPairsFamilyPrespecified:true,targetConfirmation,
  procedurePrespecified:true,independentGroupsConfirmed:true,pAdjustMethod:"single-step",
  numberOfContrasts:prepared.numberOfGroups*(prepared.numberOfGroups-1)/2,
  tiedValueGroups:tiedGroups.length,
  tiedObservationPairs:tiedGroups.reduce((sum,count)=>sum+count*(count-1)/2,0)};
}

/** Execute the DSCF pairwise Mann-Whitney family; its API includes pairwise tie correction and single-step calibration. */
export function executeDscfAllPairs(
 data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,
 orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,procedurePrespecified,
 independentGroupsConfirmed,dscfAllPairsTest
){
 if(typeof dscfAllPairsTest!=="function")throw new TypeError("The pinned rStats.js dscfAllPairsTest export is required.");
 const prepared=prepareDscfAllPairsInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,
  measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,allPairsFamilyPrespecified,targetConfirmation,
  procedurePrespecified,independentGroupsConfirmed);
 const apiResult=dscfAllPairsTest(prepared.x,prepared.g);
 const k=prepared.numberOfGroups;
 const matrixValid=(matrix,isPValue)=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every((row,rowIndex)=>
  Array.isArray(row)&&row.length===k-1&&row.every((value,columnIndex)=>{
   if(columnIndex>rowIndex)return Number.isNaN(value);
   return Number.isFinite(value)&&(isPValue?value>=0&&value<=1:value<=0);
  }));
 const valid={
  method:apiResult?.method==="Dwass-Steele-Critchlow-Fligner all-pairs test",
  adjustment:apiResult?.pAdjustMethod==="single-step",
  statisticMatrix:matrixValid(apiResult?.statistic,false),
  pValueMatrix:matrixValid(apiResult?.pValue,true),
  rowNames:Array.isArray(apiResult?.rowNames)&&apiResult.rowNames.length===k-1&&!apiResult.rowNames.some((label,index)=>label!==prepared.apiGroupOrder[index+1]),
  colNames:Array.isArray(apiResult?.colNames)&&apiResult.colNames.length===k-1&&!apiResult.colNames.some((label,index)=>label!==prepared.apiGroupOrder[index]),
  warnings:Array.isArray(apiResult?.warnings)&&apiResult.warnings.length===0
 };
 if(Object.values(valid).some(value=>!value))throw new TypeError("rStats.js dscfAllPairsTest returned an invalid all-pairs result: "+JSON.stringify(valid));

 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:apiResult.colNames.map(label=>prepared.apiToUserLevel[label])};
 const comparisons=[];
 for(let rowIndex=0;rowIndex<k-1;rowIndex++)for(let columnIndex=0;columnIndex<=rowIndex;columnIndex++){
  comparisons.push({group1:result.colNames[columnIndex],group2:result.rowNames[rowIndex],
   statistic:result.statistic[rowIndex][columnIndex],pValue:result.pValue[rowIndex][columnIndex]});
 }
 return {methodId:"dscf-all-pairs-after-kruskal",...prepared,posthocStatus:"executed",comparisons,result};
}

/** Prepare aligned, wide-format pairs for a prespecified within-unit mean-difference analysis. */
export function preparePairedMeanInputs(data,firstColumn,secondColumn,missingHandling){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof firstColumn!=="string"||!firstColumn||typeof secondColumn!=="string"||!secondColumn||firstColumn===secondColumn)throw new Error("Two distinct paired measurement columns are required.");
 const first=data[firstColumn],second=data[secondColumn];
 if(!Array.isArray(first)||!Array.isArray(second))throw new Error("A selected paired measurement column is unavailable.");
 if(first.length!==second.length)throw new Error("The paired measurement columns have different row counts.");
 if(!["no-missing-values","exclude-complete-pairs-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-pair policy is required when values are missing.");
 const x=[],y=[];
 let excludedPairs=0,missingFirst=0,missingSecond=0;
 const missingValue=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 for(let i=0;i<first.length;i++){
  const a=first[i],b=second[i],aMissing=missingValue(a),bMissing=missingValue(b);
  if(aMissing||bMissing){excludedPairs++;if(aMissing)missingFirst++;if(bMissing)missingSecond++;continue;}
  if(typeof a!=="number"||!Number.isFinite(a))throw new TypeError("The first paired measurement must contain finite numeric values.");
  if(typeof b!=="number"||!Number.isFinite(b))throw new TypeError("The second paired measurement must contain finite numeric values.");
  x.push(a);y.push(b);
 }
 if(excludedPairs>0&&missingHandling!=="exclude-complete-pairs-prespecified")throw new RangeError("Incomplete pairs require a prespecified complete-pair exclusion policy.");
 if(x.length<2)throw new RangeError("A paired t-test requires at least two complete pairs.");
 return {x,y,firstColumn,secondColumn,totalRows:first.length,completePairs:x.length,excludedPairs,missingFirst,missingSecond};
}

/** Execute a paired t-test; rStats.js performs every inferential calculation on first-minus-second differences. */
export function executePairedMeanDifference(data,firstColumn,secondColumn,alternative,mu,missingHandling,tTest,confLevel=0.95){
 if(typeof tTest!=="function")throw new TypeError("The pinned rStats.js tTest export is required.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(typeof mu!=="number"||!Number.isFinite(mu))throw new RangeError("The null mean difference must be a finite number.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Paired t-test confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=preparePairedMeanInputs(data,firstColumn,secondColumn,missingHandling);
 const result=tTest(prepared.x,prepared.y,{paired:true,mu,alternative,confLevel:Number(confLevel)});
 if(!result||typeof result.estimate!=="number"||!Number.isFinite(result.estimate)||!Number.isFinite(result.statistic)||
    !Number.isFinite(result.parameter)||!Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||
    !Array.isArray(result.confInt)||result.confInt.length!==2||result.confInt.some(value=>Number.isNaN(value))||
    !Number.isFinite(result.stdErr))throw new TypeError("rStats.js tTest returned an invalid paired result.");
 return {methodId:"paired-t-mean-difference",...prepared,alternative,mu,confLevel:Number(confLevel),result};
}



/** Prepare two wide-format quantitative columns as confirmed same-unit pairs. */
export function preparePairedWilcoxonInputs(data,firstColumn,secondColumn,missingHandling,referenceValue){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof firstColumn!=="string"||!firstColumn||typeof secondColumn!=="string"||!secondColumn||firstColumn===secondColumn)throw new Error("Two distinct paired measurement columns are required.");
 const first=data[firstColumn],second=data[secondColumn];
 if(!Array.isArray(first)||!Array.isArray(second))throw new Error("A selected paired measurement column is unavailable.");
 if(first.length!==second.length)throw new RangeError("The paired measurement columns have different row counts.");
 if(!["no-missing-values","exclude-complete-pairs-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-pair policy is required when values are missing.");
 if(typeof referenceValue!=="number"||!Number.isFinite(referenceValue))throw new RangeError("The prespecified reference difference must be finite.");
 const x=[],y=[];
 let excludedPairs=0,missingFirst=0,missingSecond=0;
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 for(let i=0;i<first.length;i++){
  const a=first[i],b=second[i],aMissing=missing(a),bMissing=missing(b);
  if(aMissing||bMissing){excludedPairs++;if(aMissing)missingFirst++;if(bMissing)missingSecond++;continue;}
  if(typeof a!=="number"||!Number.isFinite(a))throw new TypeError("The first paired measurement must contain finite numeric values.");
  if(typeof b!=="number"||!Number.isFinite(b))throw new TypeError("The second paired measurement must contain finite numeric values.");
  x.push(a);y.push(b);
 }
 if(excludedPairs>0&&missingHandling!=="exclude-complete-pairs-prespecified")throw new RangeError("Incomplete pairs require a prespecified complete-pair exclusion policy.");
 if(x.length<1)throw new RangeError("At least one complete pair is required for the signed-rank API.");
 const centered=x.map((value,index)=>value-y[index]-referenceValue);
 const positiveDifferences=centered.filter(value=>value>0).length;
 const negativeDifferences=centered.filter(value=>value<0).length;
 const zeroDifferences=centered.length-positiveDifferences-negativeDifferences;
 const frequencies=new Map();
 for(const value of centered){if(value===0)continue;const absolute=Math.abs(value);frequencies.set(absolute,(frequencies.get(absolute)||0)+1);}
 const tiedGroups=[...frequencies.values()].filter(count=>count>1);
 return {
  x,y,firstColumn,secondColumn,referenceValue,totalRows:first.length,completePairs:x.length,excludedPairs,
  missingFirst,missingSecond,positiveDifferences,negativeDifferences,zeroDifferences,
  tiedAbsoluteDeviationGroups:tiedGroups.length,
  tiedAbsoluteDeviationPairs:tiedGroups.reduce((sum,count)=>sum+count*(count-1)/2,0)
 };
}

/** Execute paired signed-rank inference; rStats.js owns all inferential calculations. */
export function executePairedWilcoxon(
 data,firstColumn,secondColumn,missingHandling,measurementType,measurementTypeConfirmed,
 pairingConfirmed,independentPairsConfirmed,symmetryAssumptionConfirmed,estimandKind,
 referenceValue,alternative,confLevel,wilcoxTest
){
 if(typeof wilcoxTest!=="function")throw new TypeError("The pinned rStats.js wilcoxTest export is required.");
 if(!["continuous","positive-continuous"].includes(measurementType)||measurementTypeConfirmed!==true)throw new RangeError("Confirmed quantitative paired measurements are required.");
 if(pairingConfirmed!==true)throw new RangeError("Each row must be confirmed as one genuine same-unit pair.");
 if(independentPairsConfirmed!==true)throw new RangeError("Different pairs must be confirmed independent.");
 if(symmetryAssumptionConfirmed!==true)throw new RangeError("A defensible symmetry assumption for within-pair differences must be confirmed.");
 if(estimandKind!=="signed-rank-location-shift")throw new RangeError("The paired signed-rank procedure requires a pseudomedian/location-shift estimand.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Paired signed-rank confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=preparePairedWilcoxonInputs(data,firstColumn,secondColumn,missingHandling,referenceValue);
 const result=wilcoxTest(prepared.x,prepared.y,{
  paired:true,mu:referenceValue,alternative,exact:null,correct:true,confInt:true,confLevel:Number(confLevel)
 });
 const validMethods=["Wilcoxon signed rank exact test","Wilcoxon signed rank test with continuity correction","Wilcoxon signed rank test"];
 const ci=result?.confInt;
 const validInterval=Array.isArray(ci)&&ci.length===2&&!ci.some(Number.isNaN)&&ci[0]<=ci[1]&&(
  alternative==="two.sided"||
  (alternative==="less"&&ci[0]===-Infinity)||
  (alternative==="greater"&&ci[1]===Infinity)
 );
 if(!result||!validMethods.includes(result.method)||result.statisticName!=="V"||
  !Number.isFinite(result.statistic)||result.statistic<0||
  !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||
  !Number.isFinite(result.estimate)||result.nullValue!==referenceValue||
  result.nullValueName!=="location shift"||result.estimateNames!=="(pseudo)median"||
  result.alternative!==alternative||!Number.isFinite(result.confLevel)||
  result.confLevel<Number(confLevel)-1e-10||result.confLevel>1||
  !validInterval||!Array.isArray(result.warnings)
 )throw new TypeError("rStats.js wilcoxTest returned an invalid paired signed-rank result.");
 const shiftConfInt=ci.map(value=>Number.isFinite(value)?value-referenceValue:value);
 return {
  methodId:"paired-wilcoxon-signed-rank",...prepared,measurementType,
  alternative,confLevel:Number(confLevel),shiftEstimate:result.estimate-referenceValue,
  shiftConfInt,inferentialStatus:"available",result
 };
}

/** Prepare one-sample quantitative observations under an explicit missingness policy. */
export function prepareOneSampleTInputs(data,outcomeColumn,missingHandling){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof outcomeColumn!=="string"||!outcomeColumn)throw new Error("A selected one-sample outcome column is required.");
 const outcome=data[outcomeColumn];
 if(!Array.isArray(outcome))throw new Error("The selected one-sample outcome column is unavailable.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-case policy is required when values are missing.");
 const sample=[];
 let missingRows=0;
 for(const raw of outcome){
  if(raw===null||raw===undefined||(typeof raw==="string"&&raw.trim()==="")||(typeof raw==="number"&&Number.isNaN(raw))){missingRows++;continue;}
  if(typeof raw!=="number"||!Number.isFinite(raw))throw new TypeError("The selected one-sample outcome must contain finite numeric values.");
  sample.push(raw);
 }
 if(missingRows>0&&missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Missing outcome rows require a prespecified complete-case policy.");
 if(sample.length<2)throw new RangeError("A one-sample t-test requires at least two complete observations.");
 return {sample,outcomeColumn,totalRows:outcome.length,completeRows:sample.length,missingRows};
}

/** Execute a one-sample t-test; all inferential calculations are delegated to rStats.js. */
export function executeOneSampleTTest(data,outcomeColumn,referenceValue,alternative,missingHandling,tTest,confLevel=0.95){
 if(typeof tTest!=="function")throw new TypeError("The pinned rStats.js tTest export is required.");
 if(typeof referenceValue!=="number"||!Number.isFinite(referenceValue))throw new RangeError("The prespecified one-sample reference value must be a finite number.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("One-sample t-test confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=prepareOneSampleTInputs(data,outcomeColumn,missingHandling);
 const result=tTest(prepared.sample,{mu:referenceValue,alternative,confLevel:Number(confLevel)});
 if(!result||typeof result.estimate!=="number"||!Number.isFinite(result.estimate)||
    !Number.isFinite(result.statistic)||!Number.isFinite(result.parameter)||result.parameter<=0||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||
    !Array.isArray(result.confInt)||result.confInt.length!==2||result.confInt.some(value=>Number.isNaN(value))||
    result.confInt[0]>result.confInt[1]||!Number.isFinite(result.nullValue)||result.nullValue!==referenceValue||
    !Number.isFinite(result.stdErr)||result.stdErr<=0||result.confLevel!==Number(confLevel)||
    result.alternative!==alternative)throw new TypeError("rStats.js tTest returned an invalid one-sample result.");
 return {methodId:"one-sample-t-test",...prepared,referenceValue,alternative,confLevel:Number(confLevel),result};
}


/** Execute prespecified raw-scale mean equivalence through the pinned rStats.js tTOST API. */
export function executeTTOSTMeanEquivalence(data,context,tTOST){
 if(typeof tTOST!=="function")throw new TypeError("The pinned rStats.js tTOST export is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed mean-equivalence context is required.");
 if(context.measurementType!=="continuous"||context.measurementTypeConfirmed!==true)throw new RangeError("A confirmed continuous outcome is required.");
 if(context.muConfirmed!==true||typeof context.mu!=="number"||!Number.isFinite(context.mu)||typeof context.muSource!=="string"||!context.muSource.trim())throw new RangeError("A prespecified finite reference value and source are required.");
 if(context.boundsConfirmed!==true||context.boundsScale!=="raw-difference"||typeof context.boundsSource!=="string"||!context.boundsSource.trim())throw new RangeError("Prespecified raw mean-difference bounds and their source are required.");
 const lowerBound=Number(context.lowerBound),upperBound=Number(context.upperBound);
 if(!Number.isFinite(lowerBound)||!Number.isFinite(upperBound)||!(lowerBound<0&&upperBound>0))throw new RangeError("The raw equivalence bounds must be finite and strictly straddle zero.");
 if(context.independentUnitsConfirmed!==true&&context.design!=="paired-two-conditions")throw new RangeError("Independent observations must be explicitly confirmed.");
 let x,y,paired=false,prepared,design=context.design,methodContext={};
 if(design==="one-sample-vs-reference"){
  const policy=context.missingHandling;
  prepared=prepareOneSampleTInputs(data,context.outcomeColumn,policy);
  x=prepared.sample;
  methodContext={outcomeColumn:context.outcomeColumn};
 }else if(design==="two-independent-groups"){
  if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent units must be explicitly confirmed for the two-group design.");
  const levels=(context.groupLevels||[]).map(String);
  if(levels.length!==2||!levels.includes(String(context.group1Level)))throw new RangeError("Exactly two observed group levels and an explicit Group 1 are required.");
  const group2Level=levels.find(level=>level!==String(context.group1Level));
  prepared=prepareWelchInputs(data,context.outcomeColumn,context.groupColumn,context.group1Level,group2Level,context.missingHandling);
  x=prepared.sample1;y=prepared.sample2;
  methodContext={outcomeColumn:context.outcomeColumn,groupColumn:context.groupColumn,group1Level:prepared.group1Level,group2Level:prepared.group2Level};
 }else if(design==="paired-two-conditions"){
  if(context.pairingStructure!=="same-unit-one-pair-per-row"||context.independentPairsConfirmed!==true||context.sameConstructConfirmed!==true)throw new RangeError("Paired tTOST requires one same-unit pair per row, independent pairs, and comparable measurements.");
  prepared=preparePairedMeanInputs(data,context.firstColumn,context.secondColumn,context.missingHandling);
  x=prepared.x;y=prepared.y;paired=true;
  methodContext={firstColumn:context.firstColumn,secondColumn:context.secondColumn};
 }else{
  throw new RangeError("tTOST supports one-sample, two-independent-group, or same-unit paired designs only.");
 }
 const alpha=0.05,eqb=[lowerBound,upperBound],options={mu:context.mu,eqb,alpha,hypothesis:"EQU",eqboundType:"raw",paired,varEqual:false,biasCorrection:true,smdCi:"nct",rmCorrection:false};
 const result=tTOST(x,y,options);
 const finite=v=>typeof v==="number"&&Number.isFinite(v);
 const interval=v=>Array.isArray(v)&&v.length===2&&v.every(finite)&&v[0]<=v[1];
 const oneSided=v=>v&&finite(v.t)&&finite(v.se)&&v.se>0&&finite(v.df)&&v.df>0&&finite(v.pValue)&&v.pValue>=0&&v.pValue<=1;
 if(!result||result.hypothesis!=="EQU"||typeof result.method!=="string"||!result.method||
    !oneSided(result.lower)||!oneSided(result.upper)||!finite(result.pValue)||result.pValue<0||result.pValue>1||
    Math.abs(result.pValue-Math.max(result.lower.pValue,result.upper.pValue))>1e-12||
    !result.raw||!finite(result.raw.estimate)||!finite(result.raw.se)||result.raw.se<=0||!interval(result.raw.confInt)||
    !result.smd||typeof result.smd.label!=="string"||!finite(result.smd.estimate)||!finite(result.smd.se)||result.smd.se<=0||!interval(result.smd.confInt)||
    !result.bounds||!interval(result.bounds.raw)||Math.abs(result.bounds.raw[0]-lowerBound)>1e-10||Math.abs(result.bounds.raw[1]-upperBound)>1e-10||
    !finite(result.confLevel)||Math.abs(result.confLevel-(1-2*alpha))>1e-12||!Array.isArray(result.warnings)){
  throw new TypeError("rStats.js tTOST returned an invalid equivalence result.");
 }
 return {methodId:"t-tost-mean-equivalence",design,...methodContext,...prepared,mu:context.mu,muSource:context.muSource,
  lowerBound,upperBound,boundsSource:context.boundsSource,alpha,paired,confLevel:result.confLevel,
  equivalenceSupported:result.pValue<alpha,result};
}


/** Execute prespecified bootstrap mean-equivalence TOST with a locally restored RNG state. */
export function executeBootTTOSTMeanEquivalence(data,context,bootTTOST,rng){
 if(typeof bootTTOST!=="function")throw new TypeError("The pinned rStats.js bootTTOST export is required.");
 if(!rng||typeof rng.setSeed!=="function"||typeof rng.getRandomSeed!=="function"||typeof rng.setRandomSeed!=="function")throw new TypeError("The rStats.js seed and RNG-state APIs are required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed bootstrap mean-equivalence context is required.");
 if(context.requestedEquivalenceProcedure!=="bootstrap-tost"||context.settingsConfirmed!==true)throw new RangeError("Bootstrap TOST must be the prespecified and confirmed inference procedure.");
 if(context.measurementType!=="continuous"||context.measurementTypeConfirmed!==true)throw new RangeError("A confirmed continuous outcome is required.");
 if(context.muConfirmed!==true||typeof context.mu!=="number"||!Number.isFinite(context.mu)||typeof context.muSource!=="string"||!context.muSource.trim())throw new RangeError("A prespecified finite reference value and source are required.");
 if(context.boundsConfirmed!==true||context.boundsScale!=="raw-difference"||typeof context.boundsSource!=="string"||!context.boundsSource.trim())throw new RangeError("Prespecified raw mean-difference bounds and their source are required.");
 const lowerBound=Number(context.lowerBound),upperBound=Number(context.upperBound);
 if(!Number.isFinite(lowerBound)||!Number.isFinite(upperBound)||!(lowerBound<0&&upperBound>0))throw new RangeError("The raw equivalence bounds must be finite and strictly straddle zero.");
 const R=context.R===undefined||context.R===null||context.R===""?1999:Number(context.R),bootCi=context.bootCi===undefined||context.bootCi===null||context.bootCi===""?"stud":context.bootCi,seed=context.seed===undefined||context.seed===null||context.seed===""?2026:Number(context.seed);
 if(!Number.isInteger(R)||R<2||R>2**24)throw new RangeError("Bootstrap replicate count R must be an integer from 2 to 2^24.");
 if(!["stud","basic","perc"].includes(bootCi))throw new RangeError("Bootstrap interval method must be stud, basic, or perc.");
 if(!Number.isInteger(seed)||seed< -2147483647||seed>2147483647)throw new RangeError("Bootstrap seed must be a signed 32-bit integer.");
 if(context.independentUnitsConfirmed!==true&&context.design!=="paired-two-conditions")throw new RangeError("Independent resampling units must be explicitly confirmed.");
 let x,y,paired=false,prepared,design=context.design,methodContext={};
 if(design==="one-sample-vs-reference"){
  prepared=prepareOneSampleTInputs(data,context.outcomeColumn,context.missingHandling);
  x=prepared.sample;
  methodContext={outcomeColumn:context.outcomeColumn};
 }else if(design==="two-independent-groups"){
  if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent units must be explicitly confirmed for the two-group bootstrap.");
  const levels=(context.groupLevels||[]).map(String);
  if(levels.length!==2||!levels.includes(String(context.group1Level)))throw new RangeError("Exactly two observed group levels and an explicit Group 1 are required.");
  const group2Level=levels.find(level=>level!==String(context.group1Level));
  prepared=prepareWelchInputs(data,context.outcomeColumn,context.groupColumn,context.group1Level,group2Level,context.missingHandling);
  x=prepared.sample1;y=prepared.sample2;
  methodContext={outcomeColumn:context.outcomeColumn,groupColumn:context.groupColumn,group1Level:prepared.group1Level,group2Level:prepared.group2Level};
 }else if(design==="paired-two-conditions"){
  if(context.pairingStructure!=="same-unit-one-pair-per-row"||context.independentPairsConfirmed!==true||context.sameConstructConfirmed!==true)throw new RangeError("Paired bootstrap TOST requires one same-unit pair per row, independent pairs, and comparable measurements.");
  prepared=preparePairedMeanInputs(data,context.firstColumn,context.secondColumn,context.missingHandling);
  x=prepared.x;y=prepared.y;paired=true;
  methodContext={firstColumn:context.firstColumn,secondColumn:context.secondColumn};
 }else{
  throw new RangeError("Bootstrap TOST supports one-sample, two-independent-group, or same-unit paired designs only.");
 }
 const alpha=0.05,eqb=[lowerBound,upperBound],options={mu:context.mu,eqb,alpha,hypothesis:"EQU",eqboundType:"raw",paired,varEqual:false,biasCorrection:true,rmCorrection:false,R,bootCi};
 const previousSeed=rng.getRandomSeed();
 let result;
 try{
  rng.setSeed(seed);
  result=bootTTOST(x,y,options);
 }finally{
  rng.setRandomSeed(previousSeed);
 }
 const finite=v=>typeof v==="number"&&Number.isFinite(v);
 const interval=v=>Array.isArray(v)&&v.length===2&&v.every(finite)&&v[0]<=v[1];
 const oneSided=v=>v&&finite(v.t)&&finite(v.se)&&v.se>0&&finite(v.df)&&v.df>0&&finite(v.pValue)&&v.pValue>=0&&v.pValue<=1;
 const rawReplicates=result?.boot?.raw,smdReplicates=result?.boot?.smd;
 const validReplicates=Array.isArray(rawReplicates)?rawReplicates.filter(finite).length:0;
 if(!result||result.hypothesis!=="EQU"||typeof result.method!=="string"||!result.method||
    !oneSided(result.lower)||!oneSided(result.upper)||!finite(result.pValue)||result.pValue<0||result.pValue>1||
    Math.abs(result.pValue-Math.max(result.lower.pValue,result.upper.pValue))>1e-12||
    !result.raw||!finite(result.raw.estimate)||!finite(result.raw.se)||result.raw.se<=0||!interval(result.raw.confInt)||
    !result.smd||typeof result.smd.label!=="string"||!finite(result.smd.estimate)||!finite(result.smd.se)||result.smd.se<=0||!interval(result.smd.confInt)||
    !result.bounds||!interval(result.bounds.raw)||Math.abs(result.bounds.raw[0]-lowerBound)>1e-10||Math.abs(result.bounds.raw[1]-upperBound)>1e-10||
    !finite(result.confLevel)||Math.abs(result.confLevel-(1-2*alpha))>1e-12||!Array.isArray(result.warnings)||
    result.R!==R||result.bootCi!==bootCi||!Array.isArray(rawReplicates)||rawReplicates.length!==R||
    !Array.isArray(smdReplicates)||smdReplicates.length!==R||validReplicates<2){
  throw new TypeError("rStats.js bootTTOST returned an invalid bootstrap equivalence result.");
 }
 return {methodId:"boot-t-tost-mean-equivalence",design,...methodContext,...prepared,mu:context.mu,muSource:context.muSource,
  lowerBound,upperBound,boundsSource:context.boundsSource,alpha,paired,confLevel:result.confLevel,
  R,bootCi,seed,validReplicates,invalidReplicates:R-validReplicates,equivalenceSupported:result.pValue<alpha,result};
}

/** Prepare one-sample Bernoulli outcomes after explicit event, scale, design, and missingness confirmation. */
export function prepareOneSampleBinomialInputs(data,outcomeColumn,successLevel,missingHandling,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,trialModelConfirmation){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof outcomeColumn!=="string"||!outcomeColumn)throw new Error("A selected one-sample binary outcome column is required.");
 const outcome=data[outcomeColumn];
 if(!Array.isArray(outcome))throw new Error("The selected one-sample binary outcome column is unavailable.");
 if(measurementType!=="binary"||measurementTypeConfirmed!==true)throw new RangeError("The binary outcome measurement scale must be explicitly confirmed.");
 if(independentUnitsConfirmed!==true)throw new RangeError("Independent Bernoulli trial units must be explicitly confirmed.");
 if(trialModelConfirmation!=="independent-common-probability")throw new RangeError("A common success probability across independent Bernoulli trials must be explicitly confirmed.");
 if(successLevel===undefined||successLevel===null||String(successLevel)==="")throw new RangeError("The event/success level must be explicitly selected.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-case policy is required when values are missing.");
 const levels=new Set(),complete=[];let missingRows=0;
 for(const raw of outcome){
  if(raw===null||raw===undefined||(typeof raw==="string"&&raw.trim()==="")||(typeof raw==="number"&&Number.isNaN(raw))){missingRows++;continue;}
  if(!["string","number","boolean"].includes(typeof raw)||(typeof raw==="number"&&!Number.isFinite(raw)))throw new TypeError("The selected binary outcome contains an unsupported non-missing value.");
  const level=String(raw);levels.add(level);complete.push(level);
 }
 if(missingRows>0&&missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Missing outcome rows require a prespecified complete-case policy.");
 if(levels.size!==2)throw new RangeError("The selected outcome must contain exactly two observed binary levels.");
 const success=String(successLevel);
 if(!levels.has(success))throw new RangeError("The selected event/success level is not present in the observed outcome.");
 if(complete.length<1)throw new RangeError("A one-sample binomial test requires at least one complete trial.");
 const successes=complete.reduce((count,level)=>count+(level===success?1:0),0);
 return {outcomeColumn,successLevel:success,failureLevel:[...levels].find(level=>level!==success),successes,failures:complete.length-successes,trials:complete.length,totalRows:outcome.length,completeRows:complete.length,missingRows};
}

/** Execute an exact one-sample binomial test; all inference is delegated to rStats.js. */
export function executeOneSampleBinomialTest(data,outcomeColumn,successLevel,referenceProbability,alternative,missingHandling,confLevel,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,trialModelConfirmation,binomTest){
 if(typeof binomTest!=="function")throw new TypeError("The pinned rStats.js binomTest export is required.");
 if(typeof referenceProbability!=="number"||!Number.isFinite(referenceProbability)||referenceProbability<0||referenceProbability>1)throw new RangeError("The prespecified reference probability p0 must be between 0 and 1.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Exact binomial confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=prepareOneSampleBinomialInputs(data,outcomeColumn,successLevel,missingHandling,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,trialModelConfirmation);
 const result=binomTest(prepared.successes,prepared.trials,{p:referenceProbability,alternative,confLevel:Number(confLevel)});
 if(!result||result.method!=="Exact binomial test"||result.statistic!==prepared.successes||result.parameter!==prepared.trials||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||!Array.isArray(result.confInt)||result.confInt.length!==2||
    result.confInt.some(value=>!Number.isFinite(value)||value<0||value>1)||result.confInt[0]>result.confInt[1]||
    !Number.isFinite(result.estimate)||result.estimate<0||result.estimate>1||result.estimate!==prepared.successes/prepared.trials||
    result.nullValue!==referenceProbability||result.confLevel!==Number(confLevel)||result.alternative!==alternative)throw new TypeError("rStats.js binomTest returned an invalid one-sample result.");
 return {methodId:"one-sample-exact-binomial",...prepared,referenceProbability,alternative,confLevel:Number(confLevel),result};
}


/** Execute the prespecified asymptotic one-sample proportion test with Yates continuity correction. */
export function executeOneSampleProportionChiSquare(data,outcomeColumn,successLevel,referenceProbability,alternative,missingHandling,confLevel,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,trialModelConfirmation,asymptoticProcedurePrespecified,propTest){
 if(typeof propTest!=="function")throw new TypeError("The pinned rStats.js propTest export is required.");
 if(asymptoticProcedurePrespecified!=="yes")throw new RangeError("The continuity-corrected asymptotic procedure must have been prespecified.");
 if(typeof referenceProbability!=="number"||!Number.isFinite(referenceProbability)||referenceProbability<=0||referenceProbability>=1)throw new RangeError("The propTest reference probability p0 must be strictly between 0 and 1.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Proportion confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=prepareOneSampleBinomialInputs(data,outcomeColumn,successLevel,missingHandling,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,trialModelConfirmation);
 const expectedSuccesses=prepared.trials*referenceProbability;
 const expectedFailures=prepared.trials*(1-referenceProbability);
 if(expectedSuccesses<5||expectedFailures<5)throw new RangeError("The continuity-corrected chi-square approximation requires at least five expected successes and failures under p0; use the exact binomial procedure instead.");
 const result=propTest(prepared.successes,prepared.trials,{p:referenceProbability,alternative,confLevel:Number(confLevel),correct:true});
 if(!result||result.method!=="1-sample proportions test with continuity correction"||result.statisticName!=="X-squared"||
    !Number.isFinite(result.statistic)||result.statistic<0||result.parameter!==1||result.parameterName!=="df"||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||!Array.isArray(result.confInt)||result.confInt.length!==2||
    result.confInt.some(value=>!Number.isFinite(value)||value<0||value>1)||result.confInt[0]>result.confInt[1]||
    !Number.isFinite(result.estimate)||result.estimate<0||result.estimate>1||result.estimate!==prepared.successes/prepared.trials||
    result.nullValue!==referenceProbability||result.confLevel!==Number(confLevel)||result.alternative!==alternative||
    !Array.isArray(result.warnings)||result.warnings.length!==0)throw new TypeError("rStats.js propTest returned an invalid or approximation-warning one-sample result.");
 return {methodId:"one-sample-proportion-chi-square",...prepared,referenceProbability,alternative,confLevel:Number(confLevel),expectedSuccesses,expectedFailures,continuityCorrection:true,result};
}


/** Execute a one-sample z-test only when the population SD has documented external provenance. */
export function executeOneSampleZTest(data,outcomeColumn,referenceValue,knownPopulationSD,alternative,missingHandling,confLevel,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,knownPopulationSDConfirmed,knownPopulationSDSource,zTest){
 if(typeof zTest!=="function")throw new TypeError("The pinned rStats.js zTest export is required.");
 if(measurementType!=="continuous"||measurementTypeConfirmed!==true)throw new RangeError("A confirmed continuous outcome is required for a one-sample z-test.");
 if(independentUnitsConfirmed!==true)throw new RangeError("A one-sample z-test requires confirmed independent observations.");
 if(knownPopulationSDConfirmed!==true)throw new RangeError("The population SD must be explicitly confirmed as known from external evidence.");
 if(typeof knownPopulationSD!=="number"||!Number.isFinite(knownPopulationSD)||knownPopulationSD<=0)throw new RangeError("A positive finite externally known population SD is required.");
 if(typeof knownPopulationSDSource!=="string"||knownPopulationSDSource.trim()==="")throw new RangeError("The external population-SD source and applicability rationale are required.");
 if(typeof referenceValue!=="number"||!Number.isFinite(referenceValue))throw new RangeError("The prespecified one-sample reference mean must be finite.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("One-sample z-test confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=prepareOneSampleTInputs(data,outcomeColumn,missingHandling);
 if(prepared.sample.length<3)throw new RangeError("A one-sample z-test requires at least three complete observations.");
 const result=zTest(prepared.sample,{mu:referenceValue,sigmaX:knownPopulationSD,alternative,confLevel:Number(confLevel)});
 const ci=result?.confInt;
 const validInterval=Array.isArray(ci)&&ci.length===2&&ci[0]<=ci[1]&&(
  (alternative==="two.sided"&&Number.isFinite(ci[0])&&Number.isFinite(ci[1]))||
  (alternative==="less"&&ci[0]===-Infinity&&Number.isFinite(ci[1]))||
  (alternative==="greater"&&Number.isFinite(ci[0])&&ci[1]===Infinity)
 );
 if(!result||result.method!=="One-sample z-Test"||result.statisticName!=="z"||!Number.isFinite(result.statistic)||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||!validInterval||
    !Number.isFinite(result.estimate)||result.nullValue!==referenceValue||result.confLevel!==Number(confLevel)||
    result.alternative!==alternative||!Array.isArray(result.warnings)||result.warnings.length!==0)
  throw new TypeError("rStats.js zTest returned an invalid one-sample result.");
 return {methodId:"one-sample-z-test-known-sigma",outcomeColumn,...prepared,referenceValue,knownPopulationSD,knownPopulationSDSource:knownPopulationSDSource.trim(),alternative,confLevel:Number(confLevel),result};
}


/** Execute the one-sample signed-rank procedure only for a confirmed symmetric location-shift estimand. */
export function executeOneSampleWilcoxon(data,outcomeColumn,referenceValue,alternative,missingHandling,confLevel,measurementType,measurementTypeConfirmed,independentUnitsConfirmed,symmetryAssumptionConfirmed,estimandKind,wilcoxTest){
 if(typeof wilcoxTest!=="function")throw new TypeError("The pinned rStats.js wilcoxTest export is required.");
 if(!["continuous","positive-continuous"].includes(measurementType)||measurementTypeConfirmed!==true)throw new RangeError("A confirmed quantitative continuous outcome is required for the signed-rank procedure.");
 if(independentUnitsConfirmed!==true)throw new RangeError("The one-sample signed-rank procedure requires independent observations.");
 if(symmetryAssumptionConfirmed!==true)throw new RangeError("A defensible symmetry assumption for X−μ₀ must be confirmed before signed-rank inference.");
 if(estimandKind!=="signed-rank-location-shift")throw new RangeError("The signed-rank procedure requires an explicitly selected pseudomedian/location-shift estimand.");
 if(typeof referenceValue!=="number"||!Number.isFinite(referenceValue))throw new RangeError("The prespecified reference location μ₀ must be finite.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Signed-rank confidence level must be 0.90, 0.95, or 0.99.");
 const prepared=prepareOneSampleTInputs(data,outcomeColumn,missingHandling);
 const centered=prepared.sample.map(value=>value-referenceValue);
 const positiveDifferences=centered.filter(value=>value>0).length;
 const negativeDifferences=centered.filter(value=>value<0).length;
 const zeroDifferences=centered.length-positiveDifferences-negativeDifferences;
 const absoluteFrequencies=new Map();
 for(const value of centered){if(value===0)continue;const key=Math.abs(value);absoluteFrequencies.set(key,(absoluteFrequencies.get(key)||0)+1);}
 const tiedGroups=[...absoluteFrequencies.values()].filter(count=>count>1);
 const tiedAbsoluteDeviationGroups=tiedGroups.length;
 const tiedAbsoluteDeviationPairs=tiedGroups.reduce((sum,count)=>sum+count*(count-1)/2,0);
 const result=wilcoxTest(prepared.sample,{mu:referenceValue,alternative,exact:null,correct:true,confInt:true,confLevel:Number(confLevel)});
 const ci=result?.confInt;
 const validInterval=Array.isArray(ci)&&ci.length===2&&ci[0]<=ci[1]&&(
  (alternative==="two.sided"&&Number.isFinite(ci[0])&&Number.isFinite(ci[1]))||
  (alternative==="less"&&ci[0]===-Infinity&&Number.isFinite(ci[1]))||
  (alternative==="greater"&&Number.isFinite(ci[0])&&ci[1]===Infinity)
 );
 const validMethod=["Wilcoxon signed rank exact test","Wilcoxon signed rank test with continuity correction","Wilcoxon signed rank test"].includes(result?.method);
 if(!result||!validMethod||result.statisticName!=="V"||!Number.isFinite(result.statistic)||result.statistic<0||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||!validInterval||
    !Number.isFinite(result.confLevel)||result.confLevel<Number(confLevel)-1e-10||result.confLevel>1||
    !Number.isFinite(result.estimate)||result.nullValue!==referenceValue||result.alternative!==alternative||
    !Array.isArray(result.warnings)||result.warnings.length!==0)
  throw new TypeError("rStats.js wilcoxTest returned an invalid one-sample signed-rank result.");
 const shiftConfInt=ci.map(value=>value===Infinity||value===-Infinity?value:value-referenceValue);
 return {methodId:"one-sample-wilcoxon-signed-rank",outcomeColumn,...prepared,referenceValue,alternative,confLevel:Number(confLevel),
  shiftEstimate:result.estimate-referenceValue,shiftConfInt,diagnostics:{positiveDifferences,negativeDifferences,zeroDifferences,tiedAbsoluteDeviationGroups,tiedAbsoluteDeviationPairs},result};
}
 

/** Build a confirmed blocks-by-conditions matrix for Cochran's Q without inferring pairing from row order. */
export function prepareCochranQInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,successLevel,missingHandling){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 for(const value of [outcomeColumn,blockColumn,conditionColumn])if(typeof value!=="string"||!value)throw new Error("Explicit outcome, block, and condition columns are required.");
 if(new Set([outcomeColumn,blockColumn,conditionColumn]).size!==3)throw new RangeError("Outcome, block, and condition columns must be distinct.");
 const outcome=data[outcomeColumn],blocks=data[blockColumn],conditions=data[conditionColumn];
 if(!Array.isArray(outcome)||!Array.isArray(blocks)||!Array.isArray(conditions))throw new Error("The selected outcome, block, and condition columns must be available.");
 if(outcome.length!==blocks.length||outcome.length!==conditions.length)throw new RangeError("Outcome, block, and condition columns must have equal row counts.");
 if(!Array.isArray(conditionLevels)||conditionLevels.length<3||new Set(conditionLevels).size!==conditionLevels.length||conditionLevels.some(v=>v===null||v===undefined||v===""))throw new RangeError("At least three distinct, explicitly selected condition levels are required.");
 if(!conditionLevels.every(v=>["string","number"].includes(typeof v)&&!(typeof v==="number"&&!Number.isFinite(v))))throw new TypeError("Condition levels must be strings or finite numbers.");
 if(!["no-missing-values","exclude-incomplete-blocks-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-block exclusion policy is required when data are missing.");
 if(successLevel===null||successLevel===undefined||successLevel==="")throw new RangeError("The binary success level must be explicitly selected.");
 const missing=v=>v===null||v===undefined||(typeof v==="string"&&v.trim()==="")||(typeof v==="number"&&Number.isNaN(v));
 const marker={};let failureLevel=marker;
 const seen=new Map(),blockOrder=[],blockSeen=new Set(),rowMissing=new Set();let missingRows=0;
 for(let i=0;i<outcome.length;i++){
  const b=blocks[i],c=conditions[i],y=outcome[i];
  if(!missing(b)){
   if(!["string","number"].includes(typeof b)||typeof b==="number"&&!Number.isFinite(b))throw new TypeError("Block identifiers must be strings or finite numbers.");
   if(!blockSeen.has(b)){blockSeen.add(b);blockOrder.push(b);}
  }
  if(missing(b)||missing(c)||missing(y)){missingRows++;if(!missing(b))rowMissing.add(b);continue;}
  if(!conditionLevels.includes(c))throw new RangeError("An observed condition is not included in the explicitly selected condition levels.");
  if(y!==successLevel&&failureLevel===marker)failureLevel=y;
  if(y!==successLevel&&y!==failureLevel)throw new RangeError("The outcome must contain exactly the selected success and one failure level.");
  let cells=seen.get(b);if(!cells){cells=new Map();seen.set(b,cells);}
  if(cells.has(c))throw new RangeError("Duplicate block-condition observations are not supported.");
  cells.set(c,y);
 }
 if(failureLevel===marker)throw new RangeError("Both binary outcome levels must be observed to identify success and failure.");
 const completeBlocks=[],incompleteBlocks=[];
 for(const b of blockOrder){
  const cells=seen.get(b);
  if(!rowMissing.has(b)&&cells&&conditionLevels.every(c=>cells.has(c)))completeBlocks.push(b);else incompleteBlocks.push(b);
 }
 if((missingRows>0||incompleteBlocks.length>0)&&missingHandling!=="exclude-incomplete-blocks-prespecified")throw new RangeError("Missing or incomplete blocks require a prespecified complete-block exclusion policy.");
 if(completeBlocks.length<2)throw new RangeError("Cochran's Q requires at least two complete blocks.");
 const matrix=completeBlocks.map(b=>conditionLevels.map(c=>seen.get(b).get(c)===successLevel?1:0));
 const informativeBlocks=matrix.filter(row=>row.some(v=>v!==row[0])).length;
 if(informativeBlocks===0)throw new RangeError("No complete block has discordant responses; Cochran's Q statistic is undefined.");
 return {matrix,outcomeColumn,blockColumn,conditionColumn,conditionLevels:[...conditionLevels],successLevel,failureLevel,
  totalRows:outcome.length,observedBlocks:blockOrder.length,completeBlocks:completeBlocks.length,
  incompleteBlocks:incompleteBlocks.length,missingRows,informativeBlocks,
  successCounts:conditionLevels.map((level,j)=>({level,successes:matrix.reduce((sum,row)=>sum+row[j],0),n:matrix.length}))};
}

/** Execute Cochran's Q; rStats.js performs the inferential calculation on the confirmed complete-block matrix. */
export function executeCochranQ(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,successLevel,missingHandling,measurementType,measurementTypeConfirmed,independentBlocksConfirmed,cochranQTest){
 if(typeof cochranQTest!=="function")throw new TypeError("The pinned rStats.js cochranQTest export is required.");
 if(measurementType!=="binary"||measurementTypeConfirmed!==true)throw new RangeError("A confirmed binary outcome is required.");
 if(independentBlocksConfirmed!==true)throw new RangeError("Independent blocks must be explicitly confirmed.");
 const prepared=prepareCochranQInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,successLevel,missingHandling);
 const result=cochranQTest(prepared.matrix);
 if(!result||result.method!=="Cochran's Q test"||result.statisticName!=="Q"||!Number.isFinite(result.statistic)||result.statistic<0||
    result.parameter!==conditionLevels.length-1||!Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1)
  throw new TypeError("rStats.js cochranQTest returned an invalid Cochran's Q result.");
 return {methodId:"cochran-q-complete-block-binary-omnibus",...prepared,result};
}


/** Prepare a blocks-by-conditions matrix using confirmed block IDs, condition levels, and outcome ordering. */
export function prepareFriedmanInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 for(const value of [outcomeColumn,blockColumn,conditionColumn])if(typeof value!=="string"||!value)throw new Error("Explicit outcome, block, and condition columns are required.");
 if(new Set([outcomeColumn,blockColumn,conditionColumn]).size!==3)throw new RangeError("Outcome, block, and condition columns must be distinct.");
 const outcome=data[outcomeColumn],blocks=data[blockColumn],conditions=data[conditionColumn];
 if(!Array.isArray(outcome)||!Array.isArray(blocks)||!Array.isArray(conditions))throw new Error("The selected outcome, block, and condition columns must be available.");
 if(outcome.length!==blocks.length||outcome.length!==conditions.length)throw new RangeError("Outcome, block, and condition columns must have equal row counts.");
 if(!Array.isArray(conditionLevels)||conditionLevels.length<3||new Set(conditionLevels).size!==conditionLevels.length||conditionLevels.some(v=>v===null||v===undefined||v===""))throw new RangeError("At least three distinct, explicitly selected condition levels are required.");
 if(!["continuous","positive-continuous","ordinal"].includes(measurementType)||measurementTypeConfirmed!==true)throw new RangeError("Friedman requires a confirmed continuous or ordinal outcome scale.");
 let normalizeOutcome,ordinalOrderApplied=false,validatedOrder=[];
 if(measurementType==="ordinal"){
  if(categoryOrderConfirmed!==true||!Array.isArray(orderedLevels)||orderedLevels.length<2)throw new RangeError("Ordinal Friedman requires an explicitly confirmed complete category order.");
  validatedOrder=orderedLevels.map(value=>String(value));
  if(new Set(validatedOrder).size!==validatedOrder.length||validatedOrder.some(value=>!value))throw new RangeError("The confirmed ordinal category order contains duplicates or empty levels.");
  const observed=new Set(outcome.filter(v=>v!==null&&v!==undefined&&!(typeof v==="string"&&v.trim()==="")&&!(typeof v==="number"&&Number.isNaN(v))).map(v=>String(v)));
  if(observed.size!==validatedOrder.length||validatedOrder.some(v=>!observed.has(v)))throw new RangeError("The confirmed ordinal order must include every observed outcome category exactly once.");
  const codes=new Map(validatedOrder.map((v,i)=>[v,i+1]));
  normalizeOutcome=raw=>{const code=codes.get(String(raw));if(code===undefined)throw new RangeError("An observed ordinal value is absent from the confirmed category order.");return code;};
  ordinalOrderApplied=true;
 }else{
  normalizeOutcome=raw=>{
   if(typeof raw!=="number"||!Number.isFinite(raw))throw new TypeError("A continuous Friedman outcome must contain finite numeric values.");
   if(measurementType==="positive-continuous"&&raw<=0)throw new RangeError("A positive-continuous Friedman outcome must contain strictly positive values.");
   return raw;
  };
 }
 if(!["no-missing-values","exclude-incomplete-blocks-prespecified"].includes(missingHandling))throw new RangeError("A prespecified complete-block exclusion policy is required when values are missing.");
 const missing=v=>v===null||v===undefined||(typeof v==="string"&&v.trim()==="")||(typeof v==="number"&&Number.isNaN(v));
 const seen=new Map(),blockOrder=[],blockSeen=new Set(),rowMissing=new Set();let missingRows=0;
 for(let i=0;i<outcome.length;i++){
  const b=blocks[i],c=conditions[i],y=outcome[i];
  if(!missing(b)){
   if(!["string","number"].includes(typeof b)||typeof b==="number"&&!Number.isFinite(b))throw new TypeError("Block identifiers must be strings or finite numbers.");
   if(!blockSeen.has(b)){blockSeen.add(b);blockOrder.push(b);}
  }
  if(missing(b)||missing(c)||missing(y)){missingRows++;if(!missing(b))rowMissing.add(b);continue;}
  if(!conditionLevels.includes(c))throw new RangeError("An observed condition is not included in the explicitly selected condition levels.");
  const value=normalizeOutcome(y);
  let cells=seen.get(b);if(!cells){cells=new Map();seen.set(b,cells);}
  if(cells.has(c))throw new RangeError("Duplicate block-condition observations are not supported.");
  cells.set(c,value);
 }
 const completeBlocks=[],incompleteBlocks=[];
 for(const b of blockOrder){const cells=seen.get(b);if(!rowMissing.has(b)&&cells&&conditionLevels.every(c=>cells.has(c)))completeBlocks.push(b);else incompleteBlocks.push(b);}
 if((missingRows>0||incompleteBlocks.length>0)&&missingHandling!=="exclude-incomplete-blocks-prespecified")throw new RangeError("Missing or incomplete blocks require a prespecified complete-block exclusion policy.");
 if(completeBlocks.length<2)throw new RangeError("Friedman requires at least two complete blocks.");
 const matrix=completeBlocks.map(b=>conditionLevels.map(c=>seen.get(b).get(c)));
 const informativeBlocks=matrix.filter(row=>row.some(v=>v!==row[0])).length;
 if(informativeBlocks===0)throw new RangeError("No complete block has within-block variation; the Friedman statistic is undefined.");
 const tieBlocks=matrix.filter(row=>new Set(row).size<row.length).length;
 return {matrix,outcomeColumn,blockColumn,conditionColumn,conditionLevels:[...conditionLevels],measurementType,
  ordinalOrderApplied,orderedLevels:ordinalOrderApplied?validatedOrder:undefined,
  totalRows:outcome.length,observedBlocks:blockOrder.length,completeBlocks:completeBlocks.length,
  incompleteBlocks:incompleteBlocks.length,missingRows,informativeBlocks,tieBlocks};
}

/** Execute the Friedman complete-block omnibus test through the pinned rStats.js public export. */
export function executeFriedman(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,friedmanTest){
 if(typeof friedmanTest!=="function")throw new TypeError("The pinned rStats.js friedmanTest export is required.");
 const prepared=prepareFriedmanInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const result=friedmanTest(prepared.matrix);
 if(!result||result.method!=="Friedman rank sum test"||result.statisticName!=="Friedman chi-squared"||
    !Number.isFinite(result.statistic)||result.statistic<0||result.parameter!==conditionLevels.length-1||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1)
  throw new TypeError("rStats.js friedmanTest returned an invalid Friedman result.");
 return {methodId:"friedman-complete-block-omnibus",...prepared,result};
}


/** Prepare interval-scale complete blocks for Quade; ordinal outcomes are deliberately ineligible. */
export function prepareQuadeInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed){
 if(!["continuous","positive-continuous"].includes(measurementType))throw new RangeError("Quade requires an interval-scale continuous outcome; ordinal outcomes are not eligible.");
 return prepareFriedmanInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed,[],false);
}

/** Execute Quade's weighted-rank complete-block omnibus test through rStats.js. */
export function executeQuade(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed,independentBlocksConfirmed,additiveBlockEffectsConfirmed,quadeTest){
 if(typeof quadeTest!=="function")throw new TypeError("The pinned rStats.js quadeTest export is required.");
 if(independentBlocksConfirmed!==true)throw new RangeError("Independent blocks must be explicitly confirmed.");
 if(additiveBlockEffectsConfirmed!==true)throw new RangeError("Additive block effects must be scientifically confirmed before Quade is used.");
 const prepared=prepareQuadeInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed);
 const result=quadeTest(prepared.matrix);
 const expectedDf=[conditionLevels.length-1,(prepared.completeBlocks-1)*(conditionLevels.length-1)];
 if(!result||result.method!=="Quade test"||result.statisticName!=="Quade F"||
    !Number.isFinite(result.statistic)||result.statistic<0||!Array.isArray(result.parameter)||
    result.parameter.length!==2||result.parameter[0]!==expectedDf[0]||result.parameter[1]!==expectedDf[1]||
    !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1)
  throw new TypeError("rStats.js quadeTest returned an invalid Quade result.");
 return {methodId:"quade-complete-block-weighted-rank-omnibus",...prepared,additiveBlockEffectsConfirmed:true,result};
}


/** Prepare rank-based independent-group observations with the explicitly selected Dunn control encoded first. */
export function prepareDunnManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed){
 const prepared=prepareKruskalInputs(data,outcomeColumn,groupColumn,groupLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const controlIndex=prepared.groupLevels.indexOf(String(controlGroupLevel));
 if(controlIndex<0)throw new RangeError("The explicitly selected Dunn control is not among the confirmed group levels.");
 const order=[controlIndex,...prepared.groupLevels.map((_,i)=>i).filter(i=>i!==controlIndex)];
 const apiLabels=order.map((_,i)=>i===0?"DUNN_CONTROL":"DUNN_TREATMENT_"+String(i).padStart(4,"0"));
 const x=[],g=[];
 order.forEach((groupIndex,apiIndex)=>{
  for(const value of prepared.groups[groupIndex]){x.push(value);g.push(apiLabels[apiIndex]);}
 });
 return {...prepared,x,g,controlGroupLevel:prepared.groupLevels[controlIndex],
  treatmentLevels:order.slice(1).map(index=>prepared.groupLevels[index]),apiGroupOrder:apiLabels,
  apiToUserLevel:Object.fromEntries(apiLabels.map((label,i)=>[label,prepared.groupLevels[order[i]]]))};
}

/** Prepare Conover many-to-one rank input using the same validated rank layout and control-first recoding. */
export function prepareConoverManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed){
 const prepared=prepareDunnManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiLabels=prepared.apiGroupOrder.map((_,i)=>i===0?"CONOVER_CONTROL":"CONOVER_TREATMENT_"+String(i).padStart(4,"0"));
 const apiLabelMap=Object.fromEntries(prepared.apiGroupOrder.map((label,i)=>[label,apiLabels[i]]));
 return {...prepared,g:prepared.g.map(label=>apiLabelMap[label]),apiGroupOrder:apiLabels,
  apiToUserLevel:Object.fromEntries(apiLabels.map((label,i)=>[label,prepared.apiToUserLevel[prepared.apiGroupOrder[i]]]))};
}

/** Execute Conover's many-to-one rank comparison with exact single-step multivariate-t inference. */
export function executeConoverManyOne(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,alternative,kruskalOmnibusStatus,kwManyOneConoverTest){
 if(typeof kwManyOneConoverTest!=="function")throw new TypeError("The pinned rStats.js kwManyOneConoverTest export is required.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided rank alternative is required.");
 if(kruskalOmnibusStatus!=="rejected")throw new RangeError("Conover many-to-one post-hoc inference requires a rejected prespecified Kruskal-Wallis omnibus test.");
 const prepared=prepareConoverManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiResult=kwManyOneConoverTest(prepared.x,prepared.g,{pAdjustMethod:"single-step",alternative});
 const k=prepared.numberOfGroups,df=prepared.completeRows-k;
 const validColumn=matrix=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every(row=>Array.isArray(row)&&row.length===1&&Number.isFinite(row[0]));
 if(!apiResult||typeof apiResult.method!=="string"||!apiResult.method.includes("Conover")||!apiResult.method.includes("many-to-one")||
    apiResult.pAdjustMethod!=="single-step"||apiResult.dist!=="t"||!Array.isArray(apiResult.parameter)||apiResult.parameter.length!==2||
    apiResult.parameter[0]!==k-1||apiResult.parameter[1]!==df||apiResult.alternative!==alternative||
    !validColumn(apiResult.statistic)||!validColumn(apiResult.pValue)||apiResult.pValue.some(row=>row[0]<0||row[0]>1)||
    !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
    !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==1||apiResult.colNames[0]!=="CONOVER_CONTROL"||
    apiResult.rowNames.some((label,i)=>label!==prepared.apiGroupOrder[i+1])||!Array.isArray(apiResult.warnings)){
  throw new TypeError("rStats.js kwManyOneConoverTest returned an invalid Conover many-to-one result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),colNames:[prepared.controlGroupLevel]};
 return {methodId:"conover-many-to-one-after-kruskal",...prepared,alternative,kruskalOmnibusStatus,pAdjustMethod:"single-step",degreesOfFreedom:df,result};
}

/** Prepare Steel's pairwise-U rank input with the explicitly selected control encoded first. */
export function prepareSteelManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed){
 const prepared=prepareDunnManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiLabels=prepared.apiGroupOrder.map((_,i)=>i===0?"STEEL_CONTROL":"STEEL_TREATMENT_"+String(i).padStart(4,"0"));
 const apiLabelMap=Object.fromEntries(prepared.apiGroupOrder.map((label,i)=>[label,apiLabels[i]]));
 return {...prepared,g:prepared.g.map(label=>apiLabelMap[label]),apiGroupOrder:apiLabels,
  apiToUserLevel:Object.fromEntries(apiLabels.map((label,i)=>[label,prepared.apiToUserLevel[prepared.apiGroupOrder[i]]]))};
}

/** Execute Steel's many-to-one pairwise-U normal approximation via rStats.js manyOneUTest. */
export function executeSteelManyOne(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,alternative,distributionShapesComparable,manyOneUTest){
 if(typeof manyOneUTest!=="function")throw new TypeError("The pinned rStats.js manyOneUTest export is required.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided rank alternative is required.");
 if(!["yes","no","unsure"].includes(distributionShapesComparable))throw new RangeError("Distribution-shape comparability must be recorded for interpretation.");
 const prepared=prepareSteelManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiResult=manyOneUTest(prepared.x,prepared.g,{pAdjustMethod:"single-step",alternative});
 const k=prepared.numberOfGroups;
 const validColumn=matrix=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every(row=>Array.isArray(row)&&row.length===1&&Number.isFinite(row[0]));
 if(!apiResult||typeof apiResult.method!=="string"||!apiResult.method.includes("multiple comparisons with one control")||!apiResult.method.includes("U-test")||
    apiResult.pAdjustMethod!=="single-step"||!validColumn(apiResult.statistic)||!validColumn(apiResult.pValue)||apiResult.pValue.some(row=>row[0]<0||row[0]>1)||
    !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
    !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==1||apiResult.colNames[0]!=="STEEL_CONTROL"||
    apiResult.rowNames.some((label,i)=>label!==prepared.apiGroupOrder[i+1])||!Array.isArray(apiResult.warnings)){
  throw new TypeError("rStats.js manyOneUTest returned an invalid Steel many-to-one result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),colNames:[prepared.controlGroupLevel]};
 return {methodId:"steel-many-to-one-rank-sum",...prepared,alternative,distributionShapesComparable,pAdjustMethod:"single-step",normalApproximation:true,result};
}

/** Execute Dunn's many-to-one rank comparison with the pinned simultaneous single-step normal reference. */
export function executeDunnManyOne(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,alternative,kruskalOmnibusStatus,kwManyOneDunnTest){
 if(typeof kwManyOneDunnTest!=="function")throw new TypeError("The pinned rStats.js kwManyOneDunnTest export is required.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided rank alternative is required.");
 if(kruskalOmnibusStatus!=="rejected")throw new RangeError("Dunn many-to-one post-hoc inference requires a rejected prespecified Kruskal-Wallis omnibus test.");
 const prepared=prepareDunnManyOneInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const apiResult=kwManyOneDunnTest(prepared.x,prepared.g,{pAdjustMethod:"single-step",alternative});
 const k=prepared.numberOfGroups;
 const validColumn=matrix=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every(row=>Array.isArray(row)&&row.length===1&&Number.isFinite(row[0]));
 if(!apiResult||typeof apiResult.method!=="string"||!apiResult.method.includes("Dunn")||!apiResult.method.includes("many-to-one")||
    apiResult.pAdjustMethod!=="single-step"||!validColumn(apiResult.statistic)||!validColumn(apiResult.pValue)||
    apiResult.pValue.some(row=>row[0]<0||row[0]>1)||
    !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
    !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==1||apiResult.colNames[0]!=="DUNN_CONTROL"||
    apiResult.rowNames.some((label,i)=>label!==prepared.apiGroupOrder[i+1])||!Array.isArray(apiResult.warnings)){
  throw new TypeError("rStats.js kwManyOneDunnTest returned an invalid Dunn many-to-one result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),colNames:[prepared.controlGroupLevel]};
 return {methodId:"dunn-many-to-one-after-kruskal",...prepared,alternative,kruskalOmnibusStatus,pAdjustMethod:"single-step",result};
}

/** Prepare independent-group observations with the user-selected Dunnett control encoded as the first API level. */
export function prepareDunnettInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling){
 const normalizeOutcome=raw=>{
  if(typeof raw!=="number"||!Number.isFinite(raw))throw new TypeError("Dunnett requires finite numeric continuous outcomes.");
  return raw;
 };
 const prepared=prepareIndependentGroupSamples(data,outcomeColumn,groupColumn,groupLevels,missingHandling,"Dunnett",3,2,normalizeOutcome);
 const controlIndex=prepared.groupLevels.indexOf(String(controlGroupLevel));
 if(controlIndex<0)throw new RangeError("The explicitly selected Dunnett control is not among the confirmed group levels.");
 const order=[controlIndex,...prepared.groupLevels.map((_,i)=>i).filter(i=>i!==controlIndex)];
 const apiLabels=order.map((_,i)=>i===0?"DUNNETT_CONTROL":"DUNNETT_TREATMENT_"+String(i).padStart(4,"0"));
 const x=[],g=[];
 order.forEach((groupIndex,apiIndex)=>{
  for(const value of prepared.groups[groupIndex]){x.push(value);g.push(apiLabels[apiIndex]);}
 });
 const treatmentLevels=order.slice(1).map(index=>prepared.groupLevels[index]);
 return {...prepared,x,g,controlGroupLevel:prepared.groupLevels[controlIndex],treatmentLevels,
  apiGroupOrder:apiLabels,apiToUserLevel:Object.fromEntries(apiLabels.map((label,i)=>[label,prepared.groupLevels[order[i]]]))};
}

/** Execute prespecified treatment-versus-control mean comparisons via the pinned Dunnett API. */
export function executeDunnett(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,alternative,missingHandling,dunnettTest){
 if(typeof dunnettTest!=="function")throw new TypeError("The pinned rStats.js dunnettTest export is required.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("Dunnett requires a prespecified two-sided or one-sided alternative.");
 const prepared=prepareDunnettInputs(data,outcomeColumn,groupColumn,groupLevels,controlGroupLevel,missingHandling);
 const apiResult=dunnettTest(prepared.x,prepared.g,{alternative});
 const k=prepared.numberOfGroups;
 const validColumn=matrix=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every(row=>Array.isArray(row)&&row.length===1&&Number.isFinite(row[0]));
 if(!apiResult||typeof apiResult.method!=="string"||!apiResult.method.includes("Dunnett")||
    apiResult.pAdjustMethod!=="single-step"||!validColumn(apiResult.statistic)||!validColumn(apiResult.pValue)||
    apiResult.pValue.some(row=>row[0]<0||row[0]>1)||
    !Array.isArray(apiResult.rowNames)||apiResult.rowNames.length!==k-1||
    !Array.isArray(apiResult.colNames)||apiResult.colNames.length!==1||
    apiResult.colNames[0]!=="DUNNETT_CONTROL"||
    apiResult.rowNames.some((label,i)=>label!==prepared.apiGroupOrder[i+1])){
  throw new TypeError("rStats.js dunnettTest returned an invalid Dunnett result.");
 }
 const result={...apiResult,rowNames:apiResult.rowNames.map(label=>prepared.apiToUserLevel[label]),
  colNames:[prepared.controlGroupLevel]};
 return {methodId:"dunnett-many-to-one-means",...prepared,alternative,result};
}

/** Put the explicitly selected control condition in column one for rStats.js many-to-one Nemenyi. */
export function prepareFriedmanManyOneInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed){
 const prepared=prepareFriedmanInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const controlIndex=prepared.conditionLevels.indexOf(controlGroupLevel);
 if(controlIndex<0)throw new RangeError("The explicitly selected control condition is not among the selected complete-block condition levels.");
 const ordered=[controlGroupLevel,...prepared.conditionLevels.filter((_,i)=>i!==controlIndex)];
 const matrix=prepared.matrix.map(row=>[row[controlIndex],...row.filter((_,i)=>i!==controlIndex)]);
 return {...prepared,matrix,conditionLevels:ordered,controlGroupLevel,treatmentLevels:ordered.slice(1)};
}

/** Execute the prespecified Friedman Nemenyi many-to-one follow-up after a rejected omnibus test. */
export function executeFriedmanNemenyiManyOne(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,friedmanOmnibusRejected,requestedRankPosthocProcedure,frdManyOneNemenyiTest){
 if(typeof frdManyOneNemenyiTest!=="function")throw new TypeError("The pinned rStats.js frdManyOneNemenyiTest export is required.");
 if(friedmanOmnibusRejected!==true)throw new RangeError("The prespecified Friedman omnibus test must reject before Nemenyi post-hoc comparisons.");
 if(requestedRankPosthocProcedure!=="nemenyi")throw new RangeError("Friedman Nemenyi many-to-one must be explicitly prespecified.");
 const prepared=prepareFriedmanManyOneInputs(data,outcomeColumn,blockColumn,conditionColumn,conditionLevels,controlGroupLevel,missingHandling,measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed);
 const result=frdManyOneNemenyiTest(prepared.matrix);
 const k=prepared.conditionLevels.length;
 const validMatrix=(matrix)=>Array.isArray(matrix)&&matrix.length===k-1&&matrix.every(row=>Array.isArray(row)&&row.length===1&&Number.isFinite(row[0]));
 if(!result||result.method!=="Nemenyi-Wilcoxon-Wilcox-Miller many-to-one test for a two-way balanced complete block design"||
    result.dist!=="z"||result.pAdjustMethod!=="single-step"||
    !validMatrix(result.statistic)||!validMatrix(result.pValue)||result.pValue.some(row=>row[0]<0||row[0]>1))
  throw new TypeError("rStats.js frdManyOneNemenyiTest returned an invalid many-to-one result.");
 return {methodId:"nemenyi-many-to-one-after-friedman",...prepared,friedmanOmnibusRejected:true,requestedRankPosthocProcedure,result};
}


/**
 * Prepare and execute a two-independent-group Wilcoxon rank-sum analysis.
 * The adapter performs only role validation, complete-case alignment, and
 * optional ordinal rank coding; all inferential calculations are delegated
 * to the pinned rStats.js wilcoxTest export.
 */
export function prepareWilcoxonRankSumInputs(
 data,groupColumn,outcomeColumn,groupLevels,firstGroupLevel,missingHandling,
 measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,
 independentUnitsConfirmed,targetPerspective,commonShapeConfirmed,alternative,confLevel
){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof groupColumn!=="string"||!groupColumn||typeof outcomeColumn!=="string"||!outcomeColumn)throw new TypeError("Explicit group and outcome columns are required.");
 if(groupColumn===outcomeColumn)throw new RangeError("Group and outcome columns must be distinct.");
 const groups=data[groupColumn],outcomes=data[outcomeColumn];
 if(!Array.isArray(groups)||!Array.isArray(outcomes))throw new Error("The selected group or outcome column is unavailable.");
 if(groups.length!==outcomes.length)throw new RangeError("Group and outcome columns must have equal row counts.");
 const validLevel=value=>["string","number","boolean"].includes(typeof value)&&!(typeof value==="number"&&!Number.isFinite(value))&&!(typeof value==="string"&&value.trim()==="");
 if(!Array.isArray(groupLevels)||groupLevels.length!==2||groupLevels.some(value=>!validLevel(value))||new Set(groupLevels.map(String)).size!==2)throw new RangeError("Exactly two distinct, non-missing observed groups are required.");
 const orderedGroups=groupLevels.map(String),first=String(firstGroupLevel);
 if(!orderedGroups.includes(first))throw new RangeError("Choose the first group from the two observed group levels.");
 const second=orderedGroups.find(level=>level!==first),levels=[first,second];
 if(!["continuous","positive-continuous","ordinal"].includes(measurementType)||measurementTypeConfirmed!==true)throw new RangeError("A confirmed continuous or ordinal outcome scale is required.");
 if(independentUnitsConfirmed!==true)throw new RangeError("The rank-sum test requires independent units in both groups.");
 if(!["distributional","common-shape-location-shift"].includes(targetPerspective))throw new RangeError("Choose the rank/distributional target or a common-shape location-shift target explicitly.");
 if(targetPerspective==="common-shape-location-shift"&&measurementType==="ordinal")throw new RangeError("A Hodges-Lehmann location-shift estimate requires a quantitative scale; ordinal outcomes support only the rank/distributional interpretation here.");
 if(targetPerspective==="common-shape-location-shift"&&commonShapeConfirmed!==true)throw new RangeError("A common-shape location-shift interpretation must be confirmed before reporting a Hodges-Lehmann estimate or interval.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Confidence level must be 0.90, 0.95, or 0.99.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(missingHandling))throw new RangeError("Missing rows may be excluded only under an explicit prespecified complete-case policy.");
 let ordinalMap=null,canonicalOrder=[];
 if(measurementType==="ordinal"){
  if(categoryOrderConfirmed!==true||!Array.isArray(orderedLevels)||orderedLevels.length<2||orderedLevels.some(value=>!validLevel(value))||new Set(orderedLevels.map(String)).size!==orderedLevels.length)throw new RangeError("A complete, confirmed ordinal category order is required.");
  canonicalOrder=orderedLevels.map(String);
  ordinalMap=new Map(canonicalOrder.map((level,index)=>[level,index+1]));
 }
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const samples=[[],[]],rowCounts=[0,0],missingOutcome=[0,0],infiniteOutcome=[0,0];
 let excludedGroupRows=0,missingOutcomeRows=0,completeRows=0;
 const groupIndex=new Map(levels.map((level,index)=>[level,index]));
 const observedGroups=new Set(),groupValueTypes=new Map(),ordinalValueTypes=new Map();
 for(let i=0;i<groups.length;i++){
  const rawGroup=groups[i];
  if(missing(rawGroup)){excludedGroupRows++;continue;}
  if(!validLevel(rawGroup))throw new TypeError("Group values must be non-missing strings, finite numbers, or booleans.");
  const group=String(rawGroup),index=groupIndex.get(group),groupType=typeof rawGroup;
  const previousGroupType=groupValueTypes.get(group);
  if(previousGroupType&&previousGroupType!==groupType)throw new RangeError("Mixed group storage types stringify to the same label and cannot be distinguished safely.");
  groupValueTypes.set(group,groupType);
  if(index===undefined)throw new RangeError("Observed group values do not match the two confirmed group levels.");
  observedGroups.add(group);rowCounts[index]++;
  const rawOutcome=outcomes[i];
  if(missing(rawOutcome)){missingOutcome[index]++;missingOutcomeRows++;continue;}
  let value;
  if(measurementType==="ordinal"){
   if(!validLevel(rawOutcome))throw new TypeError("Ordinal outcomes must be non-missing strings, finite numbers, or booleans.");
   const key=String(rawOutcome),outcomeType=typeof rawOutcome,previousOutcomeType=ordinalValueTypes.get(key);
   if(previousOutcomeType&&previousOutcomeType!==outcomeType)throw new RangeError("Mixed ordinal storage types stringify to the same label and cannot be ordered safely.");
   ordinalValueTypes.set(key,outcomeType);
   if(!ordinalMap.has(key))throw new RangeError("An observed outcome level is missing from the confirmed ordinal order.");
   value=ordinalMap.get(key);
  }else{
   if(typeof rawOutcome!=="number")throw new TypeError("Continuous outcomes must be stored as numbers; numeric-looking text is not coerced.");
   if(measurementType==="positive-continuous"&&rawOutcome<=0)throw new RangeError("A positive-continuous outcome must contain only positive observed values.");
   if(!Number.isFinite(rawOutcome))infiniteOutcome[index]++;
   value=rawOutcome;
  }
  samples[index].push(value);completeRows++;
 }
 if(observedGroups.size!==2)throw new RangeError("Both confirmed groups must have at least one observed row.");
 if(samples.some(sample=>sample.length===0))throw new RangeError("Each group must have at least one complete outcome.");
 
 const hasMissing=excludedGroupRows>0||missingOutcomeRows>0;
 if(hasMissing&&missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Missing group/outcome rows require a prespecified complete-case exclusion policy.");
 const tieCounts=new Map();
 for(const value of [...samples[0],...samples[1]])tieCounts.set(value,(tieCounts.get(value)||0)+1);
 const tiedValueGroups=[...tieCounts.values()].filter(count=>count>1).length;
 return {
  groupColumn,outcomeColumn,groupLevels:levels,firstGroupLevel:first,secondGroupLevel:second,
  samples,groupSummaries:levels.map((group,index)=>({group,totalRows:rowCounts[index],completeRows:samples[index].length,missingOutcome:missingOutcome[index],infiniteOutcome:infiniteOutcome[index]})),
  totalRows:groups.length,completeRows,excludedGroupRows,missingOutcomeRows,
  infiniteOutcomeRows:infiniteOutcome.reduce((sum,count)=>sum+count,0),excludedRows:groups.length-completeRows,
  missingHandling,measurementType,orderedLevels:canonicalOrder,targetPerspective,alternative,confLevel:Number(confLevel),
  tiedValueGroups,hasTies:tiedValueGroups>0
 };
}

export function executeWilcoxonRankSum(
 data,groupColumn,outcomeColumn,groupLevels,firstGroupLevel,missingHandling,
 measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,
 independentUnitsConfirmed,targetPerspective,commonShapeConfirmed,alternative,confLevel,wilcoxTest
){
 if(typeof wilcoxTest!=="function")throw new TypeError("The pinned rStats.js wilcoxTest export is required.");
 const prepared=prepareWilcoxonRankSumInputs(
  data,groupColumn,outcomeColumn,groupLevels,firstGroupLevel,missingHandling,
  measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,
  independentUnitsConfirmed,targetPerspective,commonShapeConfirmed,alternative,confLevel
 );
 const confInt=targetPerspective==="common-shape-location-shift";
 if(confInt&&prepared.infiniteOutcomeRows>0)throw new RangeError("A Hodges-Lehmann location-shift estimate and interval require finite quantitative outcomes.");
 const result=wilcoxTest(prepared.samples[0],prepared.samples[1],{
  alternative,mu:0,paired:false,exact:null,correct:true,confInt,confLevel:Number(confLevel)
 });
 const validMethods=["Wilcoxon rank sum exact test","Wilcoxon rank sum test with continuity correction","Wilcoxon rank sum test"];
 const ci=result?.confInt;
 const validInterval=confInt&&Array.isArray(ci)&&ci.length===2&&ci[0]<=ci[1]&&(
  (alternative==="two.sided"&&Number.isFinite(ci[0])&&Number.isFinite(ci[1]))||
  (alternative==="less"&&ci[0]===-Infinity&&Number.isFinite(ci[1]))||
  (alternative==="greater"&&Number.isFinite(ci[0])&&ci[1]===Infinity)
 );
 const maximumW=prepared.samples[0].length*prepared.samples[1].length;
 if(!result||!validMethods.includes(result.method)||result.statisticName!=="W"||
  !Number.isFinite(result.statistic)||result.statistic<0||result.statistic>maximumW||
  !Number.isFinite(result.pValue)||result.pValue<0||result.pValue>1||
  result.nullValue!==0||result.alternative!==alternative||
  !Array.isArray(result.warnings)||
  (confInt&&(!validInterval||!Number.isFinite(result.estimate)||!Number.isFinite(result.confLevel)||result.confLevel<Number(confLevel)-1e-10||result.confLevel>1))||
  (!confInt&&(result.estimate!==undefined||result.confInt!==undefined))
 )throw new TypeError("rStats.js wilcoxTest returned an invalid two-sample rank-sum result.");
 return {methodId:"wilcoxon-rank-sum-two-independent-groups",...prepared,result,confIntRequested:confInt};
}


/**
 * Prepare two independent samples for Brunner–Munzel relative-effect inference.
 * Only role validation, explicit ordinal coding, and complete-case alignment
 * occur here; all inferential calculations are delegated to rStats.js.
 */
export function prepareBrunnerMunzelInputs(
 data,groupColumn,outcomeColumn,groupLevels,firstGroupLevel,missingHandling,
 measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,
 independentUnitsConfirmed,alternative,confLevel
){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(typeof groupColumn!=="string"||!groupColumn||typeof outcomeColumn!=="string"||!outcomeColumn)throw new TypeError("Explicit group and outcome columns are required.");
 if(groupColumn===outcomeColumn)throw new RangeError("Group and outcome columns must be distinct.");
 const groups=data[groupColumn],outcomes=data[outcomeColumn];
 if(!Array.isArray(groups)||!Array.isArray(outcomes))throw new Error("The selected group or outcome column is unavailable.");
 if(groups.length!==outcomes.length)throw new RangeError("Group and outcome columns must have equal row counts.");
 const validLevel=value=>["string","number","boolean"].includes(typeof value)&&!(typeof value==="number"&&!Number.isFinite(value))&&!(typeof value==="string"&&value.trim()==="");
 if(!Array.isArray(groupLevels)||groupLevels.length!==2||groupLevels.some(value=>!validLevel(value))||new Set(groupLevels.map(String)).size!==2)throw new RangeError("Exactly two distinct, non-missing observed groups are required.");
 const levels=groupLevels.map(String),first=String(firstGroupLevel);
 if(!levels.includes(first))throw new RangeError("Choose the first group from the two observed group levels.");
 const second=levels.find(level=>level!==first);
 if(!["continuous","positive-continuous","ordinal"].includes(measurementType)||measurementTypeConfirmed!==true)throw new RangeError("A confirmed continuous or ordinal outcome scale is required.");
 if(independentUnitsConfirmed!==true)throw new RangeError("The Brunner–Munzel test requires independent units in both groups.");
 if(!["two.sided","less","greater"].includes(alternative))throw new RangeError("A prespecified two-sided or one-sided alternative is required.");
 if(![0.9,0.95,0.99].includes(Number(confLevel)))throw new RangeError("Confidence level must be 0.90, 0.95, or 0.99.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(missingHandling))throw new RangeError("Missing rows may be excluded only under an explicit prespecified complete-case policy.");
 let ordinalMap=null,canonicalOrder=[];
 if(measurementType==="ordinal"){
  if(categoryOrderConfirmed!==true||!Array.isArray(orderedLevels)||orderedLevels.length<2||orderedLevels.some(value=>!validLevel(value))||new Set(orderedLevels.map(String)).size!==orderedLevels.length)throw new RangeError("A complete, confirmed ordinal category order is required.");
  canonicalOrder=orderedLevels.map(String);
  ordinalMap=new Map(canonicalOrder.map((level,index)=>[level,index+1]));
 }
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const samples=[[],[]],rowCounts=[0,0],missingOutcome=[0,0],groupTypes=new Map(),outcomeTypes=new Map();
 let excludedGroupRows=0,missingOutcomeRows=0,completeRows=0;
 const groupIndex=new Map(levels.map((level,index)=>[level,index]));
 for(let i=0;i<groups.length;i++){
  const rawGroup=groups[i];
  if(missing(rawGroup)){excludedGroupRows++;continue;}
  if(!validLevel(rawGroup))throw new TypeError("Group values must be non-missing strings, finite numbers, or booleans.");
  const group=String(rawGroup),index=groupIndex.get(group),type=typeof rawGroup;
  const previousType=groupTypes.get(group);
  if(previousType&&previousType!==type)throw new TypeError("Mixed group storage types produce ambiguous labels.");
  groupTypes.set(group,type);
  if(index===undefined)throw new RangeError("Only the two selected observed groups may be present.");
  rowCounts[index]++;
  const raw=outcomes[i];
  if(missing(raw)){
   missingOutcome[index]++;missingOutcomeRows++;
   continue;
  }
  let value;
  if(measurementType==="ordinal"){
   if(!validLevel(raw))throw new TypeError("Ordinal outcomes must use the confirmed category labels.");
   const label=String(raw),previous=outcomeTypes.get(label);
   if(previous&&previous!==typeof raw)throw new TypeError("Mixed ordinal storage types produce ambiguous labels.");
   outcomeTypes.set(label,typeof raw);
   value=ordinalMap.get(label);
   if(value===undefined)throw new RangeError("An observed ordinal value is absent from the confirmed category order.");
  }else{
   if(typeof raw!=="number"||!Number.isFinite(raw))throw new TypeError("Continuous outcomes must contain finite numeric values; non-finite values are not valid for this relative-effect analysis.");
   value=raw;
  }
  samples[index].push(value);completeRows++;
 }
 if(missingHandling==="no-missing-values"&&(excludedGroupRows>0||missingOutcomeRows>0))throw new RangeError("Missing observations require a prespecified complete-case policy.");
 if(samples.some(sample=>sample.length<2))throw new RangeError("At least two complete observations are required in each group for the Brunner–Munzel test.");
 const frequencies=new Map();
 for(const value of samples.flat())frequencies.set(value,(frequencies.get(value)||0)+1);
 const tiedValueGroups=[...frequencies.values()].filter(count=>count>1).length;
 return {
  groupColumn,outcomeColumn,groupLevels:levels,firstGroupLevel:first,secondGroupLevel:second,samples,
  groupSummaries:levels.map((group,index)=>({group,totalRows:rowCounts[index],completeRows:samples[index].length,missingOutcome:missingOutcome[index]})),
  totalRows:groups.length,completeRows,excludedGroupRows,missingOutcomeRows,excludedRows:groups.length-completeRows,
  missingHandling,measurementType,orderedLevels:canonicalOrder,alternative,confLevel:Number(confLevel),
  tiedValueGroups,hasTies:tiedValueGroups>0
 };
}

export function executeBrunnerMunzel(
 data,groupColumn,outcomeColumn,groupLevels,firstGroupLevel,missingHandling,
 measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,
 independentUnitsConfirmed,alternative,confLevel,brunnerMunzelTest
){
 if(typeof brunnerMunzelTest!=="function")throw new TypeError("The pinned rStats.js brunnerMunzelTest export is required.");
 const prepared=prepareBrunnerMunzelInputs(
  data,groupColumn,outcomeColumn,groupLevels,firstGroupLevel,missingHandling,
  measurementType,measurementTypeConfirmed,orderedLevels,categoryOrderConfirmed,
  independentUnitsConfirmed,alternative,confLevel
 );
 const result=brunnerMunzelTest(prepared.samples[0],prepared.samples[1],{alternative,confLevel:Number(confLevel)});
 const ci=result?.confInt;
 if(!result||result.method!=="Brunner-Munzel Test"||result.statisticName!=="Brunner-Munzel Test Statistic"||
  result.parameterName!=="df"||result.estimateNames!=="P(X<Y)+.5*P(X=Y)"||
  typeof result.statistic!=="number"||typeof result.parameter!=="number"||
  typeof result.pValue!=="number"||!Number.isFinite(result.estimate)||result.estimate<0||result.estimate>1||
  !Array.isArray(ci)||ci.length!==2||ci.some(value=>typeof value!=="number")||
  result.alternative!==alternative||result.confLevel!==Number(confLevel)||!Array.isArray(result.warnings)
 )throw new TypeError("rStats.js brunnerMunzelTest returned an invalid relative-effect result.");
 const inferentialStatus=Number.isFinite(result.statistic)&&Number.isFinite(result.parameter)&&
  Number.isFinite(result.pValue)&&Number.isFinite(ci[0])&&Number.isFinite(ci[1])
  ?"available":"degenerate-variance";
 return {
  methodId:"brunner-munzel-relative-effect",...prepared,result,inferentialStatus,
  diagnostics:{degenerateVariance:inferentialStatus==="degenerate-variance"}
 };
}

/** Execute log-scale ratio equivalence; rStats.js performs every inferential calculation. */
export function executeLogTOSTRatioEquivalence(data,context,logTOST){
 if(typeof logTOST!=="function")throw new TypeError("The pinned rStats.js logTOST export is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed ratio-equivalence context is required.");
 if(context.measurementType!=="positive-continuous"||context.measurementTypeConfirmed!==true)throw new RangeError("A confirmed positive ratio-scale outcome is required.");
 if(context.estimand!=="geometric-mean-ratio"||context.estimandConfirmed!==true)throw new RangeError("A geometric-mean-ratio estimand must be explicitly confirmed.");
 if(context.boundsConfirmed!==true||context.boundsScale!=="ratio"||typeof context.boundsSource!=="string"||!context.boundsSource.trim())throw new RangeError("Prespecified positive ratio bounds and their source are required.");
 const bounds=Array.isArray(context.ratioBounds)?context.ratioBounds.map(Number):[];
 if(bounds.length!==2||bounds.some(value=>!Number.isFinite(value)||value<=0)||!(bounds[0]<1&&bounds[1]>1))throw new RangeError("Ratio equivalence bounds must be finite, positive, ordered, and strictly straddle 1.");
 const alpha=Number(context.alpha);
 if(![0.01,0.05,0.1].includes(alpha))throw new RangeError("A prespecified alpha of 0.01, 0.05, or 0.10 is required.");
 const nullRatio=context.nullRatio===undefined?1:Number(context.nullRatio);
 if(!Number.isFinite(nullRatio)||nullRatio<=0)throw new RangeError("The null ratio must be positive and finite.");
 let x,y,paired=false,prepared,design=context.design,methodContext={};
 if(design==="two-independent-groups"){
  if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent units must be explicitly confirmed for ratio equivalence.");
  const levels=(context.groupLevels||[]).map(String);
  if(levels.length!==2||!levels.includes(String(context.group1Level)))throw new RangeError("Exactly two observed group levels and an explicit first group are required.");
  const group2Level=levels.find(level=>level!==String(context.group1Level));
  prepared=prepareWelchInputs(data,context.outcomeColumn,context.groupColumn,context.group1Level,group2Level,context.missingHandling);
  x=prepared.sample1;y=prepared.sample2;
  methodContext={outcomeColumn:context.outcomeColumn,groupColumn:context.groupColumn,group1Level:prepared.group1Level,group2Level:prepared.group2Level};
 }else if(design==="paired-two-conditions"){
  if(context.pairingStructure!=="same-unit-one-pair-per-row"||context.independentPairsConfirmed!==true||context.sameConstructConfirmed!==true)throw new RangeError("Paired ratio equivalence requires one genuine same-unit pair per row and independent pairs.");
  prepared=preparePairedMeanInputs(data,context.firstColumn,context.secondColumn,context.missingHandling);
  x=prepared.x;y=prepared.y;paired=true;
  methodContext={firstColumn:context.firstColumn,secondColumn:context.secondColumn};
 }else{
  throw new RangeError("logTOST supports two independent groups or same-unit paired conditions only; one-sample and clustered designs are unsupported.");
 }
 if(x.some(value=>value<=0)||y.some(value=>value<=0))throw new RangeError("Every observed value must be strictly positive; zeros and negatives cannot be imputed or shifted.");
 const options={eqb:bounds,alpha,null:nullRatio,paired,hypothesis:"EQU",...(paired?{}:{varEqual:context.varEqual===true})};
 const result=logTOST(x,y,options);
 const finite=value=>typeof value==="number"&&Number.isFinite(value);
 const interval=value=>Array.isArray(value)&&value.length===2&&value.every(finite)&&value[0]<=value[1];
 const oneSided=value=>value&&finite(value.t)&&finite(value.se)&&value.se>0&&finite(value.df)&&value.df>0&&finite(value.pValue)&&value.pValue>=0&&value.pValue<=1;
 if(!result||result.hypothesis!=="EQU"||typeof result.method!=="string"||!result.method.startsWith("Log-transformed")||
  !oneSided(result.tTest)||!oneSided(result.lower)||!oneSided(result.upper)||!finite(result.pValue)||result.pValue<0||result.pValue>1||
  Math.abs(result.pValue-Math.max(result.lower.pValue,result.upper.pValue))>1e-12||
  !result.bounds||!interval(result.bounds.ratio)||Math.abs(result.bounds.ratio[0]-bounds[0])>1e-12||Math.abs(result.bounds.ratio[1]-bounds[1])>1e-12||
  !result.bounds||!interval(result.bounds.log)||!result.log||!finite(result.log.estimate)||!finite(result.log.se)||result.log.se<=0||!interval(result.log.confInt)||
  !result.ratio||!finite(result.ratio.estimate)||result.ratio.estimate<=0||!interval(result.ratio.confInt)||result.ratio.confInt.some(value=>value<=0)||
  !finite(result.confLevel)||Math.abs(result.confLevel-(1-2*alpha))>1e-12||result.null!==nullRatio||!Array.isArray(result.warnings)){
  throw new TypeError("rStats.js logTOST returned an invalid ratio-equivalence result.");
 }
 return {methodId:"log-tost-ratio-equivalence",design,...methodContext,...prepared,
  excludedRows:prepared.missingRows??0,ratioBounds:bounds,boundsSource:context.boundsSource,
  alpha,nullRatio,paired,varEqual:paired?null:context.varEqual===true,confLevel:result.confLevel,
  equivalenceSupported:result.pValue<alpha,result};
}

/** Prepare a confirmed independent count/rate dataset; this does not calculate model statistics. */
export function preparePoissonCountInputs(data,context){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed Poisson count-model context is required.");
 if(context.countOutcomeConfirmed!==true||context.measurementType!=="count")throw new RangeError("The outcome must be explicitly confirmed as an event count, not a score or category code.");
 if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent observational units must be explicitly confirmed; clustered or repeated counts are unsupported.");
 if(context.poissonModelPrespecified!==true)throw new RangeError("The Poisson mean-variance model must be prespecified, not selected by a dispersion pretest.");
 const outcomeColumn=context.outcomeColumn;
 if(typeof outcomeColumn!=="string"||!outcomeColumn)throw new RangeError("A count outcome column is required.");
 const predictorColumns=Array.isArray(context.predictorColumns)?context.predictorColumns.map(String):[];
 if(predictorColumns.some(name=>!name)||new Set(predictorColumns).size!==predictorColumns.length||predictorColumns.includes(outcomeColumn))throw new RangeError("Predictor columns must be non-empty, distinct, and different from the outcome.");
 const exposureColumn=context.exposureColumn?String(context.exposureColumn):null;
 if(exposureColumn&&(exposureColumn===outcomeColumn||predictorColumns.includes(exposureColumn)))throw new RangeError("The exposure column must be distinct from the outcome and predictors.");
 if(context.target!=="expected-count"&&context.target!=="event-rate")throw new RangeError("Choose whether the target is an expected count or an event rate.");
 if(context.target==="event-rate"&&!exposureColumn)throw new RangeError("An event-rate model requires an explicit exposure/opportunity column.");
 if(context.target==="expected-count"&&exposureColumn)throw new RangeError("An exposure offset changes the target to an event rate; choose the event-rate target explicitly.");
 const columns=[outcomeColumn,...predictorColumns,...(exposureColumn?[exposureColumn]:[])];
 for(const name of columns)if(!Array.isArray(data[name]))throw new RangeError("A selected model column is unavailable: "+name);
 const n=data[outcomeColumn].length;
 if(columns.some(name=>data[name].length!==n))throw new RangeError("Selected model columns have different row counts.");
 if(!["no-missing-values","exclude-complete-cases-prespecified"].includes(context.missingHandling))throw new RangeError("A prespecified complete-case policy is required when values are missing.");
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const used=Object.fromEntries(columns.map(name=>[name,[]]));
 let excludedRows=0,missingByColumn=Object.fromEntries(columns.map(name=>[name,0]));
 for(let i=0;i<n;i++){
  const row=columns.map(name=>data[name][i]);
  if(row.some(missing)){excludedRows++;row.forEach((v,j)=>{if(missing(v))missingByColumn[columns[j]]++;});continue;}
  const count=data[outcomeColumn][i];
  if(typeof count!=="number"||!Number.isSafeInteger(count)||count<0)throw new RangeError("Count outcomes must be finite nonnegative safe integers.");
  for(const name of predictorColumns){
   const value=data[name][i];
   if(typeof value==="number"&&!Number.isFinite(value))throw new TypeError("Numeric predictors must be finite.");
   if(typeof value!=="number"&&typeof value!=="string"&&typeof value!=="boolean")throw new TypeError("Predictors must be numeric or categorical.");
  }
  if(exposureColumn){const exposure=data[exposureColumn][i];if(typeof exposure!=="number"||!Number.isFinite(exposure)||exposure<=0)throw new RangeError("Exposure must be finite and strictly positive for a log offset.");}
  for(const name of columns)used[name].push(data[name][i]);
 }
 if(excludedRows>0&&context.missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Rows with missing model values require a prespecified complete-case exclusion policy.");
 const parameterCount=1+predictorColumns.length;
 if(used[outcomeColumn].length<=parameterCount)throw new RangeError("There are too few complete observations for the selected Poisson model.");
 const selectedColumns=[outcomeColumn,...predictorColumns,...(exposureColumn?[exposureColumn]:[])];
 const formulaColumnMap={};
 const formulaData={};
 const safeIdentifier=name=>/^[A-Za-z][A-Za-z0-9._]*$/.test(name)&&!["function","if","else","TRUE","FALSE","NULL","NA"].includes(name);
 selectedColumns.forEach((name,index)=>{
  const alias=safeIdentifier(name)?name:"rstats_col_"+(index+1);
  formulaColumnMap[alias]=name;
  formulaData[alias]=used[name];
 });
 const formulaName=name=>Object.keys(formulaColumnMap).find(alias=>formulaColumnMap[alias]===name);
 const outcomeFormulaName=formulaName(outcomeColumn);
 const predictorFormulaNames=predictorColumns.map(formulaName);
 const exposureFormulaName=exposureColumn?formulaName(exposureColumn):null;
 const formula=outcomeFormulaName+" ~ "+(predictorFormulaNames.length?predictorFormulaNames.join(" + "):"1")+
  (exposureFormulaName?" + offset(log("+exposureFormulaName+"))":"");
 const displayName=name=>/^[A-Za-z][A-Za-z0-9._]*$/.test(name)?name:"`"+name.replaceAll("`","")+"`";
 const displayFormula=displayName(outcomeColumn)+" ~ "+(predictorColumns.length?predictorColumns.map(displayName).join(" + "):"1")+
  (exposureColumn?" + offset(log("+displayName(exposureColumn)+"))":"");
 return {outcomeColumn,predictorColumns,exposureColumn,target:context.target,formula,displayFormula,formulaData,formulaColumnMap,data:used,totalRows:n,
  completeRows:used[outcomeColumn].length,excludedRows,missingByColumn,parameterCount};
}

/** Fit a prespecified Poisson count/rate GLM; rStats.js owns fitting, inference, and residual calculations. */
export function executePoissonCountRegression(data,context,glm,glmSummary,glmResiduals){
 if(typeof glm!=="function"||typeof glmSummary!=="function"||typeof glmResiduals!=="function")throw new TypeError("The pinned rStats.js glm, glmSummary, and glmResiduals exports are required.");
 const prepared=preparePoissonCountInputs(data,context);
 const fit=glm(prepared.formula,prepared.formulaData||prepared.data,{family:"poisson",link:"log",naAction:"fail"});
 if(!fit||fit.family!=="poisson"||fit.link!=="log"||fit.converged!==true||!fit.model||
  fit.model.hasOffset!==Boolean(prepared.exposureColumn)||!Number.isFinite(fit.deviance)||fit.deviance<0||
  !Number.isFinite(fit.nullDeviance)||fit.nullDeviance<0||!Number.isFinite(fit.dfResidual)||fit.dfResidual<=0||
  !Number.isFinite(fit.aic)||!Array.isArray(fit.coefficients)||fit.coefficients.some(value=>!Number.isFinite(value))||
  !Array.isArray(fit.coefNames)||fit.coefNames.length!==fit.coefficients.length)throw new TypeError("rStats.js glm returned a non-converged or invalid Poisson fit.");
 if(prepared.exposureColumn){
  const expectedOffset=prepared.data[prepared.exposureColumn].map(value=>Math.log(value));
  if(!Array.isArray(fit.model.offset)||fit.model.offset.length!==expectedOffset.length||
   fit.model.offset.some((value,index)=>!Number.isFinite(value)||Math.abs(value-expectedOffset[index])>1e-12*Math.max(1,Math.abs(expectedOffset[index]))))
   throw new TypeError("rStats.js glm did not preserve the selected log-exposure offset on the complete-case rows.");
 }
 const summary=glmSummary(fit);
 if(!summary||summary.dispersion!==1||summary.statisticName!=="z value"||!Array.isArray(summary.estimate)||!Array.isArray(summary.stdError)||!Array.isArray(summary.statistic)||!Array.isArray(summary.pValue)||
  summary.estimate.length!==fit.coefficients.length||summary.stdError.length!==fit.coefficients.length||
  summary.statistic.length!==fit.coefficients.length||summary.pValue.length!==fit.coefficients.length||
  summary.estimate.some(value=>!Number.isFinite(value))||summary.stdError.some(value=>!Number.isFinite(value)||value<=0)||
  summary.statistic.some(value=>!Number.isFinite(value))||summary.pValue.some(value=>!Number.isFinite(value)||value<0||value>1))throw new TypeError("rStats.js glmSummary returned an invalid coefficient table.");
 const pearsonResiduals=glmResiduals(fit,{type:"pearson"});
 if(!Array.isArray(pearsonResiduals)||pearsonResiduals.length!==prepared.completeRows||pearsonResiduals.some(value=>!Number.isFinite(value)))throw new TypeError("rStats.js glmResiduals returned invalid Pearson residuals.");
 const pearsonChiSquare=pearsonResiduals.reduce((sum,value)=>sum+value*value,0);
 const dispersion=fit.dfResidual>0?pearsonChiSquare/fit.dfResidual:null;
 const warnings=[...(fit.warnings||[]),...(summary.warnings||[])];
 return {methodId:"poisson-count-regression",...prepared,fit,summary,pearsonChiSquare,dispersion,
  coefficients:fit.coefNames.map((name,index)=>{
   const alias=Object.keys(prepared.formulaColumnMap||{}).sort((a,b)=>b.length-a.length).find(key=>name===key||name.startsWith(key));
   const displayName=alias?prepared.formulaColumnMap[alias]+name.slice(alias.length):name;
   return {name:displayName,estimate:summary.estimate[index],standardError:summary.stdError[index],
   statistic:summary.statistic[index],pValue:summary.pValue[index],ratio:Math.exp(summary.estimate[index])};
  }),
  warnings};
}


/** Prepare a confirmed independent ordinal outcome and explicit predictor coding for clm. */
export function prepareOrdinalClmInputs(data,context){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed ordinal-model context is required.");
 if(context.categoryOrderConfirmed!==true)throw new RangeError("The scientific order of the ordinal response categories must be confirmed.");
 if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent observational units must be confirmed; clustered or repeated ordinal outcomes are unsupported.");
 if(context.proportionalOddsConfirmed!==true)throw new RangeError("The proportional-odds structure must be scientifically confirmed before this model is prepared.");
 const outcomeColumn=String(context.outcomeColumn||"");
 if(!outcomeColumn||!Array.isArray(data[outcomeColumn]))throw new RangeError("A selected ordinal outcome column is required.");
 const predictorColumns=Array.isArray(context.predictorColumns)?context.predictorColumns.map(String):[];
 if(!predictorColumns.length||predictorColumns.some(name=>!name)||new Set(predictorColumns).size!==predictorColumns.length||
  predictorColumns.includes(outcomeColumn))throw new RangeError("Choose one or more distinct predictors, separate from the ordinal outcome.");
 const columns=[outcomeColumn,...predictorColumns];
 for(const name of columns)if(!Array.isArray(data[name]))throw new RangeError("A selected model column is unavailable: "+name);
 const n=data[outcomeColumn].length;
 if(columns.some(name=>data[name].length!==n))throw new RangeError("Selected model columns have different row counts.");
 const rawOrder=Array.isArray(context.orderedLevels)?context.orderedLevels.map(String):[];
 if(rawOrder.length<3||rawOrder.some(level=>!level)||new Set(rawOrder).size!==rawOrder.length)
  throw new RangeError("At least three distinct ordinal categories in an explicit scientific order are required.");
 const link=context.link===undefined?"logit":String(context.link);
 const threshold=context.threshold===undefined?"flexible":String(context.threshold);
 if(!["logit","probit","cloglog","loglog","cauchit"].includes(link))throw new RangeError("Choose a supported cumulative-link function.");
 if(!["flexible","symmetric","symmetric2","equidistant"].includes(threshold))throw new RangeError("Choose a supported threshold structure.");
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const predictorLevels=context.predictorLevels&&typeof context.predictorLevels==="object"?context.predictorLevels:{};
 const used=Object.fromEntries(columns.map(name=>[name,[]]));
 let excludedRows=0;
 const missingByColumn=Object.fromEntries(columns.map(name=>[name,0]));
 for(let i=0;i<n;i++){
  const row=columns.map(name=>data[name][i]);
  if(row.some(missing)){excludedRows++;row.forEach((value,j)=>{if(missing(value))missingByColumn[columns[j]]++;});continue;}
  const response=String(data[outcomeColumn][i]);
  if(!rawOrder.includes(response))throw new RangeError("The ordinal outcome contains a value outside the confirmed category order: "+response);
  used[outcomeColumn].push(response);
  for(const name of predictorColumns){
   const value=data[name][i],levels=predictorLevels[name];
   if(Array.isArray(levels)){
    const levelNames=levels.map(String);
    if(levelNames.length<2||new Set(levelNames).size!==levelNames.length)throw new RangeError("Explicit predictor levels must contain at least two distinct values: "+name);
    const label=String(value);
    if(!levelNames.includes(label))throw new RangeError("Predictor values do not match the confirmed levels for "+name+".");
    used[name].push(label);
   }else{
    if(typeof value!=="number"||!Number.isFinite(value))throw new RangeError("Categorical predictors require an explicit scientific level/reference order: "+name);
    used[name].push(value);
   }
  }
 }
 if(excludedRows>0&&context.missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("Rows with missing model values require a prespecified complete-case exclusion policy.");
 if(excludedRows===0&&context.missingHandling!==undefined&&context.missingHandling!=="no-missing-values"&&context.missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("The missing-data policy is not recognized.");
 if(used[outcomeColumn].length===0)throw new RangeError("No complete observations remain for the ordinal model.");
 const observedLevels=[...new Set(used[outcomeColumn])];
 if(rawOrder.some(level=>!observedLevels.includes(level))||observedLevels.some(level=>!rawOrder.includes(level)))
  throw new RangeError("Every confirmed ordinal category must remain represented after the selected complete-case policy.");
 const counts=Object.fromEntries(rawOrder.map(level=>[level,0]));
 for(const value of used[outcomeColumn])counts[value]++;
 const formulaColumnMap={},formulaData={};
 const safeIdentifier=name=>/^[A-Za-z][A-Za-z0-9._]*$/.test(name)&&!["function","if","else","TRUE","FALSE","NULL","NA"].includes(name);
 columns.forEach((name,index)=>{
  const alias=safeIdentifier(name)?name:"rstats_col_"+(index+1);
  formulaColumnMap[alias]=name;
  formulaData[alias]=used[name];
 });
 const formulaName=name=>Object.keys(formulaColumnMap).find(alias=>formulaColumnMap[alias]===name);
 const levels={[formulaName(outcomeColumn)]:rawOrder.slice()};
 for(const name of predictorColumns){
  if(Array.isArray(predictorLevels[name])){
   const names=predictorLevels[name].map(String);
   const observed=[...new Set(used[name])];
   if(names.some(level=>!observed.includes(level))||observed.some(level=>!names.includes(level)))
    throw new RangeError("Every explicitly ordered predictor level must be observed among complete cases: "+name);
   levels[formulaName(name)]=names;
  }
 }
 const formula=formulaName(outcomeColumn)+" ~ "+predictorColumns.map(formulaName).join(" + ");
 const displayName=name=>/^[A-Za-z][A-Za-z0-9._]*$/.test(name)?name:"`"+name.replaceAll("`","")+"`";
 const displayFormula=displayName(outcomeColumn)+" ~ "+predictorColumns.map(displayName).join(" + ");
 return {methodId:"ordinal-cumulative-link-regression",outcomeColumn,predictorColumns,orderedLevels:rawOrder,
  categoryCounts:counts,link,threshold,formula,displayFormula,formulaData,formulaColumnMap,levels,
  totalRows:n,completeRows:used[outcomeColumn].length,excludedRows,missingByColumn};
}

/** Execute a confirmed proportional-odds CLM and fail closed on non-identifiable or non-converged fits. */
export function executeOrdinalClmRegression(data,context,clm,clmSummary,clmConfint,clmPredict,clmNominalTest,clmScaleTest){
 if(typeof clm!=="function"||typeof clmSummary!=="function"||typeof clmConfint!=="function"||typeof clmPredict!=="function"||typeof clmNominalTest!=="function"||typeof clmScaleTest!=="function")
  throw new TypeError("The pinned rStats.js clm, clmSummary, clmConfint, clmPredict, clmNominalTest, and clmScaleTest exports are required.");
 const prepared=prepareOrdinalClmInputs(data,context);
 const fit=clm(prepared.formula,prepared.formulaData,{levels:prepared.levels,link:prepared.link,threshold:prepared.threshold,naAction:"fail"});
 const aliased=fit?.aliased;
 const aliasFlags=[...(aliased?.alpha||[]),...(aliased?.beta||[]),...(aliased?.zeta||[])];
 if(!fit||fit.convergence?.code!==0||aliasFlags.some(Boolean)||!Array.isArray(fit.coefficients)||
  !Array.isArray(fit.coefNames)||fit.coefficients.length!==fit.coefNames.length||
  fit.coefficients.some(value=>!Number.isFinite(value))||!Array.isArray(fit.yLevels)||
  fit.yLevels.length!==prepared.orderedLevels.length||fit.yLevels.some((level,index)=>level!==prepared.orderedLevels[index])||
  fit.n!==prepared.completeRows||!Number.isFinite(fit.logLik)||!Number.isFinite(fit.aic)||!Number.isFinite(fit.bic))
  throw new TypeError("rStats.js clm returned a non-converged, aliased, or invalid ordinal fit.");
 const summary=clmSummary(fit);
 if(!summary||!Array.isArray(summary.rows)||!Array.isArray(summary.columns)||!Array.isArray(summary.values)||
  summary.rows.length!==fit.coefNames.length||summary.values.length!==fit.coefNames.length||
  summary.values.some(row=>!Array.isArray(row)||row.length!==4||row.some(value=>!Number.isFinite(value)))||
  summary.convergence?.code!==0||!Array.isArray(summary.warnings))
  throw new TypeError("rStats.js clmSummary returned an invalid coefficient table.");
 const profileConfint=clmConfint(fit,{method:"profile",level:0.95});
 if(!profileConfint||!Array.isArray(profileConfint.rows)||!Array.isArray(profileConfint.columns)||
  !Array.isArray(profileConfint.values)||profileConfint.rows.length!==profileConfint.values.length||
  profileConfint.values.some(row=>!Array.isArray(row)||row.length!==2)||
  !Array.isArray(profileConfint.warnings))
  throw new TypeError("rStats.js clmConfint returned an invalid profile-interval table.");
 const responseAlias=Object.keys(prepared.formulaColumnMap).find(alias=>prepared.formulaColumnMap[alias]===prepared.outcomeColumn);
 const predictionData=Object.fromEntries(Object.entries(prepared.formulaData).filter(([alias])=>alias!==responseAlias));
 const prediction=clmPredict(fit,{type:"prob",newdata:predictionData});
 const probabilities=prediction?.fit;
 if(!Array.isArray(probabilities)||probabilities.length!==prepared.completeRows||
  probabilities.some(row=>!Array.isArray(row)||row.length!==prepared.orderedLevels.length||
   row.some(value=>!Number.isFinite(value)||value<0||value>1)||
   Math.abs(row.reduce((sum,value)=>sum+value,0)-1)>1e-8)||
  !Array.isArray(prediction.warnings))
  throw new TypeError("rStats.js clmPredict returned invalid category probabilities.");
 const nominalTest=clmNominalTest(fit);
 const scaleTest=clmScaleTest(fit);
 const validDiagnostic=(result)=>result&&Array.isArray(result.rows)&&Array.isArray(result.columns)&&
  Array.isArray(result.values)&&result.values.length===result.rows.length&&
  result.values.every(row=>Array.isArray(row)&&row.length===result.columns.length&&
   row.every(value=>typeof value==="number"))&&Array.isArray(result.warnings);
 if(!validDiagnostic(nominalTest)||!validDiagnostic(scaleTest))
  throw new TypeError("rStats.js CLM nominal/scale diagnostics returned an invalid table.");
 const betaNames=Object.keys(fit.beta||{});
 const coefficients=fit.coefNames.map((name,index)=>{
  const values=summary.values[index];
  const isLocationCoefficient=betaNames.includes(name);
  return {name,estimate:values[0],standardError:values[1],statistic:values[2],pValue:values[3],
   ...(isLocationCoefficient?{oddsRatio:Math.exp(values[0])}:{})};
 });
 const confidenceIntervals=profileConfint.rows.map((name,index)=>({
  name,lower:profileConfint.values[index][0],upper:profileConfint.values[index][1]
 }));
 const warnings=[...(fit.warnings||[]),...summary.warnings,...profileConfint.warnings,...prediction.warnings,...nominalTest.warnings,...scaleTest.warnings];
 return {methodId:"ordinal-cumulative-link-regression",...prepared,fit,summary,coefficients,
  confidenceIntervals,profileConfint,nominalTest,scaleTest,predictedProbabilities:probabilities,categories:prepared.orderedLevels,warnings};
}

/** Validate and prepare one-sample, independent-group, or paired Wilcoxon TOST inputs. */
export function prepareWilcoxTOSTInputs(data,context){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed Wilcoxon TOST context is required.");
 if(context.locationShiftModelConfirmed!==true)throw new RangeError("A common rank-based location-shift model must be scientifically confirmed.");
 const design=context.design;
 if(!["one-sample-vs-reference","two-independent-groups","paired-two-conditions"].includes(design))throw new RangeError("Choose a one-sample, independent two-group, or paired design.");
 const alpha=context.alpha===undefined?0.05:Number(context.alpha);
 if(!(Number.isFinite(alpha)&&alpha>0&&alpha<0.5))throw new RangeError("The one-sided significance level must be between 0 and 0.5.");
 const mu=Number(context.referenceValue);
 if(!Number.isFinite(mu))throw new RangeError("A finite prespecified reference location shift is required.");
 const lower=Number(context.lowerBound),upper=Number(context.upperBound);
 if(!(Number.isFinite(lower)&&Number.isFinite(upper)&&lower<upper))throw new RangeError("Distinct finite lower and upper equivalence bounds are required.");
 if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent observational units must be confirmed.");
 const outcomeColumn=String(context.outcomeColumn||"");
 if(!outcomeColumn||!Array.isArray(data[outcomeColumn]))throw new RangeError("A numeric outcome column is required.");
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const numeric=(value,name)=>{if(typeof value!=="number"||!Number.isFinite(value))throw new TypeError(name+" values must be finite numbers.");return value;};
 let x=[],y,group1=null,group2=null,secondColumn=null,excluded=0,totalRows=data[outcomeColumn].length;
 const pushValue=(array,value,name)=>array.push(numeric(value,name));
 if(design==="one-sample-vs-reference"){
  for(const value of data[outcomeColumn]){if(missing(value)){excluded++;continue;}pushValue(x,value,outcomeColumn);}
  if(context.symmetryAssumptionConfirmed!==true)throw new RangeError("Symmetry of the outcome minus the reference value must be scientifically confirmed.");
 }else if(design==="two-independent-groups"){
  const groupColumn=String(context.groupColumn||"");
  if(!groupColumn||!Array.isArray(data[groupColumn])||data[groupColumn].length!==totalRows)throw new RangeError("A valid independent-group column is required.");
  const levels=[...new Set(data[groupColumn].filter(value=>!missing(value)))];
  if(levels.length!==2)throw new RangeError("The grouping column must contain exactly two observed groups.");
  group1=context.group1Level;
  if(!levels.some(value=>String(value)===String(group1)))throw new RangeError("Choose an observed Group 1 level.");
  group2=levels.find(value=>String(value)!==String(group1));
  for(let i=0;i<totalRows;i++){
   const value=data[outcomeColumn][i],group=data[groupColumn][i];
   if(missing(value)||missing(group)){excluded++;continue;}
   if(String(group)===String(group1))pushValue(x,value,outcomeColumn);
   else if(String(group)===String(group2))pushValue(y||(y=[]),value,outcomeColumn);
  }
  if(!y||x.length<1||y.length<1)throw new RangeError("Both independent groups must contain at least one complete observation.");
 }else{
  secondColumn=String(context.secondColumn||"");
  if(!secondColumn||!Array.isArray(data[secondColumn])||data[secondColumn].length!==totalRows)throw new RangeError("A valid second measurement column is required.");
  if(context.pairingStructureConfirmed!==true||context.pairingStructure!=="same-unit-one-pair-per-row")throw new RangeError("Confirm one genuine same-unit pair per row; row order alone does not establish pairing.");
  if(context.independentPairsConfirmed!==true)throw new RangeError("Independence between matched pairs must be confirmed.");
  if(context.sameConstructConfirmed!==true)throw new RangeError("Both paired columns must measure the same construct on a compatible scale.");
  if(context.symmetryAssumptionConfirmed!==true)throw new RangeError("Symmetry of the within-pair differences must be scientifically confirmed.");
  y=[];
  for(let i=0;i<totalRows;i++){
   const a=data[outcomeColumn][i],b=data[secondColumn][i];
   if(missing(a)||missing(b)){excluded++;continue;}
   pushValue(x,a,outcomeColumn);pushValue(y,b,secondColumn);
  }
 }
 if(excluded>0&&context.missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("Missing model values require a prespecified complete-case exclusion policy.");
 if(excluded===0&&context.missingHandling!=="no-missing-values"&&context.missingHandling!=="exclude-complete-cases-prespecified")throw new RangeError("A missing-data handling policy must be explicit.");
 if(x.length<2||(y&&y.length<2))throw new RangeError("At least two complete observations are required in each sample.");
 const paired=design==="paired-two-conditions";
 return {design,outcomeColumn,secondColumn,groupColumn:design==="two-independent-groups"?context.groupColumn:null,group1,group2,
  x,y,paired,mu,lowerBound:lower,upperBound:upper,alpha,totalRows,completeRows:x.length,completeRowsY:y?.length??null,
  excludedRows:excluded,missingHandling:context.missingHandling,formulaLabel:design==="one-sample-vs-reference"?outcomeColumn+" − μ₀":
   design==="two-independent-groups"?String(group1)+" − "+String(group2):outcomeColumn+" − "+secondColumn};
}

/** Execute rank-based equivalence TOST using the pinned rStats.js public export. */
export function executeWilcoxTOST(data,context,wilcoxTOST){
 if(typeof wilcoxTOST!=="function")throw new TypeError("The pinned rStats.js tests.wilcoxTOST export is required.");
 const prepared=prepareWilcoxTOSTInputs(data,context);
 const result=wilcoxTOST(prepared.x,prepared.y,{eqb:[prepared.lowerBound,prepared.upperBound],alpha:prepared.alpha,
  mu:prepared.mu,paired:prepared.paired,hypothesis:"EQU",ses:"rb"});
 if(!result||!Number.isFinite(result.pValue)||!Number.isFinite(result.lower?.pValue)||!Number.isFinite(result.upper?.pValue))
  throw new Error("rStats.js wilcoxTOST returned an invalid test result.");
 const interval=result.location?.confInt;
 const intervalInside=Array.isArray(interval)&&interval.length===2&&interval[0]>=prepared.lowerBound&&interval[1]<=prepared.upperBound;
 return {methodId:"wilcox-tost-location-equivalence",...prepared,result,
  intervalInsideBounds:intervalInside,equivalenceSupported:result.lower.pValue<prepared.alpha&&result.upper.pValue<prepared.alpha&&intervalInside,
  warnings:result.warnings||[]};
}


/** Prepare a confirmed nominal-outcome dataset for the pinned multinom API. */
export function prepareMultinomialInputs(data,context){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed multinomial-regression context is required.");
 if(context.measurementType!=="nominal"||context.measurementTypeConfirmed!==true||context.categoryOrderConfirmed!==false)
  throw new RangeError("A confirmed unordered nominal outcome is required; ordered outcomes use ordinal regression.");
 if(context.independentUnitsConfirmed!==true)throw new RangeError("Independent observational units must be explicitly confirmed.");
 if(context.causalIntent===true||context.target==="causal-effect")throw new RangeError("Ordinary multinomial regression does not establish a causal effect.");
 const outcomeColumn=String(context.outcomeColumn||"");
 if(!outcomeColumn||!Array.isArray(data[outcomeColumn]))throw new RangeError("A valid nominal outcome column is required.");
 const predictorColumns=Array.isArray(context.predictorColumns)?context.predictorColumns.map(String):[];
 if(!predictorColumns.length||new Set(predictorColumns).size!==predictorColumns.length||predictorColumns.includes(outcomeColumn))
  throw new RangeError("Select one or more distinct, prespecified predictors other than the outcome.");
 const columns=[outcomeColumn,...predictorColumns];
 const rowCount=data[outcomeColumn].length;
 if(columns.some(name=>!Array.isArray(data[name])||data[name].length!==rowCount))
  throw new RangeError("The selected outcome and predictor columns must exist and have equal row counts.");
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const originalLevels=[...new Set(data[outcomeColumn].filter(value=>!missing(value)).map(String))];
 if(originalLevels.length<3)throw new RangeError("The nominal outcome must contain at least three observed categories; binary and ordinal outcomes use different methods.");
 const referenceLevel=String(context.referenceLevel??"");
 if(context.referenceLevelConfirmed!==true||!originalLevels.includes(referenceLevel))
  throw new RangeError("Choose and confirm an observed, scientifically justified reference category.");
 const predictorTypes=context.predictorMeasurementTypes||{};
 const predictorLevels=context.predictorLevels||{};
 const formulaData={};
 const formulaColumnMap={};
 const levels={};
 let aliasIndex=0;
 for(const name of columns){
  const alias="rstats_col_"+(++aliasIndex);
  formulaColumnMap[alias]=name;
  formulaData[alias]=[];
 }
 const responseAlias="rstats_col_1";
 levels[responseAlias]=[referenceLevel,...originalLevels.filter(level=>level!==referenceLevel)];
 const factorLevelNames={};
 for(let j=0;j<predictorColumns.length;j++){
  const name=predictorColumns[j],alias="rstats_col_"+(j+2),type=predictorTypes[name];
  if(["continuous","positive-continuous"].includes(type)){
   if(data[name].some(value=>!missing(value)&&(typeof value!=="number"||!Number.isFinite(value))))
    throw new TypeError("Continuous predictor "+name+" must contain finite numeric values; numeric text is not coerced.");
  }else if(["binary","nominal","ordinal"].includes(type)){
   const observed=[...new Set(data[name].filter(value=>!missing(value)).map(String))];
   const declared=Array.isArray(predictorLevels[name])?predictorLevels[name].map(String):[];
   if(declared.length<2||new Set(declared).size!==declared.length||declared.length!==observed.length||declared.some(level=>!observed.includes(level)))
    throw new RangeError("Every categorical predictor requires an explicit reference-first level list covering all observed categories: "+name+".");
   levels[alias]=declared;
   factorLevelNames[name]=declared;
  }else{
   throw new RangeError("Confirm each predictor as continuous or categorical before fitting: "+name+".");
  }
 }
 const completeIndices=[];
 let excludedRows=0;
 for(let i=0;i<rowCount;i++){
  if(columns.some(name=>missing(data[name][i]))){excludedRows++;continue;}
  completeIndices.push(i);
 }
 if(excludedRows>0&&context.missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("Missing model values require a prespecified complete-case exclusion policy.");
 if(excludedRows===0&&context.missingHandling!=="no-missing-values"&&context.missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("A missing-data handling policy must be explicit.");
 for(const i of completeIndices){
  formulaData[responseAlias].push(String(data[outcomeColumn][i]));
  for(let j=0;j<predictorColumns.length;j++){
   const name=predictorColumns[j],alias="rstats_col_"+(j+2);
   formulaData[alias].push(["continuous","positive-continuous"].includes(predictorTypes[name])?data[name][i]:String(data[name][i]));
  }
 }
 const usedLevels=[...new Set(formulaData[responseAlias])];
 if(usedLevels.length!==originalLevels.length)
  throw new RangeError("Complete-case exclusion removed an outcome category; multinomial contrasts cannot be estimated for every observed category.");
 for(let j=0;j<predictorColumns.length;j++){
  const name=predictorColumns[j],alias="rstats_col_"+(j+2),declared=factorLevelNames[name];
  const values=formulaData[alias];
  if(declared){
   const used=new Set(values);
   if(used.size!==declared.length||declared.some(level=>!used.has(level)))
    throw new RangeError("Complete-case exclusion removed a declared level from categorical predictor "+name+".");
  }else if(new Set(values).size<2){
   throw new RangeError("Continuous predictor "+name+" is constant after complete-case exclusion.");
  }
 }
 const expectedColumns=1+predictorColumns.reduce((count,name)=>count+(factorLevelNames[name]?.length?factorLevelNames[name].length-1:1),0);
 const parameterCount=(usedLevels.length-1)*expectedColumns;
 if(completeIndices.length<=parameterCount)
  throw new RangeError("There are too few complete observations for the expanded multinomial parameter count ("+parameterCount+").");
 const formula=responseAlias+" ~ "+predictorColumns.map((_,j)=>"rstats_col_"+(j+2)).join(" + ");
 const categoryCounts=Object.fromEntries(usedLevels.map(level=>[level,formulaData[responseAlias].filter(value=>value===level).length]));
 const minCategoryCount=Math.min(...Object.values(categoryCounts));
 const confLevel=Number(context.confLevel??0.95);
 if(!(Number.isFinite(confLevel)&&confLevel>0&&confLevel<1))throw new RangeError("A confidence level strictly between 0 and 1 is required.");
 return {outcomeColumn,predictorColumns,formula,formulaData,formulaColumnMap,levels,factorLevelNames,
  responseLevels:levels[responseAlias],referenceLevel,categoryCounts,minCategoryCount,expectedColumns,parameterCount,completeRows:completeIndices.length,excludedRows,totalRows:rowCount,
  rowIndices:completeIndices,missingHandling:context.missingHandling,confLevel,decay:0};
}

/** Fit a nominal multinomial logit and delegate summaries, intervals and probabilities to rStats.js. */
export function executeMultinomialRegression(data,context,multinom,multinomSummary,multinomConfint,multinomPredict){
 if(typeof multinom!=="function"||typeof multinomSummary!=="function"||typeof multinomConfint!=="function"||typeof multinomPredict!=="function")
  throw new TypeError("The pinned rStats.js multinom, multinomSummary, multinomConfint, and multinomPredict exports are required.");
 const prepared=prepareMultinomialInputs(data,context);
 const fit=multinom(prepared.formula,prepared.formulaData,{levels:prepared.levels,decay:0,naAction:"fail"});
 const p=Array.isArray(fit?.columnNames)?fit.columnNames.length:0,k=prepared.responseLevels.length;
 const expectedColumns=prepared.expectedColumns;
 const matrix=(value,rows,cols)=>Array.isArray(value)&&value.length===rows&&value.every(row=>Array.isArray(row)&&row.length===cols&&row.every(Number.isFinite));
 if(!fit||fit.converged!==true||fit.decay!==0||fit.n!==prepared.completeRows||
  !Array.isArray(fit.levels)||JSON.stringify(fit.levels)!==JSON.stringify(prepared.responseLevels)||
  !Array.isArray(fit.columnNames)||p!==expectedColumns||
  !matrix(fit.coefficients,k-1,p)||!matrix(fit.se,k-1,p)||fit.se.some(row=>row.some(value=>value<=0))||
  !Array.isArray(fit.fittedValues)||fit.fittedValues.length!==prepared.completeRows||
  fit.fittedValues.some(row=>!Array.isArray(row)||row.length!==k||row.some(value=>!Number.isFinite(value)||value<0||value>1)||Math.abs(row.reduce((a,b)=>a+b,0)-1)>1e-8)||
  !Number.isFinite(fit.deviance)||!Number.isFinite(fit.logLik)||!Number.isFinite(fit.aic)||!Array.isArray(fit.warnings)||
  fit.warnings.some(warning=>/separat|rank-deficient|empty|did not converge/i.test(String(warning))))
  throw new TypeError("rStats.js multinom returned a non-converged, aliased, separated, or invalid fit.");
 const summary=multinomSummary(fit);
 const interval=multinomConfint(fit,{level:prepared.confLevel});
 const probabilities=multinomPredict(fit,{type:"probs"});
 if(!summary||!matrix(summary.coefficients,k-1,p)||!matrix(summary.se,k-1,p)||!matrix(summary.zValue,k-1,p)||
  !matrix(summary.pValue,k-1,p)||!matrix(summary.oddsRatios,k-1,p)||
  !Number.isFinite(summary.mcFadden)||!Number.isFinite(summary.coxSnell)||!Number.isFinite(summary.nagelkerke)||
  !interval||interval.level!==prepared.confLevel||!matrix(interval.lower,k-1,p)||!matrix(interval.upper,k-1,p)||
  !Array.isArray(probabilities)||probabilities.length!==prepared.completeRows||
  probabilities.some(row=>!Array.isArray(row)||row.length!==k||row.some(value=>!Number.isFinite(value)||value<0||value>1)||Math.abs(row.reduce((a,b)=>a+b,0)-1)>1e-8))
  throw new TypeError("rStats.js multinomial summary, confidence intervals, or predicted probabilities are invalid.");
 return {methodId:"multinomial-logistic-regression",...prepared,fit,summary,interval,probabilities,
  warnings:[...new Set([...(fit.warnings||[]),...(summary.warnings||[]),...(interval.warnings||[])])]};
}


/** Prepare a right-censored, single-event Cox model without mutating the uploaded dataset. */
export function prepareCoxphInputs(data,context){
 if(!data||typeof data!=="object"||Array.isArray(data))throw new TypeError("A column-oriented dataset is required.");
 if(!context||typeof context!=="object")throw new TypeError("A confirmed Cox-model context is required.");
 if(context.timeOriginConfirmed!==true||!String(context.timeOriginDescription||"").trim()||!String(context.timeUnit||"").trim())
  throw new RangeError("Confirm the scientific time origin, follow-up definition, and time unit.");
 if(context.eventDefinitionConfirmed!==true||context.censoringMechanismConfirmed!==true)
  throw new RangeError("Confirm the event definition and conditional independent-censoring assumption.");
 if(context.independentUnitsConfirmed!==true||context.baselineCovariatesConfirmed!==true)
  throw new RangeError("Confirm independent subjects and baseline-only covariates.");
 if(context.competingRisks!=="none")throw new RangeError("Competing risks are not supported by this cause-specific Cox route; specify a competing-risks estimand and method.");
 if(context.target==="causal-effect"||context.causalIntent===true)
  throw new RangeError("A conventional Cox model does not identify a causal effect without a separate causal design.");
 const timeColumn=String(context.timeColumn||""),eventColumn=String(context.eventColumn||"");
 if(!timeColumn||!eventColumn||timeColumn===eventColumn||!Array.isArray(data[timeColumn])||!Array.isArray(data[eventColumn]))
  throw new RangeError("Select distinct, valid follow-up-time and event-status columns.");
 const predictorColumns=Array.isArray(context.predictorColumns)?context.predictorColumns.map(String):[];
 if(!predictorColumns.length||new Set(predictorColumns).size!==predictorColumns.length||
  predictorColumns.some(name=>!name||name===timeColumn||name===eventColumn))
  throw new RangeError("Select one or more distinct, prespecified baseline predictors other than time and event status.");
 const columns=[timeColumn,eventColumn,...predictorColumns],rowCount=data[timeColumn].length;
 if(columns.some(name=>!Array.isArray(data[name])||data[name].length!==rowCount))
  throw new RangeError("Selected Cox model columns must exist and have equal row counts.");
 const missing=value=>value===null||value===undefined||(typeof value==="string"&&value.trim()==="")||(typeof value==="number"&&Number.isNaN(value));
 const eventLevel=String(context.eventLevel??""),censorLevel=String(context.censorLevel??"");
 if(!eventLevel||!censorLevel||eventLevel===censorLevel)
  throw new RangeError("Choose distinct, explicit event and right-censoring values.");
 const observedEventLevels=[...new Set(data[eventColumn].filter(value=>!missing(value)).map(String))];
 if(!observedEventLevels.includes(eventLevel)||!observedEventLevels.includes(censorLevel))
  throw new RangeError("The chosen event and censoring values must both occur in the selected event column.");
 if(observedEventLevels.some(level=>level!==eventLevel&&level!==censorLevel))
  throw new RangeError("The event column has more than two observed states; competing or ambiguous event types need a separate analysis.");
 const predictorTypes=context.predictorMeasurementTypes||{},predictorLevels=context.predictorLevels||{};
 const formulaData={},formulaColumnMap={},factorLevelMap={},referenceLevels={},factorLevelNames={};
 const timeAlias="rstats_col_1",statusAlias="rstats_col_2";
 formulaColumnMap[timeAlias]=timeColumn;formulaColumnMap[statusAlias]=eventColumn;
 formulaData[timeAlias]=[];formulaData[statusAlias]=[];
 for(let j=0;j<predictorColumns.length;j++){
  const name=predictorColumns[j],alias="rstats_col_"+(j+3),type=predictorTypes[name];
  formulaColumnMap[alias]=name;formulaData[alias]=[];
  if(["continuous","positive-continuous","count"].includes(type)){
   if(data[name].some(value=>!missing(value)&&(typeof value!=="number"||!Number.isFinite(value))))
    throw new TypeError("Continuous Cox predictor "+name+" must contain finite numeric values; numeric text is not coerced.");
  }else if(["binary","nominal","ordinal"].includes(type)){
   const observed=[...new Set(data[name].filter(value=>!missing(value)).map(String))];
   const declared=Array.isArray(predictorLevels[name])?predictorLevels[name].map(String):[];
   if(declared.length<2||new Set(declared).size!==declared.length||declared.length!==observed.length||declared.some(level=>!observed.includes(level)))
    throw new RangeError("Every categorical Cox predictor requires explicit reference-first levels covering all observed categories: "+name+".");
   const codes=declared.map((_,index)=>"L"+String(index).padStart(3,"0"));
   factorLevelNames[name]=declared;
   factorLevelMap[alias]=Object.fromEntries(codes.map((code,index)=>[code,declared[index]]));
   referenceLevels[name]=declared[0];
  }else{
   throw new RangeError("Confirm each Cox predictor as continuous or categorical before fitting: "+name+".");
  }
 }
 const completeIndices=[];let excludedRows=0;
 for(let i=0;i<rowCount;i++){
  const time=data[timeColumn][i],event=data[eventColumn][i];
  if(!missing(time)&&(typeof time!=="number"||!Number.isFinite(time)||time<=0))
   throw new RangeError("Follow-up times must be finite, numeric, and strictly positive; invalid time at source row "+(i+1)+".");
  if(!missing(event)&&String(event)!==eventLevel&&String(event)!==censorLevel)
   throw new RangeError("Unrecognized event-status value at source row "+(i+1)+".");
  if(columns.some(name=>missing(data[name][i]))){excludedRows++;continue;}
  completeIndices.push(i);
 }
 if(excludedRows>0&&context.missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("Missing Cox model values require a prespecified complete-case exclusion policy.");
 if(excludedRows===0&&context.missingHandling!=="no-missing-values"&&context.missingHandling!=="exclude-complete-cases-prespecified")
  throw new RangeError("A missing-data handling policy must be explicit.");
 for(const i of completeIndices){
  formulaData[timeAlias].push(data[timeColumn][i]);
  formulaData[statusAlias].push(String(data[eventColumn][i])===eventLevel?1:0);
  for(let j=0;j<predictorColumns.length;j++){
   const name=predictorColumns[j],alias="rstats_col_"+(j+3),declared=factorLevelNames[name];
   if(declared){
    const index=declared.indexOf(String(data[name][i]));
    if(index<0)throw new RangeError("Unknown level in categorical Cox predictor "+name+".");
    formulaData[alias].push("L"+String(index).padStart(3,"0"));
   }else formulaData[alias].push(data[name][i]);
  }
 }
 const eventCount=formulaData[statusAlias].filter(value=>value===1).length;
 if(eventCount===0)throw new RangeError("No observed events remain after complete-case selection; a Cox model cannot be fitted.");
 for(let j=0;j<predictorColumns.length;j++){
  const name=predictorColumns[j],alias="rstats_col_"+(j+3),declared=factorLevelNames[name],values=formulaData[alias];
  if(declared){
   const codes=new Set(values),expected=declared.map((_,index)=>"L"+String(index).padStart(3,"0"));
   if(codes.size!==expected.length||expected.some(code=>!codes.has(code)))
    throw new RangeError("Complete-case exclusion removed a declared level from categorical Cox predictor "+name+".");
  }else if(new Set(values).size<2){
   throw new RangeError("Continuous Cox predictor "+name+" is constant after complete-case exclusion.");
  }
 }
 const formulaTerms=predictorColumns.map((name,j)=>factorLevelNames[name]?"factor(rstats_col_"+(j+3)+")":"rstats_col_"+(j+3));
 const formula="Surv("+timeAlias+", "+statusAlias+") ~ "+formulaTerms.join(" + ");
 const sortedTimes=formulaData[timeAlias].slice().sort((a,b)=>a-b);
 const middle=Math.floor(sortedTimes.length/2);
 const medianTime=sortedTimes.length%2?sortedTimes[middle]:(sortedTimes[middle-1]+sortedTimes[middle])/2;
 const confLevel=Number(context.confLevel??0.95),ties=context.ties??"efron";
 if(!(Number.isFinite(confLevel)&&confLevel>0&&confLevel<1))throw new RangeError("A confidence level strictly between 0 and 1 is required.");
 if(!["efron","breslow"].includes(ties))throw new RangeError("Cox ties handling must be Efron or Breslow.");
 const parameterCount=predictorColumns.reduce((count,name)=>count+(factorLevelNames[name]?.length?factorLevelNames[name].length-1:1),0);
 return {timeColumn,eventColumn,predictorColumns,formula,formulaData,formulaColumnMap,factorLevelMap,factorLevelNames,referenceLevels,
  eventLevel,censorLevel,eventCount,censorCount:completeIndices.length-eventCount,completeRows:completeIndices.length,
  excludedRows,totalRows:rowCount,rowIndices:completeIndices,missingHandling:context.missingHandling,
  timeUnit:String(context.timeUnit).trim(),timeOriginDescription:String(context.timeOriginDescription).trim(),
  ties,confLevel,parameterCount,timeSummary:{min:sortedTimes[0],median:medianTime,max:sortedTimes[sortedTimes.length-1]},
  eventsPerParameter:eventCount/parameterCount,control:{eps:1e-9,iterMax:20,tolerChol:2**-39,tolerInf:Math.sqrt(1e-9),timefix:true}};
}

/** Fit a right-censored Cox model and evaluate proportional hazards with coxZph. */
export function executeCoxphRegression(data,context,coxph,coxZph){
 if(typeof coxph!=="function"||typeof coxZph!=="function")
  throw new TypeError("The pinned rStats.js coxph and coxZph exports are required.");
 const prepared=prepareCoxphInputs(data,context);
 const fit=coxph(prepared.formula,prepared.formulaData,{ties:prepared.ties,confLevel:prepared.confLevel,control:prepared.control,naAction:"fail"});
 const p=prepared.parameterCount;
 const matrix=value=>Array.isArray(value)&&value.length===p&&value.every(row=>Array.isArray(row)&&row.length===p&&row.every(Number.isFinite));
 const vector=value=>Array.isArray(value)&&value.length===p&&value.every(Number.isFinite);
 const test=value=>value&&Number.isFinite(value.statistic)&&Number.isFinite(value.df)&&value.df>0&&Number.isFinite(value.pValue)&&value.pValue>=0&&value.pValue<=1;
 const invalidWarning=(fit.warnings||[]).some(warning=>/ran out of iterations|may be infinite|loglik converged before|singular|rank-deficient|aliased/i.test(String(warning)));
 if(!fit||fit.n!==prepared.completeRows||fit.nevent!==prepared.eventCount||fit.usedRobust!==false||
  !Array.isArray(fit.coefNames)||fit.coefNames.length!==p||!vector(fit.coefficients)||!vector(fit.se)||fit.se.some(value=>value<=0)||
  !vector(fit.z)||!vector(fit.p)||fit.p.some(value=>value<0||value>1)||!vector(fit.lower)||!vector(fit.upper)||
  fit.lower.some(value=>value<=0)||fit.upper.some(value=>value<=0)||!matrix(fit.var)||
  !Array.isArray(fit.loglik)||fit.loglik.length!==2||!fit.loglik.every(Number.isFinite)||
  !test(fit.logtest)||!test(fit.sctest)||!test(fit.waldtest)||
  !fit.rsq||!Number.isFinite(fit.rsq.rsq)||!Number.isFinite(fit.rsq.maxrsq)||
  !Array.isArray(fit.rows)||fit.rows.length!==prepared.completeRows||
  fit.rows.some((row,index)=>row!==index)||!Array.isArray(fit.warnings)||invalidWarning||fit.iter>prepared.control.iterMax)
  throw new TypeError("rStats.js coxph returned a non-converged, aliased, robust, or invalid Cox fit.");
 let phDiagnostics=null,phDiagnosticError=null;
 try{
  phDiagnostics=coxZph(fit,{transform:"km",global:true,collapseTerms:true});
  const count=phDiagnostics?.rowNames?.length;
  if(!count||!Array.isArray(phDiagnostics.chisq)||!Array.isArray(phDiagnostics.df)||!Array.isArray(phDiagnostics.p)||
   phDiagnostics.chisq.length!==count||phDiagnostics.df.length!==count||phDiagnostics.p.length!==count||
   phDiagnostics.chisq.some(value=>!Number.isFinite(value)||value<0)||
   phDiagnostics.df.some(value=>!Number.isFinite(value)||value<=0)||
   phDiagnostics.p.some(value=>!Number.isFinite(value)||value<0||value>1))
   throw new TypeError("rStats.js coxZph returned invalid proportional-hazards diagnostics.");
 }catch(error){phDiagnostics=null;phDiagnosticError=String(error?.message||error);}
 return {methodId:"cox-proportional-hazards-regression",...prepared,fit,phDiagnostics,phDiagnosticError,
  warnings:[...new Set([...(fit.warnings||[]),...(phDiagnostics?.warnings||[]),...(phDiagnosticError?[phDiagnosticError]:[])])]};
}


function isMissingSurvivalValue(value){
 return value===null||value===undefined||(typeof value==="number"&&Number.isNaN(value))||(typeof value==="string"&&value.trim()==="");
}

export function prepareKaplanMeierInputs(data,context){
 const timeColumn=context.timeColumn||context.timeColumnName;
 const eventColumn=context.eventColumn||context.eventColumnName;
 const selectedGroupColumn=context.groupColumn||context.groupColumnName||null;
 const mode=context.analysisPurpose;
 const compare=mode==="compare-unadjusted-survival-curves";
 const groupColumn=compare?selectedGroupColumn:null;
 if(!timeColumn||!eventColumn)throw new Error("Select follow-up time and event-status columns.");
 if(timeColumn===eventColumn||(groupColumn&&(groupColumn===timeColumn||groupColumn===eventColumn)))throw new Error("Follow-up time, event-status, and group columns must be distinct.");
 if(!data||!Array.isArray(data[timeColumn])||!Array.isArray(data[eventColumn]))throw new Error("The selected Kaplan-Meier columns are unavailable.");
 if(data[timeColumn].length!==data[eventColumn].length)throw new Error("Follow-up time and event-status columns have different lengths.");
 if(groupColumn&&(!Array.isArray(data[groupColumn])||data[groupColumn].length!==data[timeColumn].length))throw new Error("The selected group column is unavailable or has a different length.");
 if(!context.timeUnit||!context.timeOriginDescription||context.timeOriginConfirmed!==true)throw new Error("Confirm the time origin and unit before fitting a survival curve.");
 if(context.eventCodingConfirmed!==true||context.eventDefinitionConfirmed!==true)throw new Error("Confirm the event definition and event/censor coding before fitting a survival curve.");
 if(context.censoringMechanismConfirmed!==true)throw new Error("The independent right-censoring assumption is not confirmed.");
 if(context.unsupportedDesignConfirmed!==true||!Array.isArray(context.unsupportedDesignFeatures)||
  context.unsupportedDesignFeatures.length!==1||context.unsupportedDesignFeatures[0]!=="none")throw new Error("The selected study design includes unsupported features for the initial Kaplan-Meier route.");
 if(context.competingRisks!=="none"||context.independentUnitsConfirmed!==true||context.recurrentEvents!==false||
  context.timeVaryingOrStartStop!==false||context.weightedDataRequired!==false||context.additionalStrataRequired!==false||
  context.adjustmentRequired!==false||context.causalTarget!==false)throw new Error("The selected study design requires a method beyond the initial Kaplan-Meier/log-rank route.");
 if(!compare&&mode!=="describe-survival-function")throw new Error("The Kaplan-Meier route requires a descriptive curve or an unadjusted prespecified group comparison.");
 if(compare&&(!groupColumn||context.groupPrespecified!==true||context.groupCategoriesConfirmed!==true))throw new Error("A prespecified categorical group variable with mutually exclusive independent groups is required for the log-rank comparison.");
 if(context.eventLevel===undefined||context.eventLevel===null||context.censorLevel===undefined||context.censorLevel===null||String(context.eventLevel)===String(context.censorLevel))throw new Error("Select distinct event and right-censoring values.");
 if(context.eventCodingError)throw new Error(context.eventCodingError);
 const n=data[timeColumn].length;
 const rows=[],excludedRows=[];
 const eventLabel=String(context.eventLevel),censorLabel=String(context.censorLevel);
 for(let i=0;i<n;i++){
  const timeValue=data[timeColumn][i],eventValue=data[eventColumn][i],groupValue=groupColumn?data[groupColumn][i]:undefined;
  const incomplete=isMissingSurvivalValue(timeValue)||isMissingSurvivalValue(eventValue)||(groupColumn&&isMissingSurvivalValue(groupValue));
  if(incomplete){
   if(context.missingHandling!=="exclude-complete-cases-prespecified")throw new Error("Missing values are present; prespecify complete-case exclusion before continuing.");
   excludedRows.push(i+1);continue;
  }
  if(typeof timeValue!=="number"||!Number.isFinite(timeValue)||timeValue<0)throw new Error("Follow-up time must be finite and non-negative.");
  const rawStatus=String(eventValue);
  let event;
  if(rawStatus===eventLabel)event=1;
  else if(rawStatus===censorLabel)event=0;
  else throw new Error("The event-status column contains an additional level beyond the selected event and censoring values; competing events are not supported.");
  rows.push({sourceRow:i+1,time:timeValue,event,group:groupColumn?String(groupValue):null});
 }
 if(rows.length===0)throw new Error("No complete observations remain for the selected survival-analysis columns.");
 const eventCount=rows.reduce((sum,row)=>sum+row.event,0);
 if(eventCount===0)throw new Error("No observed events remain after applying the selected complete-case policy.");
 let groupLevels=[];
 if(compare){
  const observed=[...new Set(rows.map(row=>row.group))];
  if(observed.length<2)throw new Error("Fewer than two groups remain after complete-case selection; the log-rank comparison cannot be performed.");
  if(!Array.isArray(context.groupLevels)||context.groupLevels.length<2)throw new Error("Confirm the complete prespecified set and order of comparison groups.");
  const preferred=context.groupLevels.map(String);
  if(new Set(preferred).size!==preferred.length)throw new RangeError("The confirmed comparison group levels must be distinct.");
  if(preferred.some(level=>!observed.includes(level)))throw new Error("A prespecified group has no complete observations after the selected missing-data policy.");
  if(observed.some(level=>!preferred.includes(level)))throw new Error("The observed group values do not match the confirmed group levels.");
  groupLevels=preferred;
 }
 const groupCode=new Map(groupLevels.map((level,index)=>[level,index+1]));
 const time=rows.map(row=>row.time);
 const status=rows.map(row=>row.event);
 const group=compare?rows.map(row=>groupCode.get(row.group)):undefined;
 const groupLabelMap=compare?Object.fromEntries(groupLevels.map((label,index)=>[`group=${index+1}`,label])):{all:"All subjects"};
 return {
  time,status,group,groupLevels,groupLabelMap,sourceRows:rows.map(row=>row.sourceRow),excludedRows,
  n:rows.length,eventCount,censorCount:rows.length-eventCount,groupColumn:compare?groupColumn:null,
  timeColumn,eventColumn,timeUnit:context.timeUnit,timeOriginDescription:context.timeOriginDescription,
  analysisPurpose:mode,comparison:compare
 };
}

export function executeKaplanMeier(data,context,survfit,survdiff,survPlotData,survTableData){
 if(typeof survfit!=="function"||typeof survPlotData!=="function"||typeof survTableData!=="function")throw new TypeError("Kaplan-Meier execution requires survfit, survPlotData, and survTableData.");
 if(context.analysisPurpose==="compare-unadjusted-survival-curves"&&typeof survdiff!=="function")throw new TypeError("The log-rank comparison requires survdiff.");
 const prepared=prepareKaplanMeierInputs(data,context);
 const options={confInt:0.95,confType:"log",rmean:"none"};
 if(prepared.comparison)options.group=prepared.group;
 const fit=survfit(prepared.time,prepared.status,options);
 const plotData=survPlotData(fit);
 const riskTable=survTableData(fit);
 const logrank=prepared.comparison?survdiff(prepared.time,prepared.status,prepared.group,{rho:0}):null;
 const stratumLabel=label=>prepared.groupLabelMap[label]||label;
 const groupSummaries=(fit.medianRows||[]).map((row,index)=>{
  let censored=0;
  (fit.strata||[]).forEach((stratum,i)=>{if(stratum===row)censored+=fit.nCensor[i]||0;});
  return {group:stratumLabel(row),n:fit.n?.[index]??0,events:fit.events?.[index]??0,censored,
   median:fit.median?.[index]?.[0]??NaN,medianLower:fit.median?.[index]?.[1]??NaN,medianUpper:fit.median?.[index]?.[2]??NaN};
 });
 const mapRows=rows=>(rows||[]).map(row=>({...row,group:stratumLabel(row.group)}));
 return {
  methodId:"kaplan-meier-survival-estimation",fit,
  plotData:{...plotData,meta:{...plotData.meta,groups:(plotData.meta?.groups||[]).map(stratumLabel)},layers:{
   ...plotData.layers,steps:mapRows(plotData.layers?.steps),censor:mapRows(plotData.layers?.censor),riskTable:mapRows(plotData.layers?.riskTable)
  }},
  riskTable:{...riskTable,meta:{...riskTable.meta,groups:(riskTable.meta?.groups||[]).map(stratumLabel)},layers:{...riskTable.layers,rows:mapRows(riskTable.layers?.rows)}},
  logrank:logrank?{...logrank,groups:(logrank.groups||[]).map(stratumLabel)}:null,
  groupSummaries,n:prepared.n,eventCount:prepared.eventCount,censorCount:prepared.censorCount,
  groupLevels:prepared.groupLevels,groupLabelMap:prepared.groupLabelMap,sourceRows:prepared.sourceRows,
  excludedRows:prepared.excludedRows,excludedCount:prepared.excludedRows.length,
  timeColumn:prepared.timeColumn,eventColumn:prepared.eventColumn,groupColumn:prepared.groupColumn,
  timeUnit:prepared.timeUnit,timeOriginDescription:prepared.timeOriginDescription,
  comparison:prepared.comparison,warnings:[...(fit.warnings||[]),...(logrank?.warnings||[])],
  settings:{confInt:0.95,confType:"log",rmean:"none",nearTies:"merged by the public API",logrankRho:prepared.comparison?0:null}
 };
}


/**
 * Execute one of the rStats.js v1.44+ prospective study-planning procedures.
 * This adapter only validates the confirmed planning contract and delegates all
 * statistical calculations to the injected public rStats.js tests entry.
 *
 * Required provenance gates are intentionally repeated here: a caller cannot
 * bypass the decision-engine questions and accidentally calculate post-hoc
 * observed power by calling this adapter directly.
 *
 * @param {string} methodId A grouped planning method ID from method-knowledge.v0.json.
 * @param {Record<string, unknown>} inputs Confirmed planning assumptions and method-specific numeric inputs.
 * @param {Record<string, Function>} api Public exports from @numero-uno-jpn/rstats/tests.
 */
export function executeStudyPlanningMethod(methodId, inputs, api) {
  if (!inputs || typeof inputs !== "object" || Array.isArray(inputs)) {
    throw new TypeError("Confirmed prospective planning inputs are required.");
  }
  if (!api || typeof api !== "object") {
    throw new TypeError("The public rStats.js tests entry is required.");
  }
  if (inputs.designConfirmed !== true || inputs.targetConfirmed !== true ||
      inputs.assumptionsPrespecified !== true || inputs.inputsAvailableConfirmed !== true) {
    throw new Error("Confirm the design, target, prospective assumptions, and method-specific inputs before planning.");
  }
  if (!["external-evidence", "pilot-nuisance-only", "subject-matter-judgment"].includes(inputs.assumptionSource)) {
    throw new Error("Planning assumptions must come from external evidence, nuisance-only pilot data, or justified subject-matter judgment; target-study observed effects are not allowed.");
  }
  const number = (key, options = {}) => {
    const value = inputs[key];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError("A finite numeric planning input is required: " + key);
    }
    if (options.min !== undefined && (options.minInclusive ? value < options.min : value <= options.min)) {
      throw new RangeError(key + " is outside its permitted range.");
    }
    if (options.max !== undefined && (options.maxInclusive ? value > options.max : value >= options.max)) {
      throw new RangeError(key + " is outside its permitted range.");
    }
    return value;
  };
  const call = (name, args) => {
    if (typeof api[name] !== "function") throw new TypeError("The public rStats.js export is unavailable: " + name);
    const result = api[name](...args);
    return {
      methodId, target: inputs.target, apiFunction: name, result,
      calculationStatus: typeof result === "number" && !Number.isFinite(result)
        ? "no-finite-sample-size" : "calculated",
      assumptionsSource: inputs.assumptionSource,
      prospective: true
    };
  };
  const alpha = () => number("alpha", { min: 0, max: 1 });
  const power = () => number("targetPower", { min: 0, max: 1 });
  const beta = () => 1 - power();
  const allocation = () => number("allocationRatio", { min: 0 });
  const target = inputs.target;
  if (["non-inferiority", "superiority"].includes(target) && inputs.marginDirectionConfirmed !== true) {
    throw new Error("Confirm the favorable direction and signed margin before a non-inferiority or superiority calculation.");
  }

  switch (methodId) {
    case "trialsize-two-independent-means-planning": {
      const a=alpha(), b=beta(), sd=number("pooledSd",{min:0}), k=allocation();
      if (target==="equality") return call("twoSampleMeanEquality",[a,b,sd,k,number("trueMeanDifference")]);
      if (target==="equivalence") return call("twoSampleMeanEquivalence",[a,b,sd,k,number("equivalenceMargin",{min:0}),number("trueMeanDifference")]);
      if (target==="non-inferiority" || target==="superiority") {
        const margin=number("decisionMargin");
        if (target==="non-inferiority" && margin>=0) throw new RangeError("The mean non-inferiority margin must be negative.");
        if (target==="superiority" && margin<=0) throw new RangeError("The mean superiority margin must be positive.");
        return call("twoSampleMeanNis",[a,b,sd,k,margin,number("trueMeanDifference")]);
      }
      break;
    }
    case "trialsize-two-independent-proportions-planning": {
      const a=alpha(), b=beta(), p1=number("p1",{min:0,max:1}), p2=number("p2",{min:0,max:1}), k=allocation();
      if (target==="equality") return call("twoSampleProportionEquality",[a,b,p1,p2,k]);
      if (target==="equivalence") return call("twoSampleProportionEquivalence",[a,b,p1,p2,k,number("trueProportionDifference"),number("equivalenceMargin",{min:0})]);
      if (target==="non-inferiority" || target==="superiority") {
        const margin=number("decisionMargin");
        if (target==="non-inferiority" && margin>=0) throw new RangeError("The proportion non-inferiority margin must be negative.");
        if (target==="superiority" && margin<=0) throw new RangeError("The proportion superiority margin must be positive.");
        return call("twoSampleProportionNis",[a,b,p1,p2,k,number("trueProportionDifference"),margin]);
      }
      break;
    }
    case "trialsize-exponential-survival-planning": {
      const a=alpha(), b=beta(), lam1=number("controlHazard",{min:0}), lam2=number("testHazard",{min:0});
      const args=[a,b,lam1,lam2,allocation(),number("totalTrialDuration",{min:0}),number("accrualDuration",{min:0}),number("entryRate",{min:0,minInclusive:true})];
      if (target==="equality") return call("twoSampleSurvivalEquality",args);
      if (target==="equivalence") return call("twoSampleSurvivalEquivalence",[...args,number("equivalenceMargin",{min:0})]);
      if (target==="non-inferiority" || target==="superiority") {
        // TrialSize defines this margin on λ2 − λ1; do not impose a generic sign
        // convention that may reverse the clinically favorable hazard direction.
        return call("twoSampleSurvivalNis",[...args,number("decisionMargin")]);
      }
      break;
    }
    case "trialsize-cox-ph-planning": {
      const a=alpha(), b=beta(), loghr=number("logHazardRatio"), p1=number("allocationProportion",{min:0,max:1}), d=number("eventProbability",{min:0,max:1});
      if (target==="equality") return call("coxEquality",[a,b,loghr,p1,d]);
      if (target==="equivalence") return call("coxEquivalence",[a,b,loghr,p1,d,number("equivalenceMargin",{min:0})]);
      if (target==="non-inferiority" || target==="superiority") {
        const margin=number("decisionMargin");
        if (target==="non-inferiority" && margin>=0) throw new RangeError("The log-HR non-inferiority margin must be negative.");
        if (target==="superiority" && margin<=0) throw new RangeError("The log-HR superiority margin must be positive.");
        return call("coxNis",[a,b,loghr,p1,d,margin]);
      }
      break;
    }
    case "trialsize-mcnemar-approximate-sample-size":
      if (target==="paired-binary-difference") return call("mcnemarSampleSize",[alpha(),beta(),number("discordantRatio",{min:0}),number("discordantTotal",{min:0,max:1})]);
      break;
    case "webpower-repeated-measures-anova-planning": {
      const types={"repeated-between":0,"repeated-within":1,"repeated-interaction":2};
      if (!Object.hasOwn(types,target)) break;
      const n=inputs.n ?? null, f=inputs.cohensF ?? null, p=inputs.targetPower ?? null;
      if ([n,f,p].filter(x=>x===null||x===undefined).length!==1) throw new Error("Exactly one of n, Cohen's f, or targetPower must be left unspecified for wpRmanova.");
      if (n!==null) number("n",{min:0});
      if (f!==null) number("cohensF",{min:0});
      if (p!==null) number("targetPower",{min:0,max:1});
      const options={n,ng:number("groupCount",{min:1}),nm:number("measurementCount",{min:1}),f,nscor:number("nonsphericityCorrection",{min:0}),alpha:inputs.alpha??0.05,power:p,type:types[target]};
      if (inputs.alpha!==undefined) number("alpha",{min:0,max:1});
      if (typeof api.wpRmanova!=="function") throw new TypeError("The public rStats.js export is unavailable: wpRmanova");
      const result=api.wpRmanova(options);
      return {methodId,target,apiFunction:"wpRmanova",result,calculationStatus:"calculated",assumptionsSource:inputs.assumptionSource,prospective:true};
    }
    case "webpower-partial-correlation-planning": {
      if (!["pearson-correlation","partial-correlation"].includes(target)) break;
      const options={n:inputs.n??null,r:inputs.targetCorrelation??null,p:inputs.partialledVariableCount??0,rho0:inputs.nullCorrelation??0,alpha:inputs.alpha??null,power:inputs.targetPower??null,alternative:inputs.alternative??"two.sided"};
      const solveCount=[options.n,options.r,options.power,options.alpha].filter(x=>x===null||x===undefined).length;
      if (solveCount!==1) throw new Error("Exactly one of n, targetCorrelation, targetPower, or alpha must be left unspecified for wpCorrelation.");
      if (options.n!==null) number("n",{min:0});
      if (options.r!==null) number("targetCorrelation",{min:-1,max:1});
      if (options.power!==null) number("targetPower",{min:0,max:1});
      if (options.alpha!==null) number("alpha",{min:0,max:1});
      if (target==="partial-correlation" && number("partialledVariableCount",{min:0,minInclusive:true})<1) throw new RangeError("Partial correlation requires at least one partialled variable.");
      if (typeof api.wpCorrelation!=="function") throw new TypeError("The public rStats.js export is unavailable: wpCorrelation");
      const result=api.wpCorrelation(options);
      return {methodId,target,apiFunction:"wpCorrelation",result,calculationStatus:"calculated",assumptionsSource:inputs.assumptionSource,prospective:true};
    }
    case "phase-ii-randomized-multiarm-selection-design": {
      if (target!=="best-arm-selection-probability") break;
      const options={p:number("inferiorArmResponseRate",{min:0,max:1}),D:number("bestArmImprovement",{min:0,max:1}),k:number("armCount",{min:2,minInclusive:true}),nMax:inputs.nMax??10000};
      if (inputs.n!==undefined) options.n=number("n",{min:1,minInclusive:true});
      else options.probability=inputs.targetSelectionProbability===undefined?0.9:number("targetSelectionProbability",{min:0,max:1});
      if (typeof api.selectionDesign!=="function") throw new TypeError("The public rStats.js export is unavailable: selectionDesign");
      const result=api.selectionDesign(options);
      return {methodId,target,apiFunction:"selectionDesign",result,calculationStatus:"calculated",assumptionsSource:inputs.assumptionSource,prospective:true};
    }
  }
  throw new Error("The selected planning target is not supported by this method family: " + methodId + " / " + String(target));
}
