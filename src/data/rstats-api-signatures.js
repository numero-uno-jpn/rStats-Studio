import { apiSignatures } from './rstats-api-signatures.generated.js';

const primitiveUnionBranches = {
  nullableNumber:['null','number'],
  nullableNumberOrString:['null','number','string'],
  nullableString:['null','string'],
  nullableBoolean:['null','boolean'],
  nullableStringOrFalse:['false','null','string'],
  numberOrArray:['number','numberArray'],
  numberStringOrArray:['number','string','numberArray'],
  stringOrArray:['string','stringArray'],
  numberArrayOrString:['numberArray','string'],
  booleanOrNumber:['boolean','number'],
  booleanOrArray:['boolean','numberArray'],
  booleanOrStringArray:['boolean','stringArray'],
  booleanOrBooleanArray:['boolean','booleanArray'],
  numberOrString:['number','string'],
  numberOrBoolean:['number','boolean'],
  nullableStringOrArray:['null','string','stringArray'],
};
function primitiveBranches(field) {
  const kind = field.kind || 'json';
  if (kind === 'array') {
    if (field.itemKind === 'number') return ['numberArray'];
    if (field.itemKind === 'string') return ['stringArray'];
    if (field.itemKind === 'boolean') return ['booleanArray'];
    return null;
  }
  if (['number','string','boolean'].includes(kind)) return [kind];
  if (kind === 'numberStringOrArray') return ['number','string','numberArray'];
  return primitiveUnionBranches[kind] || null;
}
function mergePrimitiveUnionKind(variants) {
  const branches = new Set();
  for (const field of variants) {
    const fieldBranches = primitiveBranches(field);
    if (!fieldBranches) return null;
    fieldBranches.forEach((branch) => branches.add(branch));
  }
  const matches = Object.entries(primitiveUnionBranches).filter(([, candidate]) =>
    candidate.length === branches.size && candidate.every((branch) => branches.has(branch))
  );
  return matches[0]?.[0] || null;
}

export function getApiSignature(area, name) {
  return apiSignatures?.[area]?.[name] || null;
}

