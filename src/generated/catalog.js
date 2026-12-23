// The analyses with a generated form: one Notebook section per binding, `rs:<function name>`.
import { bindings } from './bindings/index.js';

export const GENERATED_PREFIX = 'rs:';
const byFunction = new Map(bindings.map((binding) => [binding.fn, binding]));

export const isGeneratedSection = (section) => typeof section === 'string' && section.startsWith(GENERATED_PREFIX);
export const generatedSection = (binding) => GENERATED_PREFIX + binding.fn;

/** The binding of a section `rs:<function name>`, or null. */
export function bindingFor(section) {
  return isGeneratedSection(section) ? byFunction.get(section.slice(GENERATED_PREFIX.length)) ?? null : null;
}

/** A binding's text in a locale (bindings have English and Japanese; other locales show the English). */
export const bindingText = (text, locale) => text?.[locale] ?? text?.en ?? '';

/** The name of a generated analysis. The function name is not shown (it is a search term); tests/ui-wording.test.js keeps the names apart. */
export function generatedSectionLabel(section, locale) {
  const binding = bindingFor(section);
  return binding ? bindingText(binding.title, locale) : null;
}

/** The generated analyses for the analysis catalogue, by Studio category: { category, id, terms }. */
export function generatedCatalogueMethods() {
  return bindings.map((binding) => ({
    category: binding.category,
    id: generatedSection(binding),
    terms: [binding.fn, ...Object.values(binding.terms ?? {}).flat()],
  }));
}

/** The analysis catalogue with the generated analyses added to their categories (after the dedicated ones). */
export function catalogueWithGenerated(groups) {
  const methods = generatedCatalogueMethods();
  return groups.map((group) => ({
    ...group,
    methods: [...group.methods, ...methods.filter((method) => method.category === group.id).map(({ id, terms }) => ({ id, terms }))],
  }));
}
