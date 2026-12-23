import test from 'node:test';
import assert from 'node:assert/strict';
import { createTranslator, getLocaleTranslationCoverage, supportedLocales } from '../src/i18n/messages.js';
import { jspreadsheetDictionaries } from '../src/i18n/jspreadsheet.js';
import * as appCopy from '../src/i18n/app-copy.js';
import { analysisCatalogue, searchAnalysisCatalogue } from '../src/data/analysis-catalogue.js';

const requiredUiKeys = [
  'importPreview', 'variableName', 'deleteVariable', 'deleteVariableConfirm',
  'datasetInvalid', 'history', 'noHistory', 'download', 'predictor',
  'oneWayAnova', 'wilcoxonRankSum', 'kruskalWallis', 'category', 'count', 'percent',
  'invalid', 'q1', 'q3', 'iqr', 'mad', 'skewness', 'kurtosis', 'outlierCount',
  'shapiroWilk', 'normalityHint', 'normalitySampleSize', 'normalityConstant',
  'normalitySuiteTitle', 'normalitySuiteHint', 'normalityTestSampleSize', 'lillieforsTest', 'cvmTest', 'sfTest', 'normalityApproximationWarning', 'grubbsTitle', 'grubbsCandidate', 'grubbsConstant', 'grubbsSampleSize', 'grubbsHint', 'missingnessTitle', 'validObservations', 'ttestMode', 'ttestIndependent', 'ttestOneSample', 'ttestPaired', 'pairedWith', 'selectVariable', 'ttestNullMean', 'ttestNullDifference', 'ttestAlternative', 'ttestTwoSided', 'ttestLess', 'ttestGreater', 'ttestSampleInfo', 'ttestCompletePairs', 'ttestMissingPairs', 'ttestInvalidPairs', 'ttestGroup1', 'ttestGroup2', 'ttestMissingGroupRows',
  'normalReferenceCurve', 'normalReferenceDescription', 'normalReferenceUnavailable',
  'distribution', 'parameters', 'logLik', 'fitNormal', 'fitExponential', 'fitLognormal',
  'distributionFitTitle', 'distributionFitHint', 'fitReasonSupport', 'fitReasonDegenerate', 'fitReasonLikelihood', 'fitReasonSampleSize',
  'datasetAuditTitle', 'datasetAuditDescription', 'noDatasetAudit', 'auditChanges', 'auditViewDetails', 'auditTruncated',
  'auditActionEdit', 'auditActionReplace', 'auditActionImport', 'auditActionUndo', 'auditActionRedo', 'auditActionProjectImport',
  'auditChangeCell', 'auditChangeRowAdded', 'auditChangeRowRemoved', 'auditChangeColumnAdded', 'auditChangeColumnRemoved',
  'auditChangeVariableMetadata', 'auditChangeRowOrder', 'auditChangeColumnOrder', 'auditChangeDatasetReplaced', 'auditChangeUnclassified',
  'categoryMultivariate', 'multivariate', 'multivariateMethod', 'multivariatePca', 'multivariateCluster',
  'multivariateVariables', 'multivariateCenter', 'multivariateScale', 'multivariateRank', 'multivariateTolerance',
  'multivariatePC1', 'multivariatePC2', 'multivariatePlotScale', 'multivariatePcBiplot', 'multivariateDistance',
  'multivariateMinkowskiP', 'multivariateLinkage', 'multivariateClusters', 'multivariateHeight', 'multivariateMembers',
  'multivariateLabelVariable', 'multivariateHang', 'multivariateDiag', 'multivariateUpper', 'multivariateCompleteCaseHint',
  'multivariateClusterLabel', 'multivariatePlotLabel', 'multivariateSilhouette', 'multivariateSilhouetteLabel', 'multivariateSilhouetteSummary', 'multivariateSilhouetteUnavailable',
  'multivariateKmeans', 'multivariateKmeansCenters', 'multivariateKmeansAlgorithm', 'multivariateKmeansIterMax', 'multivariateKmeansNstart', 'multivariateSeed', 'multivariateSeedHint',
  'multivariateManova', 'multivariateResponses', 'multivariatePredictors', 'multivariateManovaTolerance', 'multivariateManovaNaAction', 'multivariateManovaIntercept', 'multivariateManovaHint',
  'multivariateLdaNewdata', 'multivariateLdaNewdataPlaceholder', 'multivariateLdaNewdataHint',
  'multivariateCa', 'multivariateCaRows', 'multivariateCaColumns', 'multivariateCaNaAction', 'multivariateCaDimensions', 'multivariateCaCoordinateType', 'multivariateCaHint',
  'multivariateCaSupRows', 'multivariateCaSupColumns', 'multivariateCaAxis1', 'multivariateCaAxis2', 'multivariateCaAdvancedHint',
  'multivariateMds', 'multivariateMdsDistance', 'multivariateMdsMinkowskiP', 'multivariateMdsDimensions', 'multivariateMdsAdd', 'multivariateMdsXRet',
  'glmCalibrationPlot', 'glmObserved',
  'regressionModelType', 'regressionLinearModel', 'regressionOrdinalLogistic', 'ordinalResponseVariable', 'ordinalPredictorVariables', 'ordinalMethod', 'ordinalNaAction', 'ordinalWeights', 'ordinalOffset', 'ordinalMaxit', 'ordinalReltol', 'ordinalStart', 'ordinalFormula', 'ordinalFormulaHint', 'ordinalLevels', 'ordinalLevelsHint', 'ordinalContrasts', 'ordinalProbabilityPlot', 'ordinalPlotVariable', 'ordinalPlotType', 'ordinalPlotN', 'ordinalPlotFrom', 'ordinalPlotTo', 'ordinalPlotRangeInvalid', 'ordinalPlotAt', 'ordinalPlotAtHint', 'ordinalLevelsInvalid', 'ordinalContrastsInvalid', 'ordinalStartInvalid', 'ordinalControlInvalid', 'ordinalWeightsInvalid', 'ordinalOffsetInvalid', 'ordinalResponseRequired', 'ordinalPredictorsRequired', 'ordinalPlotVariableRequired', 'ordinalPlotNInvalid', 'ordinalPlotAtInvalid',
  'qualityControlSizePositiveInteger', 'settings', 'settingsDescription', 'displaySettings', 'closeSettings', 'settingsLanguageHint', 'home',
];