function splitTopLevelUnion(type) {
  const parts = [];
  let start = 0;
  let angle = 0, round = 0, square = 0, curly = 0;
  let quote = '';
  let escaped = false;
  for (let i = 0; i < type.length; i += 1) {
    const char = type[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'" || char === '\x60') { quote = char; continue; }
    if (char === '<') angle += 1;
    else if (char === '>' && type[i - 1] !== '=' && angle > 0) angle -= 1;
    else if (char === '(') round += 1;
    else if (char === ')' && round > 0) round -= 1;
    else if (char === '[') square += 1;
    else if (char === ']' && square > 0) square -= 1;
    else if (char === '{') curly += 1;
    else if (char === '}' && curly > 0) curly -= 1;
    else if (char === '|' && type[i - 1] !== '|' && type[i + 1] !== '|' && angle === 0 && round === 0 && square === 0 && curly === 0) {
      parts.push(type.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(type.slice(start).trim());
  return parts.filter(Boolean);
}

function isOptionsParameter(parameter) {
  if (parameter.rest) return false;
  const parts = splitTopLevelUnion(String(parameter.type || ''));
  return parts.length > 0 && parts.every((part) => /(?:Options|Control)\b/.test(part) || /^(?:null|undefined|void)$/.test(part));
}

export function getDefaultOverloadIndex(area, name) {
  const signatures = getApiSignature(area, name)?.signatures || [];
  if (signatures.length < 2) return 0;
  let bestIndex = 0;
  let bestScore = -Infinity;
  signatures.forEach((signature, index) => {
    const parameters = signature.params.filter((parameter) => !isOptionsParameter(parameter));
    const optionalCount = parameters.filter((parameter) => parameter.optional && !parameter.rest).length;
    const requiredCount = parameters.filter((parameter) => !parameter.optional && !parameter.rest).length;
    const score = optionalCount * 100 - requiredCount * 10;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });
  return bestIndex;
}

export function getGeneratedArgumentSchema(area, name, signatureIndex = null) {
  const allSignatures = getApiSignature(area, name)?.signatures || [];
  const signatures = Number.isInteger(signatureIndex)
    ? (allSignatures[signatureIndex] ? [allSignatures[signatureIndex]] : [])
    : allSignatures;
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
    .filter((parameter) => parameter.rest || !isOptionsParameter(parameter))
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

export function getGeneratedOptionSchema(area, name, signatureIndex = null) {
  const record = getApiSignature(area, name);
  if (!record) return null;
  const allSignatures = record.signatures || [];
  const signatures = Number.isInteger(signatureIndex)
    ? (allSignatures[signatureIndex] ? [allSignatures[signatureIndex]] : [])
    : allSignatures;
  const candidates = new Map();
  for (const signature of signatures) {
    for (const field of signature.optionFields || []) {
      if (!candidates.has(field.key)) candidates.set(field.key, []);
      candidates.get(field.key).push(field);
    }
  }
  const mergeFields = (fieldVariants) => {
    const grouped = new Map();
    for (const field of fieldVariants) {
      if (!grouped.has(field.key)) grouped.set(field.key, []);
      grouped.get(field.key).push(field);
    }
    return [...grouped].map(([key, variants]) => {
      const kinds = [...new Set(variants.map((field) => field.kind || 'json'))];
      const sourceTypes = [...new Set(variants.map((field) => field.type).filter(Boolean))];
      const values = [...new Set(variants.flatMap((field) => field.values || []))];
      const suggestions = [...new Set(variants.flatMap((field) => field.suggestions || []))];
      const itemKinds = [...new Set(variants.map((field) => field.itemKind).filter(Boolean))];
      const valueKinds = [...new Set(variants.map((field) => field.valueKind).filter(Boolean))];
      const valueOptions = [...new Set(variants.flatMap((field) => field.valueOptions || []))];
      const children = mergeFields(variants.flatMap((field) => field.children || []));
      const discriminators = [...new Set(variants.map((field) => field.discriminator).filter(Boolean))];
      const unionVariants = variants.flatMap((field) => field.variants || []);
      const mergedValue = (property) => {
        const propertyValues = variants.map((field) => field[property]);
        return new Set(propertyValues.map((value) => JSON.stringify(value))).size === 1 ? propertyValues[0] : undefined;
      };
      let type = kinds.length === 1 ? kinds[0] : (mergePrimitiveUnionKind(variants) || 'json');
      if (['array','numberOrArray','stringOrArray','numberArrayOrString','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','numberStringOrArray','nullableStringOrArray'].includes(type) && itemKinds.length !== 1) type = 'json';
      if (type === 'record' && valueKinds.length !== 1) type = 'json';
      if (type === 'discriminatedUnion' && discriminators.length !== 1) type = 'json';
      if (children.length && kinds.every((kind) => kind === 'object' || kind === 'json')) type = 'object';
      const mergedVariants = type === 'discriminatedUnion'
        ? [...new Set(unionVariants.map((variant) => variant.value))].map((value) => {
            const matches = unionVariants.filter((variant) => variant.value === value);
            return {
              value,
              name:String(value),
              fields:mergeFields(matches.flatMap((variant) => variant.fields || [])),
            };
          })
        : [];
      return {
        key,
        type,
        ...(type === 'discriminatedUnion' ? { discriminator:discriminators[0], variants:mergedVariants } : {}),
        ...(['array','numberOrArray','stringOrArray','numberArrayOrString','booleanOrArray','booleanOrStringArray','booleanOrBooleanArray','numberStringOrArray','nullableStringOrArray'].includes(type) ? { itemKind:itemKinds[0] } : {}),
        ...(type === 'record' ? { valueKind:valueKinds[0], valueOptions } : {}),
        sourceType:sourceTypes.join(' | '),
        optional:variants.some((field) => field.optional),
        default:mergedValue('default'),
        min:mergedValue('min'),
        max:mergedValue('max'),
        step:mergedValue('step'),
        values,
        suggestions,
        options:values.map((value) => ({ value, label:String(value) })),
        children,
        description:variants.find((field) => field.description)?.description || sourceTypes[0] || '',
      };
    });
  };
  const fields = mergeFields([...candidates.values()].flat());
  return fields.length ? { title:name + ' options (from TypeScript declarations)', fields } : null;
}
