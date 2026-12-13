import test from 'node:test';
import assert from 'node:assert/strict';
import { createTranslator, supportedLocales } from '../src/i18n/messages.js';
import { jspreadsheetDictionaries } from '../src/i18n/jspreadsheet.js';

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
];

test('all eight rStats.js locales have the required Studio UI translations', () => {
  assert.deepEqual(supportedLocales.map((locale) => locale.code), ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']);
  for (const locale of supportedLocales) {
    const t = createTranslator(locale.code);
    for (const key of requiredUiKeys) assert.notEqual(t(key), key, locale.code + ' is missing ' + key);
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
