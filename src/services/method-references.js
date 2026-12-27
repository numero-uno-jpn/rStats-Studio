// The literature behind an analysis: the works of rStats.js's bibliography (src/data/references/, written by
// scripts/method-references.mjs) for the functions that the analysis calls.
import { bindingFor } from '../generated/catalog.js';
import { GROUP_SECTIONS } from './group-choices.js';

/** The rStats.js functions that each dedicated analysis calls for its statistics. */
export const DEDICATED_FUNCTIONS = {
  descriptives: ['quantile', 'skewness', 'shapiroTest', 'lillieTest', 'cvmTest', 'sfTest', 'grubbsTest'],
  frequencies: ['binomTest'],
  groups: ['tTest', 'brunnerMunzelTest', 'wilcoxTest', 'onewayTest', 'gamesHowellTest', 'tukeyTest', 'dunnettTest', 'kruskalTest', 'kwAllPairsDunnTest', 'kwAllPairsConoverTest', 'kwAllPairsNemenyiTest', 'kwManyOneDunnTest', 'manyOneUTest', 'jonckheereTest', 'lm'],
  repeated: ['tTest', 'wilcoxTest', 'binomTest', 'aovEz', 'pairwiseTTest', 'friedmanTest', 'pairwiseWilcoxTest', 'frdAllPairsConoverTest', 'frdAllPairsNemenyiTest', 'pageTest'],
  'one-sample': ['tTest', 'wilcoxTest', 'binomTest'],
  'summary-means': ['tTest', 'onewayTest', 'gamesHowellTest', 'tukeyTest'],
  contingency: ['chisqTest', 'fisherTest', 'boschlooTest', 'propTrendTest', 'lblTest', 'mcnemarTest', 'stuartMaxwellTest', 'kappa2', 'diagnosticTests', 'binomTest'],
  correlation: ['corTest'],
  'bland-altman': ['blandAltman'],
  regression: ['lm', 'polr', 'emmeans'],
  glm: ['glm'],
  meta: ['metagen', 'rmaMh', 'rmaPeto'],
  'meta-regression': ['metareg'],
  'meta-subgroup': ['metaSubgroup'],
  'publication-bias': ['metabias', 'trimfill'],
  'meta-influence': ['metainf', 'baujat'],
  'meta-cumulative': ['metacum'],
  'network-meta': ['netmeta', 'netrank'],
  stationarity: ['ndiffs', 'nsdiffs'],
  decomposition: ['mstl', 'stl'],
  'spectral-analysis': ['specPgram', 'specAr'],
  'forecast-comparison': ['accuracy', 'dmTest'],
  tscv: ['tsCV'],
  arima: ['arima', 'autoArima'],
  ets: ['ets'],
  survival: ['survfit', 'survdiff'],
  coxph: ['coxph', 'coxZph'],
  propensity: ['weightit', 'match', 'balTab', 'trimWeights', 'vcovCL', 'clogit', 'coxph', 'survfit'],
  did: ['vcovCL', 'lm'],
  cuminc: ['cuminc'],
  multivariate: ['princomp', 'hclust', 'kmeans', 'cmdscale', 'ca', 'mjca', 'cancor', 'lda', 'manova'],
  'quality-control': ['qcc', 'processCapability', 'cusum', 'ewma'],
};

const CONTINGENCY = {
  binomial: ['binomTest'],
  'n-1-chisq': ['chisqTest'],
  chisq: ['chisqTest'],
  'chisq-yates': ['chisqTest'],
  fisher: ['fisherTest'],
  'fisher-midp': ['fisherTest'],
  boschloo: ['boschlooTest'],
  'cochran-armitage': ['propTrendTest'],
  'linear-by-linear': ['lblTest'],
  mcnemar: ['mcnemarTest'],
  'stuart-maxwell': ['stuartMaxwellTest'],
  kappa: ['kappa2'],
  'kappa-equal': ['kappa2'],
  'kappa-squared': ['kappa2'],
  accuracy: ['diagnosticTests'],
};
const POST_HOC = { dunn: ['kwAllPairsDunnTest'], conover: ['kwAllPairsConoverTest'], nemenyi: ['kwAllPairsNemenyiTest'] };
const MULTIVARIATE = { pca: ['princomp'], cluster: ['hclust'], kmeans: ['kmeans'], mds: ['cmdscale'], ca: ['ca'], mca: ['mjca'], cancor: ['cancor'], lda: ['lda'], manova: ['manova'] };

