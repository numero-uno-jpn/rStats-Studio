// Declaration-derived discriminated-union detection for API option schemas.
// Only a shared, unique string-literal property qualifies; ambiguous unions stay JSON.
export function findDiscriminator(branches) {
  if (!Array.isArray(branches) || branches.length < 2) return null;
  const first = branches[0]?.fields || [];
  const candidates = first.filter((field) =>
    field.kind === 'select' &&
    Array.isArray(field.values) &&
    field.values.length === 1 &&
    typeof field.values[0] === 'string'
  );
  for (const candidate of candidates) {
    const discriminator = candidate.key;
    const values = branches.map((branch) => {
      const field = (branch.fields || []).find((item) => item.key === discriminator);
      return field?.kind === 'select' && field.values?.length === 1 ? field.values[0] : undefined;
    });
    if (values.some((value) => typeof value !== 'string')) continue;
    if (new Set(values).size !== branches.length) continue;
    return {
      discriminator,
      variants: branches.map((branch, index) => ({
        name: branch.name || values[index],
        value: values[index],
        fields: branch.fields,
      })),
    };
  }
  return null;
}


export function classifySimpleUnionBranches(branches) {
  const normalized = [...new Set((branches || []).map((part) => String(part).trim().replace(/^\((.*)\)$/, '$1').replace(/\s+/g, ' ')))].sort();
  const key = normalized.join('|');
  const supported = new Map([
    ['null|number', 'nullableNumber'],
    ['EffectSize|null', 'nullableNumberOrString'],
    ['false|null|string', 'nullableStringOrFalse'],
    ['boolean|readonly string[]', 'booleanOrStringArray'],
    ['boolean|readonly boolean[]', 'booleanOrBooleanArray'],
    ['null|string', 'nullableString'],
    ['boolean|null', 'nullableBoolean'],
    ['Float64Array|readonly number[]', 'array'],
    ['number|readonly number[]', 'numberOrArray'],
    ['readonly string[]|string', 'stringOrArray'],
    ['Sample|string', 'numberArrayOrString'],
    ['boolean|number', 'booleanOrNumber'],
    ['boolean|readonly number[]', 'booleanOrArray'],
    ['number|string', 'numberOrString'],
    ['"auto"|number', 'numberOrString'],
    ['"cv"|number', 'numberOrString'],
    ['QccStdDevMethod|number', 'numberOrString'],
    ['false|number', 'numberOrBoolean'],
    ['null|readonly string[]|string', 'nullableStringOrArray'],
    ['AovEzEffectSize|readonly AovEzEffectSize[]', 'stringOrArray'],
    ['ContrastMethod|readonly ContrastMethod[]', 'stringOrArray'],
    ['RmaCorrectionTo|readonly RmaCorrectionTo[]', 'stringOrArray'],
    ['RmaMvStruct|readonly RmaMvStruct[]', 'stringOrArray'],
    ['XlsxColType|readonly XlsxColType[]', 'stringOrArray'],
  ]);
  const quoted = (part) => (part.startsWith('"') && part.endsWith('"')) || (part.startsWith("'") && part.endsWith("'"));
  const numericTuple = (part) => part === 'readonly [number, number]';
  if (normalized.length === 2 && normalized.includes('readonly number[]') && normalized.some(numericTuple)) return 'array';
  const numericArray = (part) => part === 'readonly number[]' || part === 'number[]';
  if (normalized.some(numericArray) && normalized.filter((part) => !numericArray(part)).length && normalized.filter((part) => !numericArray(part)).every(quoted)) return 'stringOrArray';
  const numericStringChoices = normalized.filter((part) => part !== 'number' && !numericArray(part));
  if (normalized.includes('number') && normalized.some(numericArray) && numericStringChoices.length > 0 && numericStringChoices.every(quoted)) return 'numberStringOrArray';
  const stringLiteralChoices = normalized.filter(quoted);
  if (normalized.includes('number') && stringLiteralChoices.length > 0 && normalized.every((part) => part === 'number' || quoted(part))) return 'numberOrString';
  return supported.get(key) || null;
}
