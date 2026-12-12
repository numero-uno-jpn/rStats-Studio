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