const ofAnova = ({ anovaPostHoc }) => ['onewayTest', ...({ 'games-howell': ['gamesHowellTest'], tukey: ['tukeyTest'] }[anovaPostHoc] ?? [])];
/** Of the test that the forms for groups lead to (services/group-tests.js). */
function ofGroupTest({ groupTest, groupControl, controlTest, anovaPostHoc, nonparametricPostHoc, repeatedMeanPostHoc, repeatedRankPostHoc }) {
  switch (groupTest) {
    case 'welch-t': case 'student-t': case 'paired-t': case 'one-sample-t': return ['tTest'];
    case 'brunner-munzel': return ['brunnerMunzelTest'];
    case 'mann-whitney': return ['wilcoxTest'];
    case 'signed-rank': return ['wilcoxTest', 'binomTest'];
    case 'welch-anova': case 'anova': return groupControl ? ['onewayTest', 'dunnettTest'] : ofAnova({ anovaPostHoc });
    case 'kruskal-wallis': return ['kruskalTest', ...(groupControl ? [controlTest === 'steel' ? 'manyOneUTest' : 'kwManyOneDunnTest'] : POST_HOC[nonparametricPostHoc] ?? [])];
    case 'linear-trend': return ['lm', 'onewayTest'];
    case 'jonckheere': return ['jonckheereTest', 'kruskalTest'];
    case 'repeated-anova': return ['aovEz', ...(repeatedMeanPostHoc === 'none' ? [] : ['pairwiseTTest'])];
    case 'friedman': return ['friedmanTest', ...({ 'signed-rank': ['pairwiseWilcoxTest'], conover: ['frdAllPairsConoverTest'], nemenyi: ['frdAllPairsNemenyiTest'] }[repeatedRankPostHoc] ?? [])];
    case 'repeated-trend': return ['tTest', 'aovEz'];
    case 'page': return ['pageTest', 'friedmanTest'];
    default: return null;
  }
}

// The analyses that call other functions with other settings.
const BY_SETTING = {
  frequencies: ({ frequencyTestLevel, frequencyGoodness }) => [...(frequencyTestLevel ? ['binomTest'] : []), ...((frequencyGoodness ?? 'none') !== 'none' ? ['chisqTest'] : [])],
  'summary-means': ({ typedGroupCount: groups, ...settings }) => (groups > 2 ? ofAnova(settings) : ['tTest']),
  groups: (settings) => ofGroupTest(settings) ?? DEDICATED_FUNCTIONS.groups,
  repeated: (settings) => ofGroupTest(settings) ?? DEDICATED_FUNCTIONS.repeated,
  'one-sample': (settings) => ofGroupTest(settings) ?? DEDICATED_FUNCTIONS['one-sample'],
  // "Automatic" chooses between these two.
  contingency: ({ contingencyTest }) => CONTINGENCY[contingencyTest] ?? ['chisqTest', 'fisherTest'],
  regression: ({ regressionModelType }) => (regressionModelType === 'ordinal' ? ['polr'] : ['lm', 'emmeans']),
  meta: ({ metaInputMode, metaBinaryMethod }) => (metaInputMode === 'binary' ? [metaBinaryMethod === 'Peto' ? 'rmaPeto' : 'rmaMh'] : ['metagen']),
  'spectral-analysis': ({ spectrumMethod }) => (spectrumMethod === 'ar' ? ['specAr'] : ['specPgram']),
  decomposition: ({ decompMethod }) => [decompMethod === 'stl' ? 'stl' : 'mstl'],
  arima: ({ arimaMode }) => (arimaMode === 'manual' ? ['arima'] : ['autoArima', 'arima']),
  multivariate: ({ multivariateMethod }) => MULTIVARIATE[multivariateMethod] ?? [],
  propensity: ({ psMethod, psOutcomeType, psTrim }) => [
    ...(psMethod === 'weight' ? ['weightit', ...(Number(psTrim) > 0 ? ['trimWeights'] : [])] : ['match']), 'balTab',
    ...(psOutcomeType === 'survival' ? ['coxph', 'survfit'] : psMethod === 'weight' ? [] : { continuous: ['vcovCL'], binary: ['vcovCL', 'clogit'] }[psOutcomeType] ?? []),
  ],
  'quality-control': ({ qualityChartType }) => (qualityChartType === 'shewhart' ? ['qcc', 'processCapability'] : [qualityChartType]),
};

