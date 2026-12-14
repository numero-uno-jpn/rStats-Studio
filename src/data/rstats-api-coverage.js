import { apiAreas } from './rstats-api-catalogue.js';
import { getApiMethodStatus } from './rstats-api-status.js';
import { getApiSignature, getGeneratedArgumentSchema, getGeneratedOptionSchema } from './rstats-api-signatures.js';

function countNestedFields(fields = []) {
  return fields.reduce((count, field) => count + 1 + countNestedFields(field.children || []), 0);
}

// One record per declaration export occurrence. Duplicate names remain separate because
// the same symbol may be exported by more than one package entry point.
export const apiCoverageRecords = Object.freeze(apiAreas.flatMap((area) => area.names.map((name) => {
  const signature = getApiSignature(area.id, name);
  const signatures = signature?.signatures || [];
  const argumentSchema = getGeneratedArgumentSchema(area.id, name);
  const optionSchema = getGeneratedOptionSchema(area.id, name);
  const optionFieldCount = countNestedFields(optionSchema?.fields || []);
  return Object.freeze({
    area: area.id,
    packagePath: area.packagePath,
    name,
    signatureCount: signatures.length,
    parameterOccurrences: signatures.reduce((sum, item) => sum + item.params.length, 0),
    optionFieldCount,
    argumentMetadata: argumentSchema?.length ? 'generated' : 'generic-or-no-positional-arguments',
    optionMetadata: optionFieldCount ? 'generated' : 'lossless-json-fallback',
    capability: getApiMethodStatus(name, area.id),
    apiWorkbench: 'available',
    formula: 'safe-expression; argument-dependent',
  });
})));

const uniqueNames = new Set(apiCoverageRecords.map((record) => record.name));
const countCapability = (capability) => apiCoverageRecords.filter((record) => record.capability === capability).length;

export const apiCoverageSummary = Object.freeze({
  entryPointCount: apiAreas.length,
  exportOccurrences: apiCoverageRecords.length,
  uniqueExportNames: uniqueNames.size,
  duplicateExportOccurrences: apiCoverageRecords.length - uniqueNames.size,
  signatureCoverage: apiCoverageRecords.filter((record) => record.signatureCount > 0).length,
  methodsWithGeneratedArguments: apiCoverageRecords.filter((record) => record.argumentMetadata === 'generated').length,
  methodsWithGeneratedOptions: apiCoverageRecords.filter((record) => record.optionMetadata === 'generated').length,
  smokeTestedOccurrences: countCapability('smokeTested'),
  guidedOccurrences: countCapability('guided'),
  genericOccurrences: countCapability('generic'),
  plotApiCount: apiCoverageRecords.filter((record) => record.area === 'plot').length,
  apiWorkbenchCoverage: 'all catalogued exports',
  formulaCoverage: 'safe expression interface; some argument values require GUI bindings',
});
