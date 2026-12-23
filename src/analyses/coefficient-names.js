// The names of the coefficients of a model with a formula, for the result tables (<id>/table.js).

/** The text of a formula with the names of the columns instead of v1, v2, … (their position in the data). */
export function withNames(text, columns) {
  return String(text).replace(/(?<![\p{L}\p{N}_.])v(\d+)(?![\p{L}\p{N}_.])/gu, (short, position) => {
    const variable = columns.get(Number(position));
    return variable ? variable.label || variable.name : short;
  }).replace(/^factor\((.*)\)$/, '$1');
}

/** The parts of a term, "v1:log(v2)" → ["v1", "log(v2)"]: a colon within parentheses separates nothing. */
function partsOf(term) {
  const parts = [''];
  let depth = 0;
  for (const letter of term) {
    if (letter === '(') depth += 1;
    if (letter === ')') depth -= 1;
    if (letter === ':' && depth === 0) parts.push(''); else parts[parts.length - 1] += letter;
  }
  return parts;
}

/** The category (or the number of the contrast) of each part of a coefficient's name; null when it cannot be read. */
function levelsOf(name, parts, choices) {
  const [part, ...others] = parts;
  if (!name.startsWith(part)) return null;
  const rest = name.slice(part.length);
  for (const choice of choices(part)) {
    if (!rest.startsWith(choice)) continue;
    const left = rest.slice(choice.length);
    if (!others.length) { if (left === '') return [choice]; continue; }
    const found = left.startsWith(':') ? levelsOf(left.slice(1), others, choices) : null;
    if (found) return [choice, ...found];
  }
  return null;
}

/**
 * What each coefficient of a model is: { name, compares }. The name has the reference category where there is one;
 * `compares` is false for an intercept and for the categories of a model without one: their exponentials are no ratios.
 */
export function describeCoefficients(fit, columns, T) {
  const xlevels = fit.formulaInfo?.xlevels ?? {};
  const contrasts = fit.fitOptions?.contrasts ?? {};
  const treatment = (part) => (contrasts[part] ?? 'contr.treatment') === 'contr.treatment';
  // Polynomial contrasts are named by their degree, as in R: size.L, size.Q, size.C, size^4.
  const degrees = (part) => (contrasts[part] === 'contr.poly' ? xlevels[part].slice(1).map((_, i) => ['.L', '.Q', '.C'][i] ?? `^${i + 1}`) : []);
  // The longest first: "ab" is not the category "a" followed by something else.
  const choices = (part) => (xlevels[part] ? [...degrees(part), ...xlevels[part].map(String), ...xlevels[part].map((_, i) => String(i + 1))].sort((a, b) => b.length - a.length) : ['']);
  return fit.coefNames.map((name, index) => {
    if (name === '(Intercept)') return { name: T('intercept'), compares: false };
    const term = fit.termLabels?.[fit.assign?.[index] - 1];
    const parts = term ? partsOf(term) : [];
    const levels = term ? levelsOf(name, parts, choices) : null;
    if (!levels) return { name: withNames(name, columns), compares: true };
    // Without an intercept a factor has a coefficient for every category, whatever its contrasts.
    const [part] = parts;
    const everyCategory = parts.length === 1 && xlevels[part]?.length === fit.assign.filter((item) => item === fit.assign[index]).length;
    const texts = parts.map((one, i) => withNames(one, columns) + (degrees(one).includes(levels[i]) ? levels[i] : levels[i] ? `: ${treatment(one) || everyCategory ? '' : `${T('contrast')} `}${levels[i]}` : ''));
    // A factor on its own, whose first category has no coefficient, is compared with that category.
    const first = xlevels[part]?.[0];
    const reference = parts.length === 1 && levels[0] && treatment(part) && !everyCategory;
    return { name: texts.join(' × ') + (reference ? ` (${T('reference', { level: first })})` : ''), compares: !everyCategory };
  });
}

/** Only the names. */
export const coefficientNames = (fit, columns, T) => describeCoefficients(fit, columns, T).map((item) => item.name);