/** The analysis options read above (`groupTest` and `groupControl` come with them, computed). */
export const REFERENCE_SETTINGS = [
  'anovaPostHoc', 'arimaMode', 'contingencyTest', 'decompMethod', 'frequencyTestLevel', 'metaBinaryMethod', 'metaInputMode', 'multivariateMethod',
  'controlTest', 'nonparametricPostHoc', 'repeatedMeanPostHoc', 'repeatedRankPostHoc', 'psMethod', 'psOutcomeType', 'psTrim', 'qualityChartType', 'regressionModelType', 'spectrumMethod',
];

/** The functions a section calls with the current settings. */
export function functionsOf(section, settings) {
  if (section?.startsWith('rs:')) return [section.slice(3)];
  if (!Object.hasOwn(DEDICATED_FUNCTIONS, section)) return [];
  return BY_SETTING[section]?.(settings) ?? DEDICATED_FUNCTIONS[section];
}

/** Functions behind a dedicated analysis with the current settings that have a generated screen: "Open with all settings". */
export function fullForms(section, settings) {
  // The tests of the descriptive statistics are analyses of their own in the list. The screens of the tests of groups have
  // hardly a setting the forms for groups lack, and fewer of the others.
  if (section?.startsWith('rs:') || section === 'descriptives' || GROUP_SECTIONS.includes(section)) return [];
  return functionsOf(section, settings).map((fn) => `rs:${fn}`).filter(bindingFor);
}

export const REFERENCE_ROLES = ['algorithm-or-method-source', 'theoretical-background', 'software-lineage', 'manual'];

/** The works behind a section, each once, the sources of the method first: { id, role }. */
export function referencesFor(section, settings, byFunction) {
  const works = new Map();
  for (const fn of functionsOf(section, settings)) {
    for (const [id, role] of Object.hasOwn(byFunction, fn) ? byFunction[fn] : []) {
      if (!works.has(id) || REFERENCE_ROLES.indexOf(role) < REFERENCE_ROLES.indexOf(works.get(id))) works.set(id, role);
    }
  }
  return [...works].map(([id, role]) => ({ id, role })).sort((a, b) => REFERENCE_ROLES.indexOf(a.role) - REFERENCE_ROLES.indexOf(b.role));
}

const ordinal = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
const names = (people) => (people.length > 4 ? `${people.slice(0, 3).join(', ')}, et al.` : people.join(', '));
const editors = (people) => `${names(people)} (${people.length > 1 ? 'Eds.' : 'Ed.'})`;

/** One work as a citation: authors (year). title. where it was published. Not translated. */
export function citation(work) {
  const parts = [`${work.editorsAsAuthors ? editors(work.authors) : names(work.authors)} (${work.year ?? 'n.d.'})`, work.title];
  const volume = `${work.volume ?? ''}${work.issue === undefined ? '' : `(${work.issue})`}`;
  if (work.journal) {
    parts.push(`${work.journal}${volume ? ` ${volume}` : ''}${work.pages ? `, ${work.pages}` : ''}`);
  } else {
    if (work.containerTitle) parts.push(`In ${work.editors ? `${editors(work.editors)}, ` : ''}${work.containerTitle}`);
    if (work.edition !== undefined) parts.push(Number.isInteger(Number(work.edition)) ? `${ordinal(Number(work.edition))} ed.` : `${String(work.edition).replace(/ ?ed\.?$/, '')} ed.`);
    if (work.series) parts.push(work.series);
    const place = [volume && `Vol. ${volume}`, work.pages && (/^[\dA-Z]/i.test(work.pages) && !/pages/.test(work.pages) ? `pp. ${work.pages}` : work.pages)].filter(Boolean).join(', ');
    if (place) parts.push(place);
    if (work.publisher) parts.push(work.publisher);
  }
  if (work.version) parts.push(`Version ${work.version}`);
  return `${parts.map((part) => String(part).replace(/\.$/, '')).join('. ')}.`;
}

/** Where to find a work: { label, url }. */
export function workLinks(work) {
  const links = [];
  if (work.doi) links.push({ label: `doi:${work.doi}`, url: `https://doi.org/${encodeURIComponent(work.doi).replaceAll('%2F', '/')}` });
  if (work.pmid) links.push({ label: `PMID ${work.pmid}`, url: `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(work.pmid)}/` });
  for (const { label, url } of work.links ?? []) if (/^https?:/.test(url)) links.push({ label, url });
  return links;
}
