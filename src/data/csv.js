function detectDelimiter(input) {
  let quoted = false;
  const counts = { ',': 0, ';': 0, '\t': 0 };
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (char === '"') {
      if (quoted && input[i + 1] === '"') i += 1;
      else quoted = !quoted;
    } else if (!quoted && (char === '\n' || char === '\r')) {
      break;
    } else if (!quoted && Object.hasOwn(counts, char)) {
      counts[char] += 1;
    }
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export function parseCsv(input, delimiter) {
  const text = String(input).replace(/^\uFEFF/, '');
  const separator = delimiter || detectDelimiter(text);
  if (![',', ';', '\t'].includes(separator)) throw new Error('Unsupported delimiter.');

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  let afterQuote = false;
  let cellWasQuoted = false;
  const pushCell = () => {
    row.push({ value: cell, quoted: cellWasQuoted });
    cell = '';
    cellWasQuoted = false;
  };

  const finishRow = () => {
    pushCell();
    // Ignore physically blank lines, but preserve records containing delimiters
    // or quoted empty fields (both represent actual observations).
    if (row.length > 1 || row[0] !== '' || afterQuote) rows.push(row);
    row = [];
    cell = '';
    afterQuote = false;
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
          afterQuote = true;
        }
      } else {
        cell += char;
      }
      continue;
    }

    if (afterQuote) {
      if (char === separator) {
        pushCell();
        afterQuote = false;
      } else if (char === '\n' || char === '\r') {
        if (char === '\r' && text[i + 1] === '\n') i += 1;
        finishRow();
      } else {
        throw new Error('CSV contains unexpected characters after a quoted field.');
      }
      continue;
    }

    if (char === '"') {
      if (cell !== '') throw new Error('CSV contains a quote inside an unquoted field.');
      quoted = true;
      cellWasQuoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      finishRow();
    } else {
      cell += char;
    }
  }

  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  if (cell !== '' || row.length > 0 || afterQuote) finishRow();
  if (rows.length < 2) throw new Error('CSV requires a header and at least one data row.');

  const names = rows.shift().map((field, index) => {
    const cleaned = field.value.trim() || ('Variable ' + (index + 1));
    return cleaned === '__rowId' ? '__rowId (data)' : cleaned;
  });
  if (new Set(names).size !== names.length) throw new Error('Column names must be unique.');

  const variables = names.map((name, column) => {
    const values = rows.map((cells) => cells[column] ?? { value: '', quoted: false });
    if (rows.some((cells) => cells.length > names.length)) {
      throw new Error('A data row contains more fields than the header.');
    }
    const protectedText = /(^|[^a-z])(id|identifier|code|zip|postal|subject|patient|record|mrn)([^a-z]|$)/i.test(name);
    const hasLeadingZero = values.some((value) => /^0\d+$/.test(value.trim()));
    const numeric = !protectedText && !hasLeadingZero
      && values.some((field) => field.value.trim() !== '')
      && values.every((field) => field.value.trim() === '' ? !field.quoted : Number.isFinite(Number(field.value)));
    return {
      id: 'var-' + (column + 1),
      name,
      type: numeric ? 'number' : 'text',
      role: numeric ? 'continuous' : 'nominal',
      label: name,
    };
  });

  const data = rows.map((cells, index) => {
    const record = { __rowId: String(index + 1) };
    variables.forEach((variable, column) => {
      const field = cells[column] ?? { value: '', quoted: false };
      const rawValue = field.value;
      const trimmedValue = rawValue.trim();
      record[variable.name] = rawValue === '' && !field.quoted
        ? null
        : variable.type === 'number' ? Number(trimmedValue) : rawValue;
    });
    return record;
  });
  return { id: 'import-' + Date.now(), name: 'Imported dataset', revision: 0, variables, rows: data };
}

function escapeDelimited(value, delimiter) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (text === '') return '""';
  return text.includes(delimiter) || /["\r\n]/.test(text) || text !== text.trim()
    ? '"' + text.replaceAll('"', '""') + '"'
    : text;
}

export function serializeDelimited(dataset, delimiter = ',') {
  if (!dataset || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    throw new TypeError('A valid dataset is required.');
  }
  if (delimiter !== ',' && delimiter !== '\t') {
    throw new Error('Only comma and tab delimiters are supported for export.');
  }
  const names = dataset.variables.map((variable) => variable.name);
  return [
    names.map((name) => escapeDelimited(name, delimiter)).join(delimiter),
    ...dataset.rows.map((row) => names.map((name) => escapeDelimited(row[name], delimiter)).join(delimiter)),
  ];
}

export function serializeCsv(dataset) { return serializeDelimited(dataset, ','); }
export function serializeTsv(dataset) { return serializeDelimited(dataset, '\t'); }
