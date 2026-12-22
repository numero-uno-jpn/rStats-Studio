const OUTCOME_TYPES = new Set(["continuous", "positive-continuous", "binary", "ordinal", "nominal", "count", "time-to-event", "duration"]);
const GROUP_TYPES = new Set(["nominal", "ordinal", "binary"]);
const GROUP_STRUCTURE_TYPES = new Set(["two-independent-groups", "multiple-independent-groups", "paired-two-conditions", "complete-block"]);

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function pathParts(path) {
  return String(path).replace(/^studyContext\./, "").split(".");
}

export function getPath(object, path) {
  return pathParts(path).reduce((value, key) => value == null ? undefined : value[key], object);
}

export function setPath(object, path, value) {
  const parts = pathParts(path);
  let cursor = object;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    const nextIsIndex = /^\d+$/.test(parts[i + 1]);
    if (cursor[key] == null || typeof cursor[key] !== "object") cursor[key] = nextIsIndex ? [] : {};
    cursor = cursor[key];
  }
  cursor[parts[parts.length - 1]] = value;
  return object;
}

export function evaluateExpression(expression, studyContext) {
  if (!expression || typeof expression !== "object") return false;
  if (Array.isArray(expression.all)) return expression.all.every(item => evaluateExpression(item, studyContext));
  if (Array.isArray(expression.any)) return expression.any.some(item => evaluateExpression(item, studyContext));
  if (expression.not) return !evaluateExpression(expression.not, studyContext);

  const actual = getPath(studyContext, expression.path);
  const expected = expression.value;
  switch (expression.op) {
    case "eq": return actual === expected;
    case "neq": return actual !== expected;
    case "in": return Array.isArray(expected) && expected.includes(actual);
    case "not-in": return Array.isArray(expected) && !expected.includes(actual);
    case "exists": return (actual !== undefined) === expected;
    case "gt": return typeof actual === "number" && actual > expected;
    case "gte": return typeof actual === "number" && actual >= expected;
    case "lt": return typeof actual === "number" && actual < expected;
    case "lte": return typeof actual === "number" && actual <= expected;
    case "contains": return Array.isArray(actual) ? actual.includes(expected) : typeof actual === "string" && actual.includes(String(expected));
    default: return false;
  }
}

export function evaluateRules(rules, studyContext) {
  return (rules || [])
    .filter(rule => evaluateExpression(rule.when, studyContext))
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

function findColumn(profile, idOrName) {
  if (idOrName === undefined || idOrName === null || idOrName === "") return undefined;
  return profile?.columns?.find(column => column.id === idOrName || column.name === idOrName);
}

function columnMeasurement(column) {
  return column?.measurementOverride || column?.inferredMeasurement || "unknown";
}

function columnOption(column, suffix = "") {
  const measurement = columnMeasurement(column);
  const n = column.nValid ?? 0;
  const levels = column.nUnique ?? 0;
  const storage = column.storageType || "unknown-storage";
  const label = column.name + " (" + storage + "; " + measurement + "; n=" + n + (levels ? "; levels=" + levels : "") + ")";
  return {
    value: column.id,
    label: { en: label + suffix, ja: label + suffix },
    help: {
      en: column.inferenceRationale || "Confirm the scientific role; profile signals do not establish it.",
      ja: column.inferenceRationale || "科学的な役割を確認してください。プロファイルのシグナルだけでは確定できません。"
    }
  };
}

function isUsableColumn(column) {
  return !!column && (column.nValid ?? 0) > 0 && (column.nUnique ?? 0) > 1 &&
    !column.distributionSignals?.includes("zero-variance");
}

export function getMetaAnalysisNumericCandidates(profile, excludedColumnId) {
  return (profile?.columns || [])
    .filter(column => column.storageType === "number" && isUsableColumn(column) &&
      !(column.possibleIdentifierSignals || []).some(signal =>
        ["identifier-like-column-name", "repeated-identifier-values"].includes(signal)) &&
      column.id !== excludedColumnId)
    .map(column => columnOption(column));
}

export function getOutcomeCandidates(profile) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) && (OUTCOME_TYPES.has(columnMeasurement(column)) || (columnMeasurement(column) === "unknown" && column.storageType === "number" && !(column.possibleIdentifierSignals || []).length)))
    .map(column => columnOption(column));
}

export function getDiagnosticBinaryCandidates(profile, excludedColumnId) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) &&
      ["number", "string", "boolean"].includes(column.storageType) &&
      columnMeasurement(column) === "binary" &&
      (column.observedLevels || []).length === 2 &&
      !(column.possibleIdentifierSignals || []).length &&
      column.id !== excludedColumnId)
    .map(column => columnOption(column));
}

export function getDiagnosticReferenceCandidates(profile, studyContext = {}) {
  return getDiagnosticBinaryCandidates(profile, studyContext.roleBindings?.indexTestColumnId);
}

export function getDiagnosticIndexPositiveLevels(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.roleBindings?.indexTestColumnId);
  if (!column || columnMeasurement(column) !== "binary") return [];
  return (column.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getDiagnosticReferencePositiveLevels(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.roleBindings?.referenceStandardColumnId);
  if (!column || columnMeasurement(column) !== "binary") return [];
  return (column.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}


export function getRocReferenceCandidates(profile) {
  return getDiagnosticBinaryCandidates(profile);
}

export function getRocMarkerCandidates(profile, excludedColumnId) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) &&
      column.storageType === "number" &&
      ["continuous", "positive-continuous"].includes(columnMeasurement(column)) &&
      column.id !== excludedColumnId)
    .map(column => columnOption(column));
}

export function getRocCaseLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.rocAnalysis?.referenceStandardColumnId);
  if (!column || columnMeasurement(column) !== "binary") return [];
  return (column.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}



export function getOrdinalPredictorCandidates(profile,studyContext={}) {
 const excluded=new Set([studyContext.primaryOutcome?.columnId].filter(Boolean));
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&
  ((column.storageType==="number"&&["continuous","positive-continuous"].includes(columnMeasurement(column)))||
   (["string","boolean"].includes(column.storageType)&&["binary","nominal"].includes(columnMeasurement(column))))&&
  !excluded.has(column.id)&&
  !(column.possibleIdentifierSignals||[]).includes("identifier-like-column-name")
 ).map(column=>columnOption(column));
}

export function getMultinomialPredictorCandidates(profile,studyContext={}) {
 const excluded=new Set([studyContext.primaryOutcome?.columnId].filter(Boolean));
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&
  ((column.storageType==="number"&&["continuous","positive-continuous"].includes(columnMeasurement(column)))||
   (["number","string","boolean"].includes(column.storageType)&&["binary","nominal","ordinal"].includes(columnMeasurement(column))))&&
  !excluded.has(column.id)&&
  !(column.possibleIdentifierSignals||[]).some(signal=>["identifier-like-column-name","repeated-identifier-values"].includes(signal))
 ).map(column=>columnOption(column));
}
export function getMultinomialOutcomeLevels(profile,studyContext={}) {
 const column=findColumn(profile,studyContext.primaryOutcome?.columnId);
 if(!column||studyContext.primaryOutcome?.measurementType!=="nominal"||studyContext.primaryOutcome?.measurementTypeConfirmed!==true||
  studyContext.measurementContext?.meaningfulCategoryOrder!==false||Number(column.nUnique)<3)return [];
 return (column.observedLevels||[]).map(level=>({value:String(level),label:{en:String(level),ja:String(level)}}));
}
export function getCoxTimeCandidates(profile) {
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&column.storageType==="number"&&
  ["continuous","positive-continuous","count"].includes(columnMeasurement(column))&&(column.possibleTimeSignals||[]).includes("time-like-column-name")&&
  Number.isFinite(column.numericSummary?.min)&&column.numericSummary.min>0
 ).map(column=>columnOption(column));
}
export function getCoxEventCandidates(profile) {
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&
  ["number","string","boolean"].includes(column.storageType)&&columnMeasurement(column)==="binary"&&
  Number(column.nUnique)===2&&(column.observedLevels||[]).length===2&&
  !(column.possibleIdentifierSignals||[]).some(signal=>["identifier-like-column-name","repeated-identifier-values"].includes(signal))
 ).map(column=>columnOption(column));
}
export function getCoxPredictorCandidates(profile,studyContext={}) {
 const excluded=new Set([studyContext.coxph?.timeColumnId,studyContext.coxph?.eventColumnId].filter(Boolean));
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&
  ["number","string","boolean"].includes(column.storageType)&&
  ["continuous","positive-continuous","count","binary","nominal","ordinal"].includes(columnMeasurement(column))&&
  !excluded.has(column.id)&&
  !(column.possibleIdentifierSignals||[]).some(signal=>["identifier-like-column-name","repeated-identifier-values"].includes(signal))
 ).map(column=>columnOption(column));
}
export function getCoxEventLevelCandidates(profile,studyContext={}) {
 const column=findColumn(profile,studyContext.coxph?.eventColumnId);
 if(!column)return [];
 return (column.observedLevels||[]).map(level=>({value:String(level),label:{en:String(level),ja:String(level)}}));
}

export function getKaplanMeierTimeCandidates(profile) {
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&column.storageType==="number"&&
  ["continuous","positive-continuous","count"].includes(columnMeasurement(column))&&
  (column.possibleTimeSignals||[]).includes("time-like-column-name")&&
  Number.isFinite(column.numericSummary?.min)&&column.numericSummary.min>=0&&
  Number(column.nInfinite||0)===0
 ).map(column=>columnOption(column));
}
export function getKaplanMeierEventCandidates(profile) {
 return getCoxEventCandidates(profile);
}
export function getKaplanMeierGroupCandidates(profile,studyContext={}) {
 const excluded=new Set([studyContext.kaplanMeier?.timeColumnId,studyContext.kaplanMeier?.eventColumnId].filter(Boolean));
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&
  ["number","string","boolean"].includes(column.storageType)&&
  ["binary","nominal","ordinal"].includes(columnMeasurement(column))&&
  Number(column.nUnique)>=2&&(column.observedLevels||[]).length>=2&&
  !excluded.has(column.id)&&
  !(column.possibleIdentifierSignals||[]).some(signal=>["identifier-like-column-name","repeated-identifier-values"].includes(signal))
 ).map(column=>columnOption(column));
}
export function getKaplanMeierEventLevelCandidates(profile,studyContext={}) {
 const column=findColumn(profile,studyContext.kaplanMeier?.eventColumnId);
 if(!column)return [];
 return (column.observedLevels||[]).map(level=>({value:String(level),label:{en:String(level),ja:String(level)}}));
}

export function parseMultinomialPredictorLevelsText(value) {
 return parseOrdinalPredictorLevelsText(value);
}
export function parseOrdinalPredictorLevelsText(value) {
 if(typeof value!=="string"||!value.trim())return {};
 const parsed={};
 for(const entry of value.split(/[;\n]+/).map(part=>part.trim()).filter(Boolean)){
  const separator=entry.indexOf("=");
  if(separator<=0)throw new RangeError("Use column=reference>level2 format for each categorical predictor.");
  const name=entry.slice(0,separator).trim();
  const levels=entry.slice(separator+1).split(">").map(level=>level.trim());
  if(!name||levels.length<2||levels.some(level=>!level)||new Set(levels).size!==levels.length||Object.hasOwn(parsed,name))
   throw new RangeError("Each categorical predictor needs a unique column name and at least two distinct ordered levels.");
  parsed[name]=levels;
 }
 return parsed;
}
export function getPoissonPredictorCandidates(profile,studyContext={}) {
 const excluded=new Set([studyContext.primaryOutcome?.columnId,studyContext.poissonCount?.exposureColumnId].filter(Boolean));
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&
  ["number","string"].includes(column.storageType)&&
  ["continuous","positive-continuous","binary","nominal","ordinal","count"].includes(columnMeasurement(column))&&
  !excluded.has(column.id)&&
  !(column.possibleIdentifierSignals||[]).some(signal=>["identifier-like-column-name","repeated-identifier-values"].includes(signal))
 ).map(column=>columnOption(column));
}
export function getPositiveExposureCandidates(profile,studyContext={}) {
 const excluded=new Set([studyContext.primaryOutcome?.columnId,...(studyContext.poissonCount?.predictorColumnIds||[])].filter(Boolean));
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&column.storageType==="number"&&
  Number.isFinite(column.numericSummary?.min)&&column.numericSummary.min>0&&!excluded.has(column.id)
 ).map(column=>columnOption(column));
}

export function getWelchOutcomeCandidates(profile) {
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&column.storageType==="number"&&["continuous","positive-continuous"].includes(columnMeasurement(column))).map(column=>columnOption(column));
}
export function getWelchGroupCandidates(profile) {
 return (profile?.columns||[]).filter(column=>isUsableColumn(column)&&columnMeasurement(column)==="binary"&&
  (column.observedLevels||[]).length===2&&(column.possibleRoleSignals||[]).includes("name-suggests-group-or-condition")&&
  (column.observedLevels||[]).every(level=>Number(column.categoryCounts?.[JSON.stringify(level)]||0)>=2)).map(column=>columnOption(column));
}
export function getPairedMeanColumnCandidates(profile, excludedColumnId) {
 return (profile?.columns||[]).filter(column=>{
  const signals=column.possibleIdentifierSignals||[];
  const explicitIdentifier=signals.includes("identifier-like-column-name")||signals.includes("repeated-identifier-values");
  return isUsableColumn(column)&&column.storageType==="number"&&
   ["continuous","positive-continuous","unknown"].includes(columnMeasurement(column))&&
   !explicitIdentifier&&column.id!==excludedColumnId;
 }).map(column=>columnOption(column));
}

export function getWelchGroupLevelCandidates(profile,studyContext={}) {
 const column=findColumn(profile,studyContext.welchMeanComparison?.groupColumnId);
 if(!column||columnMeasurement(column)!=="binary")return [];
 return (column.observedLevels||[]).map(level=>({value:String(level),label:{en:String(level),ja:String(level)}}));
}

export function getRocComparisonReferenceCandidates(profile) {
  return getDiagnosticBinaryCandidates(profile);
}
export function getRocComparisonMarkerCandidates(profile, excludedColumnIds = []) {
  const excluded = new Set(excludedColumnIds);
  return (profile?.columns || []).filter(column => isUsableColumn(column) &&
    column.storageType === "number" &&
    ["continuous", "positive-continuous"].includes(columnMeasurement(column)) &&
    !excluded.has(column.id)).map(column => columnOption(column));
}

export function getRocComparisonCohortCandidates(profile, studyContext = {}) {
  const excluded = [studyContext.rocComparison?.referenceStandardColumnId, studyContext.rocComparison?.marker1ColumnId, studyContext.rocComparison?.marker2ColumnId].filter(Boolean);
  return (profile?.columns || []).filter(column => isUsableColumn(column) &&
    ["binary", "nominal"].includes(columnMeasurement(column)) &&
    (column.possibleRoleSignals || []).includes("name-suggests-group-or-condition") &&
    !excluded.includes(column.id) &&
    (column.observedLevels || []).length === 2).map(column => columnOption(column));
}
export function getRocComparisonCohortLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.rocComparison?.cohortColumnId);
  if (!column || !["binary", "nominal"].includes(columnMeasurement(column))) return [];
  return (column.observedLevels || []).map(level => ({value:String(level),label:{en:String(level),ja:String(level)}}));
}

export function getRocComparisonCaseLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.rocComparison?.referenceStandardColumnId);
  if (!column || columnMeasurement(column) !== "binary") return [];
  return (column.observedLevels || []).map(level => ({value:String(level),label:{en:String(level),ja:String(level)}}));
}

export function getCategoricalAssociationCandidates(profile, excludedColumnId) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) &&
      ["nominal", "binary"].includes(columnMeasurement(column)) &&
      column.id !== excludedColumnId)
    .map(column => columnOption(column));
}

const CORRELATION_MEASUREMENTS = new Set(["continuous", "positive-continuous", "ordinal"]);
const CORRELATION_CANDIDATE_MEASUREMENTS = new Set(["continuous", "positive-continuous", "ordinal", "nominal", "binary", "count"]);
const QUANTITATIVE_MEASUREMENTS = new Set(["continuous", "positive-continuous"]);

export function getCorrelationVariableCandidates(profile, excludedColumnId) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) &&
      ["number", "string"].includes(column.storageType) &&
      CORRELATION_CANDIDATE_MEASUREMENTS.has(columnMeasurement(column)) &&
      column.id !== excludedColumnId)
    .map(column => columnOption(column));
}

export function getCorrelationMeasurementOptions(profile, studyContext = {}, variable = "A") {
  const id = variable === "B"
    ? studyContext.correlation?.variableBColumnId
    : studyContext.correlation?.variableAColumnId;
  const column = findColumn(profile, id);
  if (!column || !["number", "string"].includes(column.storageType)) return [];
  const options = [];
  if (column.storageType === "number") {
    options.push({
      value: "continuous",
      label: { en: "Quantitative measurement (interval / ratio scale)", ja: "量的測定（間隔・比例尺度）" },
      help: { en: "Choose only when numerical differences are scientifically meaningful; numeric storage alone is not enough.", ja: "数値の差に科学的な意味がある場合に選択します。数値として保存されているだけでは不十分です。" }
    });
    if (typeof column.numericSummary?.min === "number" && column.numericSummary.min > 0) {
      options.push({
        value: "positive-continuous",
        label: { en: "Strictly positive quantitative measurement (ratio scale)", ja: "正の量的測定（比例尺度）" },
        help: { en: "Choose only when all values are positive and ratios have a meaningful interpretation.", ja: "すべての値が正で、比率に科学的な意味がある場合に選択してください。" }
      });
    }
  }
  options.push({
    value: "ordinal",
    label: { en: "Ordered categories / ordinal score", ja: "順序カテゴリー・順序スコア" },
    help: { en: "Choose only when a defensible scientific order exists; the exact order will be confirmed next.", ja: "科学的に妥当な順序がある場合に限り選択してください。続けて具体的な順序を確認します。" }
  });
  options.push({
    value: "nominal",
    label: { en: "Unordered categories / not suitable for correlation", ja: "順序のないカテゴリー・相関には不適" },
    help: { en: "Ordinary correlation is not appropriate for nominal categories.", ja: "名義カテゴリーには通常の相関係数は適しません。" }
  });
  return options;
}

export function getCorrelationSelectedVariableCandidates(profile, studyContext = {}) {
  return getCorrelationVariableCandidates(profile, studyContext.correlation?.variableAColumnId);
}

export function getCorrelationTargetOptions(profile, studyContext = {}) {
  const a = findColumn(profile, studyContext.correlation?.variableAColumnId);
  const b = findColumn(profile, studyContext.correlation?.variableBColumnId);
  const measurementA = studyContext.correlation?.measurementA;
  const measurementB = studyContext.correlation?.measurementB;
  if (!a || !b || a.id === b.id ||
      !CORRELATION_MEASUREMENTS.has(measurementA) ||
      !CORRELATION_MEASUREMENTS.has(measurementB)) return [];
  const options = [];
  if (QUANTITATIVE_MEASUREMENTS.has(measurementA) &&
      QUANTITATIVE_MEASUREMENTS.has(measurementB)) {
    options.push({
      value: "linear",
      label: { en: "Linear association (Pearson correlation)", ja: "線形の関連（Pearson相関）" },
      help: { en: "Choose this only when linear association on the original quantitative scales is the scientific target.", ja: "元の量的尺度での線形関連が科学的な目的である場合に選択してください。" }
    });
  }
  options.push({
    value: "monotonic",
    label: { en: "Monotonic rank association (Spearman correlation)", ja: "単調な順位関連（Spearman順位相関）" },
    help: { en: "Use when higher values in one variable tend to accompany higher or lower values in the other; the pattern need not be linear.", ja: "一方の値が高いほど他方も高い・低い傾向を表す場合に選択します。線形である必要はありません。" }
  });
  options.push({
    value: "concordance",
    label: { en: "Pairwise concordance (Kendall tau)", ja: "ペアの一致・不一致（Kendallのτ）" },
    help: { en: "Choose when the balance of concordant and discordant pairs is the target summary.", ja: "順序づけられたペアの一致と不一致のバランスを要約したい場合に選択します。" }
  });
  options.push({
    value: "non-monotonic",
    label: { en: "Non-monotonic / curved pattern (not a single correlation)", ja: "非単調・曲線的な関係（単一の相関係数では要約しない）" },
    help: { en: "A U-shaped or otherwise non-monotonic pattern needs a different descriptive or nonlinear modeling approach.", ja: "U字型などの非単調な関係には、別の記述的手法や非線形モデルが必要です。" }
  });
  return options;
}

const INDEPENDENT_PROPORTIONS_GROUP_TYPES = new Set(["nominal", "binary", "ordinal", "count"]);

export function getIndependentProportionsGroupCandidates(profile, excludedColumnId) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) &&
      ["number", "string", "boolean"].includes(column.storageType) &&
      INDEPENDENT_PROPORTIONS_GROUP_TYPES.has(columnMeasurement(column)) &&
      (column.observedLevels || []).length >= 2 &&
      column.id !== excludedColumnId)
    .map(column => columnOption(column));
}

export function getIndependentProportionsOutcomeCandidates(profile, studyContext = {}) {
  const excluded = studyContext.independentProportions?.groupColumnId;
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) &&
      ["number", "string", "boolean"].includes(column.storageType) &&
      columnMeasurement(column) === "binary" &&
      (column.observedLevels || []).length === 2 &&
      column.id !== excluded)
    .map(column => columnOption(column));
}

export function getIndependentProportionsEventLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.independentProportions?.outcomeColumnId);
  if (columnMeasurement(column) !== "binary" || (column?.observedLevels || []).length !== 2) return [];
  return column.observedLevels.map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getIndependentProportionsReferenceGroupCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.independentProportions?.groupColumnId);
  if ((column?.observedLevels || []).length !== 2) return [];
  return column.observedLevels.map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getCorrelationOrdinalLevelCandidates(profile, studyContext = {}, variable = "A") {
  const id = variable === "B"
    ? studyContext.correlation?.variableBColumnId
    : studyContext.correlation?.variableAColumnId;
  const column = findColumn(profile, id);
  if (columnMeasurement(column) !== "ordinal") return [];
  return (column?.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getSelectedAssociationVariableCandidates(profile, studyContext = {}) {
  const selectedIds = [
    studyContext.association?.variableAColumnId,
    studyContext.association?.variableBColumnId
  ].filter(Boolean);
  return selectedIds
    .map(id => findColumn(profile, id))
    .filter(column => isUsableColumn(column) && ["nominal", "binary"].includes(columnMeasurement(column)))
    .map(column => columnOption(column));
}

export function getAssociationOutcomeLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.association?.outcomeColumnId);
  return (column?.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getAssociationGroupLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.association?.groupColumnId);
  return (column?.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getAssociationPairedLevelCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.association?.baselineColumnId || studyContext.association?.variableAColumnId);
  return (column?.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getAgreementRaterCandidates(profile, studyContext = {}) {
  const selected = new Set([studyContext.agreement?.raterAColumnId, studyContext.agreement?.raterBColumnId].filter(Boolean));
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) && ["nominal", "binary", "ordinal"].includes(columnMeasurement(column)) && !selected.has(column.id))
    .map(column => columnOption(column));
}

export function getMethodComparisonCandidates(profile) {
  return (profile?.columns || [])
    .filter(column => isUsableColumn(column) && column.storageType === "number" &&
      ["continuous", "positive-continuous"].includes(columnMeasurement(column)))
    .map(column => columnOption(column));
}

export function getIccRatingCandidates(profile) {
  if (!profile || (profile.rowCount ?? 0) < 2) return [];
  return (profile.columns || [])
    .filter(column => isUsableColumn(column) && column.storageType === "number" &&
      ["continuous", "positive-continuous", "ordinal", "count", "unknown"].includes(columnMeasurement(column)))
    .map(column => columnOption(column));
}


export function getCronbachItemCandidates(profile) {
  if (!profile || (profile.rowCount ?? 0) < 2) return [];
  return (profile.columns || [])
    .filter(column => {
      if (!column || column.storageType !== "number" || (column.nValid ?? 0) < 1 ||
          (column.possibleIdentifierSignals || []).length > 0) return false;
      return ["continuous", "positive-continuous", "ordinal", "binary", "count", "unknown"]
        .includes(columnMeasurement(column));
    })
    .map(column => columnOption(column));
}


