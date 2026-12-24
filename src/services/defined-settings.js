// What the definition of a function says about a field of a dedicated screen (src/data/engine-settings.js).
import { ENGINE_DEFINITIONS } from '../data/engine-definitions.js';

/** { min, max } of the setting; what the screen itself says comes first. */
export function definedRange(name, { min, max } = {}) {
  const definition = ENGINE_DEFINITIONS[name];
  return { min: min ?? definition?.min, max: max ?? definition?.max };
}

/**
 * The choices in the order of the screen, and after them those only the definition has: a later version of rStats.js may have
 * more. A screen that names its choices itself ({ value, name }) knows which ones apply, and keeps them.
 */
export function definedChoices(name, given) {
  const choices = ENGINE_DEFINITIONS[name]?.choices;
  if (!choices || given.some((item) => item && typeof item === 'object')) return given;
  return [...given, ...choices.filter((value) => !given.some((own) => String(own) === String(value)))];
}
