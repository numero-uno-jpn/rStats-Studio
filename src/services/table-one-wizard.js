// The Table 1 wizard's rules (components/TableOneWizard.vue). The app does what a person does by eye: it puts what a
// histogram shows into words (describeShape). It never chooses from that. The person says what distribution the values
// should have by their nature (a lopsided sample may be chance), and only that answer gives the summary (choiceFor).
// No normality test and no rule on the skewness (user's decision 2026-12-22). For a categorical row the test follows
// from the table itself, its size, order and expected counts (suggestCategorical), so one is recommended.
import { expectedTooSmall } from './table-one.js';

export const BELIEFS = ['symmetric', 'skewed', 'score', 'unsure'];

// Words only: where "roughly symmetric" ends and "a long tail" begins, and when a sample is called small.
const SLIGHT = 0.5;
const CLEAR = 1;
const SMALL_SAMPLE = 30;

/**
 * What the histograms show: { form, side, outliers[], smallest, small }. `form` is 'symmetric' | 'slight' | 'clear' |
 * 'unclear' (too few or constant values). The skewness is that of the deviations from each group's mean, so that a
 * difference between the groups is not taken for a tail; the outliers are far beyond their own group's box (3 × IQR).
 */
export function describeShape(rs, groups) {
  const { descriptive: d } = rs;
  const samples = groups.filter((values) => values.length);
  const smallest = samples.length ? Math.min(...samples.map((values) => values.length)) : 0;
  const deviations = samples.flatMap((values) => {
    const mean = d.mean(values);
    return values.map((value) => value - mean);
  });
  const skewness = deviations.length >= 5 ? d.skewness(deviations, { type: 1 }) : NaN;
  const outliers = samples.flatMap((values) => {
    if (values.length < 5) return [];
    const { stats, out } = d.boxplotStats(values, { coef: 3 });
    // A box without height (many equal values) would make every other value an outlier.
    return stats[1] === stats[3] ? [] : [...out];
  }).sort((a, b) => a - b);
  const size = Math.abs(skewness);
  const form = !Number.isFinite(skewness) ? 'unclear' : size < SLIGHT ? 'symmetric' : size <= CLEAR ? 'slight' : 'clear';
  return { form, side: form === 'slight' || form === 'clear' ? (skewness > 0 ? 'right' : 'left') : null, outliers, smallest, small: smallest < SMALL_SAMPLE };
}

/** The person's answer → 'mean' | 'median', or null while it is not decided. The data have no say here. */
export function choiceFor({ belief, pick } = {}) {
  if (belief === 'symmetric') return 'mean';
  if (belief === 'skewed' || belief === 'score') return 'median';
  if (belief === 'unsure') return pick ?? null;
  return null;
}

/** Whether the order of a row's levels changes the test: three or more levels with two groups or ordered groups. */
export function orderMatters({ levelCount, groupCount, groupOrdered }) {
  return levelCount >= 3 && (groupCount === 2 || (groupCount >= 3 && Boolean(groupOrdered)));
}

/**
 * The recommended test of a categorical row and why: { test, reason } (reason: an i18n key), or null without groups.
 * 2 × 2: the 'N − 1' chi-squared test, or Fisher's test with an expected count below 1 (Campbell 2007).
 */
export function suggestCategorical({ levelCount, groupCount, ordered, groupOrdered, expected }) {
  if (groupCount < 2 || levelCount < 2) return null;
  if (ordered && orderMatters({ levelCount, groupCount, groupOrdered })) {
    return { test: groupCount === 2 ? 'cochran-armitage' : 'linear-by-linear', reason: 'tableOneWizardReasonTrend' };
  }
  if (levelCount === 2 && groupCount >= 3 && groupOrdered) return { test: 'cochran-armitage', reason: 'tableOneWizardReasonTrend' };
  if (levelCount === 2 && groupCount === 2) {
    return expected?.min < 1 ? { test: 'fisher', reason: 'tableOneWizardReasonFisherTwo' } : { test: 'n-1-chisq', reason: 'tableOneWizardReasonN1' };
  }
  return expectedTooSmall(expected) ? { test: 'fisher', reason: 'tableOneWizardReasonFisherLarge' } : { test: 'chisq', reason: 'tableOneWizardReasonChisq' };
}

/** The tests the wizard offers instead of its recommendation: only sound ones (the settings panel has them all). */
export function otherTests({ type, summary, levelCount, groupCount, groupOrdered, ordered }) {
  if (type === 'continuous') {
    if (groupCount < 3 || !groupOrdered) return [];
    return [summary === 'median' ? 'jonckheere' : 'linear-trend'];
  }
  if (levelCount === 2 && groupCount === 2) return ['n-1-chisq', 'fisher-midp', 'boschloo', 'fisher'];
  const trend = levelCount === 2 ? groupOrdered : ordered && orderMatters({ levelCount, groupCount, groupOrdered });
  return ['chisq', 'fisher', ...(trend ? [groupCount === 2 || levelCount === 2 ? 'cochran-armitage' : 'linear-by-linear'] : [])];
}
