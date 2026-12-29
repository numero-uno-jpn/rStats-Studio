// The predictors of a discriminant analysis: columns of numbers as amounts, columns of words as categories (each category but the
// first has a coefficient, as in R). With categories only, this is Hayashi's quantification method II.
import { categoryName, formulaName } from '../../services/formula-words.js';

const isBlank = (value) => value === null || value === undefined || value === '';
const isAmount = (variable) => ['number', 'integer'].includes(variable.type);
const nameOf = (variable) => variable.label || variable.name;

/** { data, terms: [{ key, name, variable, id, category?, first? }] }: `data` has one column for each term. */
export function discriminantTerms(rows, predictors) {
  const data = {};
  const terms = [];
  predictors.forEach((variable) => {
    const own = formulaName(variable.name);
    const cells = rows.map((row) => row[variable.name]);
    if (isAmount(variable)) {
      data[own] = cells.map((cell) => cell ?? null);
      terms.push({ key: own, name: nameOf(variable), variable: nameOf(variable), id: variable.id });
      return;
    }
    const levels = [...new Set(cells.filter((cell) => !isBlank(cell)).map(String))].sort();
    levels.slice(1).forEach((category) => {
      const key = categoryName(variable.name, category);
      data[key] = cells.map((cell) => (isBlank(cell) ? null : Number(String(cell) === category)));
      terms.push({ key, name: `${nameOf(variable)}: ${category}`, variable: nameOf(variable), id: variable.id, category, first: levels[0] });
    });
    // One category only: it separates nothing, which the fit says by itself.
    if (levels.length < 2) { data[own] = cells.map((cell) => (isBlank(cell) ? null : 0)); terms.push({ key: own, name: nameOf(variable), variable: nameOf(variable), id: variable.id }); }
  });
  return { data, terms };
}

/** New cases, one cell for each predictor, as one number for each term. Returns null in place of a case with an unknown category. */
export function termsOfCases(cases, terms, predictors) {
  return cases.map((cells) => {
    const row = [];
    for (const [i, variable] of predictors.entries()) {
      const own = terms.filter((term) => term.id === variable.id);
      if (isAmount(variable) || !own[0].category) { row.push(isAmount(variable) ? Number(cells[i]) : 0); continue; }
      if (![own[0].first, ...own.map(({ category }) => category)].includes(cells[i])) return null;
      row.push(...own.map(({ category }) => Number(cells[i] === category)));
    }
    return row;
  });
}

/** How many cases of each group were put in each group: { groups, counts, right, n }. */
export function classification(groups, actual, predicted) {
  const counts = groups.map(() => groups.map(() => 0));
  actual.forEach((group, i) => {
    const [a, b] = [groups.indexOf(String(group)), groups.indexOf(String(predicted[i]))];
    if (a >= 0 && b >= 0) counts[a][b] += 1;
  });
  return { groups, counts, right: counts.reduce((sum, row, i) => sum + row[i], 0), n: counts.flat().reduce((sum, value) => sum + value, 0) };
}
