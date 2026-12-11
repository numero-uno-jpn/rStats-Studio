import { apiSignatures } from './rstats-api-signatures.generated.js';

export function getApiSignature(area, name) {
  return apiSignatures?.[area]?.[name] || null;
}

export function getGeneratedArgumentSchema(area, name) {
  const signature = getApiSignature(area, name)?.signatures?.[0];
  if (!signature) return null;
  return signature.params
    .filter((parameter) => !parameter.rest && !/(?:Options|Control)\b/.test(parameter.type))
    .map((parameter) => ({
      label:parameter.name,
      optional:Boolean(parameter.optional),
      kind:parameter.kind || 'json',
      value:parameter.defaultValue ?? '',
      role:/group|factor|treatment|arm|strata/i.test(parameter.name) ? 'categorical' : 'continuous',
      description:parameter.description || parameter.type,
    }));
}

export function getGeneratedOptionSchema(area, name) {
  const record = getApiSignature(area, name);
  if (!record) return null;
  const fields = new Map();
  for (const signature of record.signatures || []) {
    for (const field of signature.optionFields || []) {
      const options = (field.values || []).map((value) => ({ value, label:value }));
      fields.set(field.key, {
        key:field.key,
        type:field.kind || 'json',
        default:field.default,
        min:field.min,
        max:field.max,
        step:field.step,
        options,
        description:field.description || field.type,
      });
    }
  }
  return fields.size ? { title:name + ' options (from TypeScript declarations)', fields:[...fields.values()] } : null;
}
