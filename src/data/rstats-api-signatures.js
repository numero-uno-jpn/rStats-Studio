import { apiSignatures } from './rstats-api-signatures.generated.js';

export function getApiSignature(area, name) {
  return apiSignatures?.[area]?.[name] || null;
}

export function getGeneratedArgumentSchema(area, name) {
  const signatures = getApiSignature(area, name)?.signatures || [];
  if (!signatures.length) return null;
  const count = Math.max(...signatures.map((signature) => signature.params.length));
  const parameters = Array.from({ length:count }, (_, index) => {
    const candidates = signatures.map((signature) => signature.params[index]).filter(Boolean);
    const primary = candidates[0];
    if (!primary) return null;
    return {
      ...primary,
      optional:candidates.some((parameter) => parameter.optional),
      rest:candidates.some((parameter) => parameter.rest),
      type:[...new Set(candidates.map((parameter) => parameter.type))].join(' | '),
      values:[...new Set(candidates.flatMap((parameter) => parameter.values || []))],
      kind:[...new Set(candidates.map((parameter) => parameter.kind || 'json'))].length > 1 ? 'json' : primary.kind,
    };
  }).filter(Boolean);
  return parameters
    .filter((parameter) => parameter.rest || !/(?:Options|Control)\b/.test(parameter.type))
    .map((parameter) => ({
      label:parameter.name,
      optional:Boolean(parameter.optional),
      kind:parameter.rest ? 'json' : (parameter.kind || 'json'),
      rest:Boolean(parameter.rest),
      values:parameter.values || [],
      value:parameter.rest ? '[]' : (parameter.defaultValue ?? ''),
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
