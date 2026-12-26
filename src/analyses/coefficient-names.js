// The names of the coefficients of a model with a formula, for the result tables (<id>/table.js).
import { changeWords } from '../services/formula-words.js';

/** The text of a formula with the columns as they are called in the data. `columns`: columnsByName (services/result-names.js). */
export function withNames(text, columns) {
  return changeWords(text, (word) => {
    const variable = columns.get(word);
    return variable && (variable.label || variable.name);
  }).replace(/^factor\((.*)\)$/, '$1');
}

/** The parts of a term, "age:log(dose)" → ["age", "log(dose)"]: a colon within parentheses separates nothing. */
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

/** The names of coefficients that come without their terms (an ordinal regression): age16 → "age: 16". */
export function joinedNames(names, xlevels, columns) {
  const found = new Map(Object.entries(xlevels ?? {}).flatMap(([part, levels]) => levels.map((level) => [part + level, `${withNames(part, columns)}: ${level}`])));
  return names.map((name) => found.get(name) ?? partsOf(name).map((part) => found.get(part) ?? withNames(part, columns)).join(' × '));
}

/** Only the names. */
export const coefficientNames = (fit, columns, T) => describeCoefficients(fit, columns, T).map((item) => item.name);

/**
 * The same for coefficients that come without their terms (ordinal and mixed models, survival, meta-regression), read from the
 * categories: { name, compares }. `xlevels`, `contrasts`: those of the fit; `fit`: with its terms, where they are known.
 */
export function describeNames(names, { fit, xlevels = {}, contrasts = {} }, columns, T) {
  if (fit?.assign && fit.termLabels && fit.coefNames?.length === names.length && names.every((name, i) => name === fit.coefNames[i])) return describeCoefficients(fit, columns, T);
  const factors = Object.keys(xlevels).sort((a, b) => b.length - a.length);
  const named = (part) => withNames(part, columns).replace(/^factor\(([^,()]+),.*\)$/, '$1').replace(/^([^,()]+), *levels *=.*$/, '$1');
  const read = (part) => {
    for (const factor of factors) {
      if (!part.startsWith(factor)) continue;
      const rest = part.slice(factor.length);
      const treatment = (contrasts[factor] ?? 'contr.treatment') === 'contr.treatment';
      if (treatment && xlevels[factor].map(String).includes(rest)) return { name: `${named(factor)}: ${rest}`, first: xlevels[factor][0], own: rest === String(xlevels[factor][0]) };
      if (/^(\.[LQC]|\^\d+)$/.test(rest)) return { name: named(factor) + rest };
      if (!treatment && rest) return { name: `${named(factor)}: ${T('contrast')} ${rest}` };
    }
    const coded = /^factor\(([^,()]+),.*\)(.+)$/.exec(part);
    return { name: coded ? `${named(coded[1])}: ${coded[2]}` : named(part) };
  };
  // Without an intercept a factor has a coefficient for its first category, too.
  const whole = new Set(factors.filter((factor) => names.includes(factor + xlevels[factor][0])));
  return names.map((name) => {
    if (/^(\(Intercept\)|intrcpt|intercept)$/.test(name)) return { name: T('intercept'), compares: false };
    if (/.\|./.test(name)) return { name, compares: false };
    const parts = partsOf(name).map(read);
    const every = [...whole].some((factor) => name.startsWith(factor));
    const reference = parts.length === 1 && parts[0].first !== undefined && !every;
    return { name: parts.map((part) => part.name).join(' × ') + (reference ? ` (${T('reference', { level: parts[0].first })})` : ''), compares: !every };
  });
}