test('all eight rStats.js locales have the required Studio UI translations', () => {
  assert.deepEqual(supportedLocales.map((locale) => locale.code), ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']);
  for (const locale of supportedLocales) {
    const t = createTranslator(locale.code);
    for (const key of requiredUiKeys) assert.notEqual(t(key), key, locale.code + ' is missing ' + key);
  }
});

test('all base UI messages are translated or explicitly marked as locale-invariant in every locale', () => {
  const failures = supportedLocales.flatMap((locale) => {
    const coverage = getLocaleTranslationCoverage(locale.code);
    return coverage.missingKeys.length
      ? [locale.code + ' has untranslated keys: ' + coverage.missingKeys.join(', ')]
      : [];
  });
  assert.deepEqual(failures, []);
  for (const locale of supportedLocales) {
    const coverage = getLocaleTranslationCoverage(locale.code);
    assert.equal(coverage.translated, coverage.total, locale.code);
  }
});

test('Jspreadsheet and jSuites dictionaries exist for all eight locales', () => {
  for (const locale of supportedLocales) {
    const dictionary = jspreadsheetDictionaries[locale.code];
    assert.ok(dictionary, 'Missing Jspreadsheet dictionary: ' + locale.code);
    assert.ok(dictionary['Insert a new column before']);
    assert.ok(dictionary['Delete selected rows']);
    assert.ok(dictionary['Search']);
  }
});


test('every analysis category and method has a label in all eight locales', () => {
  const keys = [...new Set(analysisCatalogue.flatMap((group) => [
    group.labelKey,
    ...group.methods.map((method) => method.id),
  ]))];
  for (const locale of supportedLocales) {
    const t = createTranslator(locale.code);
    for (const key of keys) assert.notEqual(t(key), key, locale.code + ' is missing catalogue label ' + key);
  }
});

test('every analysis method has unique identity and searchable research terms', () => {
  const methods = analysisCatalogue.flatMap((group) => group.methods);
  const ids = methods.map((method) => method.id);
  assert.equal(new Set(ids).size, ids.length, 'Analysis method IDs must be unique');
  for (const method of methods) {
    assert.ok(method.terms.length > 0, method.id + ' needs searchable terms');
    for (const term of method.terms) {
      const results = searchAnalysisCatalogue(analysisCatalogue, term, (key) => key);
      assert.ok(results.some((group) => group.methods.some((candidate) => candidate.id === method.id)),
        method.id + ' is not searchable by ' + term);
    }
  }
});

test('every app-copy catalog covers all eight locales with the same keys as English', () => {
  const keysOf = (value) => (typeof value === 'string' ? [] : Object.keys(value).sort());
  for (const [name, catalog] of Object.entries(appCopy)) {
    for (const { code } of supportedLocales) {
      assert.ok(catalog[code] !== undefined, `${name} is missing locale ${code}`);
      assert.equal(typeof catalog[code], typeof catalog.en, `${name}.${code} has a different shape from English`);
      assert.deepEqual(keysOf(catalog[code]), keysOf(catalog.en), `${name}.${code} keys differ from English`);
    }
  }
});

test('every catalogue analysis has a "what you need" hint', async () => {
  const { analysisNeedMessages } = await import('../src/i18n/app-copy.js');
  for (const method of analysisCatalogue.flatMap((group) => group.methods)) {
    assert.ok(analysisNeedMessages.en[method.id], method.id + ' needs a hint');
  }
});

test('the search ignores spaces and full-width letters', () => {
  const found = (query) => searchAnalysisCatalogue(analysisCatalogue, query, (key) => key).flatMap((group) => group.methods.map(({ id }) => id));
  for (const query of ['t検定', 't 検定', 'ｔ　検定', 'T Test', 'ttest']) assert.ok(found(query).includes('ttests'), query);
  assert.deepEqual(found('  '), analysisCatalogue.flatMap((group) => group.methods.map(({ id }) => id)));
});
