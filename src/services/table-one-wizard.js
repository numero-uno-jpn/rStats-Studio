// The Table 1 wizard's suggestions (components/TableOneWizard.vue). The person looks at the histogram or the counts
// and answers questions about the data; these rules turn the answers into a suggested summary and test, with the
// reasons (i18n keys tableOneWizardReason*). There is no normality test and no rule on skewness: the user's
// decision (2026-12-22) is that a pre-test should not choose the method; the person chooses, the rules only explain.

export const VALUE_KINDS = ['measured', 'count', 'score'];
export const SHAPES = ['symmetric', 'skewed', 'outliers', 'multimodal'];
export const PREFERENCES = ['either', 'mean', 'median'];

/**
 * A continuous row: answers { kind, shape, preference } → { summary, dispersion, reasons[], notes[] }.
 * Unanswered questions give no reason of their own; with nothing answered the suggestion is mean (SD).
 */
export function suggestContinuous({ kind, shape, preference } = {}) {
  const reasons = [];
  const notes = [];
  const skewedLike = shape === 'skewed' || shape === 'outliers';
  let summary;
  if (preference === 'mean' || preference === 'median') {
    summary = preference;
    reasons.push(preference === 'mean' ? 'tableOneWizardReasonPreferMean' : 'tableOneWizardReasonPreferMedian');
    if (preference === 'mean' && skewedLike) notes.push('tableOneWizardNoteMeanSkewed');
  } else if (kind === 'score') {
    summary = 'median';
    reasons.push('tableOneWizardReasonScore');
  } else if (skewedLike) {
    summary = 'median';
    reasons.push(shape === 'skewed' ? 'tableOneWizardReasonSkewed' : 'tableOneWizardReasonOutliers');
  } else if (shape === 'multimodal') {
    summary = 'median';
    reasons.push('tableOneWizardReasonMultimodal');
  } else {
    summary = 'mean';
    reasons.push(shape === 'symmetric' ? 'tableOneWizardReasonSymmetric' : 'tableOneWizardReasonDefault');
  }
  if (kind === 'count' && summary === 'mean' && shape !== 'symmetric') notes.push('tableOneWizardNoteCount');
  if (shape === 'multimodal') notes.push('tableOneWizardNoteMultimodal');
  if (kind === 'score') notes.push('tableOneWizardNoteScore');
  return { summary, dispersion: summary === 'median' ? 'iqr' : 'sd', reasons, notes };
}

/**
 * A categorical row: { ordered, minExpected, smallCells } → { test, reasons[] }. With expected counts below 5 the
 * suggestion is Fisher's exact test (a property of the table, not a test of the data's distribution).
 */
export function suggestCategorical({ ordered, smallCells = 0, cells = 0 } = {}) {
  const reasons = [];
  let test = 'auto';
  // Ordered levels keep the automatic choice (a trend test); Fisher's test would ignore the order.
  if (ordered) return { test, reasons: ['tableOneWizardReasonOrdered'] };
  if (smallCells > 0) {
    test = 'fisher';
    reasons.push('tableOneWizardReasonSmallExpected');
  } else if (cells > 0) {
    reasons.push('tableOneWizardReasonExpectedOk');
  }
  return { test, reasons };
}

/** How many of the expected counts (rStats.js chisqTest's `expected`) are below 5. */
export function countSmallExpected(expected) {
  const cells = (expected ?? []).flat();
  return { cells: cells.length, smallCells: cells.filter((value) => value < 5).length, minExpected: cells.length ? Math.min(...cells) : NaN };
}
