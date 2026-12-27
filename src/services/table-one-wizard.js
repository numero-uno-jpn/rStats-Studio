// The rules of the Table 1 wizard (components/TableOneWizard.vue) and of the list of tests behind a p-value
// (components/TestChoices.vue). The app does what a person does by eye: it puts what a histogram shows into words
// (describeShape), and the person says what distribution the values should have by their nature (a lopsided sample may
// be chance); that answer gives the summary (choiceFor). No normality test. The shape itself decides only for the
// answer "not sure, use the recommendation" (recommendSummary; user's decisions 2026-12-22). One test is recommended
// for a row (recommendTest); the others that fit it can be chosen, those advised against with the reason.
import { BOSCHLOO_MAX_N, expectedTooSmall, resolveTest, usedTest } from './table-one.js';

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

/** For "not sure, use the recommendation": { summary, reason } from what the histograms show. */
export function recommendSummary(shape) {
  if (!shape || shape.form === 'unclear') return { summary: 'median', reason: 'tableOneWizardRecommendUnclear' };
  if (shape.form === 'clear' || shape.outliers.length) return { summary: 'median', reason: 'tableOneWizardRecommendMedian' };
  return { summary: 'mean', reason: 'tableOneWizardRecommendMean' };
}

/**
 * The person's answer → 'mean' | 'median', or null while it is not decided. The data have no say here, except through
 * `pick`, the recommendation taken with the answer "unsure".
 */
export function choiceFor({ belief, pick } = {}) {
  if (belief === 'symmetric') return 'mean';
  if (belief === 'skewed' || belief === 'score') return 'median';
  if (belief === 'unsure') return pick ?? null;
  return null;
}

/** The answers about a continuous row of Table 1: how it is shown and, with tests, what is compared. */
export const CENTRES = ['mean', 'median', 'unsure'];

/** The answer kept in a row of Table 1; one given before 2026-12-27 was about the distribution (`belief`). */
export const centreAnswer = (wizard) => wizard?.centre ?? choiceFor(wizard ?? {});

/** That answer → 'mean' | 'median', or null while it is not decided. */
export function centreChoice(wizard) {
  const answer = centreAnswer(wizard);
  return answer === 'unsure' ? wizard.pick ?? null : answer;
}

/**
 * For "not sure" in Table 1: { summary, reason }. Without tests the shape decides, as the row only describes the data.
 * With tests it has no say, since a test chosen by the data it is used on gives unreliable p-values: always the ranks,
 * which assume no shape (user's decision 2026-12-27).
 */
export function adviseCentre(shape, comparing) {
  return comparing ? { summary: 'median', reason: 'tableOneWizardReasonUnsureTest' } : recommendSummary(shape);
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

/** What the choice of a test depends on, from a row of buildTableOne. */
export function testContext(row, { groupOrdered = false } = {}) {
  const { type, summary, ordered } = row.target;
  return { type, summary, ordered: Boolean(ordered), groupOrdered: Boolean(groupOrdered), groupCount: row.groupCount, levelCount: row.levelCount ?? 0, expected: row.expected ?? null, total: row.testedCount ?? 0 };
}

/** The recommended test of a row and why: { test, reason }, or null without groups to compare. */
export function recommendTest(context) {
  if (context.type === 'categorical') return suggestCategorical(context);
  if (context.groupCount < 2) return null;
  const two = context.groupCount === 2;
  if (context.summary === 'median') return two ? { test: 'brunner-munzel', reason: 'tableOneWizardReasonBrunnerMunzel' } : { test: 'kruskal-wallis', reason: 'tableOneWizardReasonKruskal' };
  return { test: two ? 'welch-t' : 'welch-anova', reason: 'tableOneWizardReasonWelch' };
}

function fittingTests({ type, groupCount, levelCount, ordered, groupOrdered, expected, total }) {
  if (type === 'continuous') {
    if (groupCount < 2) return [];
    if (groupCount === 2) return ['welch-t', 'brunner-munzel', 'student-t', 'mann-whitney'];
    return ['welch-anova', 'kruskal-wallis', ...(groupOrdered ? ['linear-trend', 'jonckheere'] : []), 'anova'];
  }
  if (groupCount === 1) return levelCount === 2 ? ['binom'] : [];
  if (groupCount < 2 || levelCount < 2) return [];
  if (groupCount === 2 && levelCount === 2) {
    // With an expected count below 1 the 'N − 1' test gives way to Fisher's (usedTest).
    return [...(expected?.min < 1 ? [] : ['n-1-chisq']), 'fisher', 'fisher-midp', ...(total <= BOSCHLOO_MAX_N ? ['boschloo'] : []), 'chisq', 'chisq-yates'];
  }
  const oneTrend = levelCount === 2 ? groupOrdered : ordered && groupCount === 2;
  const bothOrdered = ordered && groupOrdered && levelCount >= 3 && groupCount >= 3;
  return ['chisq', 'fisher', ...(oneTrend ? ['cochran-armitage'] : []), ...(bothOrdered ? ['linear-by-linear', 'spearman', 'kendall'] : [])];
}

/** Why a test is advised against for this row (an i18n key), or null when it is sound. */
export function discouragedReason(test, context) {
  if (!test || test === 'none') return null;
  if (!fittingTests(context).includes(test)) return 'tableOneAgainst.mismatch';
  if (test === 'chisq') return expectedTooSmall(context.expected) ? 'tableOneAgainst.chisq' : null;
  return ['student-t', 'anova', 'mann-whitney', 'chisq-yates'].includes(test) ? 'tableOneAgainst.' + test : null;
}

/**
 * The tests offered for a row: { recommended, sound[], discouraged[] }, the recommended one first. `current`, the test
 * the row uses, is always among them.
 */
export function testOptions(context, current = null) {
  const recommended = recommendTest(context)?.test ?? null;
  const tests = [...new Set([recommended, ...fittingTests(context), current].filter((test) => test && test !== 'none'))];
  return {
    recommended,
    sound: tests.filter((test) => !discouragedReason(test, context)),
    discouraged: tests.filter((test) => discouragedReason(test, context)),
  };
}

/** What to keep in the row for a chosen test: "auto" while that means the same test, so that it follows later changes. */
export function testSetting(test, target, context, options) {
  if (test === 'none' || test === 'auto') return test;
  return usedTest(resolveTest({ ...target, test: 'auto' }, { ...context, options }), context.expected) === test ? 'auto' : test;
}
