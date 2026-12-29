import { inputErrorMessages } from '../i18n/app-copy.js';

// Checks of the columns chosen in an analysis form. Each failure names the field (with the label the
// form shows), says what is wrong and how to fix it, instead of one generic "select a numeric variable".
export class AnalysisInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AnalysisInputError';
  }
}

const NUMERIC_TYPES = ['number', 'integer'];

export function fillMessage(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
}

export function inputErrorCopy(locale) {
  return inputErrorMessages[locale] ?? inputErrorMessages.en;
}

const columnLabel = (variable) => variable.label || variable.name;

// executionDataset, getOption, t and executionLocale come from the analysis run context.
export function variableChecks({ executionDataset, getOption, t, executionLocale }) {
  const copy = inputErrorCopy(executionLocale);
  const fail = (key, values) => { throw new AnalysisInputError(fillMessage(copy[key], values)); };
  const chosen = new Map();

  return {
    // option: the analysis option holding the column id; label: the i18n key of the form's field label.
    // numeric: the column must be numeric. optional: an empty choice returns null.
    // Two required columns must differ: each call is compared with the columns checked before it. orSame: one that it may be again.
    variable(option, label, { numeric = false, optional = false, orSame = null } = {}) {
      const field = t(label);
      const id = getOption(option);
      if (optional && !id) return null;
      const variable = executionDataset.variables.find((item) => item.id === id);
      if (!variable) fail(numeric ? 'missingNumeric' : 'missing', { field });
      if (numeric && !NUMERIC_TYPES.includes(variable.type)) fail('notNumeric', { field, column: columnLabel(variable) });
      if (orSame && variable.id === orSame.id) return variable;
      const earlier = chosen.get(variable.id);
      if (earlier) fail('sameColumn', { field: earlier, other: field, column: columnLabel(variable) });
      chosen.set(variable.id, field);
      return variable;
    },
    // levels: the groups present in the rows used. need: 'exactlyTwo' or 'atLeastTwo'.
    groups(variable, label, levels, need) {
      const values = { field: t(label), column: columnLabel(variable), count: levels.length };
      if (need === 'exactlyTwo' && levels.length !== 2) fail('exactlyTwoGroups', values);
      if (need === 'atLeastTwo' && levels.length < 2) fail('atLeastTwoGroups', values);
    },
    // Groups whose rows have no value in the column compared: leaving them out would answer another question.
    // usable: whether a cell of the outcome counts.
    emptyGroups(variable, label, outcome, levels, usable) {
      const empty = levels.map(String).filter((level) => !executionDataset.rows.some((row) => String(row[variable.name]) === level && usable(row[outcome.name])));
      if (empty.length) fail('emptyGroups', { field: t(label), column: columnLabel(variable), outcome: columnLabel(outcome), groups: empty.join(', ') });
    },
    // Categories in words can be ranked only in the order someone gave them.
    orderSet(variable, label) {
      if (!variable.levels?.length) fail('orderUnset', { field: t(label), column: columnLabel(variable) });
    },
    noValues(variable, label) {
      fail('noValues', { field: t(label), column: columnLabel(variable) });
    },
  };
}