export function getMethodComparisonSecondCandidates(profile, studyContext = {}) {
  return getMethodComparisonCandidates(profile).filter(option =>
    option.value !== studyContext?.methodComparison?.firstColumnId
  );
}

export function getFleissRaterCandidates(profile) {
  return (profile?.columns || [])
    .filter(column => {
      if (!isUsableColumn(column) || !["number", "string"].includes(column.storageType) ||
          (column.observedLevels || []).length < 2) return false;
      const measurement = columnMeasurement(column);
      const nominalLike = ["nominal", "binary", "ordinal", "count"].includes(measurement);
      const lowCardinalityNumeric = column.storageType === "number" &&
        Number.isFinite(column.nUnique) && column.nUnique >= 2 && column.nUnique <= 12;
      return nominalLike || lowCardinalityNumeric;
    })
    .map(column => columnOption(column));
}

export function getAgreementCategoryCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.agreement?.raterAColumnId || studyContext.agreement?.raterBColumnId);
  return (column?.observedLevels || []).map(level => ({
    value: String(level),
    label: { en: String(level), ja: String(level) }
  }));
}

export function getGroupingCandidates(profile, studyContext = {}) {
  return (profile?.columns || [])
    .filter(column => {
      if (!isUsableColumn(column)) return false;
      const measurement = columnMeasurement(column);
      const nameHint = column.possibleRoleSignals?.includes("name-suggests-group-or-condition");
      const smallNumericFactor = column.storageType === "number" && (column.nUnique ?? Infinity) <= 12 &&
        (column.possibleRoleSignals || []).includes("name-suggests-group-or-condition");
      const structure = studyContext.design?.comparisonStructure;
      if (["two-independent-groups", "paired-two-conditions"].includes(structure) && column.nUnique !== 2) return false;
      if (["multiple-independent-groups", "complete-block"].includes(structure) && (column.nUnique || 0) < 3) return false;
      if (column.id === studyContext.primaryOutcome?.columnId) return false;
      return GROUP_TYPES.has(measurement) || nameHint || smallNumericFactor;
    })
    .map(column => columnOption(column));
}

export function getRepeatedYSubjectCandidates(profile, studyContext = {}) {
  const selectedXSubjectId = studyContext.methodComparison?.subjectIdColumnId;
  return [
    {
      value: "same-as-x",
      label: { en: "Use the same subject ID column as x", ja: "x側と同じ対象者ID列を使う" },
      help: {
        en: "Use this only when the same subject identifier applies to both methods.",
        ja: "両方の測定法で同じ対象者識別子を使う場合に選択します。"
      }
    },
    ...getUnitIdCandidates(profile).filter(option => option.value !== selectedXSubjectId)
  ];
}

export function getUnitIdCandidates(profile) {
  const names = new Set([
    ...(profile?.dataQuality?.possibleRepeatedUnitColumns || []),
    ...(profile?.dataQuality?.possibleIdColumns || [])
  ]);
  return (profile?.columns || [])
    .filter(column => names.has(column.name) ||
      columnMeasurement(column) === "identifier" ||
      (column.possibleIdentifierSignals || []).length > 0)
    .map(column => columnOption(column, " — verify this identifies the same unit across rows"));
}

function purposeOption(value, en, ja, helpEn, helpJa) {
  return { value, label: { en, ja }, help: { en: helpEn, ja: helpJa } };
}

export function getPlanningTargetCandidates(studyContext = {}) {
  const family = studyContext?.planning?.methodFamily;
  const choices = {
    "trialsize-two-independent-means-planning": ["equality", "equivalence", "non-inferiority", "superiority"],
    "trialsize-two-independent-proportions-planning": ["equality", "equivalence", "non-inferiority", "superiority"],
    "trialsize-exponential-survival-planning": ["equality", "equivalence", "non-inferiority", "superiority"],
    "trialsize-cox-ph-planning": ["equality", "equivalence", "non-inferiority", "superiority"],
    "trialsize-mcnemar-approximate-sample-size": ["paired-binary-difference"],
    "webpower-repeated-measures-anova-planning": ["repeated-between", "repeated-within", "repeated-interaction"],
    "webpower-partial-correlation-planning": ["pearson-correlation", "partial-correlation"],
    "phase-ii-randomized-multiarm-selection-design": ["best-arm-selection-probability"]
  };
  const labels = {
    equality: ["Equality / difference from the null", "等値・帰無仮説との差"],
    equivalence: ["Equivalence within a prespecified margin", "事前規定した限界内の同等性"],
    "non-inferiority": ["Non-inferiority", "非劣性"],
    superiority: ["Superiority", "優越性"],
    "paired-binary-difference": ["Paired binary marginal difference", "対応のある二値周辺比率差"],
    "repeated-between": ["Repeated-measures ANOVA: between-subject effect", "反復測定ANOVA：被験者間効果"],
    "repeated-within": ["Repeated-measures ANOVA: within-subject effect", "反復測定ANOVA：被験者内効果"],
    "repeated-interaction": ["Repeated-measures ANOVA: interaction effect", "反復測定ANOVA：交互作用"],
    "pearson-correlation": ["Pearson correlation", "Pearson相関"],
    "partial-correlation": ["Partial correlation", "偏相関"],
    "best-arm-selection-probability": ["Probability of selecting the best arm", "最良群を選択する確率"]
  };
  return (choices[family] || []).map(value => ({
    value,
    label: { en: labels[value][0], ja: labels[value][1] }
  }));
}

export function getAnalysisPurposeCandidates(profile) {
  const outcomes = getOutcomeCandidates(profile);
  const groups = getGroupingCandidates(profile);
  const binary = (profile?.columns || []).filter(c => columnMeasurement(c) === "binary" && isUsableColumn(c));
  const diagnosticBinary = getDiagnosticBinaryCandidates(profile);
  const numeric = (profile?.columns || []).filter(c => ["continuous", "positive-continuous", "count"].includes(columnMeasurement(c)) && isUsableColumn(c));
  const methodComparisonColumns = getMethodComparisonCandidates(profile);
  const pairedMeanCandidates = getPairedMeanColumnCandidates(profile);
  const cronbachItemCandidates = getCronbachItemCandidates(profile);
  const iccRatingCandidates = getIccRatingCandidates(profile);
  const units = getUnitIdCandidates(profile);
  const purposes = [
    purposeOption("describe", "Describe a variable or the dataset", "変数・データ全体を記述する", "Summarize distributions, missingness, and data quality.", "分布、欠測、データ品質を要約します。"),
    purposeOption("interpret-current-data", "Understand the current dataset", "現在のデータを理解する", "Inspect structure, patterns, and potential data issues before choosing an inferential question.", "推測統計の課題を選ぶ前に、構造・パターン・データ上の問題を確認します。"),
    purposeOption("explore", "Explore patterns or associations", "パターン・関連を探索する", "Exploratory results must be labelled as exploratory and not presented as prespecified confirmation.", "探索的結果は探索的と明示し、事前規定された確認的結果として扱いません。"),
    purposeOption("plan-study-design", "Plan a study (sample size, power, or selection probability)", "研究を計画する（標本数・検出力・選択確率）", "Use prospective, prespecified effect and nuisance assumptions from external evidence, a pilot used only for nuisance parameters, or justified subject-matter knowledge. Never use post-hoc observed power.", "外部エビデンス、補助パラメータ推定に限ったパイロット、または妥当な専門的判断に基づく事前の効果量・仮定を使用します。事後的な観測検出力には使用しません。")
  ];
  if (pairedMeanCandidates.length >= 2) {
    purposes.push(purposeOption("compare-paired-means", "Compare two paired measurements", "対応のある2つの測定値を比較する", "Use only when the two selected columns are genuinely matched within the same unit, one pair per independently sampled unit. The target is the mean of first-column minus second-column differences; row order alone never establishes pairing.", "選択する2列が同一単位内で真に対応し、独立に抽出された各単位につき1組である場合に限ります。対象は第1列−第2列のペア差の平均です。行順だけでは対応関係を確定できません。"));
    purposes.push(purposeOption("compare-paired-location-shifts", "Compare paired measurements using a signed-rank location-shift target", "対応測定の符号付順位による位置シフトを比較する", "Use only for one genuine first/second measurement pair per independent unit, a quantitative difference scale, a prespecified pseudomedian/location-shift target, and a defensible symmetry assumption for within-pair differences. Row order alone never establishes pairing.", "独立した各単位につき第1・第2測定の1組があり、差を量的に解釈でき、擬中央値・位置シフトを対象とし、ペア差の対称性に根拠がある場合に限ります。行順だけでは対応関係を確定できません。"));
  }
  if (methodComparisonColumns.length >= 2) {
    purposes.push(purposeOption("method-comparison-agreement", "Compare two measurement methods for agreement", "2つの測定法の一致性を評価する", "Both columns must measure the same quantitative quantity on the same units. This includes one independent pair per subject and repeated measurements within subjects; later questions establish the pairing and subject-ID structure, difference direction, and prespecified acceptable difference.", "同じ量的対象を同じ単位で測定した2列が必要です。対象者ごとの独立した1組の測定と、対象者内の反復測定を含みます。後続の質問で対応関係、対象者ID、差の方向、事前に定めた許容差を確認します。"));
  }
  if (cronbachItemCandidates.length >= 2) {
    purposes.push(purposeOption("internal-consistency", "Assess internal consistency of a multi-item scale", "複数項目尺度の内的一貫性を評価する", "Select the prespecified scale items. Confirm one independent respondent per row, a coherent common construct, numeric score interpretation, and completed reverse coding. Cronbach's alpha does not establish unidimensionality or justify deleting items.", "事前に定めた尺度項目を選択します。各行が独立した回答者であること、共通構成概念、数値得点としての解釈、逆転項目の処理済みであることを確認します。Cronbachのαは一次元性を証明せず、項目削除の根拠にもなりません。"));
  }
  if (iccRatingCandidates.length >= 2) {
    purposes.push(purposeOption("quantitative-reliability", "Assess reliability across quantitative raters or repeated measurements", "量的評価者間・反復測定の信頼性を評価する", "Select the rating columns for the same subjects. Confirm the supported one-way random, two-way random agreement, or two-way mixed consistency model, and whether a single rating or the average of ratings will be used. Complete numeric data are required.", "同じ対象者に対する評価列を選択します。対応する一元配置ランダム、二元配置ランダム・絶対一致、二元配置混合・一貫性モデルと、単一測定か平均測定かを確認します。欠損のない数値データが必要です。"));
  }
  if (getCategoricalAssociationCandidates(profile).length >= 2) {
    purposes.push(purposeOption("association", "Assess association between two categorical variables", "2つのカテゴリー変数の関連を評価する", "Select two distinct nominal/binary columns. The study design and sampling scheme must be confirmed before recommending an inferential method.", "名義・二値の異なる2列を選択します。推測手法の推薦前に研究デザインと標本抽出方式を確認します。"));
  }
  const proportionGroups = getIndependentProportionsGroupCandidates(profile);
  const proportionOutcomes = getIndependentProportionsOutcomeCandidates(profile);
  if (proportionGroups.some(group => proportionOutcomes.some(outcome => outcome.value !== group.value))) {
    purposes.push(purposeOption("independent-proportions", "Compare event proportions across independent groups", "独立した群間でイベント割合を比較する", "Choose a categorical group and a binary event outcome. Confirm independent Bernoulli units and the asymptotic chi-square framework. This is not a paired or repeated-measures analysis.", "カテゴリーの群変数と二値イベントアウトカムを選択します。独立した二項試行と漸近カイ二乗法の前提を確認します。対応あり・反復測定の解析ではありません。"));
  }
  const correlationPurposeCandidates = (profile?.columns || []).filter(column =>
    isUsableColumn(column) && CORRELATION_CANDIDATE_MEASUREMENTS.has(columnMeasurement(column)) &&
    ["number", "string"].includes(column.storageType)
  );
  if (correlationPurposeCandidates.length >= 2) {
    purposes.push(purposeOption("correlation", "Assess association between two quantitative or ordered variables", "2つの量的・順序尺度変数の関連を評価する", "Choose two distinct variables and confirm each measurement scale. If both are unordered nominal categories, use categorical association instead. Define whether the target is linear association, monotonic rank association, or pairwise concordance. Repeated or clustered pairs and adjusted associations are not handled by ordinary correlation.", "異なる2変数を選び、それぞれの測定尺度を確認したうえで、線形関連・単調な順位関連・ペアの一致度のどれを評価するか定めます。反復・クラスター構造や調整済み関連は通常の相関では扱いません。"));
  }
  const possibleOrdinalOutcomes = (profile?.columns || []).filter(column =>
    isUsableColumn(column) && ["number","string"].includes(column.storageType) && Number(column.nUnique) >= 3 &&
    !["identifier","free-text","date-time","duration","count"].includes(columnMeasurement(column)) &&
    !(column.possibleIdentifierSignals || []).some(signal => ["identifier-like-column-name","repeated-identifier-values"].includes(signal))
  );
  if (possibleOrdinalOutcomes.some(outcome => getOrdinalPredictorCandidates(profile,{primaryOutcome:{columnId:outcome.id}}).length > 0)) {
    purposes.push(purposeOption("model-ordinal-outcome", "Model an ordered categorical outcome",
      "順序カテゴリーアウトカムをモデル化する",
      "Use only when the outcome's category order is scientifically justified. Ordinary cumulative-link regression requires independent units and a prespecified proportional-odds structure; category codes are not treated as equally spaced.",
      "カテゴリー順序に科学的根拠がある場合に限ります。通常の累積リンク回帰には独立した観測単位と事前指定された比例オッズ構造が必要です。カテゴリーコードの間隔が等しいとは仮定しません。"));
  }
  const possibleNominalOutcomes = (profile?.columns || []).filter(column =>
    isUsableColumn(column) && ["number","string","boolean"].includes(column.storageType) && Number(column.nUnique) >= 3 &&
    !["identifier","free-text","date-time","duration","count"].includes(columnMeasurement(column)) &&
    !(column.possibleIdentifierSignals || []).some(signal => ["identifier-like-column-name","repeated-identifier-values"].includes(signal))
  );
  if (possibleNominalOutcomes.some(outcome => getMultinomialPredictorCandidates(profile,{primaryOutcome:{columnId:outcome.id}}).length > 0)) {
    purposes.push(purposeOption("model-nominal-outcome", "Model an unordered categorical outcome",
      "順序のないカテゴリーアウトカムをモデル化する",
      "Use multinomial logistic regression only when the outcome has at least three categories with no scientifically meaningful order. Select an explicit reference category and prespecified predictors; ordinary models require independent observational units.",
      "アウトカムが3カテゴリー以上で科学的に意味のある順序を持たない場合に限り、多項ロジスティック回帰を検討します。参照カテゴリーと説明変数を明示・事前指定し、通常のモデルでは観測単位の独立性を確認します。"));
  }
  const coxTimeCandidates=getCoxTimeCandidates(profile);
  const coxEventCandidates=getCoxEventCandidates(profile);
  const excludedCoxOutcomes=new Set([...coxTimeCandidates,...coxEventCandidates].map(option=>option.value));
  const coxPredictorCandidates=getCoxPredictorCandidates(profile).filter(option=>!excludedCoxOutcomes.has(option.value));
  if(coxTimeCandidates.length>0&&coxEventCandidates.length>0&&coxPredictorCandidates.length>0){
    purposes.push(purposeOption("model-survival-outcome","Model a time-to-event outcome with Cox regression",
      "Cox回帰で生存時間アウトカムをモデル化する",
      "Use for right-censored, single-event follow-up with an explicit event/censor code, a defined time origin, independent subjects, baseline covariates, and a defensible conditional independent-censoring assumption. Competing risks and time-varying covariates require separate methods.",
      "明示されたイベント・打ち切りコード、定義済みの時間起点、独立した対象者、ベースライン共変量、条件付き独立打ち切りの妥当な仮定がある右打ち切り・単一イベント追跡に用います。競合リスクや時間依存共変量には別の手法が必要です。"));
  }
  const kmTimeCandidates=getKaplanMeierTimeCandidates(profile);
  const kmEventCandidates=getKaplanMeierEventCandidates(profile);
  if(kmTimeCandidates.length>0&&kmEventCandidates.length>0){
    purposes.push(purposeOption("describe-survival-function","Describe a time-to-event outcome with a Kaplan–Meier curve",
      "Kaplan–Meier曲線で生存関数を記述する",
      "Use for a descriptive right-censored, single-event survival curve. Confirm the event/censor coding, time origin, independent censoring, and independent subjects. This is not an adjusted model.",
      "右打ち切り・単一イベントの生存曲線を記述する場合に用います。イベント・打ち切りコード、時間起点、独立打ち切り、対象者の独立性を確認します。共変量調整モデルではありません。"));
    const hasDistinctGroup=kmEventCandidates.some(event=>getKaplanMeierGroupCandidates(profile,{kaplanMeier:{eventColumnId:event.value}}).length>0);
    if(hasDistinctGroup){
      purposes.push(purposeOption("compare-unadjusted-survival-curves","Compare prespecified groups with Kaplan–Meier curves and the log-rank test",
        "Kaplan–Meier曲線とlog-rank検定で事前指定群を比較する",
        "Use only for an unadjusted comparison of at least two prespecified independent groups. Select one categorical grouping variable; if covariate adjustment is required, use a suitable regression model instead.",
        "事前指定された2群以上の独立群を未調整で比較する場合に限ります。カテゴリー型の群変数を1つ選択します。共変量調整が必要なら適切な回帰モデルを用います。"));
    }
  }
  const countOutcomes = (profile?.columns || []).filter(column => {
    const min = column.numericSummary?.min, max = column.numericSummary?.max;
    return isUsableColumn(column) && column.storageType === "number" &&
      typeof min === "number" && typeof max === "number" && Number.isInteger(min) && Number.isInteger(max) &&
      min >= 0 && column.nUnique > 2 && !(column.possibleIdentifierSignals || []).length;
  });
  const possibleCountPredictors = (profile?.columns || []).filter(column => isUsableColumn(column) &&
    ["number", "string"].includes(column.storageType) &&
    ["continuous", "positive-continuous", "binary", "nominal", "ordinal", "count"].includes(columnMeasurement(column)) &&
    !countOutcomes.some(outcome => outcome.id === column.id));
  if (countOutcomes.length > 0 && possibleCountPredictors.length > 0) {
    purposes.push(purposeOption("model-count-rate", "Model an event count or event rate", "イベント数または発生率をモデル化する",
      "Use Poisson regression only for genuine non-negative event counts. Confirm independent observational units, a prespecified predictor set, and an exposure offset when the target is a rate. Review overdispersion; do not select the model by a post-hoc pretest.",
      "真の非負イベント数に限りPoisson回帰を用います。独立観測単位、事前指定した説明変数、発生率を対象とする場合の曝露量オフセットを確認します。過分散を確認し、事後検定でモデルを選択しないでください。"));
  }
  if (outcomes.length) {
    purposes.push(purposeOption("estimate", "Estimate an effect or difference", "効果・差を推定する", "Focus on an estimand and its uncertainty, not only a p-value.", "p値だけでなく、推定対象と不確実性を重視します。"));
    purposes.push(purposeOption("test-hypothesis", "Test a prespecified hypothesis", "事前に定めた仮説を検証する", "Confirm that the outcome and comparison family were specified before inspecting results.", "結果を見る前にアウトカムと比較ファミリーが定められていたか確認します。"));
  }
  if (outcomes.length && numeric.length >= 2) {
    purposes.push(purposeOption("predict", "Predict an outcome", "アウトカムを予測する", "Prediction requires a defined target, predictors, and validation plan.", "予測対象、説明変数、検証計画が必要です。"));
  }
  const distinctGroupCandidate = groups.some(group => !outcomes.some(outcome => outcome.value === group.value));
  if (outcomes.length && distinctGroupCandidate) {
    purposes.push(purposeOption("causal-effect", "Estimate a causal effect", "因果効果を推定する", "A group column alone does not establish causality; assignment, confounding, and target-trial details are required.", "群を示す列だけでは因果性は成立しません。割付、交絡、ターゲット試験の情報が必要です。"));
  }
  const rocMarkers = getRocMarkerCandidates(profile);
  const welchOutcomes = getWelchOutcomeCandidates(profile);
  const welchGroups = getWelchGroupCandidates(profile);
  if (welchOutcomes.length >= 1 && welchGroups.length >= 1) {
    purposes.push(purposeOption("compare-two-independent-means", "Compare two independent group means", "独立2群の平均値を比較する", "Estimate the mean difference between two independent groups. Welch is the default; paired, repeated, clustered, or causal questions require another route.", "独立2群の平均差を推定します。既定はWelch法です。対応あり、反復、クラスター、因果効果の問いには別の経路が必要です。"));
  }
  if (diagnosticBinary.length >= 1 && rocMarkers.length >= 2) {
    purposes.push(purposeOption("roc-comparison", "Compare two continuous diagnostic markers", "2つの連続診断マーカーを比較する", "Compare AUCs for two markers against the same binary reference standard. Confirm whether the same subjects received both markers; the first implementation supports paired subjects only.", "同じ二値参照基準に対する2つのマーカーのAUCを比較します。同じ対象者に両マーカーを測定したか確認します。初期実装は対応ありデータのみです。"));
  }
  if (diagnosticBinary.length >= 1 && rocMarkers.length >= 1) {
    purposes.push(purposeOption("roc-analysis", "Evaluate a continuous diagnostic marker", "連続診断マーカーを評価する", "Choose a binary reference standard and a continuous marker. The case level and expected marker direction must be prespecified; repeated or clustered subjects are not supported in this first implementation.", "二値の参照基準と連続マーカーを選択します。症例水準とマーカーの期待方向を事前に指定します。この初期実装は反復・クラスター対象には対応しません。"));
  }
  if (diagnosticBinary.length >= 2) {
    purposes.push(purposeOption("diagnostic-accuracy", "Evaluate diagnostic accuracy", "診断精度を評価する", "The reference standard and index test roles must be identified explicitly.", "参照基準とインデックス検査の役割を明示する必要があります。"));
  }
  const categoricalRaters = (profile?.columns || []).filter(column =>
    isUsableColumn(column) && ["nominal", "binary", "ordinal"].includes(columnMeasurement(column))
  );
  if (categoricalRaters.length >= 2 || (units.length && (profile?.dataQuality?.possibleTimeColumns || []).length)) {
    purposes.push(purposeOption("agreement", "Assess agreement across repeated measurements or raters", "反復測定・評価者間の一致を評価する", "Identify the same unit and measurement/rater columns; repeated data alone do not imply agreement.", "同一対象と測定法・評価者列を特定します。反復データだけで一致性が決まるわけではありません。"));
  }
  if (getFleissRaterCandidates(profile).length >= 3) {
    purposes.push(purposeOption("multi-rater-agreement", "Assess agreement among three or more raters", "3名以上の評価者間の一致度を評価する", "Select all rater columns. Fleiss' kappa requires independent subjects, complete ratings, and the same nominal category set for every rater.", "すべての評価者列を選択します。Fleissのκには、独立した対象、欠測のない評価、全評価者で共通の名義カテゴリー集合が必要です。"));
  }
  if ((profile?.columns || []).some(c => c.possibleRoleSignals?.includes("effect-estimate")) &&
      (profile?.columns || []).some(c => c.possibleRoleSignals?.includes("standard-error"))) {
    purposes.push(purposeOption("synthesize-evidence", "Synthesize study-level effects", "研究単位の効果を統合する", "Requires study identifiers and compatible effect-estimate / standard-error columns.", "研究IDと互換性のある効果量・標準誤差列が必要です。"));
  }
  return purposes;
}

