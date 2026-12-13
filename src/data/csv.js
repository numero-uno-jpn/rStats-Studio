function detectDelimiter(firstLine) {
  let quoted = false;
  const counts = { ',': 0, ';': 0, '\t': 0 };
  for (let i = 0; i < firstLine.length; i += 1) {
    const char = firstLine[i];
    if (char === '"') {
      if (quoted && firstLine[i + 1] === '"') i += 1;
      else quoted = !quoted;
    } else if (!quoted && Object.hasOwn(counts, char)) counts[char] += 1;
  }
  return Object.entries(counts).sort((a,b) => b[1]-a[1])[0][0];
}

export function parseCsv(input, delimiter) {
  const text = String(input).replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const separator = delimiter || detectDelimiter(firstLine);
  if (![',',';','\t'].includes(separator)) throw new Error('Unsupported delimiter.');
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i += 1; }
      else quoted = !quoted;
    } else if (char === separator && !quoted) {
      row.push(cell); cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((value) => value !== '')) rows.push(row);
      row = []; cell = '';
    } else cell += char;
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  row.push(cell);
  if (row.some((value) => value !== '')) rows.push(row);
  if (rows.length < 2) throw new Error('CSV requires a header and at least one data row.');

  const names = rows.shift().map((name, index) => {
    const cleaned = name.trim() || ('Variable ' + (index + 1));
    return cleaned === '__rowId' ? '__rowId (data)' : cleaned;
  });
  if (new Set(names).size !== names.length) throw new Error('Column names must be unique.');
  const variables = names.map((name, column) => {
    const values = rows.map((cells) => cells[column] ?? '');
    if (rows.some((cells) => cells.length > names.length)) throw new Error('A data row contains more fields than the header.');
    const protectedText = /(^|[^a-z])(id|identifier|code|zip|postal|subject|patient|record|mrn)([^a-z]|$)/i.test(name);
    const hasLeadingZero = values.some((value) => /^0\d+$/.test(value.trim()));
    const numeric = !protectedText && !hasLeadingZero &&
      values.some((value) => value.trim() !== '') &&
      values.every((value) => value.trim() === '' || Number.isFinite(Number(value)));
    return { id: 'var-' + (column + 1), name, type: numeric ? 'number' : 'text', role: numeric ? 'continuous' : 'nominal', label: name };
  });
  const data = rows.map((cells, index) => {
    const record = { __rowId: String(index + 1) };
    variables.forEach((variable, column) => {
      const rawValue = cells[column] ?? '';
      const trimmedValue = rawValue.trim();
      record[variable.name] = rawValue === '' || (variable.type === 'number' && trimmedValue === '')
        ? null
        : variable.type === 'number' ? Number(trimmedValue) : rawValue;
    });
    return record;
  });
  return { id: 'import-' + Date.now(), name: 'Imported dataset', revision: 0, variables, rows: data };
}

function escapeDelimited(value, delimiter) {
  const text = value === null || value === undefined ? '' : String(value);
  return text.includes(delimiter) || /["\r\n]/.test(text)
    ? '"' + text.replaceAll('"', '""') + '"'
    : text;
}

export function serializeDelimited(dataset, delimiter = ',') {
  if (!dataset || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    throw new TypeError('A valid dataset is required.');
  }
  if (delimiter !== ',' && delimiter !== '\t') throw new Error('Only comma and tab delimiters are supported for export.');
  const names = dataset.variables.map((variable) => variable.name);
  return [
    names.map((name) => escapeDelimited(name, delimiter)).join(delimiter),
    ...dataset.rows.map((row) => names.map((name) => escapeDelimited(row[name], delimiter)).join(delimiter)),
  ];
}

export function serializeCsv(dataset) { return serializeDelimited(dataset, ','); }
export function serializeTsv(dataset) { return serializeDelimited(dataset, '\t'); }