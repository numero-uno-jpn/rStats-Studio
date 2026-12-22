// What the wizard does with each method of the statistical method navigator (branch feature/statistical-method-navigator;
// its 97 methods and the example cases that name an expected method are in navigator-methods.json). Each method is
//   [purpose, answers, test, role, note?]  role: 'recommended' | 'other' (offered beside it) | 'discouraged' (offered with
//                                          the reason against it) | 'opened' (a stop card opens the analysis `test`)
//   or a text: why the wizard does not offer it.
// tests/test-wizard-coverage.test.js gives the answers to the wizard and checks the outcome.
const group = (outcome, by, rest = {}) => ({ outcome, design: 'groups', group: by, unit: 'one', ...rest });
const again = (outcome, repeated, rest = {}) => ({ outcome, design: 'repeated', repeated, unit: 'one', ...rest });
const mean = { belief: 'symmetric' };
const median = { belief: 'skewed' };
const same = { unit: 'one', goal: 'same' };
const factors = { unit: 'one', factors: ['age', 'sex'] };
const survival = { time: 'time', status: 'status', event: 'dead', unit: 'one' };
const pair = (first, second, rest = {}) => ({ first, second, unit: 'one', ...rest });
const plan = { power: 0.8, dropout: 0 };
const inTheList = 'Open it from the list of analyses. ';