export function getComparisonStructureCandidates(profile, studyContext = {}) {
  const options = [
    { value: "one-sample-vs-reference", label: { en: "One sample versus a reference value", ja: "1標本と基準値の比較" } }
  ];
  const selected = findColumn(profile, studyContext.design?.groupColumnId);
  const candidates = selected ? [selected] : (profile?.columns || []).filter(c => getGroupingCandidates(profile, studyContext).some(option => option.value === c.id));
  const hasRepeatedUnit = getUnitIdCandidates(profile).length > 0;
  const maxLevels = Math.max(0, ...candidates.map(c => c.nUnique || 0));
  if (maxLevels >= 2) {
    options.push({ value: "two-independent-groups", label: { en: "Two independent groups", ja: "独立2群" } });
  }
  const hasPairedMeasurementColumns=getPairedMeanColumnCandidates(profile,studyContext.primaryOutcome?.columnId).length>0;
  if (hasRepeatedUnit || hasPairedMeasurementColumns) {
    options.push({ value: "paired-two-conditions", label: { en: "Two paired conditions", ja: "対応のある2条件" } });
  }
  if (maxLevels >= 3) {
    options.push({ value: "multiple-independent-groups", label: { en: "Three or more independent groups", ja: "3群以上の独立群" } });
    options.push({ value: "complete-block", label: { en: "Three or more conditions in complete blocks", ja: "完全ブロック内の3条件以上" } });
  }
  if (hasRepeatedUnit) {
    for (const option of options) {
      if (option.value === "paired-two-conditions" || option.value === "complete-block") {
        option.help = { en: "A repeated-unit signal exists; confirm the actual matching/block structure.", ja: "反復単位のシグナルがあります。実際の対応・ブロック構造を確認してください。" };
      }
    }
  }
  options.push({ value: "other", label: { en: "Other design", ja: "その他のデザイン" } });
  options.push({ value: "unsure", label: { en: "Not sure", ja: "分からない" } });
  return options;
}

export function getOutcomeMeasurementOptions(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.primaryOutcome?.columnId);
  if (!column) return [];
  const inferred = columnMeasurement(column);
  const types = new Set([inferred]);
  const min = column.numericSummary?.min;
  const max = column.numericSummary?.max;
  if (column.storageType === "number") {
    if (column.nUnique !== 2) types.add("continuous");
    if (column.nUnique !== 2 && typeof min === "number" && min > 0) types.add("positive-continuous");
    const levels = column.observedLevels || [];
    const smallIntegerCodes = levels.length === column.nUnique && levels.length > 0 && levels.every(Number.isInteger) && levels.length <= 10;
    if (smallIntegerCodes) {
      types.add("nominal");
      types.add("ordinal");
    }
    if (inferred === "count" || (typeof min === "number" && typeof max === "number" && Number.isInteger(min) && Number.isInteger(max) && min >= 0 && column.nUnique > 2)) types.add("count");
    if (column.nUnique === 2) types.add("binary");
  } else if (column.storageType === "string") {
    types.add("nominal");
    if (column.nUnique === 2) types.add("binary");
    if ((column.nUnique || 0) <= 10) types.add("ordinal");
  }
  if (inferred === "binary") types.add("nominal");
  const labels = {
    continuous: ["Continuous / interval or ratio scale", "連続・間隔／比例尺度"],
    "positive-continuous": ["Strictly positive continuous; ratios are meaningful", "正の連続量・比率に意味がある"],
    binary: ["Binary outcome", "二値アウトカム"],
    ordinal: ["Ordered categories / ordinal score", "順序カテゴリー・順序スコア"],
    count: ["Non-negative event count", "非負のイベント数"],
    nominal: ["Unordered categories", "順序のないカテゴリー"],
    "time-to-event": ["Time-to-event", "イベント発生までの時間"],
    duration: ["Duration", "継続時間"],
    unknown: ["Unknown / not classified", "不明・未分類"]
  };
  return [...types].filter(type => labels[type]).map(type => ({
    value: type,
    label: { en: labels[type][0], ja: labels[type][1] },
    help: {
      en: type === "positive-continuous" ? "Use only when values are strictly positive and ratios have a meaningful interpretation." : type === "count" ? "Choose only if these are genuine non-negative event counts; integer scores and category codes are not counts." : "Confirm this scale from the scientific meaning and measurement protocol.",
      ja: type === "positive-continuous" ? "値がすべて正で、比率に科学的な意味がある場合に限り選択してください。" : type === "count" ? "真の非負イベント数の場合に限ります。整数得点やカテゴリコードはカウントではありません。" : "科学的な意味と測定手順に基づいて尺度を確認してください。"
    }
  }));
}

export function getEstimandCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.primaryOutcome?.columnId);
  const measurement = studyContext.primaryOutcome?.measurementTypeConfirmed === true ? studyContext.primaryOutcome.measurementType : columnMeasurement(column);
  const values = {
    continuous: ["mean-difference", "median-or-quantile-difference", "rank-based-comparison", "relative-effect", "signed-rank-location-shift", "equivalence-of-means", "equivalence-location-shift"],
    "positive-continuous": ["mean-difference", "median-or-quantile-difference", "rank-based-comparison", "relative-effect", "signed-rank-location-shift", "equivalence-of-means", "equivalence-of-ratio", "equivalence-location-shift"],
    binary: ["proportion-difference", "risk-ratio", "odds-ratio", "equivalence-of-proportions"],
    ordinal: ["rank-based-comparison", "relative-effect", "median-or-quantile-difference", "equivalence-location-shift"],
    count: ["rate-ratio", "regression-effect"],
    "time-to-event": ["survival-effect"],
    duration: ["mean-difference", "median-or-quantile-difference", "survival-effect"]
  }[measurement] || [];
  const labels = {
    "mean-difference": ["Mean difference", "平均差"],
    "median-or-quantile-difference": ["Median / quantile difference", "中央値・分位点の差"],
    "rank-based-comparison": ["Rank-based / distributional comparison", "順位・分布に基づく比較"],
    "relative-effect": ["Relative effect / probabilistic superiority", "相対効果・確率的優越性"],
    "proportion-difference": ["Proportion / risk difference", "割合・リスク差"],
    "risk-ratio": ["Risk ratio", "リスク比"],
    "odds-ratio": ["Odds ratio", "オッズ比"],
    "rate-ratio": ["Rate ratio", "率比"],
    "regression-effect": ["Regression effect", "回帰効果"],
    "survival-effect": ["Survival effect / hazard", "生存時間効果・ハザード"],
    "equivalence-of-means": ["Mean equivalence", "平均値の同等性"],
    "equivalence-of-proportions": ["Proportion equivalence", "割合の同等性"],
    "equivalence-of-ratio": ["Ratio equivalence", "比率の同等性"],
    "equivalence-location-shift": ["Location-shift equivalence", "位置シフトの同等性"],
    "signed-rank-location-shift": ["Signed-rank location shift", "符号付順位による位置シフト"]
  };
  return values.map(value => ({
    value,
    label: { en: labels[value]?.[0] || value, ja: labels[value]?.[1] || value }
  }));
}

export function getWilcoxonRankSumTargetPerspectiveCandidates(profile, studyContext = {}) {
  const column = findColumn(profile, studyContext.primaryOutcome?.columnId);
  const measurement = studyContext.primaryOutcome?.measurementTypeConfirmed === true
    ? studyContext.primaryOutcome.measurementType
    : columnMeasurement(column);
  const options = [
    {
      value: "distributional",
      label: { en: "Rank/distributional comparison (no location-shift estimate)", ja: "順位・分布に基づく比較（位置シフト推定なし）" },
      help: {
        en: "Use the Wilcoxon–Mann–Whitney distributional null. Do not interpret this as a median difference or as the relative-effect null under arbitrary unequal shapes.",
        ja: "Wilcoxon–Mann–Whitneyの分布に関する帰無仮説を評価します。任意に異なる分布形状の下で、中央値差や相対効果1/2の検定と解釈してはいけません。"
      }
    }
  ];
  if (["continuous", "positive-continuous"].includes(measurement)) {
    options.push({
      value: "common-shape-location-shift",
      label: { en: "Common-shape location shift (Hodges–Lehmann estimate and interval)", ja: "共通形状の位置シフト（Hodges–Lehmann推定値・区間）" },
      help: {
        en: "Choose only when comparable distribution shapes and a location-shift interpretation are scientifically defensible.",
        ja: "分布形状が比較可能で、位置シフトとして解釈することが科学的に妥当な場合に限って選択してください。"
      }
    });
  }
  options.push({
    value: "unsure",
    label: { en: "Not sure", ja: "わからない" },
    help: {
      en: "Do not select a location-shift interpretation unless the scientific target and common-shape assumption can be justified.",
      ja: "科学的な推定対象と共通形状の仮定を説明できない場合は、位置シフト解釈を選択しないでください。"
    }
  });
  return options;
}

export function resolveOptionsSource(source, profile, studyContext = {}) {
  switch (source) {
    case "profile.analysisPurposeCandidates": return getAnalysisPurposeCandidates(profile);
    case "studyContext.planningTargetCandidates": return getPlanningTargetCandidates(studyContext);
    case "profile.coxTimeCandidates": return getCoxTimeCandidates(profile);
    case "profile.coxEventCandidates": return getCoxEventCandidates(profile);
    case "profile.coxPredictorCandidates": return getCoxPredictorCandidates(profile,studyContext);
    case "profile.coxEventLevelCandidates": return getCoxEventLevelCandidates(profile,studyContext);
    case "profile.kmTimeCandidates": return getKaplanMeierTimeCandidates(profile);
    case "profile.kmEventCandidates": return getKaplanMeierEventCandidates(profile);
    case "profile.kmEventLevelCandidates": return getKaplanMeierEventLevelCandidates(profile,studyContext);
    case "profile.kmGroupCandidates": return getKaplanMeierGroupCandidates(profile,studyContext);
    case "profile.welchOutcomeCandidates": return getWelchOutcomeCandidates(profile);
    case "profile.pairedMeanFirstColumnCandidates": return getPairedMeanColumnCandidates(profile);
    case "profile.pairedMeanSecondColumnCandidates": return getPairedMeanColumnCandidates(profile, studyContext.primaryOutcome?.columnId);
    case "profile.pairedWilcoxonFirstColumnCandidates": return getPairedMeanColumnCandidates(profile);
    case "profile.pairedWilcoxonSecondColumnCandidates": return getPairedMeanColumnCandidates(profile, studyContext.pairedWilcoxon?.firstColumnId);
    case "profile.welchGroupCandidates": return getWelchGroupCandidates(profile);
    case "profile.welchGroupLevelCandidates": return getWelchGroupLevelCandidates(profile, studyContext);
    case "profile.rocComparisonReferenceCandidates": return getRocComparisonReferenceCandidates(profile);
    case "profile.rocComparisonMarker1Candidates": return getRocComparisonMarkerCandidates(profile, studyContext.rocComparison?.referenceStandardColumnId ? [studyContext.rocComparison.referenceStandardColumnId, studyContext.rocComparison.marker2ColumnId].filter(Boolean) : [studyContext.rocComparison?.marker2ColumnId].filter(Boolean));
    case "profile.rocComparisonMarker2Candidates": return getRocComparisonMarkerCandidates(profile, [studyContext.rocComparison?.referenceStandardColumnId, studyContext.rocComparison?.marker1ColumnId].filter(Boolean));
    case "profile.rocComparisonCaseLevelCandidates": return getRocComparisonCaseLevelCandidates(profile, studyContext);
    case "profile.rocComparisonCohortCandidates": return getRocComparisonCohortCandidates(profile, studyContext);
    case "profile.rocComparisonCohortLevelCandidates": return getRocComparisonCohortLevelCandidates(profile, studyContext);
    case "profile.rocReferenceCandidates": return getRocReferenceCandidates(profile);
    case "profile.rocMarkerCandidates": return getRocMarkerCandidates(profile, studyContext.rocAnalysis?.referenceStandardColumnId);
    case "profile.rocCaseLevelCandidates": return getRocCaseLevelCandidates(profile, studyContext);
    case "profile.diagnosticBinaryCandidates":
      return getDiagnosticBinaryCandidates(profile, studyContext.roleBindings?.referenceStandardColumnId);
    case "profile.diagnosticReferenceCandidates":
      return getDiagnosticReferenceCandidates(profile, studyContext);
    case "profile.diagnosticIndexPositiveLevels":
      return getDiagnosticIndexPositiveLevels(profile, studyContext);
    case "profile.diagnosticReferencePositiveLevels":
      return getDiagnosticReferencePositiveLevels(profile, studyContext);
    case "profile.categoricalAssociationCandidates":
      return getCategoricalAssociationCandidates(profile, studyContext.association?.variableAColumnId);
    case "profile.associationSelectedVariables":
      return getSelectedAssociationVariableCandidates(profile, studyContext);
    case "profile.associationOutcomeLevels":
      return getAssociationOutcomeLevelCandidates(profile, studyContext);
    case "profile.associationGroupLevels":
      return getAssociationGroupLevelCandidates(profile, studyContext);
    case "profile.associationPairedLevels":
      return getAssociationPairedLevelCandidates(profile, studyContext);
    case "profile.correlationCandidates":
      return getCorrelationVariableCandidates(profile, studyContext.correlation?.variableAColumnId);
    case "profile.correlationSelectedVariables":
      return getCorrelationSelectedVariableCandidates(profile, studyContext);
    case "profile.correlationTargetOptions":
      return getCorrelationTargetOptions(profile, studyContext);
    case "profile.correlationMeasurementOptionsA":
      return getCorrelationMeasurementOptions(profile, studyContext, "A");
    case "profile.correlationMeasurementOptionsB":
      return getCorrelationMeasurementOptions(profile, studyContext, "B");
    case "profile.correlationOrdinalLevelsA":
      return getCorrelationOrdinalLevelCandidates(profile, studyContext, "A");
    case "profile.correlationOrdinalLevelsB":
      return getCorrelationOrdinalLevelCandidates(profile, studyContext, "B");
    case "profile.independentProportionsGroupCandidates":
      return getIndependentProportionsGroupCandidates(profile, studyContext.independentProportions?.outcomeColumnId);
    case "profile.independentProportionsOutcomeCandidates":
      return getIndependentProportionsOutcomeCandidates(profile, studyContext);
    case "profile.independentProportionsEventLevels":
      return getIndependentProportionsEventLevelCandidates(profile, studyContext);
    case "profile.independentProportionsReferenceGroups":
      return getIndependentProportionsReferenceGroupCandidates(profile, studyContext);
    case "profile.agreementRaterCandidates":
      return getAgreementRaterCandidates(profile, studyContext);
    case "profile.agreementCategoryCandidates":
      return getAgreementCategoryCandidates(profile, studyContext);
    case "profile.fleissRaterCandidates":
      return getFleissRaterCandidates(profile);
    case "profile.methodComparisonCandidates":
      return getMethodComparisonCandidates(profile);
    case "profile.cronbachItemCandidates":
      return getCronbachItemCandidates(profile);
    case "profile.iccRatingCandidates":
      return getIccRatingCandidates(profile);
    case "profile.methodComparisonSecondCandidates":
      return getMethodComparisonSecondCandidates(profile, studyContext);
    case "profile.metaAnalysisNumericCandidates":
      return getMetaAnalysisNumericCandidates(profile);
    case "profile.metaAnalysisEffectCandidates":
      return getMetaAnalysisNumericCandidates(profile, studyContext.roleBindings?.effectSEColumnId);
    case "profile.metaAnalysisSeCandidates":
      return getMetaAnalysisNumericCandidates(profile, studyContext.roleBindings?.effectEstimateColumnId);
    case "profile.outcomeCandidates": return getOutcomeCandidates(profile);
    case "profile.groupingCandidates": return getGroupingCandidates(profile, studyContext);
    case "profile.unitIdCandidates": return getUnitIdCandidates(profile);
    case "profile.repeatedSubjectCandidates": return getUnitIdCandidates(profile);
    case "profile.repeatedYSubjectCandidates": return getRepeatedYSubjectCandidates(profile, studyContext);
    case "profile.comparisonStructureCandidates": return getComparisonStructureCandidates(profile, studyContext);
    case "profile.estimandCandidates": return getEstimandCandidates(profile, studyContext);
    case "profile.wilcoxonRankSumTargetPerspectiveCandidates": return getWilcoxonRankSumTargetPerspectiveCandidates(profile, studyContext);
    case "profile.outcomeMeasurementOptions": return getOutcomeMeasurementOptions(profile, studyContext);
    case "profile.ordinalPredictorCandidates": return getOrdinalPredictorCandidates(profile, studyContext);
    case "profile.multinomialPredictorCandidates": return getMultinomialPredictorCandidates(profile, studyContext);
    case "profile.multinomialOutcomeLevels": return getMultinomialOutcomeLevels(profile, studyContext);
    case "profile.countPredictorCandidates": return getPoissonPredictorCandidates(profile, studyContext);
    case "profile.positiveExposureCandidates": return getPositiveExposureCandidates(profile, studyContext);
    case "profile.selectedGroupLevels": {
      const column = findColumn(profile, studyContext.design?.groupColumnId);
      return (column?.observedLevels || []).map(level => ({
        value: String(level),
        label: { en: String(level), ja: String(level) }
      }));
    }
    case "profile.binaryOutcomeLevels": {
      const column = findColumn(profile, studyContext.primaryOutcome?.columnId);
      if ((studyContext.primaryOutcome?.measurementTypeConfirmed === true ? studyContext.primaryOutcome.measurementType : columnMeasurement(column)) !== "binary") return [];
      return (column?.observedLevels || []).map(level => ({
        value: level,
        label: { en: String(level), ja: String(level) }
      }));
    }
    default: return [];
  }
}

export function resolveQuestion(question, profile, studyContext) {
  const resolved = clone(question);
  if (resolved.optionsSource) resolved.options = resolveOptionsSource(resolved.optionsSource, profile, studyContext);
  if (Array.isArray(resolved.fields)) {
    resolved.fields = resolved.fields.map(field => {
      const copy = clone(field);
      if (copy.optionsSource) copy.options = resolveOptionsSource(copy.optionsSource, profile, studyContext);
      return copy;
    });
  }
  return resolved;
}

export function createInitialStudyContext() {
  return { contextVersion: "0.1" };
}

