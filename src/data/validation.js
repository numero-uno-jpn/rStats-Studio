import { isUserMissing } from '../services/data-definitions.js';
import { isReservedName } from './reserved-names.js';

const validTypes = new Set(['number', 'integer', 'factor', 'text']);
const validRoles = new Set(['id', 'nominal', 'ordinal', 'continuous']);

// An end left empty is no number (Number(null) is 0).
const isEnd = (end) => end !== null && String(end).trim() !== '' && Number.isFinite(Number(end));

/** allowEmpty: no data are open (data/empty.js), which a project can be saved with. */
export function validateDataset(dataset, { allowEmpty = false } = {}) {
  const errors = [];
  if (!dataset || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    return ['Dataset must contain variables and rows arrays.'];
  }
  if (!dataset.variables.length && !(allowEmpty && !dataset.rows.length)) errors.push('Dataset must contain at least one variable.');
  const variableIds = new Set();
  const variableNames = new Set();
  for (const variable of dataset.variables) {
    if (!variable.id || variableIds.has(variable.id)) errors.push('Variable IDs must be present and unique.');
    if (!variable.name || !variable.name.trim() || isReservedName(variable.name)) errors.push('Variable names must be non-empty and cannot use a reserved name (such as the row ID).');
    if (variableNames.has(variable.name)) errors.push('Variable names must be unique: ' + variable.name);
    if (!validTypes.has(variable.type)) errors.push('Unsupported data type for variable ' + variable.name + '.');
    if (!validRoles.has(variable.role)) errors.push('Unsupported measurement level for variable ' + variable.name + '.');
    if (variable.role === 'continuous' && !['number', 'integer'].includes(variable.type)) errors.push('Continuous variables must use a numeric data type: ' + variable.name + '.');
    // Data definitions (services/data-definitions.js).
    if (variable.missingCodes !== undefined && (!Array.isArray(variable.missingCodes) || variable.missingCodes.some((code) => typeof code !== 'string'))) errors.push('Missing codes must be a list of text values: ' + variable.name + '.');
    if (variable.missingRange !== undefined && variable.missingRange !== null && !(isEnd(variable.missingRange.low) && isEnd(variable.missingRange.high) && Number(variable.missingRange.low) <= Number(variable.missingRange.high))) errors.push('Missing range must have numeric low <= high: ' + variable.name + '.');
    if (variable.levels !== undefined && (!Array.isArray(variable.levels) || new Set(variable.levels.map(String)).size !== variable.levels.length)) errors.push('Levels must be a list of distinct values: ' + variable.name + '.');
    if (variable.excluded !== undefined && typeof variable.excluded !== 'boolean') errors.push('Excluded must be true or false: ' + variable.name + '.');
    variableIds.add(variable.id);
    variableNames.add(variable.name);
  }
  if (dataset.rowFilter !== undefined && dataset.rowFilter !== null && typeof dataset.rowFilter.expression !== 'string') errors.push('The row filter must have a text expression.');
  const rowIds = new Set();
  dataset.rows.forEach((row, rowIndex) => {
    if (!row || typeof row !== 'object') {
      errors.push('Row ' + (rowIndex + 1) + ' is not a valid record.');
      return;
    }
    if (!row.__rowId || rowIds.has(row.__rowId)) errors.push('Row IDs must be present and unique.');
    rowIds.add(row.__rowId);
    for (const variable of dataset.variables) {
      const value = row[variable.name];
      if (value === null || value === undefined || value === '' || isUserMissing(variable, value)) continue;
      if (['number', 'integer'].includes(variable.type)) {
        if (!Number.isFinite(Number(value))) errors.push('Non-numeric value in ' + variable.name + ', row ' + (rowIndex + 1) + '.');
        else if (variable.type === 'integer' && !Number.isInteger(Number(value))) errors.push('Non-integer value in ' + variable.name + ', row ' + (rowIndex + 1) + '.');
      } else if (typeof value !== 'string') {
        errors.push('Text/category values must be strings in ' + variable.name + ', row ' + (rowIndex + 1) + '.');
      }
    }
  });
  return [...new Set(errors)];
}
