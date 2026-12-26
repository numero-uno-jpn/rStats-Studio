// What a card of "Load example" says: what the example looks into, what the data are, and the columns (or typed values) it uses.
import { bindingText, generatedSectionLabel } from '../generated/catalog.js';
import { exampleColumns, modelFunction } from '../generated/examples.js';
import { exampleCardMessages, exampleDataTexts, examplePurposes } from '../i18n/example-texts.js';
import { presetColumns, presetDataName } from './analysis-presets.js';
import { presetDatasets } from './preset-datasets/index.js';

const SHOWN = 4;
const inLocale = (text, locale) => text?.[locale] ?? text?.en ?? '';
const shortened = (items) => items.slice(0, SHOWN).join(', ') + (items.length > SHOWN ? ', …' : '');
const valueText = (value) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value)?.replaceAll(',', ', ') ?? '';
  return text.length > 40 ? `${text.slice(0, 39)}…` : text;
};

const dataTexts = ({ data }) => (data?.dataset ? presetDatasets[data.dataset] : exampleDataTexts[data?.sample ?? data?.builtin]);
/** The name of an example's data, as its card and the message after loading say it. */
export const exampleDataName = (preset, locale = 'en') => inLocale(dataTexts(preset)?.name, locale) || presetDataName(preset, locale);

/**
 * @param label the label the example had as one line, for one without a text of its own
 * @param controlNames control path → its name in the form (of a generated analysis, once its texts are loaded)
 * @returns {{ title: string, description: string, uses: { name: string, text: string } | null }}
 */
export function exampleCard(preset, label, locale = 'en', controlNames = {}) {
  const copy = exampleCardMessages[locale] ?? exampleCardMessages.en;
  const data = dataTexts(preset);
  const { binding, overload, example } = preset.generated ?? {};
  const own = inLocale(examplePurposes[preset.id], locale) || bindingText(example?.label, locale);
  // Of an analysis with several examples: the form of the data that each is for.
  const form = binding?.overloads.filter((item) => item.example).length > 1 ? bindingText(overload.label, locale) : '';
  const named = (title) => (form ? `${title} — ${form}` : title);
  if (!preset.data) {
    const values = Object.entries(example?.values ?? {}).map(([path, value]) => `${controlNames[path] ?? path.split('.').at(-1)} = ${valueText(value)}`);
    return { title: own || (values.length ? named(copy.valuesOnly) : label), description: values.length ? copy.noData : copy.asIs, uses: values.length ? { name: copy.values, text: shortened(values) } : null };
  }
  const columns = example ? exampleColumns(example) : presetColumns(preset);
  const models = [...new Set(Object.values(example?.models ?? {}).flat().map(modelFunction))].map((fn) => generatedSectionLabel('rs:' + fn, locale));
  const name = exampleDataName(preset, locale);
  return {
    title: own || (example ? named(name) : label),
    description: inLocale(data?.description, locale) || name,
    uses: columns.length ? { name: copy.columns, text: shortened(columns) } : models.length ? { name: copy.models, text: shortened(models) } : { name: copy.columns, text: copy.allColumns },
  };
}