export default {
  // Groups and measurements
  'welch-two-independent-means': ['groups', group('x1', 'sex', mean), 'welch-t', 'recommended'],
  'paired-t-mean-difference': ['groups', again('x1', ['x2'], mean), 'paired-t', 'recommended'],
  'welch-one-way-means': ['groups', group('x1', 'arm', { ...mean, pairs: 'overall' }), 'welch-anova', 'recommended'],
  'wilcoxon-rank-sum-two-independent-groups': ['groups', group('x1', 'sex', median), 'mann-whitney', 'discouraged', 'Brunner–Munzel asks the same question without assuming the same shape and spread in both groups.'],
  'brunner-munzel-relative-effect': ['groups', group('grade1', 'sex'), 'brunner-munzel', 'recommended'],
  'paired-wilcoxon-signed-rank': ['groups', again('x1', ['x2'], median), 'signed-rank', 'recommended'],
  'pearson-chi-square-independence': ['groups', group('site1', 'sex'), 'chisq', 'recommended', 'In 2 × 2 tables its N − 1 version (Campbell 2007) is recommended.'],
  'fisher-exact-conditional-2x2': ['groups', group('rare', 'sex'), 'fisher', 'recommended'],
  'boschloo-unconditional-two-proportions': ['groups', group('rare', 'sex'), 'boschloo', 'other'],
  'independent-proportions-test': ['groups', group('yes1', 'arm', { ordered: false }), 'chisq', 'recommended', 'The same test, by its other name.'],
  'mcnemar-paired-binary': ['groups', again('yes1', ['yes2']), 'mcnemar', 'recommended'],
  'exact-mcnemar-binomial': 'mcnemarTest of rStats.js 1.47 has no exact version. The conclusion says that the p-value is approximate when fewer than 25 people changed.',
  'stuart-maxwell-marginal-homogeneity': ['groups', again('site1', ['site2']), 'stuart-maxwell', 'recommended'],
  'bowker-symmetry-test': 'The question of a beginner is whether the shares changed (Stuart–Maxwell), not whether the table is symmetric.',
  'tukey-hsd-all-pairs': ['groups', group('x1', 'arm', { ...mean, pairs: 'all' }), 'anova', 'discouraged', 'Comes with the classical analysis of variance, which assumes equal variances.'],
  'games-howell-all-pairs': ['groups', group('x1', 'arm', { ...mean, pairs: 'all' }), 'welch-anova', 'recommended', 'Comes with Welch’s analysis of variance.'],
  'tamhane-t2-all-pairs-unequal-variance-means': 'The same question as Games–Howell, with less power.',
  'classical-one-way-anova-equal-variance': ['groups', group('x1', 'arm', { ...mean, pairs: 'overall' }), 'anova', 'discouraged'],
  'kruskal-wallis-independent-groups': ['groups', group('x1', 'arm', { ...median, ordered: false, pairs: 'overall' }), 'kruskal-wallis', 'recommended'],
  'dunn-all-pairs-after-kruskal': ['groups', group('x1', 'arm', { ...median, ordered: false, pairs: 'all' }), 'kruskal-wallis', 'recommended', 'Comes with Kruskal–Wallis (Holm).'],
  'conover-all-pairs-after-kruskal': 'One method for all pairs after Kruskal–Wallis is enough: Dunn with Holm’s correction.',
  'nemenyi-all-pairs-after-kruskal': 'One method for all pairs after Kruskal–Wallis is enough: Dunn with Holm’s correction.',
  'dscf-all-pairs-after-kruskal': 'One method for all pairs after Kruskal–Wallis is enough: Dunn with Holm’s correction.',
  'friedman-complete-block-omnibus': ['groups', again('x1', ['x2', 'x3']), 'friedman', 'recommended'],
  'quade-complete-block-weighted-rank-omnibus': 'Assumes that the sizes of the differences can be compared between people; Friedman does not.',
  'conover-all-pairs-after-friedman': inTheList + 'The wizard answers whether the measurements differ at all.',
  'nemenyi-all-pairs-after-friedman': inTheList + 'The wizard answers whether the measurements differ at all.',
  'nemenyi-many-to-one-after-friedman': inTheList + 'The wizard answers whether the measurements differ at all.',
  'cochran-q-complete-block-binary-omnibus': ['groups', again('bit1', ['bit2', 'bit3']), 'cochran-q', 'recommended'],
  'dunnett-many-to-one-means': ['groups', group('x1', 'arm', { ...mean, pairs: 'control', control: 'a' }), 'dunnett', 'recommended'],
  'dunn-many-to-one-after-kruskal': ['groups', group('x1', 'arm', { ...median, ordered: false, pairs: 'control', control: 'b' }), 'dunn-control', 'recommended'],
  'steel-many-to-one-rank-sum': ['groups', group('x1', 'arm', { ...median, ordered: false, pairs: 'control', control: 'a' }), 'steel', 'other'],
  'conover-many-to-one-after-kruskal': 'One method for ranks against a control is recommended (Dunn with Holm’s correction), and Steel’s test beside it.',

  // One group
  'one-sample-t-test': ['one-sample', { outcome: 'x1', unit: 'one', ...mean, reference: 12 }, 'one-sample-t', 'recommended'],
  'one-sample-wilcoxon-signed-rank': ['one-sample', { outcome: 'x1', unit: 'one', ...median, reference: 12 }, 'one-sample-signed-rank', 'recommended'],
  'one-sample-exact-binomial': ['one-sample', { outcome: 'yes1', unit: 'one', level: 'yes', reference: 50 }, 'binom', 'recommended'],
  'one-sample-proportion-chi-square': 'An approximation of the exact binomial test, which is always available.',
  'one-sample-z-test-known-sigma': 'The SD of the whole population is almost never known; the t test does not need it.',

  // Equivalence
  't-tost-mean-equivalence': ['equivalence', { outcome: 'x1', design: 'repeated', second: 'x2', ...same, scale: 'difference', margin: 2, ...mean }, 'equivalence-paired-t', 'recommended'],
  'tost-two-sample-raw-mean-equivalence': ['equivalence', { outcome: 'x1', design: 'groups', group: 'sex', ...same, margin: 2, ...mean }, 'equivalence-welch', 'recommended', 'As the 90% interval of Welch’s t test, which gives the same decision.'],
  'log-tost-ratio-equivalence': ['equivalence', { outcome: 'x1', design: 'repeated', second: 'x2', ...same, scale: 'ratio', ratio: 1.25 }, 'equivalence-ratio', 'recommended', 'For two measurements of the same people.'],
  'wilcox-tost-location-equivalence': ['equivalence', { outcome: 'x1', design: 'repeated', second: 'x2', ...same, scale: 'difference', margin: 2, ...median }, 'equivalence-paired-rank', 'recommended'],
  'binom-difference-equivalence': ['equivalence', { outcome: 'yes1', design: 'groups', group: 'sex', ...same, margin: 20 }, 'equivalence-shares', 'recommended'],
  'tsum-tost-summary-statistics-equivalence': inTheList + 'The wizard works from the data, not from summary numbers.',
  'boot-t-tost-mean-equivalence': 'The version by ranks is offered for skewed values; two resampling methods beside it would not help a beginner.',

  // Two things
  'pearson-correlation': ['relationship', pair('x1', 'age', { pattern: 'line' }), 'pearson', 'recommended'],
  'spearman-rank-correlation': ['relationship', pair('x1', 'score1'), 'spearman', 'recommended'],
  'kendall-tau-correlation': ['relationship', pair('score1', 'score2'), 'kendall', 'other'],

  // Factors
  'multiple-linear-regression': ['regression', { outcome: 'x1', ...factors, measure: 'amount' }, 'linear-regression', 'recommended'],
  'binary-logistic-regression': ['regression', { outcome: 'yes1', ...factors, event: 'yes', complete: 'yes' }, 'logistic-regression', 'recommended'],
  'poisson-count-regression': ['regression', { outcome: 'falls', ...factors, measure: 'count', exposure: 'different', length: 'time' }, 'poisson', 'discouraged', 'Counts vary more than it allows for; quasi-Poisson has the same coefficients with honest standard errors.'],
  'negative-binomial-regression': ['regression', { outcome: 'falls', ...factors, measure: 'count', exposure: 'same' }, 'negative-binomial', 'other', 'Its screen has no p-values, so quasi-Poisson is recommended.'],
  'ordinal-cumulative-link-regression': ['regression', { outcome: 'grade1', ...factors }, 'ordinal-logistic', 'recommended'],
  'multinomial-logistic-regression': ['regression', { outcome: 'site1', ...factors }, 'multinomial', 'recommended'],
  'linear-mixed-effects-model': ['regression', { outcome: 'x1', unit: 'many', person: 'person', factors: ['age', 'sex'], measure: 'amount' }, 'linear-mixed', 'recommended'],
  'generalized-linear-mixed-model': ['regression', { outcome: 'yes1', unit: 'many', person: 'person', factors: ['age', 'sex'], event: 'yes', complete: 'yes' }, 'logistic-mixed', 'recommended', 'For counts GEE is recommended and the Poisson mixed model offered beside it.'],
  'generalized-estimating-equations': ['regression', { outcome: 'x1', unit: 'many', person: 'person', factors: ['age', 'sex'], measure: 'amount' }, 'gee', 'other'],
  'robust-m-estimation-regression': inTheList + 'Distant values are first to be understood, not weighted down by a method.',
  'quantile-regression': inTheList + 'A question about other parts of the distribution than its mean.',
  'elastic-net-regularized-regression': inTheList + 'For prediction from many columns; it does not say which factors matter.',

  // Time to an event
  'kaplan-meier-survival-estimation': ['survival', { ...survival, goal: 'groups', group: 'sex' }, 'logrank', 'recommended'],
  'cox-proportional-hazards-regression': ['survival', { ...survival, goal: 'factors', covariates: ['age', 'sex'] }, 'coxph', 'recommended'],
  'restricted-mean-survival-time': ['survival', { ...survival, goal: 'groups', group: 'sex' }, 'rmst', 'other'],

  // Agreement
  'cohen-kappa-two-raters': ['agreement', { what: 'raters', columns: ['site1', 'site2'], meaning: 'names', unit: 'one' }, 'cohen-kappa', 'recommended', 'With weights for ordered categories.'],
  'fleiss-kappa-multiple-raters': ['agreement', { what: 'raters', columns: ['bit1', 'bit2', 'bit3'], unit: 'one' }, 'fleiss-kappa', 'recommended'],
  'intraclass-correlation-reliability': ['agreement', { what: 'raters', columns: ['x1', 'x2', 'x3'], unit: 'one', raters: 'same', offset: 'yes', use: 'single' }, 'icc', 'recommended'],
  'cronbach-alpha-internal-consistency': ['agreement', { what: 'items', columns: ['score1', 'score2', 'score3'], unit: 'one', reversed: 'none' }, 'cronbach-alpha', 'recommended'],
  'bland-altman-method-agreement': ['agreement', { what: 'methods', columns: ['x1', 'x2'], unit: 'one', spread: 'steady' }, 'bland-altman', 'recommended'],
  'bland-altman-regression-agreement': ['agreement', { what: 'methods', columns: ['x1', 'x2'], unit: 'one', spread: 'changes' }, 'bland-altman-regression', 'recommended'],
  'bland-altman-repeated-measurements': ['agreement', { what: 'methods', columns: ['x1', 'x2'], unit: 'many', subject: 'person', truth: 'varying' }, 'bland-altman-repeated', 'recommended'],

  // Tests for a disease
  'binary-diagnostic-accuracy': ['diagnostic', { truth: 'yes1', disease: 'yes', markers: ['sex'], unit: 'one', sampling: 'together', positive: 'm' }, 'diagnostic-2x2', 'recommended'],
  'roc-auc-continuous-marker': ['diagnostic', { truth: 'yes1', disease: 'yes', markers: ['x1'], unit: 'one', sampling: 'together', direction: '<' }, 'roc', 'recommended'],
  'compare-two-roc-curves': ['diagnostic', { truth: 'yes1', disease: 'yes', markers: ['x1', 'x2'], unit: 'one', sampling: 'together', direction: '<', direction2: '<' }, 'roc-delong', 'recommended', 'For two tests of the same people. Curves of different people are compared in the list of analyses.'],
  'time-dependent-roc': ['diagnostic', { truth: 'yes1', disease: 'yes', markers: ['x1'], unit: 'one', sampling: 'later' }, 'rs:timeROC', 'opened'],

  // Several studies
  'continuous-outcome-meta-analysis': ['meta', { kind: 'means', mean1: 'mean1', sd1: 'sd1', n1: 'n1', mean2: 'mean2', sd2: 'sd2', n2: 'n2', study: 'study', measure: 'same' }, 'meta-md', 'recommended', 'The standardized difference for different scales.'],
  'binary-outcome-meta-analysis': ['meta', { kind: 'counts', event1: 'e1', n1: 'n1', event2: 'e2', n2: 'n2', study: 'study', measure: 'followed' }, 'meta-rr', 'recommended'],
  'single-proportion-meta-analysis': ['meta', { kind: 'proportion', event: 'e1', n: 'n1', study: 'study' }, 'meta-glmm', 'recommended'],
  'correlation-meta-analysis': ['meta', { kind: 'correlation', r: 'r', n: 'n1', study: 'study' }, 'meta-correlation', 'recommended'],
  'incidence-rate-meta-analysis': ['meta', { kind: 'rates', event1: 'e1', time1: 't1', event2: 'e2', time2: 't2', study: 'study' }, 'meta-irr', 'recommended', 'And the rate of one group.'],
  'generic-effect-size-meta-analysis': ['meta', { kind: 'effect', effect: 'effect', se: 'se', study: 'study', measure: 'difference' }, 'meta-generic', 'recommended'],
  'meta-regression-study-level-moderators': inTheList + 'A next step after the pooled result; the conclusion names the next steps.',
  'funnel-asymmetry-diagnostic': inTheList + 'A next step after the pooled result; the conclusion names it, and advises against its test below 10 studies.',
  'trim-and-fill-sensitivity-analysis': inTheList + 'A next step after the pooled result, with the other methods for publication bias.',

  // Number of people
  'prospective-power-paired-mean': ['planning', { aim: 'paired', measure: 'mean', difference: 3, sd: 6, ...plan }, 'planning-paired-mean', 'recommended'],
  'prospective-power-two-proportions': ['planning', { aim: 'two', measure: 'share', goal: 'difference', share1: 30, share2: 50, ...plan }, 'planning-shares', 'recommended'],
  'prospective-power-correlation': ['planning', { aim: 'relation', correlation: 0.3, ...plan }, 'planning-correlation', 'recommended'],
  'precision-sample-size-mean': ['planning', { aim: 'estimate', measure: 'mean', sd: 10, halfWidth: 2, dropout: 0 }, 'planning-estimate-mean', 'recommended'],
  'precision-sample-size-proportion': ['planning', { aim: 'estimate', measure: 'share', share1: 20, halfWidth: 5, dropout: 0 }, 'planning-estimate-share', 'recommended'],
  'exact-mcnemar-power-sample-size': ['planning', { aim: 'paired', measure: 'share', gained: 30, lost: 10, ...plan }, 'planning-paired-share', 'recommended'],
  'trialsize-mcnemar-approximate-sample-size': ['planning', { aim: 'paired', measure: 'share', gained: 6, lost: 4, ...plan }, 'planning-paired-share-large', 'recommended', 'For large studies, where the exact calculation takes long.'],
  'trialsize-two-independent-means-planning': ['planning', { aim: 'two', measure: 'mean', goal: 'difference', difference: 5, sd: 10, ...plan }, 'planning-means', 'recommended', 'With the t distribution instead of the normal approximation.'],
  'trialsize-two-independent-proportions-planning': ['planning', { aim: 'two', measure: 'share', goal: 'difference', share1: 30, share2: 50, ...plan }, 'planning-shares', 'recommended'],
  'trialsize-exponential-survival-planning': ['planning', { aim: 'two', measure: 'time', share1: 40, share2: 25, ...plan }, 'planning-time', 'recommended', 'From the shares with the event, which are easier to know than hazard rates.'],
  'trialsize-cox-ph-planning': ['planning', { aim: 'two', measure: 'time', share1: 40, share2: 25, ...plan }, 'planning-time', 'recommended', 'The same two groups; the hazard ratio is shown.'],
  'webpower-repeated-measures-anova-planning': inTheList + 'Needs effect sizes and correlations that a beginner cannot give.',
  'webpower-partial-correlation-planning': ['planning', { aim: 'relation', correlation: 0.3, ...plan }, 'planning-correlation', 'recommended', 'Without other variables held fixed.'],
  'phase-ii-randomized-multiarm-selection-design': inTheList + 'A special design of early drug trials.',
};