export function synchronizeContext(studyContext, profile) {
  const context = clone(studyContext || createInitialStudyContext());
  context.contextVersion ||= "0.1";
  const outcome = findColumn(profile, context.primaryOutcome?.columnId);
  if (outcome) {
    context.primaryOutcome.roleConfirmed = true;
    if (context.primaryOutcome.measurementTypeConfirmed !== true || !context.primaryOutcome.measurementType) {
      context.primaryOutcome.measurementType = columnMeasurement(outcome);
    }
    context.primaryOutcome.categoryCount = outcome.nUnique;
    context.roleBindings ||= {};
    context.roleBindings.outcomeColumnIds = [outcome.id];
  }
  const group = findColumn(profile, context.design?.groupColumnId);
  if (group) {
    context.roleBindings ||= {};
    context.roleBindings.groupColumnIds = [group.id];
    context.design.groupLevelIds = (group.observedLevels || []).map(String);
    context.design.numberOfGroups = group.nUnique;
    if (outcome && outcome.nValid === profile.rowCount && group.nValid === profile.rowCount &&
        !["paired", "repeated-within-unit"].includes(context.design.dependence) && context.design.sampleSize === undefined) {
      context.design.sampleSize = profile.rowCount;
    }
  }
  const rankSumDesign = outcome && group &&
    ["estimate", "test-hypothesis"].includes(context.analysisPurpose) &&
    context.estimand?.kind === "rank-based-comparison" &&
    context.design?.comparisonStructure === "two-independent-groups" &&
    context.design?.dependence === "independent-units" &&
    context.design?.dependenceConfirmed === true;
  if (rankSumDesign) {
    const previous = context.wilcoxonRankSum || {};
    const currentGroupLevels = (group.observedLevels || []).map(String);
    const selectionChanged =
      (previous.outcomeColumnId && previous.outcomeColumnId !== outcome.id) ||
      (previous.groupColumnId && previous.groupColumnId !== group.id) ||
      (previous.measurementType && previous.measurementType !== columnMeasurement(outcome)) ||
      (previous.groupLevels && JSON.stringify(previous.groupLevels) !== JSON.stringify(currentGroupLevels));
    const retained = selectionChanged ? {} : previous;
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0, reported);
      const valid = Number(column.nValid);
      const rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0, rows - valid) : 0;
    };
    const outcomeMissingCount = missingCount(outcome);
    const groupMissingCount = missingCount(group);
    const hasMissingValues = outcomeMissingCount > 0 || groupMissingCount > 0;
    context.wilcoxonRankSum = {
      ...retained,
      autoContextFor: "wilcoxon-rank-sum",
      outcomeColumnId: outcome.id,
      groupColumnId: group.id,
      measurementType: columnMeasurement(outcome),
      groupLevels: currentGroupLevels,
      outcomeMissingCount,
      groupMissingCount,
      hasMissingValues
    };
    if (!hasMissingValues) {
      context.wilcoxonRankSum.missingHandling = "no-missing-values";
    } else if (context.wilcoxonRankSum.missingHandling === "no-missing-values") {
      delete context.wilcoxonRankSum.missingHandling;
    }
    if (columnMeasurement(outcome) === "ordinal" &&
        context.wilcoxonRankSum.targetPerspective === "common-shape-location-shift") {
      delete context.wilcoxonRankSum.targetPerspective;
      delete context.wilcoxonRankSum.confLevel;
    }
    if (context.wilcoxonRankSum.targetPerspective !== "common-shape-location-shift") {
      delete context.wilcoxonRankSum.confLevel;
    }
    if (context.wilcoxonRankSum.firstGroupLevel &&
        !currentGroupLevels.includes(String(context.wilcoxonRankSum.firstGroupLevel))) {
      delete context.wilcoxonRankSum.firstGroupLevel;
      delete context.wilcoxonRankSum.alternative;
    }
    if (retained.validatedFirstGroupLevel !== undefined &&
        retained.validatedFirstGroupLevel !== context.wilcoxonRankSum.firstGroupLevel) {
      delete context.wilcoxonRankSum.alternative;
    }
    if (retained.validatedTargetPerspective !== undefined &&
        retained.validatedTargetPerspective !== context.wilcoxonRankSum.targetPerspective) {
      delete context.wilcoxonRankSum.confLevel;
    }
    context.wilcoxonRankSum.validatedFirstGroupLevel = context.wilcoxonRankSum.firstGroupLevel;
    context.wilcoxonRankSum.validatedTargetPerspective = context.wilcoxonRankSum.targetPerspective;
  } else if (context.wilcoxonRankSum?.autoContextFor === "wilcoxon-rank-sum") {
    delete context.wilcoxonRankSum;
  }

  const brunnerMunzelDesign = outcome && group &&
    ["estimate", "test-hypothesis"].includes(context.analysisPurpose) &&
    context.estimand?.kind === "relative-effect" &&
    context.design?.comparisonStructure === "two-independent-groups" &&
    context.design?.dependence === "independent-units" &&
    context.design?.dependenceConfirmed === true;
  if (brunnerMunzelDesign) {
    const previous = context.brunnerMunzel || {};
    const currentGroupLevels = (group.observedLevels || []).map(String);
    const selectionChanged =
      (previous.outcomeColumnId && previous.outcomeColumnId !== outcome.id) ||
      (previous.groupColumnId && previous.groupColumnId !== group.id) ||
      (previous.measurementType && previous.measurementType !== columnMeasurement(outcome)) ||
      (previous.groupLevels && JSON.stringify(previous.groupLevels) !== JSON.stringify(currentGroupLevels));
    const retained = selectionChanged ? {} : previous;
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0, reported);
      const valid = Number(column.nValid);
      const rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0, rows - valid) : 0;
    };
    const outcomeMissingCount = missingCount(outcome);
    const groupMissingCount = missingCount(group);
    const hasMissingValues = outcomeMissingCount > 0 || groupMissingCount > 0;
    context.brunnerMunzel = {
      ...retained,
      autoContextFor: "brunner-munzel",
      outcomeColumnId: outcome.id,
      groupColumnId: group.id,
      measurementType: columnMeasurement(outcome),
      groupLevels: currentGroupLevels,
      outcomeMissingCount,
      groupMissingCount,
      hasMissingValues
    };
    if (!hasMissingValues) {
      context.brunnerMunzel.missingHandling = "no-missing-values";
    } else if (context.brunnerMunzel.missingHandling === "no-missing-values") {
      delete context.brunnerMunzel.missingHandling;
    }
    if (context.brunnerMunzel.firstGroupLevel &&
        !currentGroupLevels.includes(String(context.brunnerMunzel.firstGroupLevel))) {
      delete context.brunnerMunzel.firstGroupLevel;
      delete context.brunnerMunzel.alternative;
    }
    if (retained.validatedFirstGroupLevel !== undefined &&
        retained.validatedFirstGroupLevel !== context.brunnerMunzel.firstGroupLevel) {
      delete context.brunnerMunzel.alternative;
    }
    context.brunnerMunzel.validatedFirstGroupLevel = context.brunnerMunzel.firstGroupLevel;
  } else if (context.brunnerMunzel?.autoContextFor === "brunner-munzel") {
    delete context.brunnerMunzel;
  }

  if (outcome && group && context.design?.comparisonStructure === "multiple-independent-groups") {
    const previous = context.multiGroupComparison || {};
    const selectionChanged = (previous.outcomeColumnId && previous.outcomeColumnId !== outcome.id) ||
      (previous.groupColumnId && previous.groupColumnId !== group.id);
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0, reported);
      const valid = Number(column.nValid);
      const rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0, rows - valid) : 0;
    };
    const outcomeMissingCount = missingCount(outcome);
    const groupMissingCount = missingCount(group);
    const hasMissingValues = outcomeMissingCount > 0 || groupMissingCount > 0;
    context.multiGroupComparison = {
      outcomeColumnId: outcome.id,
      groupColumnId: group.id,
      outcomeMissingCount,
      groupMissingCount,
      hasMissingValues
    };
    if (!hasMissingValues) {
      context.multiGroupComparison.missingHandling = "no-missing-values";
    } else if (!selectionChanged && ["exclude-complete-cases-prespecified","not-prespecified","unsure"].includes(previous.missingHandling)) {
      context.multiGroupComparison.missingHandling = previous.missingHandling;
    }
  } else {
    delete context.multiGroupComparison;
  }
  if (outcome && group && context.analysisPurpose === "test-hypothesis" &&
      context.estimand?.kind === "equivalence-of-proportions" &&
      context.design?.comparisonStructure === "two-independent-groups") {
    const previous = context.independentProportions || {};
    const sameSelection = previous.autoContextFor === "equivalence-of-proportions" &&
      previous.outcomeColumnId === outcome.id && previous.groupColumnId === group.id;
    const retained = sameSelection ? previous : {};
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0, reported);
      const valid = Number(column.nValid);
      const rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0, rows - valid) : 0;
    };
    const outcomeMissingCount = missingCount(outcome);
    const groupMissingCount = missingCount(group);
    const hasMissingValues = outcomeMissingCount > 0 || groupMissingCount > 0;
    context.independentProportions = {
      ...retained,
      autoContextFor: "equivalence-of-proportions",
      outcomeColumnId: outcome.id,
      groupColumnId: group.id,
      outcomeMissingCount,
      groupMissingCount,
      hasMissingValues
    };
    if (!hasMissingValues) {
      context.independentProportions.missingHandling = "no-missing-values";
    } else if (!["exclude-complete-cases-prespecified","not-prespecified","unsure"].includes(retained.missingHandling)) {
      delete context.independentProportions.missingHandling;
    }
  } else if (context.independentProportions?.autoContextFor === "equivalence-of-proportions") {
    delete context.independentProportions;
  }

  const tostDesign = context.design?.comparisonStructure;
  if (outcome && context.analysisPurpose === "test-hypothesis" && context.estimand?.kind === "equivalence-of-means" &&
      ["one-sample-vs-reference","two-independent-groups","paired-two-conditions"].includes(tostDesign)) {
    const previous = context.tostMean || {};
    const selectedGroup = tostDesign === "two-independent-groups" ? findColumn(profile, context.design?.groupColumnId) : null;
    const selectedSecond = tostDesign === "paired-two-conditions" ? findColumn(profile, previous.secondColumnId) : null;
    const sameDesign = previous.autoContextFor === "mean-equivalence" && previous.design === tostDesign &&
      previous.outcomeColumnId === outcome.id && previous.groupColumnId === (selectedGroup?.id ?? null);
    const selectedGroup1 = sameDesign && selectedGroup ? previous.group1Level : undefined;
    const selectedSecondId = sameDesign && tostDesign === "paired-two-conditions" ? previous.secondColumnId : undefined;
    const sameSelection = sameDesign &&
      previous.validatedGroup1Level === (selectedGroup1 ?? null) &&
      previous.validatedSecondColumnId === (selectedSecond?.id ?? null);
    const retained = sameSelection ? previous : {
      ...(selectedGroup1 !== undefined ? {group1Level:selectedGroup1} : {}),
      ...(selectedSecondId ? {secondColumnId:selectedSecondId} : {})
    };
    const missingCount = column => {
      if (!column) return 0;
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0,reported);
      const valid = Number(column.nValid), rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0,rows-valid) : 0;
    };
    const outcomeMissingCount = missingCount(outcome);
    const groupMissingCount = missingCount(selectedGroup);
    const secondMissingCount = missingCount(selectedSecond);
    const hasMissingValues = outcomeMissingCount>0 || groupMissingCount>0 || secondMissingCount>0;
    context.tostMean = {
      ...retained,
      autoContextFor:"mean-equivalence",
      design:tostDesign,
      outcomeColumnId:outcome.id,
      groupColumnId:selectedGroup?.id ?? null,
      ...(selectedSecond?.id ? {secondColumnId:selectedSecond.id} : selectedSecondId ? {secondColumnId:selectedSecondId} : {}),
      groupLevels:(selectedGroup?.observedLevels || []).map(String),
      outcomeMissingCount,
      groupMissingCount,
      secondMissingCount,
      hasMissingValues,
      validatedGroup1Level:selectedGroup1 ?? null,
      validatedSecondColumnId:selectedSecond?.id ?? null
    };
    if (!hasMissingValues) context.tostMean.missingHandling="no-missing-values";
    else {
      const allowedExclusion=tostDesign==="paired-two-conditions"
        ?"exclude-complete-pairs-prespecified":"exclude-complete-cases-prespecified";
      if (retained.missingHandling!==allowedExclusion &&
          retained.missingHandling!=="not-prespecified" && retained.missingHandling!=="unsure") {
        delete context.tostMean.missingHandling;
      }
    }
  } else if (context.tostMean?.autoContextFor === "mean-equivalence") {
    delete context.tostMean;
  }

  const logTostDesign = context.design?.comparisonStructure;
  if (outcome && context.analysisPurpose === "test-hypothesis" && context.estimand?.kind === "equivalence-of-ratio" &&
      context.primaryOutcome?.measurementType === "positive-continuous" &&
      ["two-independent-groups","paired-two-conditions"].includes(logTostDesign)) {
    const previous = context.logTostRatio || {};
    const selectedGroup = logTostDesign === "two-independent-groups" ? findColumn(profile, context.design?.groupColumnId) : null;
    const selectedSecond = logTostDesign === "paired-two-conditions" ? findColumn(profile, previous.secondColumnId) : null;
    const sameDesign = previous.autoContextFor === "ratio-equivalence" && previous.design === logTostDesign &&
      previous.outcomeColumnId === outcome.id && previous.groupColumnId === (selectedGroup?.id ?? null);
    const retained = sameDesign ? {...previous} : {};
    if (logTostDesign === "two-independent-groups" &&
        !(selectedGroup?.observedLevels || []).map(String).includes(String(retained.group1Level))) delete retained.group1Level;
    if (logTostDesign === "paired-two-conditions" && !selectedSecond) delete retained.secondColumnId;
    const missingCount = column => {
      if (!column) return 0;
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0,reported);
      const valid = Number(column.nValid), rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0,rows-valid) : 0;
    };
    const outcomeMissingCount = missingCount(outcome), groupMissingCount = missingCount(selectedGroup), secondMissingCount = missingCount(selectedSecond);
    const hasMissingValues = outcomeMissingCount>0 || groupMissingCount>0 || secondMissingCount>0;
    context.logTostRatio = {
      ...retained,autoContextFor:"ratio-equivalence",design:logTostDesign,
      outcomeColumnId:outcome.id,groupColumnId:selectedGroup?.id??null,
      ...(selectedSecond?.id?{secondColumnId:selectedSecond.id}:{}),
      groupLevels:(selectedGroup?.observedLevels||[]).map(String),
      independentUnitsConfirmed:logTostDesign==="two-independent-groups"&&context.design?.dependence==="independent-units"&&context.design?.dependenceConfirmed===true,
      outcomeMissingCount,groupMissingCount,secondMissingCount,hasMissingValues,
      validatedSecondColumnId:selectedSecond?.id??null
    };
    if (!hasMissingValues) context.logTostRatio.missingHandling="no-missing-values";
    else {
      const allowed=logTostDesign==="paired-two-conditions"?"exclude-complete-pairs-prespecified":"exclude-complete-cases-prespecified";
      if (retained.missingHandling!==allowed && !["not-prespecified","unsure"].includes(retained.missingHandling)) delete context.logTostRatio.missingHandling;
    }
  } else if (context.logTostRatio?.autoContextFor === "ratio-equivalence") {
    delete context.logTostRatio;
  }

  const poissonOutcome = findColumn(profile, context.primaryOutcome?.columnId);
  if (poissonOutcome && context.analysisPurpose === "model-count-rate" && context.primaryOutcome?.measurementType === "count") {
    const previous = context.poissonCount || {};
    const sameOutcome = previous.autoContextFor === "poisson-count-rate" && previous.outcomeColumnId === poissonOutcome.id;
    const retained = sameOutcome ? {...previous} : {};
    const exposure = findColumn(profile, retained.exposureColumnId);
    const predictors = (Array.isArray(retained.predictorColumnIds) ? retained.predictorColumnIds : [])
      .filter(id => id !== poissonOutcome.id && id !== exposure?.id && findColumn(profile, id));
    context.poissonCount = {...retained, autoContextFor:"poisson-count-rate", outcomeColumnId:poissonOutcome.id};
    if (predictors.length) context.poissonCount.predictorColumnIds = predictors;
    else delete context.poissonCount.predictorColumnIds;
    if (context.poissonCount.target === "expected-count") delete context.poissonCount.exposureColumnId;
    const selectedExposure = findColumn(profile, context.poissonCount.exposureColumnId);
    if (selectedExposure) {
      context.roleBindings ||= {};
      context.roleBindings.exposureDenominatorColumnId = selectedExposure.id;
    } else if (context.roleBindings) {
      delete context.roleBindings.exposureDenominatorColumnId;
    }
    const selectedColumns = [poissonOutcome, ...predictors.map(id => findColumn(profile,id)).filter(Boolean), selectedExposure].filter(Boolean);
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0,reported);
      const valid = Number(column.nValid), rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0,rows-valid) : 0;
    };
    const hasMissingValues = selectedColumns.some(column => missingCount(column) > 0);
    context.poissonCount.hasMissingValues = hasMissingValues;
    if (!hasMissingValues) context.poissonCount.missingHandling = "no-missing-values";
    else if (context.poissonCount.missingHandling === "no-missing-values") delete context.poissonCount.missingHandling;
  } else if (context.poissonCount?.autoContextFor === "poisson-count-rate") {
    delete context.poissonCount;
    if (context.roleBindings) delete context.roleBindings.exposureDenominatorColumnId;
  }

  const ordinalPurposes = ["model-ordinal-outcome", "adjusted-ordinal-association", "ordinal-prediction"];
  const ordinalOutcome = findColumn(profile, context.primaryOutcome?.columnId);
  if (ordinalOutcome && ordinalPurposes.includes(context.analysisPurpose) && context.primaryOutcome?.measurementType === "ordinal") {
    const previous = context.ordinalClm || {};
    const sameOutcome = previous.autoContextFor === "ordinal-cumulative-link-regression" && previous.outcomeColumnId === ordinalOutcome.id;
    const retained = sameOutcome ? {...previous} : {};
    const allowed = new Set(getOrdinalPredictorCandidates(profile, context).map(option => option.value));
    const predictors = (Array.isArray(retained.predictorColumnIds) ? retained.predictorColumnIds : [])
      .filter(id => allowed.has(id));
    context.ordinalClm = {...retained, autoContextFor:"ordinal-cumulative-link-regression", outcomeColumnId:ordinalOutcome.id};
    if (predictors.length) context.ordinalClm.predictorColumnIds = predictors;
    else delete context.ordinalClm.predictorColumnIds;
    const selectedPredictorColumns = predictors.map(id => findColumn(profile,id)).filter(Boolean);
    const categoricalPredictors = selectedPredictorColumns.filter(column => ["string","boolean"].includes(column.storageType));
    context.ordinalClm.hasCategoricalPredictors = categoricalPredictors.length > 0;
    if (!categoricalPredictors.length) {
      context.ordinalClm.predictorLevels = {};
      context.ordinalClm.predictorLevelsConfirmed = true;
      delete context.ordinalClm.predictorLevelOrderError;
    } else if (typeof context.ordinalClm.predictorLevelsText === "string" && context.ordinalClm.predictorLevelsText.trim()) {
      try {
        const parsedLevels = parseOrdinalPredictorLevelsText(context.ordinalClm.predictorLevelsText);
        const selectedNames = new Set(categoricalPredictors.map(column => column.name));
        if (Object.keys(parsedLevels).some(name => !selectedNames.has(name))) throw new RangeError("Level orders must refer only to selected categorical predictors.");
        if (categoricalPredictors.some(column => !Array.isArray(parsedLevels[column.name]))) throw new RangeError("Provide a reference-first level order for every selected categorical predictor.");
        context.ordinalClm.predictorLevels = parsedLevels;
        context.ordinalClm.predictorLevelsConfirmed = true;
        delete context.ordinalClm.predictorLevelOrderError;
      } catch (error) {
        context.ordinalClm.predictorLevels = {};
        context.ordinalClm.predictorLevelsConfirmed = false;
        context.ordinalClm.predictorLevelOrderError = String(error?.message || error);
      }
    } else {
      delete context.ordinalClm.predictorLevels;
      context.ordinalClm.predictorLevelsConfirmed = false;
      delete context.ordinalClm.predictorLevelOrderError;
    }
    const selectedColumns = [ordinalOutcome, ...selectedPredictorColumns];
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0,reported);
      const valid = Number(column.nValid), rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0,rows-valid) : 0;
    };
    const hasMissingValues = selectedColumns.some(column => missingCount(column) > 0);
    context.ordinalClm.hasMissingValues = hasMissingValues;
    if (!hasMissingValues) context.ordinalClm.missingHandling = "no-missing-values";
    else if (context.ordinalClm.missingHandling === "no-missing-values") delete context.ordinalClm.missingHandling;
  } else if (context.ordinalClm?.autoContextFor === "ordinal-cumulative-link-regression") {
    delete context.ordinalClm;
  }

  const kaplanMeierPurpose=["describe-survival-function","compare-unadjusted-survival-curves"].includes(context.analysisPurpose);
  if(kaplanMeierPurpose){
    const previous=context.kaplanMeier||{};
    const firstSync=previous.autoContextFor===undefined;
    const retained=previous.autoContextFor==="kaplan-meier-survival-estimation"||firstSync?{...previous}:{};
    const allowedTimes=new Set(getKaplanMeierTimeCandidates(profile).map(option=>option.value));
    const allowedEvents=new Set(getKaplanMeierEventCandidates(profile).map(option=>option.value));
    const timeColumnId=allowedTimes.has(retained.timeColumnId)?retained.timeColumnId:undefined;
    const eventColumnId=allowedEvents.has(retained.eventColumnId)?retained.eventColumnId:undefined;
    if(timeColumnId!==retained.timeColumnId||eventColumnId!==retained.eventColumnId){
      delete retained.eventLevel;delete retained.censorLevel;delete retained.eventCodingConfirmed;delete retained.groupColumnId;
      delete retained.groupPrespecified;delete retained.groupCategoriesConfirmed;
    }
    const groupCandidates=new Set(getKaplanMeierGroupCandidates(profile,{kaplanMeier:{timeColumnId,eventColumnId}}).map(option=>option.value));
    const groupColumnId=context.analysisPurpose==="compare-unadjusted-survival-curves"&&groupCandidates.has(retained.groupColumnId)?retained.groupColumnId:undefined;
    if(groupColumnId!==retained.groupColumnId){delete retained.groupPrespecified;delete retained.groupCategoriesConfirmed;}
    context.kaplanMeier={...retained,autoContextFor:"kaplan-meier-survival-estimation"};
    if(timeColumnId)context.kaplanMeier.timeColumnId=timeColumnId;else delete context.kaplanMeier.timeColumnId;
    if(eventColumnId)context.kaplanMeier.eventColumnId=eventColumnId;else delete context.kaplanMeier.eventColumnId;
    if(groupColumnId)context.kaplanMeier.groupColumnId=groupColumnId;else delete context.kaplanMeier.groupColumnId;
    if(context.analysisPurpose!=="compare-unadjusted-survival-curves"){
      delete context.kaplanMeier.groupPrespecified;delete context.kaplanMeier.groupCategoriesConfirmed;
    }
    const eventColumn=findColumn(profile,eventColumnId);
    const eventLevels=(eventColumn?.observedLevels||[]).map(String);
    if(context.kaplanMeier.eventLevel!==undefined&&context.kaplanMeier.censorLevel!==undefined&&
      String(context.kaplanMeier.eventLevel)!==String(context.kaplanMeier.censorLevel)&&
      eventLevels.includes(String(context.kaplanMeier.eventLevel))&&eventLevels.includes(String(context.kaplanMeier.censorLevel))&&eventLevels.length===2){
      context.kaplanMeier.eventLevel=String(context.kaplanMeier.eventLevel);
      context.kaplanMeier.censorLevel=String(context.kaplanMeier.censorLevel);
      context.kaplanMeier.eventCodingConfirmed=true;delete context.kaplanMeier.eventCodingError;
      const originalEventLevel=(eventColumn?.observedLevels||[]).find(level=>String(level)===String(context.kaplanMeier.eventLevel));
      const eventCount=Number(eventColumn?.categoryCounts?.[JSON.stringify(originalEventLevel)]);
      if(Number.isFinite(eventCount))context.kaplanMeier.eventCount=eventCount;else delete context.kaplanMeier.eventCount;
    }else{
      delete context.kaplanMeier.eventCodingConfirmed;delete context.kaplanMeier.eventCount;
      if(context.kaplanMeier.eventLevel!==undefined&&context.kaplanMeier.censorLevel!==undefined){
        context.kaplanMeier.eventCodingError=String(context.kaplanMeier.eventLevel)===String(context.kaplanMeier.censorLevel)?
          "The event and censoring values must be different.":
          "Both selected event and censoring values must occur in a binary event-status column.";
      }else if(eventLevels.length>2){
        context.kaplanMeier.eventCodingError="More than two event-status states were observed; competing events are not supported by ordinary Kaplan-Meier/log-rank analysis.";
      }else delete context.kaplanMeier.eventCodingError;
    }
    const groupColumn=findColumn(profile,groupColumnId);
    context.kaplanMeier.groupLevels=(groupColumn?.observedLevels||[]).map(String);
    context.kaplanMeier.groupCount=groupColumn?.nUnique||0;
    const selectedColumns=[findColumn(profile,timeColumnId),eventColumn,groupColumn].filter(Boolean);
    const missingCount=column=>{
      const reported=Number(column.nMissing);
      if(Number.isFinite(reported))return Math.max(0,reported);
      const valid=Number(column.nValid),rows=Number(profile?.rowCount);
      return Number.isFinite(valid)&&Number.isFinite(rows)?Math.max(0,rows-valid):0;
    };
    context.kaplanMeier.hasMissingValues=selectedColumns.some(column=>missingCount(column)>0);
    if(!context.kaplanMeier.hasMissingValues)context.kaplanMeier.missingHandling="no-missing-values";
    else if(context.kaplanMeier.missingHandling==="no-missing-values")delete context.kaplanMeier.missingHandling;
    const features=Array.isArray(context.kaplanMeier.unsupportedDesignFeatures)?context.kaplanMeier.unsupportedDesignFeatures:[];
    const supportedFeatureValues=new Set(["none","clustered-repeated-subjects","competing-risks","recurrent-events","time-varying-start-stop","case-weights","additional-strata","covariate-adjustment","causal-target"]);
    const invalidFeatures=features.filter(feature=>!supportedFeatureValues.has(feature));
    const contradictoryNone=features.includes("none")&&features.length>1;
    if(features.length>0&&!invalidFeatures.length&&!contradictoryNone){
      context.kaplanMeier.unsupportedDesignConfirmed=true;delete context.kaplanMeier.unsupportedDesignError;
      context.kaplanMeier.competingRisks=features.includes("competing-risks")?"present":"none";
      context.kaplanMeier.independentUnitsConfirmed=!features.includes("clustered-repeated-subjects");
      context.kaplanMeier.recurrentEvents=features.includes("recurrent-events");
      context.kaplanMeier.timeVaryingOrStartStop=features.includes("time-varying-start-stop");
      context.kaplanMeier.weightedDataRequired=features.includes("case-weights");
      context.kaplanMeier.additionalStrataRequired=features.includes("additional-strata");
      context.kaplanMeier.adjustmentRequired=features.includes("covariate-adjustment");
      context.kaplanMeier.causalTarget=features.includes("causal-target");
    }else{
      delete context.kaplanMeier.unsupportedDesignConfirmed;
      if(invalidFeatures.length||contradictoryNone)context.kaplanMeier.unsupportedDesignError="Select None by itself, or select one or more unsupported design features; do not combine None with another option.";
      else delete context.kaplanMeier.unsupportedDesignError;
    }
  }else if(context.kaplanMeier?.autoContextFor==="kaplan-meier-survival-estimation"){
    delete context.kaplanMeier;
  }

  if (context.analysisPurpose === "model-survival-outcome") {
    const previous = context.coxph || {};
    const firstSync = previous.autoContextFor === undefined;
    const retained = previous.autoContextFor === "cox-proportional-hazards-regression" || firstSync ? {...previous} : {};
    const allowedTimes = new Set(getCoxTimeCandidates(profile).map(option => option.value));
    const allowedEvents = new Set(getCoxEventCandidates(profile).map(option => option.value));
    const timeColumnId = allowedTimes.has(retained.timeColumnId) ? retained.timeColumnId : undefined;
    const eventColumnId = allowedEvents.has(retained.eventColumnId) ? retained.eventColumnId : undefined;
    if (timeColumnId !== retained.timeColumnId || eventColumnId !== retained.eventColumnId) {
      delete retained.eventLevel; delete retained.censorLevel; delete retained.eventCodingConfirmed;
      delete retained.predictorLevelsText; delete retained.predictorLevels; delete retained.predictorLevelsConfirmed;
    }
    const allowedPredictors = new Set(getCoxPredictorCandidates(profile,{coxph:{timeColumnId,eventColumnId}}).map(option => option.value));
    const predictorColumnIds = (Array.isArray(retained.predictorColumnIds) ? retained.predictorColumnIds : []).filter(id => allowedPredictors.has(id));
    context.coxph = {...retained,autoContextFor:"cox-proportional-hazards-regression"};
    if (timeColumnId) context.coxph.timeColumnId=timeColumnId; else delete context.coxph.timeColumnId;
    if (eventColumnId) context.coxph.eventColumnId=eventColumnId; else delete context.coxph.eventColumnId;
    if (predictorColumnIds.length) context.coxph.predictorColumnIds=predictorColumnIds; else delete context.coxph.predictorColumnIds;
    const selectedPredictors=predictorColumnIds.map(id=>findColumn(profile,id)).filter(Boolean);
    const predictorMeasurementTypes=Object.fromEntries(selectedPredictors.map(column=>[column.name,columnMeasurement(column)]));
    context.coxph.predictorMeasurementTypes=predictorMeasurementTypes;
    const categoricalPredictors=selectedPredictors.filter(column=>!["continuous","positive-continuous","count"].includes(columnMeasurement(column)));
    context.coxph.hasCategoricalPredictors=categoricalPredictors.length>0;
    if (!categoricalPredictors.length) {
      context.coxph.predictorLevels={};context.coxph.predictorLevelsConfirmed=true;
      delete context.coxph.predictorLevelsText;delete context.coxph.predictorLevelOrderError;
    } else if (typeof context.coxph.predictorLevelsText==="string"&&context.coxph.predictorLevelsText.trim()) {
      try {
        const parsed=parseOrdinalPredictorLevelsText(context.coxph.predictorLevelsText);
        const selectedNames=new Set(categoricalPredictors.map(column=>column.name));
        if(Object.keys(parsed).length!==selectedNames.size||Object.keys(parsed).some(name=>!selectedNames.has(name)))
          throw new RangeError("Provide reference-first levels for every selected categorical Cox predictor and no other columns.");
        for(const column of categoricalPredictors){
          const observed=(column.observedLevels||[]).map(String),declared=parsed[column.name];
          if(!Array.isArray(declared)||declared.length!==observed.length||declared.some(level=>!observed.includes(level)))
            throw new RangeError("Declared levels must cover every observed category exactly once for "+column.name+".");
        }
        context.coxph.predictorLevels=parsed;context.coxph.predictorLevelsConfirmed=true;
        delete context.coxph.predictorLevelOrderError;
      } catch(error) {
        context.coxph.predictorLevels={};context.coxph.predictorLevelsConfirmed=false;
        context.coxph.predictorLevelOrderError=String(error?.message||error);
      }
    } else {
      delete context.coxph.predictorLevels;context.coxph.predictorLevelsConfirmed=false;
      delete context.coxph.predictorLevelOrderError;
    }
    const eventColumn=findColumn(profile,eventColumnId);
    const eventLevels=(eventColumn?.observedLevels||[]).map(String);
    if(context.coxph.eventLevel!==undefined&&context.coxph.censorLevel!==undefined&&
      String(context.coxph.eventLevel)!==String(context.coxph.censorLevel)&&
      eventLevels.includes(String(context.coxph.eventLevel))&&eventLevels.includes(String(context.coxph.censorLevel))){
      context.coxph.eventLevel=String(context.coxph.eventLevel);context.coxph.censorLevel=String(context.coxph.censorLevel);
      context.coxph.eventCodingConfirmed=true;delete context.coxph.eventCodingError;
    }else{
      delete context.coxph.eventCodingConfirmed;
      if(context.coxph.eventLevel!==undefined&&context.coxph.censorLevel!==undefined){
        context.coxph.eventCodingError=String(context.coxph.eventLevel)===String(context.coxph.censorLevel)?
          "The event and censoring values must be different.":
          "Both selected event and censoring values must occur in the event-status column.";
      }else if(eventLevels.length>2){
        context.coxph.eventCodingError="More than two event-status states were observed; ordinary right-censored Cox regression is not supported for competing or ambiguous event types.";
      }else delete context.coxph.eventCodingError;
    }
    const selectedColumns=[findColumn(profile,timeColumnId),eventColumn,...selectedPredictors].filter(Boolean);
    const missingCount=column=>{
      const reported=Number(column.nMissing);
      if(Number.isFinite(reported))return Math.max(0,reported);
      const valid=Number(column.nValid),rows=Number(profile?.rowCount);
      return Number.isFinite(valid)&&Number.isFinite(rows)?Math.max(0,rows-valid):0;
    };
    context.coxph.hasMissingValues=selectedColumns.some(column=>missingCount(column)>0);
    if(!context.coxph.hasMissingValues)context.coxph.missingHandling="no-missing-values";
    else if(context.coxph.missingHandling==="no-missing-values")delete context.coxph.missingHandling;
  } else if (context.coxph?.autoContextFor === "cox-proportional-hazards-regression") {
    delete context.coxph;
  }

  const multinomialOutcome = findColumn(profile, context.primaryOutcome?.columnId);
  if (context.analysisPurpose === "model-nominal-outcome" && typeof context.measurementContext?.meaningfulCategoryOrder === "boolean") {
    context.measurementContext.categoryOrderConfirmed = context.measurementContext.meaningfulCategoryOrder;
  }
  const multinomialEligible = multinomialOutcome && context.analysisPurpose === "model-nominal-outcome" &&
    context.primaryOutcome?.measurementType === "nominal" && context.primaryOutcome?.measurementTypeConfirmed === true &&
    context.measurementContext?.meaningfulCategoryOrder === false && Number(multinomialOutcome.nUnique) >= 3;
  if (multinomialEligible) {
    const previous = context.multinomial || {};
    const sameOutcome = previous.autoContextFor === "multinomial-logistic-regression" && previous.outcomeColumnId === multinomialOutcome.id;
    const firstSync = previous.autoContextFor === undefined;
    const retained = sameOutcome || firstSync ? {...previous} : {};
    const allowed = new Set(getMultinomialPredictorCandidates(profile, context).map(option => option.value));
    const predictorColumnIds = (Array.isArray(retained.predictorColumnIds) ? retained.predictorColumnIds : [])
      .filter(id => allowed.has(id));
    context.multinomial = {...retained, autoContextFor:"multinomial-logistic-regression", outcomeColumnId:multinomialOutcome.id};
    if (predictorColumnIds.length) context.multinomial.predictorColumnIds = predictorColumnIds;
    else delete context.multinomial.predictorColumnIds;
    const selectedPredictors = predictorColumnIds.map(id => findColumn(profile,id)).filter(Boolean);
    const predictorMeasurementTypes = Object.fromEntries(selectedPredictors.map(column => [column.name,columnMeasurement(column)]));
    context.multinomial.predictorMeasurementTypes = predictorMeasurementTypes;
    const categoricalPredictors = selectedPredictors.filter(column => !["continuous","positive-continuous"].includes(columnMeasurement(column)));
    context.multinomial.hasCategoricalPredictors = categoricalPredictors.length > 0;
    if (!categoricalPredictors.length) {
      context.multinomial.predictorLevels = {};
      context.multinomial.predictorLevelsConfirmed = true;
      delete context.multinomial.predictorLevelsText;
      delete context.multinomial.predictorLevelOrderError;
    } else if (typeof context.multinomial.predictorLevelsText === "string" && context.multinomial.predictorLevelsText.trim()) {
      try {
        const parsed = parseMultinomialPredictorLevelsText(context.multinomial.predictorLevelsText);
        const selectedNames = new Set(categoricalPredictors.map(column => column.name));
        if (Object.keys(parsed).length !== selectedNames.size || Object.keys(parsed).some(name => !selectedNames.has(name)))
          throw new RangeError("Provide reference-first levels for every selected categorical predictor and no other columns.");
        for (const column of categoricalPredictors) {
          const observed = (column.observedLevels || []).map(String);
          const declared = parsed[column.name];
          if (!Array.isArray(declared) || declared.length !== observed.length || declared.some(level => !observed.includes(level)))
            throw new RangeError("The declared levels must include every observed category exactly once for " + column.name + ".");
        }
        context.multinomial.predictorLevels = parsed;
        context.multinomial.predictorLevelsConfirmed = true;
        delete context.multinomial.predictorLevelOrderError;
      } catch (error) {
        context.multinomial.predictorLevels = {};
        context.multinomial.predictorLevelsConfirmed = false;
        context.multinomial.predictorLevelOrderError = String(error?.message || error);
      }
    } else {
      delete context.multinomial.predictorLevels;
      context.multinomial.predictorLevelsConfirmed = false;
      delete context.multinomial.predictorLevelOrderError;
    }
    const outcomeLevels = (multinomialOutcome.observedLevels || []).map(String);
    if (context.multinomial.referenceLevel !== undefined && !outcomeLevels.includes(String(context.multinomial.referenceLevel))) {
      delete context.multinomial.referenceLevel;
      delete context.multinomial.referenceLevelConfirmed;
    } else if (context.multinomial.referenceLevel !== undefined) {
      context.multinomial.referenceLevel = String(context.multinomial.referenceLevel);
      context.multinomial.referenceLevelConfirmed = true;
    }
    const selectedColumns = [multinomialOutcome, ...selectedPredictors];
    const missingCount = column => {
      const reported = Number(column.nMissing);
      if (Number.isFinite(reported)) return Math.max(0,reported);
      const valid = Number(column.nValid), rows = Number(profile?.rowCount);
      return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0,rows-valid) : 0;
    };
    context.multinomial.hasMissingValues = selectedColumns.some(column => missingCount(column) > 0);
    if (!context.multinomial.hasMissingValues) context.multinomial.missingHandling = "no-missing-values";
    else if (context.multinomial.missingHandling === "no-missing-values") delete context.multinomial.missingHandling;
  } else if (context.multinomial?.autoContextFor === "multinomial-logistic-regression") {
    delete context.multinomial;
  }

  if (context.analysisPurpose === "test-hypothesis" && context.estimand?.kind === "equivalence-location-shift") {
    const outcome = findColumn(profile, context.primaryOutcome?.columnId);
    if (outcome) {
      const previous = context.wilcoxTost || {};
      const sameOutcome = previous.autoContextFor === "wilcox-tost-location-equivalence" && previous.outcomeColumnId === outcome.id;
      const retained = sameOutcome ? {...previous} : {};
      const design = context.design?.comparisonStructure;
      const currentGroupId = design === "two-independent-groups" ? context.design?.groupColumnId : undefined;
      if (retained.groupColumnId !== currentGroupId) delete retained.group1Level;
      const currentSecondId = design === "paired-two-conditions" ? retained.secondColumnId : undefined;
      if (retained.pairedColumnIdForConfirmations !== currentSecondId) {
        delete retained.pairingStructure; delete retained.pairingStructureConfirmed;
        delete retained.independentPairsConfirmed; delete retained.sameConstructConfirmed;
      }
      context.wilcoxTost = {...retained, autoContextFor:"wilcox-tost-location-equivalence", outcomeColumnId:outcome.id};
      if (currentSecondId) context.wilcoxTost.pairedColumnIdForConfirmations = currentSecondId;
      else delete context.wilcoxTost.pairedColumnIdForConfirmations;
      if (currentGroupId) context.wilcoxTost.groupColumnId = currentGroupId;
      else delete context.wilcoxTost.groupColumnId;
      const group = currentGroupId ? findColumn(profile, currentGroupId) : null;
      const second = design === "paired-two-conditions" ? findColumn(profile, context.wilcoxTost.secondColumnId) : null;
      const selected = [outcome, group, second].filter(Boolean);
      const missingCount = column => {
        const reported = Number(column.nMissing);
        if (Number.isFinite(reported)) return Math.max(0,reported);
        const valid = Number(column.nValid), rows = Number(profile?.rowCount);
        return Number.isFinite(valid) && Number.isFinite(rows) ? Math.max(0,rows-valid) : 0;
      };
      const hasMissingValues = selected.some(column => missingCount(column)>0);
      context.wilcoxTost.hasMissingValues = hasMissingValues;
      if (!hasMissingValues) context.wilcoxTost.missingHandling = "no-missing-values";
      else if (context.wilcoxTost.missingHandling === "no-missing-values") delete context.wilcoxTost.missingHandling;
    }
  } else if (context.wilcoxTost?.autoContextFor === "wilcox-tost-location-equivalence") {
    delete context.wilcoxTost;
  }

  const diagnosticIndexTest = findColumn(profile, context.roleBindings?.indexTestColumnId);
  const diagnosticReference = findColumn(profile, context.roleBindings?.referenceStandardColumnId);
  if (diagnosticIndexTest || diagnosticReference || context.diagnosticAccuracy) {
    context.diagnosticAccuracy ||= {};
    context.measurementContext ||= {};
    if (diagnosticIndexTest) {
      context.measurementContext.indexTestMeasurementType = columnMeasurement(diagnosticIndexTest);
      context.diagnosticAccuracy.indexTestMissingCount = Math.max(0,
        Number(diagnosticIndexTest.nMissing ?? (Number(profile?.rowCount || 0) - Number(diagnosticIndexTest.nValid || 0))) || 0);
      const levels = (diagnosticIndexTest.observedLevels || []).map(String);
      if (context.measurementContext.positiveIndexTestLevel !== "unsure" && !levels.includes(String(context.measurementContext.positiveIndexTestLevel)) ||
          columnMeasurement(diagnosticIndexTest) !== "binary") {
        delete context.measurementContext.positiveIndexTestLevel;
      }
    } else {
      delete context.measurementContext.indexTestMeasurementType;
      delete context.measurementContext.positiveIndexTestLevel;
      delete context.diagnosticAccuracy.indexTestMissingCount;
    }
    if (diagnosticReference) {
      context.measurementContext.referenceStandardMeasurementType = columnMeasurement(diagnosticReference);
      context.diagnosticAccuracy.referenceStandardMissingCount = Math.max(0,
        Number(diagnosticReference.nMissing ?? (Number(profile?.rowCount || 0) - Number(diagnosticReference.nValid || 0))) || 0);
      const levels = (diagnosticReference.observedLevels || []).map(String);
      if (context.measurementContext.positiveReferenceStandardLevel !== "unsure" && !levels.includes(String(context.measurementContext.positiveReferenceStandardLevel)) ||
          columnMeasurement(diagnosticReference) !== "binary") {
        delete context.measurementContext.positiveReferenceStandardLevel;
      }
    } else {
      delete context.measurementContext.referenceStandardMeasurementType;
      delete context.measurementContext.positiveReferenceStandardLevel;
      delete context.diagnosticAccuracy.referenceStandardMissingCount;
    }
    context.diagnosticAccuracy.columnsDistinct = Boolean(diagnosticIndexTest && diagnosticReference &&
      diagnosticIndexTest.id !== diagnosticReference.id);
    context.diagnosticAccuracy.hasMissingValues = Boolean(diagnosticIndexTest && diagnosticReference &&
      (context.diagnosticAccuracy.indexTestMissingCount > 0 ||
       context.diagnosticAccuracy.referenceStandardMissingCount > 0));
  }

  if (context.rocAnalysis) {
    const roc = context.rocAnalysis;
    const reference = findColumn(profile, roc.referenceStandardColumnId);
    const marker = findColumn(profile, roc.markerColumnId);
    if (!reference || columnMeasurement(reference) !== "binary") {
      delete roc.referenceStandardColumnId;
      delete roc.caseLevel;
    } else {
      const levels = (reference.observedLevels || []).map(String);
      if (roc.caseLevel !== "unsure" && !levels.includes(String(roc.caseLevel))) delete roc.caseLevel;
      roc.referenceMissingCount = Math.max(0, Number(reference.nMissing ?? (Number(profile?.rowCount || 0) - Number(reference.nValid || 0))) || 0);
    }
    if (!marker || marker.storageType !== "number" ||
        !["continuous", "positive-continuous"].includes(columnMeasurement(marker))) {
      delete roc.markerColumnId;
    } else {
      roc.markerMissingCount = Math.max(0, Number(marker.nMissing ?? (Number(profile?.rowCount || 0) - Number(marker.nValid || 0))) || 0);
    }
    roc.columnsDistinct = Boolean(reference && marker && reference.id !== marker.id);
    roc.missingRows = Math.max(roc.referenceMissingCount || 0, roc.markerMissingCount || 0);
    roc.hasMissingValues = Boolean(roc.missingRows > 0);
    if (!roc.hasMissingValues) roc.missingHandling = "no-missing-values";
    else if (roc.missingHandling === "no-missing-values") delete roc.missingHandling;
  }


  if (context.welchMeanComparison) {
    const comparison=context.welchMeanComparison;
    const outcome=findColumn(profile,comparison.outcomeColumnId),group=findColumn(profile,comparison.groupColumnId);
    if(!outcome||outcome.storageType!=="number"||!["continuous","positive-continuous"].includes(columnMeasurement(outcome)))delete comparison.outcomeColumnId;
    if(!group||columnMeasurement(group)!=="binary"||(group.observedLevels||[]).length!==2) {
      delete comparison.groupColumnId;delete comparison.group1Level;
    } else if(!(group.observedLevels||[]).map(String).includes(String(comparison.group1Level))) delete comparison.group1Level;
    comparison.outcomeMissingCount=Math.max(0,Number(outcome?.nMissing??(Number(profile?.rowCount||0)-Number(outcome?.nValid||0)))||0);
    comparison.groupMissingCount=Math.max(0,Number(group?.nMissing??(Number(profile?.rowCount||0)-Number(group?.nValid||0)))||0);
    comparison.hasMissingValues=Boolean(comparison.outcomeMissingCount>0||comparison.groupMissingCount>0);
    if(!comparison.hasMissingValues)comparison.missingHandling="no-missing-values";
    else if(comparison.missingHandling==="no-missing-values")delete comparison.missingHandling;
  }
  if (context.pairedMeanComparison) {
    const comparison = context.pairedMeanComparison;
    const first = findColumn(profile, context.primaryOutcome?.columnId);
    const second = findColumn(profile, comparison.secondColumnId);
    const validMeasurement = column => {
      const signals = column?.possibleIdentifierSignals || [];
      const explicitIdentifier = signals.includes("identifier-like-column-name") || signals.includes("repeated-identifier-values");
      return column && column.storageType === "number" &&
        ["continuous", "positive-continuous", "unknown"].includes(columnMeasurement(column)) && !explicitIdentifier;
    };
    if (!validMeasurement(first)) {
      if (context.primaryOutcome) {
        delete context.primaryOutcome.columnId;
        delete context.primaryOutcome.roleConfirmed;
        delete context.primaryOutcome.measurementType;
        delete context.primaryOutcome.measurementTypeConfirmed;
      }
      delete comparison.secondColumnId;
    } else if (second && (second.id === first.id || !validMeasurement(second))) {
      delete comparison.secondColumnId;
    }
    const selectedFirst = validMeasurement(first) ? first : null;
    const selectedSecond = findColumn(profile, comparison.secondColumnId);
    if (selectedFirst && selectedSecond && selectedFirst.id !== selectedSecond.id) {
      comparison.firstMissingCount = Math.max(0, Number(selectedFirst.nMissing ?? (Number(profile?.rowCount || 0) - Number(selectedFirst.nValid || 0))) || 0);
      comparison.secondMissingCount = Math.max(0, Number(selectedSecond.nMissing ?? (Number(profile?.rowCount || 0) - Number(selectedSecond.nValid || 0))) || 0);
      comparison.hasMissingValues = comparison.firstMissingCount > 0 || comparison.secondMissingCount > 0;
      if (!comparison.hasMissingValues) comparison.missingHandling = "no-missing-values";
      else if (comparison.missingHandling === "no-missing-values") delete comparison.missingHandling;
    } else {
      delete comparison.firstMissingCount;
      delete comparison.secondMissingCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  }

  if (context.analysisPurpose === "compare-paired-location-shifts") {
    const comparison = context.pairedWilcoxon || (context.pairedWilcoxon = {});
    comparison.autoContextFor = "paired-wilcoxon";
    const first = findColumn(profile, comparison.firstColumnId);
    const second = findColumn(profile, comparison.secondColumnId);
    const validMeasurement = column => {
      const signals = column?.possibleIdentifierSignals || [];
      return column && column.storageType === "number" &&
        ["continuous", "positive-continuous", "unknown"].includes(columnMeasurement(column)) &&
        !signals.includes("identifier-like-column-name") && !signals.includes("repeated-identifier-values");
    };
    if (!validMeasurement(first)) {
      delete comparison.firstColumnId;
      delete comparison.secondColumnId;
      delete comparison.measurementType;
    } else if (second && (second.id === first.id || !validMeasurement(second))) {
      delete comparison.secondColumnId;
    }
    const selectedFirst = validMeasurement(first) ? first : null;
    const selectedSecond = findColumn(profile, comparison.secondColumnId);
    if (selectedFirst && selectedSecond && selectedFirst.id !== selectedSecond.id) {
      comparison.firstMissingCount = Math.max(0, Number(selectedFirst.nMissing ?? (Number(profile?.rowCount || 0) - Number(selectedFirst.nValid || 0))) || 0);
      comparison.secondMissingCount = Math.max(0, Number(selectedSecond.nMissing ?? (Number(profile?.rowCount || 0) - Number(selectedSecond.nValid || 0))) || 0);
      comparison.hasMissingValues = comparison.firstMissingCount > 0 || comparison.secondMissingCount > 0;
      comparison.measurementType = ["continuous", "positive-continuous"].includes(columnMeasurement(selectedFirst))
        ? columnMeasurement(selectedFirst) : comparison.measurementType || "unknown";
      if (!comparison.hasMissingValues) comparison.missingHandling = "no-missing-values";
      else if (comparison.missingHandling === "no-missing-values") delete comparison.missingHandling;
    } else {
      delete comparison.firstMissingCount;
      delete comparison.secondMissingCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  } else if (context.pairedWilcoxon?.autoContextFor === "paired-wilcoxon") {
    delete context.pairedWilcoxon;
  }

  if (context.analysisPurpose === "test-hypothesis" &&
      context.estimand?.kind === "rank-based-comparison" &&
      context.design?.comparisonStructure === "multiple-independent-groups" &&
      context.design?.dependence === "independent-units" && context.rankAllPairs?.procedure === "dunn") {
    const comparison = context.dunnAllPairs || (context.dunnAllPairs = {});
    comparison.autoContextFor = "dunn-all-pairs";
    const outcome = findColumn(profile,context.primaryOutcome?.columnId);
    const group = findColumn(profile,context.design?.groupColumnId);
    if (outcome && group) {
      comparison.outcomeColumnId=outcome.id;
      comparison.groupColumnId=group.id;
      comparison.groupLevels=(group.observedLevels||[]).map(String);
      comparison.groupCount=comparison.groupLevels.length;
      comparison.measurementType=context.primaryOutcome?.measurementType;
      comparison.measurementTypeConfirmed=context.primaryOutcome?.measurementTypeConfirmed===true;
      comparison.orderedLevels=context.measurementContext?.orderedLevels;
      comparison.categoryOrderConfirmed=context.measurementContext?.categoryOrderConfirmed===true;
      comparison.outcomeMissingCount=Math.max(0,Number(outcome.nMissing??(Number(profile?.rowCount||0)-Number(outcome.nValid||0)))||0);
      comparison.groupMissingCount=Math.max(0,Number(group.nMissing??(Number(profile?.rowCount||0)-Number(group.nValid||0)))||0);
      comparison.hasMissingValues=comparison.outcomeMissingCount>0||comparison.groupMissingCount>0;
      if(!comparison.hasMissingValues)comparison.missingHandling="no-missing-values";
      else if(context.multiGroupComparison?.missingHandling)comparison.missingHandling=context.multiGroupComparison.missingHandling;
      else delete comparison.missingHandling;
    } else {
      delete comparison.groupLevels;
      delete comparison.groupCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  } else if (context.dunnAllPairs?.autoContextFor === "dunn-all-pairs") {
    delete context.dunnAllPairs;
  }

  if (context.analysisPurpose === "test-hypothesis" &&
      context.estimand?.kind === "rank-based-comparison" &&
      context.design?.comparisonStructure === "multiple-independent-groups" &&
      context.design?.dependence === "independent-units" && context.rankAllPairs?.procedure === "nemenyi") {
    const comparison = context.nemenyiAllPairs || (context.nemenyiAllPairs = {});
    comparison.autoContextFor = "nemenyi-all-pairs";
    const outcome = findColumn(profile,context.primaryOutcome?.columnId);
    const group = findColumn(profile,context.design?.groupColumnId);
    if (outcome && group) {
      comparison.outcomeColumnId=outcome.id;
      comparison.groupColumnId=group.id;
      comparison.groupLevels=(group.observedLevels||[]).map(String);
      comparison.groupCount=comparison.groupLevels.length;
      comparison.measurementType=context.primaryOutcome?.measurementType;
      comparison.measurementTypeConfirmed=context.primaryOutcome?.measurementTypeConfirmed===true;
      comparison.orderedLevels=context.measurementContext?.orderedLevels;
      comparison.categoryOrderConfirmed=context.measurementContext?.categoryOrderConfirmed===true;
      comparison.outcomeMissingCount=Math.max(0,Number(outcome.nMissing??(Number(profile?.rowCount||0)-Number(outcome.nValid||0)))||0);
      comparison.groupMissingCount=Math.max(0,Number(group.nMissing??(Number(profile?.rowCount||0)-Number(group.nValid||0)))||0);
      comparison.hasMissingValues=comparison.outcomeMissingCount>0||comparison.groupMissingCount>0;
      if(!comparison.hasMissingValues)comparison.missingHandling="no-missing-values";
      else if(context.multiGroupComparison?.missingHandling)comparison.missingHandling=context.multiGroupComparison.missingHandling;
      else delete comparison.missingHandling;
    } else {
      delete comparison.groupLevels;
      delete comparison.groupCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  } else if (context.nemenyiAllPairs?.autoContextFor === "nemenyi-all-pairs") {
    delete context.nemenyiAllPairs;
  }

  if (context.analysisPurpose === "test-hypothesis" &&
      context.estimand?.kind === "rank-based-comparison" &&
      context.design?.comparisonStructure === "multiple-independent-groups" &&
      context.design?.dependence === "independent-units" && context.rankAllPairs?.procedure === "conover") {
    const comparison = context.conoverAllPairs || (context.conoverAllPairs = {});
    comparison.autoContextFor = "conover-all-pairs";
    const outcome = findColumn(profile,context.primaryOutcome?.columnId);
    const group = findColumn(profile,context.design?.groupColumnId);
    if (outcome && group) {
      comparison.outcomeColumnId=outcome.id;
      comparison.groupColumnId=group.id;
      comparison.groupLevels=(group.observedLevels||[]).map(String);
      comparison.groupCount=comparison.groupLevels.length;
      comparison.measurementType=context.primaryOutcome?.measurementType;
      comparison.measurementTypeConfirmed=context.primaryOutcome?.measurementTypeConfirmed===true;
      comparison.orderedLevels=context.measurementContext?.orderedLevels;
      comparison.categoryOrderConfirmed=context.measurementContext?.categoryOrderConfirmed===true;
      comparison.outcomeMissingCount=Math.max(0,Number(outcome.nMissing??(Number(profile?.rowCount||0)-Number(outcome.nValid||0)))||0);
      comparison.groupMissingCount=Math.max(0,Number(group.nMissing??(Number(profile?.rowCount||0)-Number(group.nValid||0)))||0);
      comparison.hasMissingValues=comparison.outcomeMissingCount>0||comparison.groupMissingCount>0;
      if(!comparison.hasMissingValues)comparison.missingHandling="no-missing-values";
      else if(context.multiGroupComparison?.missingHandling)comparison.missingHandling=context.multiGroupComparison.missingHandling;
      else delete comparison.missingHandling;
    } else {
      delete comparison.groupLevels;
      delete comparison.groupCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  } else if (context.conoverAllPairs?.autoContextFor === "conover-all-pairs") {
    delete context.conoverAllPairs;
  }

  if (context.analysisPurpose === "test-hypothesis" &&
      context.estimand?.kind === "rank-based-comparison" &&
      context.design?.comparisonStructure === "multiple-independent-groups" &&
      context.design?.dependence === "independent-units" && context.rankAllPairs?.procedure === "dscf") {
    const comparison = context.dscfAllPairs || (context.dscfAllPairs = {});
    comparison.autoContextFor = "dscf-all-pairs";
    const outcome = findColumn(profile,context.primaryOutcome?.columnId);
    const group = findColumn(profile,context.design?.groupColumnId);
    if (outcome && group) {
      comparison.outcomeColumnId=outcome.id;
      comparison.groupColumnId=group.id;
      comparison.groupLevels=(group.observedLevels||[]).map(String);
      comparison.groupCount=comparison.groupLevels.length;
      comparison.measurementType=context.primaryOutcome?.measurementType;
      comparison.measurementTypeConfirmed=context.primaryOutcome?.measurementTypeConfirmed===true;
      comparison.orderedLevels=context.measurementContext?.orderedLevels;
      comparison.categoryOrderConfirmed=context.measurementContext?.categoryOrderConfirmed===true;
      comparison.outcomeMissingCount=Math.max(0,Number(outcome.nMissing??(Number(profile?.rowCount||0)-Number(outcome.nValid||0)))||0);
      comparison.groupMissingCount=Math.max(0,Number(group.nMissing??(Number(profile?.rowCount||0)-Number(group.nValid||0)))||0);
      comparison.hasMissingValues=comparison.outcomeMissingCount>0||comparison.groupMissingCount>0;
      if(!comparison.hasMissingValues)comparison.missingHandling="no-missing-values";
      else if(context.multiGroupComparison?.missingHandling)comparison.missingHandling=context.multiGroupComparison.missingHandling;
      else delete comparison.missingHandling;
    } else {
      delete comparison.groupLevels;
      delete comparison.groupCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  } else if (context.dscfAllPairs?.autoContextFor === "dscf-all-pairs") {
    delete context.dscfAllPairs;
  }

  if (context.analysisPurpose === "test-hypothesis" &&
      context.estimand?.kind === "rank-based-comparison" &&
      context.design?.comparisonStructure === "multiple-independent-groups" &&
      context.design?.dependence === "independent-units" && context.rankAllPairs?.procedure === "conover") {
    const comparison = context.conoverAllPairs || (context.conoverAllPairs = {});
    comparison.autoContextFor = "conover-all-pairs";
    const outcome = findColumn(profile,context.primaryOutcome?.columnId);
    const group = findColumn(profile,context.design?.groupColumnId);
    if (outcome && group) {
      comparison.outcomeColumnId=outcome.id;
      comparison.groupColumnId=group.id;
      comparison.groupLevels=(group.observedLevels||[]).map(String);
      comparison.groupCount=comparison.groupLevels.length;
      comparison.measurementType=context.primaryOutcome?.measurementType;
      comparison.measurementTypeConfirmed=context.primaryOutcome?.measurementTypeConfirmed===true;
      comparison.orderedLevels=context.measurementContext?.orderedLevels;
      comparison.categoryOrderConfirmed=context.measurementContext?.categoryOrderConfirmed===true;
      comparison.outcomeMissingCount=Math.max(0,Number(outcome.nMissing??(Number(profile?.rowCount||0)-Number(outcome.nValid||0)))||0);
      comparison.groupMissingCount=Math.max(0,Number(group.nMissing??(Number(profile?.rowCount||0)-Number(group.nValid||0)))||0);
      comparison.hasMissingValues=comparison.outcomeMissingCount>0||comparison.groupMissingCount>0;
      if(!comparison.hasMissingValues)comparison.missingHandling="no-missing-values";
      else if(context.multiGroupComparison?.missingHandling)comparison.missingHandling=context.multiGroupComparison.missingHandling;
      else delete comparison.missingHandling;
    } else {
      delete comparison.groupLevels;
      delete comparison.groupCount;
      delete comparison.hasMissingValues;
      delete comparison.missingHandling;
    }
  } else if (context.conoverAllPairs?.autoContextFor === "conover-all-pairs") {
    delete context.conoverAllPairs;
  }

  if (context.rocComparison) {
    const comparison = context.rocComparison;
    const reference = findColumn(profile, comparison.referenceStandardColumnId);
    const marker1 = findColumn(profile, comparison.marker1ColumnId);
    const marker2 = findColumn(profile, comparison.marker2ColumnId);
    if (!reference || columnMeasurement(reference) !== "binary") {
      delete comparison.referenceStandardColumnId;
      delete comparison.caseLevel;
    } else {
      const levels = (reference.observedLevels || []).map(String);
      if (comparison.caseLevel !== "unsure" && !levels.includes(String(comparison.caseLevel))) delete comparison.caseLevel;
      comparison.referenceMissingCount = Math.max(0, Number(reference.nMissing ?? (Number(profile?.rowCount || 0) - Number(reference.nValid || 0))) || 0);
    }
    for (const [key, marker] of [["marker1ColumnId", marker1], ["marker2ColumnId", marker2]]) {
      if (!marker || marker.storageType !== "number" || !["continuous", "positive-continuous"].includes(columnMeasurement(marker))) delete comparison[key];
    }
    const cohort = findColumn(profile, comparison.cohortColumnId);
    if (!cohort || !["binary", "nominal"].includes(columnMeasurement(cohort)) || (cohort.observedLevels || []).length !== 2) {
      delete comparison.cohortColumnId;
      delete comparison.cohort1Level;
      delete comparison.cohort2Level;
    } else {
      const cohortLevels = (cohort.observedLevels || []).map(String);
      if (!cohortLevels.includes(String(comparison.cohort1Level))) delete comparison.cohort1Level;
      if (!cohortLevels.includes(String(comparison.cohort2Level))) delete comparison.cohort2Level;
      if (String(comparison.cohort1Level) === String(comparison.cohort2Level)) delete comparison.cohort2Level;
    }
    comparison.columnsDistinct = Boolean(reference && marker1 && marker2 && new Set([reference.id, marker1.id, marker2.id]).size === 3);
    comparison.marker1MissingCount = Math.max(0, Number(marker1?.nMissing ?? (Number(profile?.rowCount || 0) - Number(marker1?.nValid || 0))) || 0);
    comparison.marker2MissingCount = Math.max(0, Number(marker2?.nMissing ?? (Number(profile?.rowCount || 0) - Number(marker2?.nValid || 0))) || 0);
    comparison.missingRows = Math.max(comparison.referenceMissingCount || 0, comparison.marker1MissingCount || 0, comparison.marker2MissingCount || 0);
    comparison.hasMissingValues = Boolean(comparison.missingRows > 0);
    if (!comparison.hasMissingValues) comparison.missingHandling = "no-missing-values";
    else if (comparison.missingHandling === "no-missing-values") delete comparison.missingHandling;
  }
  if (context.agreement?.raterAColumnId) {
    const raterA = findColumn(profile, context.agreement.raterAColumnId);
    const raterB = findColumn(profile, context.agreement.raterBColumnId);
    if (raterA && raterB) {
      const levelsA = (raterA.observedLevels || []).map(String);
      const levelsB = (raterB.observedLevels || []).map(String);
      context.agreement.categoryLevelsMatch = levelsA.length >= 2 && levelsA.length === levelsB.length &&
        levelsA.every(level => levelsB.includes(level)) && levelsB.every(level => levelsA.includes(level));
    }
  }
  if (context.analysisPurpose === "association" && context.association) {
    const selectedA = findColumn(profile, context.association.variableAColumnId);
    const selectedB = findColumn(profile, context.association.variableBColumnId);
    const isCategoricalAssociationColumn = column =>
      isUsableColumn(column) && ["nominal", "binary"].includes(columnMeasurement(column));
    if (!isCategoricalAssociationColumn(selectedA)) {
      context.association = {};
    } else if (!isCategoricalAssociationColumn(selectedB) || selectedA.id === selectedB.id) {
      // A stale, invalid, or duplicate second variable invalidates every downstream
      // design/estimand choice. Keep only the still-valid first selection.
      context.association = { variableAColumnId: selectedA.id };
    }
  }
  const associationA = findColumn(profile, context.association?.variableAColumnId);
  const associationB = findColumn(profile, context.association?.variableBColumnId);
  if (associationA && associationB && associationA.id !== associationB.id) {
    context.association.categoryCountA = associationA.nUnique;
    context.association.categoryCountB = associationB.nUnique;
    context.association.variableMeasurementA = columnMeasurement(associationA);
    context.association.variableMeasurementB = columnMeasurement(associationB);
    const levelsA = (associationA.observedLevels || []).map(String);
    const levelsB = (associationB.observedLevels || []).map(String);
    context.association.pairedCategoryLevelsMatch = levelsA.length >= 2 && levelsA.length === levelsB.length &&
      levelsA.every(level => levelsB.includes(level)) && levelsB.every(level => levelsA.includes(level));
    const selectedAssociationIds = new Set([associationA.id, associationB.id]);
    if (selectedAssociationIds.has(context.association.groupColumnId)) {
      context.association.outcomeColumnId = associationA.id === context.association.groupColumnId ? associationB.id : associationA.id;
    } else {
      delete context.association.outcomeColumnId;
    }
    if (selectedAssociationIds.has(context.association.baselineColumnId)) {
      context.association.followUpColumnId = associationA.id === context.association.baselineColumnId ? associationB.id : associationA.id;
    } else {
      delete context.association.followUpColumnId;
    }
  } else if (context.association) {
    delete context.association.categoryCountA;
    delete context.association.categoryCountB;
    delete context.association.variableMeasurementA;
    delete context.association.variableMeasurementB;
    delete context.association.pairedCategoryLevelsMatch;
    delete context.association.outcomeColumnId;
    delete context.association.followUpColumnId;
  }
  const correlationA = findColumn(profile, context.correlation?.variableAColumnId);
  const correlationB = findColumn(profile, context.correlation?.variableBColumnId);
  if (correlationA && correlationB && correlationA.id !== correlationB.id) {
    if (context.correlation.measurementAConfirmed !== true) delete context.correlation.measurementA;
    if (context.correlation.measurementBConfirmed !== true) delete context.correlation.measurementB;
    const isConfirmedOrder = (column, orderedLevels) => {
      const observed = (column?.observedLevels || []).map(String);
      const entered = Array.isArray(orderedLevels) ? orderedLevels.map(String) : [];
      return observed.length > 1 && entered.length === observed.length &&
        new Set(entered).size === entered.length &&
        entered.every(level => observed.includes(level));
    };
    context.correlation.ordinalOrderAConfirmed = context.correlation.measurementA === "ordinal"
      ? isConfirmedOrder(correlationA, context.correlation.orderedLevelsA) : true;
    context.correlation.ordinalOrderBConfirmed = context.correlation.measurementB === "ordinal"
      ? isConfirmedOrder(correlationB, context.correlation.orderedLevelsB) : true;
  } else if (context.correlation) {
    delete context.correlation.measurementA;
    delete context.correlation.measurementB;
    delete context.correlation.measurementAConfirmed;
    delete context.correlation.measurementBConfirmed;
    delete context.correlation.ordinalOrderAConfirmed;
    delete context.correlation.ordinalOrderBConfirmed;
  }
  if (context.fleiss) {
    const ids = Array.isArray(context.fleiss.raterColumnIds) ? context.fleiss.raterColumnIds : [];
    const selected = ids.map(id => findColumn(profile, id)).filter(Boolean);
    context.fleiss.raterCount = selected.length;
    context.fleiss.subjectCount = Number(profile?.rowCount || 0);
    if (selected.length) {
      const firstLevels = (selected[0].observedLevels || []).map(String);
      const firstSet = new Set(firstLevels);
      context.fleiss.categoryCount = firstLevels.length;
      context.fleiss.categoryLevels = firstLevels;
      context.fleiss.categorySetsMatch = selected.every(column => {
        const levels = (column.observedLevels || []).map(String);
        return levels.length === firstLevels.length && levels.every(level => firstSet.has(level));
      });
      context.fleiss.hasMissingRatings = selected.some(column =>
        !Number.isFinite(column.nValid) || column.nValid < Number(profile?.rowCount || 0)
      );
      context.fleiss.missingRatingCount = selected.reduce((total, column) =>
        total + Math.max(0, Number(profile?.rowCount || 0) - (Number(column.nValid) || 0)), 0
      );
    } else {
      delete context.fleiss.categoryCount;
      delete context.fleiss.categoryLevels;
      delete context.fleiss.categorySetsMatch;
      delete context.fleiss.hasMissingRatings;
      delete context.fleiss.missingRatingCount;
    }
  }
  if (context.independentProportions) {
    const groupColumn = findColumn(profile, context.independentProportions.groupColumnId);
    const outcomeColumn = findColumn(profile, context.independentProportions.outcomeColumnId);
    if (groupColumn) {
      context.independentProportions.groupLevels = (groupColumn.observedLevels || []).map(String);
      context.independentProportions.groupCount = context.independentProportions.groupLevels.length;
      if (!context.independentProportions.groupLevels.includes(String(context.independentProportions.referenceGroupLevel))) {
        delete context.independentProportions.referenceGroupLevel;
      }
    } else {
      delete context.independentProportions.groupLevels;
      delete context.independentProportions.groupCount;
      delete context.independentProportions.referenceGroupLevel;
    }
    if (outcomeColumn) {
      context.independentProportions.outcomeLevels = (outcomeColumn.observedLevels || []).map(String);
      context.independentProportions.outcomeLevelCount = context.independentProportions.outcomeLevels.length;
      if (!context.independentProportions.outcomeLevels.includes(String(context.independentProportions.eventLevel))) {
        delete context.independentProportions.eventLevel;
      }
    } else {
      delete context.independentProportions.outcomeLevels;
      delete context.independentProportions.outcomeLevelCount;
      delete context.independentProportions.eventLevel;
    }
  }
  const unitId = findColumn(profile, context.design?.unitIdColumnId);
  if (["paired", "repeated-within-unit"].includes(context.design?.dependence) &&
      (!unitId || !outcome || outcome.nValid !== profile.rowCount || unitId.nValid !== profile.rowCount ||
       (group && group.nValid !== profile.rowCount))) {
    delete context.design.sampleSize;
  }
  if (unitId) {
    context.design.unitIdColumnIds = [unitId.id];
    context.roleBindings ||= {};
    context.roleBindings.unitIdColumnIds = [unitId.id];
    const uniqueUnits = unitId.nUnique;
    const complete = outcome && outcome.nValid === profile.rowCount && unitId.nValid === profile.rowCount &&
      (!group || group.nValid === profile.rowCount);
    if (["paired", "repeated-within-unit"].includes(context.design.dependence) && complete &&
        Number.isInteger(uniqueUnits) && uniqueUnits > 0) {
      context.design.sampleSize = uniqueUnits;
    }
  }
  if (context.design?.comparisonStructure === "one-sample-vs-reference") {
    context.design.numberOfGroups = 1;
    if (context.design.sampleSize === undefined) context.design.sampleSize = outcome?.nValid;
    if (outcome && context.estimand?.kind === "mean-difference" && context.primaryOutcome?.measurementType === "continuous") {
      const previous = context.oneSampleMean || {};
      const selectionChanged = previous.outcomeColumnId && previous.outcomeColumnId !== outcome.id;
      const missingCount = Number.isFinite(Number(outcome.nMissing))
        ? Math.max(0, Number(outcome.nMissing))
        : Math.max(0, Number(profile?.rowCount ?? 0) - Number(outcome.nValid ?? 0));
      context.oneSampleMean = {
        ...(selectionChanged ? {} : previous),
        outcomeColumnId: outcome.id,
        missingCount,
        hasMissingValues: missingCount > 0
      };
      if (missingCount === 0) context.oneSampleMean.missingHandling = "no-missing-values";
      else if (context.oneSampleMean.missingHandling === "no-missing-values") delete context.oneSampleMean.missingHandling;
    }
    if (outcome && context.estimand?.kind === "signed-rank-location-shift" &&
        ["continuous","positive-continuous"].includes(context.primaryOutcome?.measurementType) && context.primaryOutcome?.measurementTypeConfirmed === true) {
      const previous = context.oneSampleRank || {};
      const selectionChanged = previous.outcomeColumnId && previous.outcomeColumnId !== outcome.id;
      const missingCount = Number.isFinite(Number(outcome.nMissing))
        ? Math.max(0, Number(outcome.nMissing))
        : Math.max(0, Number(profile?.rowCount ?? 0) - Number(outcome.nValid ?? 0));
      context.oneSampleRank = {
        ...(selectionChanged ? {} : previous),
        outcomeColumnId: outcome.id,
        missingCount,
        hasMissingValues: missingCount > 0
      };
      if (missingCount === 0) context.oneSampleRank.missingHandling = "no-missing-values";
      else if (context.oneSampleRank.missingHandling === "no-missing-values") delete context.oneSampleRank.missingHandling;
    }
    if (outcome && context.estimand?.kind === "proportion-difference" &&
        context.primaryOutcome?.measurementType === "binary" && context.primaryOutcome?.measurementTypeConfirmed === true) {
      const previous = context.oneSampleProportion || {};
      const selectionChanged = previous.outcomeColumnId && previous.outcomeColumnId !== outcome.id;
      const missingCount = Number.isFinite(Number(outcome.nMissing))
        ? Math.max(0, Number(outcome.nMissing))
        : Math.max(0, Number(profile?.rowCount ?? 0) - Number(outcome.nValid ?? 0));
      context.oneSampleProportion = {
        ...(selectionChanged ? {} : previous),
        outcomeColumnId: outcome.id,
        missingCount,
        hasMissingValues: missingCount > 0
      };
      if (missingCount === 0) context.oneSampleProportion.missingHandling = "no-missing-values";
      else if (context.oneSampleProportion.missingHandling === "no-missing-values") delete context.oneSampleProportion.missingHandling;
      const p0 = Number(context.estimand.referenceValue);
      const n = Number(context.design?.sampleSize);
      if (Number.isFinite(p0) && p0 > 0 && p0 < 1 && Number.isFinite(n) && n > 0) {
        context.primaryOutcome.expectedSuccessesAtReference = n * p0;
        context.primaryOutcome.expectedFailuresAtReference = n * (1 - p0);
      } else {
        delete context.primaryOutcome.expectedSuccessesAtReference;
        delete context.primaryOutcome.expectedFailuresAtReference;
      }
    } else {
      delete context.oneSampleProportion;
    }
  }
  if (context.scaleReliability) {
    const itemIds = context.scaleReliability.itemColumnIds;
    if (Array.isArray(itemIds)) {
      const selectedItems = itemIds.map(id => findColumn(profile, id));
      context.scaleReliability.itemCount = itemIds.length;
      context.scaleReliability.subjectCount = profile?.rowCount ?? 0;
      context.scaleReliability.selectedItemsAvailable =
        selectedItems.length === itemIds.length && selectedItems.every(Boolean);
      context.scaleReliability.numericItems =
        selectedItems.length > 0 && selectedItems.every(column => column?.storageType === "number");
      context.scaleReliability.completeData =
        selectedItems.length > 0 &&
        context.scaleReliability.selectedItemsAvailable &&
        selectedItems.every(column => column.nValid === profile.rowCount && (column.nMissing ?? 0) === 0);
      context.scaleReliability.hasMissingItems = !context.scaleReliability.completeData;
    } else if (itemIds === "unsure") {
      context.scaleReliability.itemCount = 0;
      context.scaleReliability.subjectCount = profile?.rowCount ?? 0;
      context.scaleReliability.selectedItemsAvailable = false;
      context.scaleReliability.numericItems = false;
      context.scaleReliability.completeData = false;
      context.scaleReliability.hasMissingItems = false;
    }
  }
  if (context.methodComparison) {
    const comparison = context.methodComparison;
    const first = findColumn(profile, comparison.firstColumnId);
    const second = findColumn(profile, comparison.secondColumnId);
    const subject = findColumn(profile, comparison.subjectIdColumnId);
    const ySubject = comparison.ySubjectColumnId === "same-as-x"
      ? subject
      : findColumn(profile, comparison.ySubjectColumnId);
    comparison.measurementColumnsAvailable = Boolean(first && second && first.id !== second.id);
    comparison.numericMeasurements = Boolean(first && second &&
      first.storageType === "number" && second.storageType === "number");
    comparison.subjectIdAvailable = Boolean(subject &&
      ["number", "string"].includes(subject.storageType));
    comparison.ySubjectIdAvailable = comparison.ySubjectColumnId === "same-as-x"
      ? comparison.subjectIdAvailable
      : Boolean(ySubject && ["number", "string"].includes(ySubject.storageType));
    comparison.subjectIdStorageType = subject?.storageType ?? null;
    comparison.ySubjectIdStorageType = ySubject?.storageType ?? null;
  }
  if (context.iccReliability) {
    const ratingIds = context.iccReliability.ratingColumnIds;
    if (Array.isArray(ratingIds)) {
      const selectedRatings = ratingIds.map(id => findColumn(profile, id));
      context.iccReliability.raterCount = ratingIds.length;
      context.iccReliability.subjectCount = profile?.rowCount ?? 0;
      context.iccReliability.selectedColumnsAvailable =
        selectedRatings.length === ratingIds.length && selectedRatings.every(Boolean);
      context.iccReliability.numericRatings =
        selectedRatings.length > 0 && selectedRatings.every(column => column?.storageType === "number");
      context.iccReliability.completeData =
        selectedRatings.length > 0 &&
        context.iccReliability.selectedColumnsAvailable &&
        selectedRatings.every(column => column.nValid === profile.rowCount && (column.nMissing ?? 0) === 0);
      context.iccReliability.hasMissingRatings = !context.iccReliability.completeData;
    } else if (ratingIds === "unsure") {
      context.iccReliability.raterCount = 0;
      context.iccReliability.subjectCount = profile?.rowCount ?? 0;
      context.iccReliability.selectedColumnsAvailable = false;
      context.iccReliability.numericRatings = false;
      context.iccReliability.completeData = false;
      context.iccReliability.hasMissingRatings = false;
    }
  }
  return context;
}

export function applyQuestionAnswer(studyContext, question, answer, profile, answeredQuestionIds = []) {
  const context = clone(studyContext || createInitialStudyContext());
  const previousAnswer = question.studyContextPath ? getPath(context, question.studyContextPath) : undefined;
  const diagnosticQuestionsToReset = new Set();
  const associationQuestionsToReset = new Set();
  let markQuestionAnswered = true;
  if (question.answerType === "composite") {
    for (const field of question.fields || []) {
      if (answer && Object.prototype.hasOwnProperty.call(answer, field.id) && answer[field.id] !== undefined) {
        setPath(context, field.studyContextPath, answer[field.id]);
      }
    }
  } else if (answer !== undefined && answer !== null) {
    setPath(context, question.studyContextPath, answer);
  }

  if (previousAnswer !== answer) {
    const resetDiagnosticFields = fields => {
      context.diagnosticAccuracy = context.diagnosticAccuracy || {};
      for (const field of fields) delete context.diagnosticAccuracy[field];
    };
    const resetQuestionIds = ids => ids.forEach(id => diagnosticQuestionsToReset.add(id));
    const resetAssociationQuestions = ids => ids.forEach(id => associationQuestionsToReset.add(id));
    const clearAssociationFields = fields => {
      context.association ||= {};
      for (const field of fields) delete context.association[field];
    };
    const associationDownstreamQuestions = [
      "association-dependence-confirmation", "association-inference-framework",
      "association-paired-records-confirmation", "association-boschloo-variable-roles",
      "association-boschloo-event-level", "association-boschloo-reference-group",
      "association-boschloo-alternative", "association-mcnemar-category-alignment",
      "association-mcnemar-baseline-variable", "association-mcnemar-positive-level",
      "association-paired-multicategory-alignment", "association-paired-multicategory-target"
    ];
    if (question.id === "association-first-variable") {
      const selected = findColumn(profile, answer);
      if (isUsableColumn(selected) && ["nominal", "binary"].includes(columnMeasurement(selected))) {
        context.association = { variableAColumnId: selected.id };
        resetAssociationQuestions(["association-second-variable", ...associationDownstreamQuestions]);
      } else {
        context.association = {};
        resetAssociationQuestions(["association-first-variable", "association-second-variable", ...associationDownstreamQuestions]);
        markQuestionAnswered = false;
      }
    } else if (question.id === "association-second-variable") {
      const first = findColumn(profile, context.association?.variableAColumnId);
      const second = findColumn(profile, answer);
      if (isUsableColumn(first) && isUsableColumn(second) && first.id !== second.id &&
          ["nominal", "binary"].includes(columnMeasurement(first)) &&
          ["nominal", "binary"].includes(columnMeasurement(second))) {
        context.association = { variableAColumnId: first.id, variableBColumnId: second.id };
        resetAssociationQuestions(associationDownstreamQuestions);
      } else {
        context.association = isUsableColumn(first) && ["nominal", "binary"].includes(columnMeasurement(first))
          ? { variableAColumnId: first.id } : {};
        resetAssociationQuestions(["association-second-variable", ...associationDownstreamQuestions]);
        markQuestionAnswered = false;
      }
    } else if (question.id === "association-dependence-confirmation") {
      clearAssociationFields([
        "inferenceFramework", "groupColumnId", "outcomeColumnId", "eventLevel",
        "referenceGroupLevel", "alternative", "pairedRecordsConfirmed",
        "pairedCategoriesAligned", "baselineColumnId", "followUpColumnId",
        "positiveLevel", "pairedMultiCategoryTarget"
      ]);
      resetAssociationQuestions(associationDownstreamQuestions);
    } else if (question.id === "association-inference-framework") {
      clearAssociationFields(["groupColumnId", "outcomeColumnId", "eventLevel", "referenceGroupLevel", "alternative"]);
      resetAssociationQuestions([
        "association-boschloo-variable-roles", "association-boschloo-event-level",
        "association-boschloo-reference-group", "association-boschloo-alternative"
      ]);
    } else if (question.id === "association-paired-records-confirmation") {
      clearAssociationFields([
        "pairedCategoriesAligned", "baselineColumnId", "followUpColumnId",
        "positiveLevel", "pairedMultiCategoryTarget"
      ]);
      resetAssociationQuestions([
        "association-mcnemar-category-alignment", "association-mcnemar-baseline-variable",
        "association-mcnemar-positive-level", "association-paired-multicategory-alignment",
        "association-paired-multicategory-target"
      ]);
    } else if (question.id === "association-mcnemar-category-alignment") {
      clearAssociationFields(["baselineColumnId", "followUpColumnId", "positiveLevel", "pairedMultiCategoryTarget"]);
      resetAssociationQuestions([
        "association-mcnemar-baseline-variable", "association-mcnemar-positive-level",
        "association-paired-multicategory-alignment", "association-paired-multicategory-target"
      ]);
    } else if (question.id === "association-mcnemar-baseline-variable") {
      clearAssociationFields(["positiveLevel"]);
      resetAssociationQuestions(["association-mcnemar-positive-level"]);
    } else if (question.id === "association-paired-multicategory-alignment") {
      clearAssociationFields(["baselineColumnId", "followUpColumnId", "pairedMultiCategoryTarget"]);
      resetAssociationQuestions([
        "association-mcnemar-baseline-variable", "association-paired-multicategory-target"
      ]);
    } else if (question.id === "association-boschloo-variable-roles") {
      clearAssociationFields(["eventLevel", "referenceGroupLevel", "alternative"]);
      resetAssociationQuestions([
        "association-boschloo-event-level", "association-boschloo-reference-group",
        "association-boschloo-alternative"
      ]);
    } else if (question.id === "association-boschloo-event-level") {
      clearAssociationFields(["referenceGroupLevel", "alternative"]);
      resetAssociationQuestions(["association-boschloo-reference-group", "association-boschloo-alternative"]);
    } else if (question.id === "association-boschloo-reference-group") {
      clearAssociationFields(["alternative"]);
      resetAssociationQuestions(["association-boschloo-alternative"]);
    }
    const designFields = [
      "independentSubjectsConfirmed", "referenceStandardVerification", "samplingFramework",
      "targetPrevalence", "missingHandling", "intervalMethod", "confLevel"
    ];
    const designQuestionIds = [
      "diagnostic-independent-subjects-confirmation", "diagnostic-reference-standard-verification",
      "diagnostic-sampling-framework", "diagnostic-target-prevalence",
      "diagnostic-missing-pair-handling", "diagnostic-interval-method", "diagnostic-confidence-level"
    ];
    if (question.id === "diagnostic-index-test-column") {
      context.roleBindings = context.roleBindings || {};
      context.measurementContext = context.measurementContext || {};
      delete context.roleBindings.referenceStandardColumnId;
      delete context.measurementContext.positiveIndexTestLevel;
      delete context.measurementContext.positiveReferenceStandardLevel;
      delete context.measurementContext.referenceStandardDescription;
      context.diagnosticAccuracy = {};
      resetQuestionIds([
        "diagnostic-reference-standard-column", "diagnostic-reference-standard-definition",
        "diagnostic-index-positive-level", "diagnostic-reference-positive-level", ...designQuestionIds
      ]);
    } else if (question.id === "diagnostic-reference-standard-column") {
      context.measurementContext = context.measurementContext || {};
      delete context.measurementContext.positiveReferenceStandardLevel;
      delete context.measurementContext.referenceStandardDescription;
      context.diagnosticAccuracy = {};
      resetQuestionIds([
        "diagnostic-reference-standard-definition", "diagnostic-reference-positive-level", ...designQuestionIds
      ]);
    } else if (question.id === "diagnostic-reference-standard-definition") {
      context.measurementContext = context.measurementContext || {};
      delete context.measurementContext.positiveIndexTestLevel;
      delete context.measurementContext.positiveReferenceStandardLevel;
      resetDiagnosticFields(designFields);
      resetQuestionIds(["diagnostic-index-positive-level", "diagnostic-reference-positive-level", ...designQuestionIds]);
    } else if (question.id === "diagnostic-index-positive-level") {
      resetDiagnosticFields(designFields);
      resetQuestionIds(designQuestionIds);
    } else if (question.id === "diagnostic-reference-positive-level") {
      resetDiagnosticFields(designFields);
      resetQuestionIds(designQuestionIds);
    } else if (question.id === "diagnostic-independent-subjects-confirmation") {
      resetDiagnosticFields(designFields.slice(1));
      resetQuestionIds(designQuestionIds.slice(1));
    } else if (question.id === "diagnostic-reference-standard-verification") {
      resetDiagnosticFields(designFields.slice(2));
      resetQuestionIds(designQuestionIds.slice(2));
    } else if (question.id === "diagnostic-sampling-framework") {
      resetDiagnosticFields(["targetPrevalence"]);
      resetQuestionIds(["diagnostic-target-prevalence"]);
    } else if (question.id === "diagnostic-missing-pair-handling") {
      resetDiagnosticFields(["intervalMethod", "confLevel"]);
      resetQuestionIds(["diagnostic-interval-method", "diagnostic-confidence-level"]);
    } else if (question.id === "diagnostic-interval-method") {
      resetDiagnosticFields(["confLevel"]);
      resetQuestionIds(["diagnostic-confidence-level"]);
    }
  }
  if (question.id === "ordinal-category-order-confirmation") {
    context.measurementContext = context.measurementContext || {};
    const column = findColumn(profile, context.primaryOutcome?.columnId);
    const observed = column?.observedLevels || [];
    const entered = typeof answer?.orderedLevelsText === "string"
      ? answer.orderedLevelsText.split(">").map(level => level.trim())
      : [];
    const observedByText = new Map(observed.map(level => [String(level), level]));
    const orderIsValid = answer?.categoryOrderConfirmed === true &&
      observed.length > 1 &&
      entered.length === observed.length &&
      new Set(entered).size === entered.length &&
      entered.every(level => observedByText.has(level));
    context.measurementContext.categoryOrderConfirmed = orderIsValid;
    if (orderIsValid) {
      context.measurementContext.orderedLevels = entered.map(level => observedByText.get(level));
      context.measurementContext.categoryOrderValidationStatus = "confirmed";
    } else {
      delete context.measurementContext.orderedLevels;
      context.measurementContext.categoryOrderValidationStatus =
        answer?.categoryOrderConfirmed === true ? "does-not-match-observed-levels" : "not-confirmed";
    }
  }
  if (question.id === "correlation-variable-a-measurement-confirmation" ||
      question.id === "correlation-variable-b-measurement-confirmation") {
    context.correlation = context.correlation || {};
    const variable = question.id === "correlation-variable-b-measurement-confirmation" ? "B" : "A";
    context.correlation[`measurement${variable}Confirmed`] = ["continuous", "ordinal", "nominal", "unsure"].includes(answer);
  }
  if (question.id === "correlation-ordinal-order-a-confirmation" ||
      question.id === "correlation-ordinal-order-b-confirmation") {
    context.correlation = context.correlation || {};
    const variable = question.id === "correlation-ordinal-order-b-confirmation" ? "B" : "A";
    const columnId = variable === "B"
      ? context.correlation.variableBColumnId : context.correlation.variableAColumnId;
    const column = findColumn(profile, columnId);
    const observed = column?.observedLevels || [];
    const entered = typeof answer?.orderedLevelsText === "string"
      ? answer.orderedLevelsText.split(">").map(level => level.trim())
      : [];
    const observedByText = new Map(observed.map(level => [String(level), level]));
    const orderIsValid = answer?.categoryOrderConfirmed === true &&
      observed.length > 1 &&
      entered.length === observed.length &&
      new Set(entered).size === entered.length &&
      entered.every(level => observedByText.has(level));
    const suffix = variable;
    context.correlation[`ordinalOrder${suffix}Confirmed`] = orderIsValid;
    if (orderIsValid) {
      context.correlation[`orderedLevels${suffix}`] = entered.map(level => observedByText.get(level));
    } else {
      delete context.correlation[`orderedLevels${suffix}`];
    }
  }
  if (question.id === "agreement-ordinal-order-confirmation") {
    context.agreement = context.agreement || {};
    const rater = findColumn(profile, context.agreement.raterAColumnId);
    const observed = rater?.observedLevels || [];
    const entered = typeof answer?.orderedLevelsText === "string"
      ? answer.orderedLevelsText.split(">").map(level => level.trim())
      : [];
    const observedByText = new Map(observed.map(level => [String(level), level]));
    const orderIsValid = answer?.categoryOrderConfirmed === true &&
      observed.length > 1 &&
      entered.length === observed.length &&
      new Set(entered).size === entered.length &&
      entered.every(level => observedByText.has(level));
    context.agreement.categoryOrderConfirmed = orderIsValid;
    if (orderIsValid) {
      context.agreement.orderedLevels = entered;
      context.agreement.categoryOrderValidationStatus = "confirmed";
    } else {
      delete context.agreement.orderedLevels;
      context.agreement.categoryOrderValidationStatus =
        answer?.categoryOrderConfirmed === true ? "does-not-match-observed-levels" : "not-confirmed";
    }
  }
  if (question.id === "agreement-scale-type" && answer === "nominal") {
    context.agreement = context.agreement || {};
    context.agreement.weight = "unweighted";
  }



  const multiGroupResetIds = [];
  const oneSampleMeanResetIds = [];
  const oneSampleMeanQuestions = ["one-sample-t-alternative", "one-sample-t-missing-policy", "one-sample-t-confidence-level"];
  const oneSampleRankResetIds = [];
  const oneSampleRankQuestions = ["one-sample-signed-rank-symmetry","one-sample-signed-rank-missing-policy","one-sample-signed-rank-alternative","one-sample-signed-rank-confidence-level"];
  const symmetryResetIds = [];
  const resetSymmetryAssumption = () => {
    if (context.measurementContext) delete context.measurementContext.symmetryAssumptionConfirmed;
    symmetryResetIds.push("one-sample-signed-rank-symmetry");
  };
  const resetOneSampleRank = () => {
    delete context.oneSampleRank;
    resetSymmetryAssumption();
    oneSampleRankResetIds.push(...oneSampleRankQuestions);
  };
  const knownSigmaResetIds = [];
  const resetKnownSigma = () => {
    delete context.primaryOutcome?.knownPopulationSD;
    if (context.measurementContext) {
      delete context.measurementContext.knownPopulationSDConfirmed;
      delete context.measurementContext.knownPopulationSDSource;
    }
    knownSigmaResetIds.push("known-population-sd-provenance");
  };
  const oneSampleProportionResetIds = [];
  const oneSampleProportionQuestions = ["one-sample-binomial-trial-model","one-sample-binomial-missing-policy","one-sample-binomial-alternative","one-sample-binomial-confidence-level","one-sample-proportion-asymptotic-prespecification"];
  if (question.id === "primary-outcome-column") {
    resetKnownSigma();
    resetOneSampleRank();
    context.oneSampleProportion = {};
    oneSampleProportionResetIds.push(...oneSampleProportionQuestions);
    context.oneSampleMean = {};
    oneSampleMeanResetIds.push(...oneSampleMeanQuestions);
    context.primaryOutcome = context.primaryOutcome || {};
    delete context.primaryOutcome.measurementTypeConfirmed;
    delete context.primaryOutcome.measurementType;
    context.estimand = {};
    context.multiGroupComparison = {};
    delete context.multiplicityContext?.requestedComparisonScope;
    delete context.design?.commonVarianceAssumed;
    multiGroupResetIds.push("outcome-measurement-type-confirmation","estimand-kind","multi-group-comparison-scope","dunnett-common-variance-assumption","multi-group-missing-policy");
  } else if (question.id === "estimand-kind") {
    resetKnownSigma();
    resetOneSampleRank();
    context.oneSampleProportion = {};
    oneSampleProportionResetIds.push(...oneSampleProportionQuestions);
    context.oneSampleMean = {};
    oneSampleMeanResetIds.push(...oneSampleMeanQuestions);
  } else if (question.id === "comparison-structure" || question.id === "outcome-measurement-type-confirmation" || question.id === "study-design-dependence") {
    resetKnownSigma();
    resetOneSampleRank();
    context.oneSampleProportion = {};
    oneSampleProportionResetIds.push(...oneSampleProportionQuestions);
    context.oneSampleMean = {};
    oneSampleMeanResetIds.push(...oneSampleMeanQuestions);
  } else if (question.id === "one-sample-reference-value" && context.estimand?.kind === "proportion-difference") {
    delete context.oneSampleProportion?.alternative;
    delete context.oneSampleProportion?.confLevel;
    oneSampleProportionResetIds.push("one-sample-binomial-alternative", "one-sample-binomial-confidence-level");
  } else if (question.id === "one-sample-binomial-trial-model") {
    delete context.oneSampleProportion?.alternative;
    delete context.oneSampleProportion?.confLevel;
    oneSampleProportionResetIds.push("one-sample-binomial-alternative", "one-sample-binomial-confidence-level");
  } else if (question.id === "one-sample-binomial-alternative") {
    delete context.oneSampleProportion?.confLevel;
    oneSampleProportionResetIds.push("one-sample-binomial-confidence-level");
  } else if (question.id === "one-sample-reference-value" && context.estimand?.kind === "signed-rank-location-shift") {
    resetSymmetryAssumption();
  } else if (question.id === "one-sample-reference-value" && context.estimand?.kind === "mean-difference") {
    delete context.oneSampleMean?.alternative;
    delete context.oneSampleMean?.confLevel;
    oneSampleMeanResetIds.push("one-sample-t-alternative", "one-sample-t-confidence-level");
  } else if (question.id === "one-sample-t-alternative") {
    delete context.oneSampleMean?.confLevel;
    oneSampleMeanResetIds.push("one-sample-t-confidence-level");
  } else if (question.id === "grouping-variable") {
    context.multiGroupComparison = {};
    delete context.multiplicityContext?.requestedComparisonScope;
    delete context.design?.commonVarianceAssumed;
    multiGroupResetIds.push("multi-group-comparison-scope","dunnett-common-variance-assumption","multi-group-missing-policy");
  }
  const pairedWilcoxonResetIds = [];
  const resetPairedWilcoxonFields = fields => fields.forEach(field => delete context.pairedWilcoxon?.[field]);
  const pairedWilcoxonDownstreamFields = ["pairingStructure","firstScaleConfirmation","secondScaleConfirmation","sameConstructConfirmed",
    "independentPairsConfirmed","targetConfirmation","symmetryAssumptionConfirmed","causalIntent","missingHandling","referenceValue","alternative","confLevel"];
  const pairedWilcoxonDownstreamQuestions = ["paired-wilcoxon-pairing-structure","paired-wilcoxon-first-scale","paired-wilcoxon-second-scale",
    "paired-wilcoxon-same-construct","paired-wilcoxon-independent-pairs","paired-wilcoxon-target","paired-wilcoxon-symmetry",
    "paired-wilcoxon-causal-intent","paired-wilcoxon-missing-policy","paired-wilcoxon-reference-value","paired-wilcoxon-alternative",
    "paired-wilcoxon-confidence-level"];
  if (question.id === "paired-wilcoxon-first-column") {
    context.pairedWilcoxon = {autoContextFor:"paired-wilcoxon",firstColumnId:answer};
    pairedWilcoxonResetIds.push("paired-wilcoxon-second-column",...pairedWilcoxonDownstreamQuestions);
  } else if (question.id === "paired-wilcoxon-second-column") {
    resetPairedWilcoxonFields(pairedWilcoxonDownstreamFields);
    context.pairedWilcoxon.secondColumnId=answer;
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions);
  } else if (question.id === "paired-wilcoxon-pairing-structure") {
    resetPairedWilcoxonFields(pairedWilcoxonDownstreamFields.slice(1));
    context.design ||= {};
    if(answer==="same-unit-one-pair-per-row"){
      context.design.comparisonStructure="paired-measurements";
      context.design.dependence="paired";
      context.design.pairingConfirmed=true;
      context.design.dependenceConfirmed=true;
    }else{
      context.design.comparisonStructure="paired-measurements";
      context.design.dependence=answer==="repeated-or-clustered"?"repeated-within-unit":"unknown";
      context.design.pairingConfirmed=false;
      context.design.dependenceConfirmed=answer!=="unsure";
    }
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(1));
  } else if(question.id==="paired-wilcoxon-first-scale"){
    resetPairedWilcoxonFields(["secondScaleConfirmation","sameConstructConfirmed","independentPairsConfirmed","targetConfirmation",
      "symmetryAssumptionConfirmed","causalIntent","missingHandling","referenceValue","alternative","confLevel"]);
    if(answer==="meaningful-quantitative-scale"){
      const first=findColumn(profile,context.pairedWilcoxon?.firstColumnId);
      context.pairedWilcoxon.measurementType=columnMeasurement(first)==="positive-continuous"?"positive-continuous":"continuous";
    }else context.pairedWilcoxon.measurementType="unknown";
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(3));
  } else if(question.id==="paired-wilcoxon-second-scale"){
    resetPairedWilcoxonFields(["sameConstructConfirmed","independentPairsConfirmed","targetConfirmation","symmetryAssumptionConfirmed",
      "causalIntent","missingHandling","referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(4));
  } else if(question.id==="paired-wilcoxon-same-construct"){
    resetPairedWilcoxonFields(["independentPairsConfirmed","targetConfirmation","symmetryAssumptionConfirmed","causalIntent",
      "missingHandling","referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(5));
  } else if(question.id==="paired-wilcoxon-independent-pairs"){
    resetPairedWilcoxonFields(["targetConfirmation","symmetryAssumptionConfirmed","causalIntent","missingHandling","referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(6));
  } else if(question.id==="paired-wilcoxon-target"){
    resetPairedWilcoxonFields(["symmetryAssumptionConfirmed","causalIntent","missingHandling","referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(7));
  } else if(question.id==="paired-wilcoxon-symmetry"){
    resetPairedWilcoxonFields(["causalIntent","missingHandling","referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(8));
  } else if(question.id==="paired-wilcoxon-causal-intent"){
    resetPairedWilcoxonFields(["missingHandling","referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(9));
  } else if(question.id==="paired-wilcoxon-missing-policy"){
    resetPairedWilcoxonFields(["referenceValue","alternative","confLevel"]);
    pairedWilcoxonResetIds.push(...pairedWilcoxonDownstreamQuestions.slice(10));
  } else if(question.id==="paired-wilcoxon-reference-value"){
    resetPairedWilcoxonFields(["alternative","confLevel"]);
    pairedWilcoxonResetIds.push("paired-wilcoxon-alternative","paired-wilcoxon-confidence-level");
  } else if(question.id==="paired-wilcoxon-alternative"){
    resetPairedWilcoxonFields(["confLevel"]);
    pairedWilcoxonResetIds.push("paired-wilcoxon-confidence-level");
  }

  if (question.id === "multi-group-comparison-scope") delete context.rankAllPairs;
  const dunnAllPairsResetIds = [];
  const dunnAllPairsFields = ["targetConfirmation","allPairsFamilyPrespecified","kruskalGatePrespecified","missingHandling","pAdjustMethod","alpha"];
  const dunnAllPairsQuestions = ["dunn-all-pairs-target","dunn-all-pairs-family","dunn-all-pairs-omnibus-gate",
    "dunn-all-pairs-adjustment","dunn-all-pairs-alpha"];
  const nemenyiAllPairsFields = ["targetConfirmation","allPairsFamilyPrespecified","kruskalGatePrespecified","missingHandling","dist","alpha"];
  const nemenyiAllPairsQuestions = ["nemenyi-all-pairs-target","nemenyi-all-pairs-family","nemenyi-all-pairs-omnibus-gate","nemenyi-all-pairs-dist","nemenyi-all-pairs-alpha"];
  const conoverAllPairsFields = ["targetConfirmation","allPairsFamilyPrespecified","kruskalGatePrespecified","missingHandling","pAdjustMethod","alpha"];
  const conoverAllPairsQuestions = ["conover-all-pairs-target","conover-all-pairs-family","conover-all-pairs-omnibus-gate","conover-all-pairs-adjustment","conover-all-pairs-alpha"];
  const dscfAllPairsFields = ["targetConfirmation","allPairsFamilyPrespecified","procedurePrespecified","missingHandling"];
  const dscfAllPairsQuestions = ["dscf-all-pairs-target","dscf-all-pairs-family","dscf-all-pairs-prespecified"];
  const resetDunnAllPairsFields = fields => fields.forEach(field => delete context.dunnAllPairs?.[field]);
  if (["analysis-purpose","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure",
      "grouping-variable","estimand-kind","study-design-dependence","ordinal-category-order-confirmation","multi-group-comparison-scope","rank-all-pairs-procedure"].includes(question.id)) {
    delete context.dunnAllPairs;
    dunnAllPairsResetIds.push(...dunnAllPairsQuestions);
  } else if(question.id==="dunn-all-pairs-target"){
    resetDunnAllPairsFields(dunnAllPairsFields.slice(1));
    dunnAllPairsResetIds.push(...dunnAllPairsQuestions.slice(1));
  } else if(question.id==="dunn-all-pairs-family"){
    resetDunnAllPairsFields(dunnAllPairsFields.slice(2));
    dunnAllPairsResetIds.push(...dunnAllPairsQuestions.slice(2));
  } else if(question.id==="dunn-all-pairs-omnibus-gate"){
    resetDunnAllPairsFields(dunnAllPairsFields.slice(3));
    dunnAllPairsResetIds.push(...dunnAllPairsQuestions.slice(3));
  } else if(question.id==="dunn-all-pairs-adjustment"){
    resetDunnAllPairsFields(["alpha"]);
    dunnAllPairsResetIds.push("dunn-all-pairs-alpha");
  }
  const resetNemenyiFields = fields => fields.forEach(field => delete context.nemenyiAllPairs?.[field]);
  const nemenyiResetIds = [];
  const conoverResetIds = [];
  const dscfResetIds = [];
  if (["analysis-purpose","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure",
      "grouping-variable","estimand-kind","study-design-dependence","ordinal-category-order-confirmation","multi-group-comparison-scope","rank-all-pairs-procedure"].includes(question.id)) {
    delete context.nemenyiAllPairs;
    nemenyiResetIds.push(...nemenyiAllPairsQuestions);
  } else if(question.id==="nemenyi-all-pairs-target"){
    resetNemenyiFields(nemenyiAllPairsFields.slice(1));
    nemenyiResetIds.push(...nemenyiAllPairsQuestions.slice(1));
  } else if(question.id==="nemenyi-all-pairs-family"){
    resetNemenyiFields(nemenyiAllPairsFields.slice(2));
    nemenyiResetIds.push(...nemenyiAllPairsQuestions.slice(2));
  } else if(question.id==="nemenyi-all-pairs-omnibus-gate"){
    resetNemenyiFields(nemenyiAllPairsFields.slice(3));
    nemenyiResetIds.push(...nemenyiAllPairsQuestions.slice(3));
  } else if(question.id==="nemenyi-all-pairs-dist"){
    resetNemenyiFields(["alpha"]);
    nemenyiResetIds.push("nemenyi-all-pairs-alpha");
  }
  const resetConoverFields = fields => fields.forEach(field => delete context.conoverAllPairs?.[field]);
  if (["analysis-purpose","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure","grouping-variable","estimand-kind","study-design-dependence","ordinal-category-order-confirmation","multi-group-comparison-scope","rank-all-pairs-procedure"].includes(question.id)) {
    delete context.conoverAllPairs;
    conoverResetIds.push(...conoverAllPairsQuestions);
  } else if(question.id==="conover-all-pairs-target"){
    resetConoverFields(conoverAllPairsFields.slice(1));
    conoverResetIds.push(...conoverAllPairsQuestions.slice(1));
  } else if(question.id==="conover-all-pairs-family"){
    resetConoverFields(conoverAllPairsFields.slice(2));
    conoverResetIds.push(...conoverAllPairsQuestions.slice(2));
  } else if(question.id==="conover-all-pairs-omnibus-gate"){
    resetConoverFields(conoverAllPairsFields.slice(3));
    conoverResetIds.push(...conoverAllPairsQuestions.slice(3));
  } else if(question.id==="conover-all-pairs-adjustment"){
    resetConoverFields(["alpha"]);
    conoverResetIds.push("conover-all-pairs-alpha");
  }
  const resetDscfFields = fields => fields.forEach(field => delete context.dscfAllPairs?.[field]);
  if (["analysis-purpose","primary-outcome-column","outcome-measurement-type-confirmation","comparison-structure","grouping-variable","estimand-kind","study-design-dependence","ordinal-category-order-confirmation","multi-group-comparison-scope","rank-all-pairs-procedure"].includes(question.id)) {
    delete context.dscfAllPairs;
    dscfResetIds.push(...dscfAllPairsQuestions);
  } else if(question.id==="dscf-all-pairs-target"){
    resetDscfFields(dscfAllPairsFields.slice(1));
    dscfResetIds.push(...dscfAllPairsQuestions.slice(1));
  } else if(question.id==="dscf-all-pairs-family"){
    resetDscfFields(dscfAllPairsFields.slice(2));
    dscfResetIds.push(...dscfAllPairsQuestions.slice(2));
  }

  const pairedMeanResetIds = [];
  const resetPairedMeanFields = fields => fields.forEach(field => delete context.pairedMeanComparison?.[field]);
  const pairedMeanDownstreamFields = ["measurementsAreValuesConfirmed","pairingStructure","firstScaleConfirmation","secondScaleConfirmation","sameConstructConfirmed","independentPairsConfirmed",
    "causalIntent","missingHandling","nullDifference","alternative","confLevel"];
  const pairedMeanDownstreamQuestions = ["paired-mean-measurement-values-confirmation","paired-mean-pairing-structure","paired-mean-first-scale-confirmation",
    "paired-mean-second-scale-confirmation","paired-mean-same-construct-confirmation","paired-mean-independent-pairs-confirmation","paired-mean-estimand-confirmation",
    "paired-mean-causal-intent","paired-mean-missing-policy","paired-mean-null-difference","paired-mean-alternative",
    "paired-mean-confidence-level"];
  if (question.id === "paired-mean-first-column") {
    context.primaryOutcome = { columnId: answer };
    context.pairedMeanComparison = {};
    context.estimand = {};
    context.design = {};
    pairedMeanResetIds.push("paired-mean-second-column", ...pairedMeanDownstreamQuestions);
  } else if (question.id === "paired-mean-second-column") {
    resetPairedMeanFields(pairedMeanDownstreamFields);
    context.estimand = {};
    context.design = {};
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions);
  } else if (question.id === "paired-mean-measurement-values-confirmation") {
    resetPairedMeanFields(["pairingStructure","firstScaleConfirmation","secondScaleConfirmation","sameConstructConfirmed",
      "independentPairsConfirmed","causalIntent","missingHandling","nullDifference","alternative","confLevel"]);
    context.estimand = {};
    context.design = {};
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(1));
  } else if (question.id === "paired-mean-pairing-structure") {
    resetPairedMeanFields(["firstScaleConfirmation","secondScaleConfirmation","sameConstructConfirmed","independentPairsConfirmed","causalIntent",
      "missingHandling","nullDifference","alternative","confLevel"]);
    context.estimand = {};
    context.design ||= {};
    if (answer === "same-unit-one-pair-per-row") {
      context.design.dependence = "paired";
      context.design.pairingConfirmed = true;
      context.design.dependenceConfirmed = true;
    } else {
      context.design.dependence = answer === "independent-units" ? "independent-units" :
        answer === "repeated-or-clustered" ? "repeated-within-unit" : "unknown";
      context.design.pairingConfirmed = false;
      context.design.dependenceConfirmed = answer !== "unsure";
    }
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(2));
  } else if (question.id === "paired-mean-first-scale-confirmation") {
    context.primaryOutcome = context.primaryOutcome || {};
    context.primaryOutcome.measurementTypeConfirmed = answer === "meaningful-quantitative-scale";
    resetPairedMeanFields(["secondScaleConfirmation","sameConstructConfirmed","independentPairsConfirmed","causalIntent","missingHandling","nullDifference","alternative","confLevel"]);
    context.estimand = {};
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(3));
  } else if (question.id === "paired-mean-second-scale-confirmation") {
    resetPairedMeanFields(["sameConstructConfirmed","independentPairsConfirmed","causalIntent","missingHandling","nullDifference","alternative","confLevel"]);
    context.estimand = {};
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(4));
  } else if (question.id === "paired-mean-same-construct-confirmation") {
    resetPairedMeanFields(["independentPairsConfirmed","causalIntent","missingHandling","nullDifference","alternative","confLevel"]);
    context.estimand = {};
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(5));
  } else if (question.id === "paired-mean-independent-pairs-confirmation") {
    resetPairedMeanFields(["causalIntent","missingHandling","nullDifference","alternative","confLevel"]);
    context.estimand = {};
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(6));
  } else if (question.id === "paired-mean-estimand-confirmation") {
    resetPairedMeanFields(["causalIntent","missingHandling","nullDifference","alternative","confLevel"]);
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(7));
  } else if (question.id === "paired-mean-causal-intent") {
    resetPairedMeanFields(["missingHandling","nullDifference","alternative","confLevel"]);
    pairedMeanResetIds.push(...pairedMeanDownstreamQuestions.slice(8));
  } else if (question.id === "paired-mean-null-difference") {
    resetPairedMeanFields(["alternative","confLevel"]);
    pairedMeanResetIds.push("paired-mean-alternative","paired-mean-confidence-level");
  } else if (question.id === "paired-mean-alternative") {
    resetPairedMeanFields(["confLevel"]);
    pairedMeanResetIds.push("paired-mean-confidence-level");
  }

  const welchResetIds=[];
  if(question.id==="welch-outcome-column"){
   context.welchMeanComparison={outcomeColumnId:answer};
   welchResetIds.push("welch-group-column","welch-group1-level","welch-group-meaning","welch-scale-confirmation",
    "welch-independence-confirmation","welch-mean-estimand-confirmation","welch-causal-intent","welch-null-difference",
    "welch-alternative","welch-missing-policy","welch-confidence-level");
  }else if(question.id==="welch-group-column"){
   context.welchMeanComparison={...context.welchMeanComparison,groupColumnId:answer};
   delete context.welchMeanComparison.group1Level;
   delete context.welchMeanComparison.groupMeaning;
   delete context.welchMeanComparison.scaleConfirmation;
   delete context.welchMeanComparison.independenceConfirmation;
   delete context.welchMeanComparison.meanEstimandConfirmation;
   delete context.welchMeanComparison.causalIntent;
   delete context.welchMeanComparison.nullDifferenceConfirmation;
   delete context.welchMeanComparison.alternative;
   delete context.welchMeanComparison.missingHandling;
   delete context.welchMeanComparison.confLevel;
   welchResetIds.push("welch-group1-level","welch-group-meaning","welch-scale-confirmation","welch-independence-confirmation",
    "welch-mean-estimand-confirmation","welch-causal-intent","welch-null-difference","welch-alternative","welch-missing-policy","welch-confidence-level");
  }else if(question.id==="welch-group1-level"){
   delete context.welchMeanComparison.groupMeaning;
   delete context.welchMeanComparison.scaleConfirmation;
   delete context.welchMeanComparison.independenceConfirmation;
   delete context.welchMeanComparison.meanEstimandConfirmation;
   delete context.welchMeanComparison.causalIntent;
   delete context.welchMeanComparison.nullDifferenceConfirmation;
   delete context.welchMeanComparison.alternative;
   delete context.welchMeanComparison.missingHandling;
   delete context.welchMeanComparison.confLevel;
   welchResetIds.push("welch-group-meaning","welch-scale-confirmation","welch-independence-confirmation","welch-mean-estimand-confirmation",
    "welch-causal-intent","welch-null-difference","welch-alternative","welch-missing-policy","welch-confidence-level");
  }else if(question.id==="welch-alternative"){
   delete context.welchMeanComparison.confLevel;
   welchResetIds.push("welch-confidence-level");
  }else if(question.id==="welch-missing-policy"){
   delete context.welchMeanComparison.confLevel;
   welchResetIds.push("welch-confidence-level");
  }
  const rocComparisonResetIds = [];
  if (question.id === "roc-comparison-reference-standard-column") {
    context.rocComparison = { referenceStandardColumnId: answer };
    rocComparisonResetIds.push("roc-comparison-marker1-column", "roc-comparison-marker2-column", "roc-comparison-reference-standard-definition",
      "roc-comparison-case-level", "roc-comparison-marker1-direction", "roc-comparison-marker2-direction",
      "roc-comparison-subject-design", "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-marker1-column") {
    context.rocComparison = { ...context.rocComparison, marker1ColumnId: answer };
    delete context.rocComparison.marker2ColumnId;
    delete context.rocComparison.marker1Direction;
    delete context.rocComparison.marker2Direction;
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-marker2-column", "roc-comparison-marker1-direction", "roc-comparison-marker2-direction",
      "roc-comparison-subject-design", "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-marker2-column") {
    delete context.rocComparison.marker1Direction;
    delete context.rocComparison.marker2Direction;
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-marker1-direction", "roc-comparison-marker2-direction",
      "roc-comparison-subject-design", "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-reference-standard-definition") {
    delete context.rocComparison.caseLevel;
    delete context.rocComparison.marker1Direction;
    delete context.rocComparison.marker2Direction;
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-case-level", "roc-comparison-marker1-direction", "roc-comparison-marker2-direction",
      "roc-comparison-subject-design", "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-case-level") {
    delete context.rocComparison.marker1Direction;
    delete context.rocComparison.marker2Direction;
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-marker1-direction", "roc-comparison-marker2-direction",
      "roc-comparison-subject-design", "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-marker1-direction") {
    delete context.rocComparison.marker2Direction;
    delete context.rocComparison.comparisonTarget;
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-marker2-direction", "roc-comparison-subject-design",
      "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-marker2-direction") {
    delete context.rocComparison.comparisonTarget;
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-subject-design", "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-target") {
    delete context.rocComparison.subjectDesign;
    delete context.rocComparison.cohortColumnId;
    delete context.rocComparison.cohort1Level;
    delete context.rocComparison.cohort2Level;
    delete context.rocComparison.independentCohortsConfirmed;
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-subject-design", "roc-comparison-cohort-column", "roc-comparison-cohort1-level",
      "roc-comparison-cohort2-level", "roc-comparison-independent-cohorts", "roc-comparison-unpaired-missing-policy",
      "roc-comparison-missing-policy", "roc-comparison-confidence-level");
  } else if (question.id === "roc-comparison-subject-design") {
    delete context.rocComparison.missingHandling;
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-missing-policy", "roc-comparison-confidence-level");

  } else if (question.id === "roc-comparison-cohort-column") {
    delete context.rocComparison.cohort1Level;
    delete context.rocComparison.cohort2Level;
    delete context.rocComparison.independentCohortsConfirmed;
    delete context.rocComparison.missingHandling;
    rocComparisonResetIds.push("roc-comparison-cohort1-level", "roc-comparison-cohort2-level",
      "roc-comparison-independent-cohorts", "roc-comparison-unpaired-missing-policy");
  } else if (question.id === "roc-comparison-cohort1-level") {
    delete context.rocComparison.cohort2Level;
    delete context.rocComparison.independentCohortsConfirmed;
    delete context.rocComparison.missingHandling;
    rocComparisonResetIds.push("roc-comparison-cohort2-level", "roc-comparison-independent-cohorts", "roc-comparison-unpaired-missing-policy");
  } else if (question.id === "roc-comparison-cohort2-level") {
    delete context.rocComparison.independentCohortsConfirmed;
    delete context.rocComparison.missingHandling;
    rocComparisonResetIds.push("roc-comparison-independent-cohorts", "roc-comparison-unpaired-missing-policy");
  } else if (question.id === "roc-comparison-independent-cohorts") {
    delete context.rocComparison.missingHandling;
    rocComparisonResetIds.push("roc-comparison-unpaired-missing-policy");
  } else if (question.id === "roc-comparison-unpaired-missing-policy") {
    // The unpaired DeLong route has no confidence interval; no downstream confidence-level answer exists.
  } else if (question.id === "roc-comparison-missing-policy") {
    delete context.rocComparison.confLevel;
    rocComparisonResetIds.push("roc-comparison-confidence-level");
  }
  const rocResetIds = [];
  if (question.id === "roc-reference-standard-column") {
    context.rocAnalysis = { referenceStandardColumnId: answer };
    rocResetIds.push("roc-marker-column", "roc-reference-standard-definition", "roc-case-level",
      "roc-marker-direction", "roc-independent-subjects", "roc-missing-policy", "roc-confidence-level");
  } else if (question.id === "roc-marker-column") {
    context.rocAnalysis = { ...context.rocAnalysis, markerColumnId: answer };
    delete context.rocAnalysis.direction;
    delete context.rocAnalysis.independentSubjectsConfirmed;
    delete context.rocAnalysis.missingHandling;
    delete context.rocAnalysis.confLevel;
    rocResetIds.push("roc-marker-direction", "roc-independent-subjects", "roc-missing-policy", "roc-confidence-level");
  } else if (question.id === "roc-reference-standard-definition") {
    delete context.rocAnalysis.caseLevel;
    delete context.rocAnalysis.direction;
    delete context.rocAnalysis.independentSubjectsConfirmed;
    delete context.rocAnalysis.missingHandling;
    delete context.rocAnalysis.confLevel;
    rocResetIds.push("roc-case-level", "roc-marker-direction", "roc-independent-subjects", "roc-missing-policy", "roc-confidence-level");
  } else if (question.id === "roc-case-level") {
    delete context.rocAnalysis.direction;
    delete context.rocAnalysis.independentSubjectsConfirmed;
    delete context.rocAnalysis.missingHandling;
    delete context.rocAnalysis.confLevel;
    rocResetIds.push("roc-marker-direction", "roc-independent-subjects", "roc-missing-policy", "roc-confidence-level");
  } else if (question.id === "roc-marker-direction") {
    delete context.rocAnalysis.independentSubjectsConfirmed;
    delete context.rocAnalysis.missingHandling;
    delete context.rocAnalysis.confLevel;
    rocResetIds.push("roc-independent-subjects", "roc-missing-policy", "roc-confidence-level");
  } else if (question.id === "roc-independent-subjects") {
    delete context.rocAnalysis.missingHandling;
    delete context.rocAnalysis.confLevel;
    rocResetIds.push("roc-missing-policy", "roc-confidence-level");
  } else if (question.id === "roc-missing-policy") {
    delete context.rocAnalysis.confLevel;
    rocResetIds.push("roc-confidence-level");
  }
  const answered = new Set(answeredQuestionIds);
  for (const id of diagnosticQuestionsToReset) answered.delete(id);
  for (const id of associationQuestionsToReset) answered.delete(id);
  for (const id of rocResetIds) answered.delete(id);
  for (const id of rocComparisonResetIds) answered.delete(id);
  for (const id of multiGroupResetIds) answered.delete(id);
  for (const id of pairedMeanResetIds) answered.delete(id);
  for (const id of pairedWilcoxonResetIds) answered.delete(id);
  for (const id of dunnAllPairsResetIds) answered.delete(id);
  for (const id of nemenyiResetIds) answered.delete(id);
  for (const id of conoverResetIds) answered.delete(id);
  for (const id of dscfResetIds) answered.delete(id);
  for (const id of oneSampleMeanResetIds) answered.delete(id);
  for (const id of oneSampleProportionResetIds) answered.delete(id);
  for (const id of oneSampleRankResetIds) answered.delete(id);
  for (const id of symmetryResetIds) answered.delete(id);
  for (const id of knownSigmaResetIds) answered.delete(id);
  for (const id of welchResetIds) answered.delete(id);
  if (markQuestionAnswered) answered.add(question.id);
  return {
    studyContext: synchronizeContext(context, profile),
    answeredQuestionIds: [...answered]
  };
}

function questionHasOptions(question, profile, context) {
  const resolved = resolveQuestion(question, profile, context);
  if (resolved.optionsSource && !(resolved.options || []).length) return false;
  for (const field of resolved.fields || []) {
    if (field.required && field.optionsSource && !(field.options || []).length) return false;
  }
  return true;
}

export function getNextQuestion(questions, rules, profile, studyContext, answeredQuestionIds = []) {
  const context = synchronizeContext(studyContext || createInitialStudyContext(), profile);
  const answered = new Set(answeredQuestionIds);
  const intake = (questions || [])
    .filter(question => question.stage === "intake" && !answered.has(question.id))
    .filter(question => !question.when || evaluateExpression(question.when, context))
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  for (const question of intake) {
    if (questionHasOptions(question, profile, context)) return resolveQuestion(question, profile, context);
  }

  const matchedAsks = evaluateRules((rules || []).filter(rule => rule.action === "ask"), context);
  for (const rule of matchedAsks) {
    if (answered.has(rule.questionId)) continue;
    const question = (questions || []).find(item => item.id === rule.questionId);
    if (question && questionHasOptions(question, profile, context)) return resolveQuestion(question, profile, context);
  }
  return null;
}

export function buildRecommendations(methods, rules, studyContext) {
  const byId = new Map((methods || []).map(method => [method.id, method]));
  const matched = evaluateRules(rules, studyContext);
  const included = new Map();
  const excluded = new Set();
  let globalAbstain = false;
  const abstentions = [];
  const warnings = [];
  const exploratory = new Set();
  const notRunnable = new Set();

  for (const rule of matched) {
    if (rule.action === "warn") warnings.push(rule);
    if (rule.action === "abstain") {
      abstentions.push(rule);
      if (rule.hardConstraint && !(rule.methodIds || []).length) globalAbstain = true;
      for (const id of rule.methodIds || []) excluded.add(id);
    }
    if (rule.action === "label-exploratory") for (const id of rule.methodIds || []) exploratory.add(id);
    if (rule.action === "mark-not-runnable") for (const id of rule.methodIds || []) notRunnable.add(id);
    if (rule.action === "exclude") for (const id of rule.methodIds || []) excluded.add(id);
    if (rule.action === "prefer" || rule.action === "include") {
      for (const id of rule.methodIds || []) {
        const prior = included.get(id);
        const candidate = { methodId: id, action: rule.action, priority: rule.priority || 0, ruleIds: [rule.id] };
        if (!prior) included.set(id, candidate);
        else {
          prior.ruleIds.push(rule.id);
          if (rule.action === "prefer" || rule.priority > prior.priority) {
            prior.action = rule.action;
            prior.priority = Math.max(prior.priority, rule.priority || 0);
          }
        }
      }
    }
  }

  const recommendations = [...included.values()]
    .filter(item => !excluded.has(item.methodId) && !globalAbstain)
    .sort((a, b) => (a.action === b.action ? b.priority - a.priority : a.action === "prefer" ? -1 : 1))
    .map(item => {
      const method = byId.get(item.methodId);
      return {
        ...item,
        method,
        exploratory: exploratory.has(item.methodId),
        runnable: !!method &&
          method.implementation?.apiAvailability === "verified-public-export" &&
          method.implementation?.studioExecutionStatus === "implemented-and-verified" &&
          method.implementation?.status === "implemented" &&
          !notRunnable.has(item.methodId),
        integrationStatus: method?.implementation?.studioExecutionStatus || method?.implementation?.status || "missing-method-record"
      };
    });
  return { recommendations, warnings, abstentions, matchedRules: matched };
}

export function buildNavigatorState({ profile, studyContext, questions, rules, methods, answeredQuestionIds = [] }) {
  const context = synchronizeContext(studyContext || createInitialStudyContext(), profile);
  const nextQuestion = getNextQuestion(questions, rules, profile, context, answeredQuestionIds);
  const decisions = buildRecommendations(methods, rules, context);
  const pendingAsks = evaluateRules((rules || []).filter(rule => rule.action === "ask"), context)
    .filter(rule => answeredQuestionIds.includes(rule.questionId));
  return {
    studyContext: context,
    nextQuestion,
    ...decisions,
    pendingAsks
  };
}
