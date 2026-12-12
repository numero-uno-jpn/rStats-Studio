import fs from 'node:fs/promises';
import path from 'node:path';
import { classifySimpleUnionBranches, findDiscriminator } from '../src/services/api-type-unions.js';

const root = process.cwd();
const packageRoot = path.join(root, 'node_modules', '@numero-uno-jpn', 'rstats');
const areas = ['distributions','tests','linalg','descriptive','numerics','special','mixed','regression','multivariate','timeseries','smoothing','causal','plot','emmeans','io','format','locales'];
const textCache = new Map();
const expectedVersion = '1.44.0';
const packageInfo = JSON.parse(await fs.readFile(path.join(packageRoot, 'package.json'), 'utf8'));
if (packageInfo.version !== expectedVersion) throw new Error('Expected rStats.js ' + expectedVersion + ', found ' + packageInfo.version + '. Update the API metadata generator deliberately.');

async function readText(file) {
  if (!textCache.has(file)) textCache.set(file, await fs.readFile(file, 'utf8'));
  return textCache.get(file);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
}
function splitTopLevel(source, separator = ',') {
  const parts = [];
  let start = 0, round = 0, square = 0, curly = 0, angle = 0, quote = '', escaped = false;
  for (let i = 0; i < source.length; i += 1) {
    if (!quote && source.startsWith('/*', i)) {
      const commentEnd = source.indexOf('*/', i + 2);
      if (commentEnd >= 0) { i = commentEnd + 1; continue; }
    }
    if (!quote && source.startsWith('//', i)) {
      const lineEnd = source.indexOf('\n', i + 2);
      if (lineEnd >= 0) { i = lineEnd; continue; }
      break;
    }
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '(') round += 1;
    else if (ch === ')') round -= 1;
    else if (ch === '[') square += 1;
    else if (ch === ']') square -= 1;
    else if (ch === '{') curly += 1;
    else if (ch === '}') curly -= 1;
    else if (ch === '<') angle += 1;
    else if (ch === '>' && source[i - 1] !== '=') angle -= 1;
    if (ch === separator && round === 0 && square === 0 && curly === 0 && angle === 0) {
      parts.push(source.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = source.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}
function findMatching(source, openIndex, openChar, closeChar) {
  let depth = 0, quote = '', escaped = false;
  for (let i = openIndex; i < source.length; i += 1) {
    if (!quote && source.startsWith('/*', i)) {
      const commentEnd = source.indexOf('*/', i + 2);
      if (commentEnd >= 0) { i = commentEnd + 1; continue; }
    }
    if (!quote && source.startsWith('//', i)) {
      const lineEnd = source.indexOf('\n', i + 2);
      if (lineEnd >= 0) { i = lineEnd; continue; }
      break;
    }
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === openChar) depth += 1;
    else if (ch === closeChar && !(closeChar === '>' && source[i - 1] === '=')) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}
function findStatementEnd(source, start) {
  let round = 0, square = 0, curly = 0, angle = 0, quote = '', escaped = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '(') round += 1;
    else if (ch === ')') round -= 1;
    else if (ch === '[') square += 1;
    else if (ch === ']') square -= 1;
    else if (ch === '{') curly += 1;
    else if (ch === '}') curly -= 1;
    else if (ch === '<') angle += 1;
    else if (ch === '>' && source[i - 1] !== '=') angle -= 1;
    else if (ch === ';' && round === 0 && square === 0 && curly === 0 && angle === 0) return i;
  }
  return source.length;
}
function cleanDoc(block) {
  return block.replace(/^\s*\/\*\*/, '').replace(/\*\/\s*$/, '').split('\n').map((line) => line.replace(/^\s*\* ?/, '').trimEnd()).join('\n').trim();
}
function precedingDoc(source, start) {
  const open = source.lastIndexOf('/**', start);
  const close = source.lastIndexOf('*/', start);
  if (open <= close || source.slice(close + 2, start).trim()) return '';
  const end = source.indexOf('*/', open);
  return end >= 0 ? cleanDoc(source.slice(open, end + 2)) : '';
}
function docDescription(doc) {
  return doc.split(/\n\s*\n|\n@/)[0].replace(/\n/g, ' ').trim().slice(0, 500);
}
function paramDescription(doc, name) {
  const lines = doc.split('\n');
  const index = lines.findIndex((line) => new RegExp('^@param\\s+' + escapeRegExp(name) + '(?:\\s|$)').test(line.trim()));
  if (index < 0) return '';
  const first = lines[index].trim().replace(new RegExp('^@param\\s+' + escapeRegExp(name) + '\\s*'), '');
  const parts = [first];
  for (let i = index + 1; i < lines.length && !/^@\w+/.test(lines[i].trim()); i += 1) parts.push(lines[i].trim());
  return parts.join(' ').trim();
}
function parseParam(param, doc) {
  const colon = splitTopLevel(param, ':');
  if (colon.length < 2) return null;
  const left = colon.shift().trim();
  const type = colon.join(':').trim();
  const match = left.match(/^(\.\.\.)?([A-Za-z_$][A-Za-z0-9_$]*)(\?)?$/);
  if (!match) return null;
  const name = match[2];
  const values = type.split('|').map((part) => part.trim()).flatMap((part) => {
    const stringValue = part.match(/^["']([^"']+)["']$/);
    if (stringValue) return [stringValue[1]];
    if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(part)) return [Number(part)];
    if (part === 'true' || part === 'false') return [part === 'true'];
    return [];
  });
  return { name, optional:Boolean(match[3]), rest:Boolean(match[1]), type, values, description:paramDescription(doc, name) };
}
function extractFunctionDeclarations(source, name) {
  const found = [];
  const escaped = escapeRegExp(name);
  const patterns = [
    new RegExp('export\\s+declare\\s+function\\s+' + escaped + '\\b', 'g'),
    new RegExp('export\\s+declare\\s+const\\s+' + escaped + '\\b\\s*:', 'g'),
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const start = match.index;
      let cursor = start + match[0].length;
      const genericStart = source.indexOf('<', cursor);
      const firstParen = source.indexOf('(', cursor);
      if (genericStart >= 0 && (firstParen < 0 || genericStart < firstParen)) {
        const genericEnd = findMatching(source, genericStart, '<', '>');
        if (genericEnd >= 0) cursor = genericEnd + 1;
      }
      const open = source.indexOf('(', cursor);
      if (open < 0) continue;
      const close = findMatching(source, open, '(', ')');
      if (close < 0) continue;
      const end = findStatementEnd(source, close + 1);
      const doc = precedingDoc(source, start);
      const paramsText = source.slice(open + 1, close);
      const params = splitTopLevel(paramsText).map((param) => parseParam(param, doc)).filter(Boolean);
      const tail = source.slice(close + 1, end).trim();
      const returnType = tail.replace(/^:\s*/, '').trim();
      const signature = source.slice(start, end).replace(/\s+/g, ' ').trim().replace(/;$/, '');
      found.push({ signature, params, returnType, description:docDescription(doc), doc, declarationKind:pattern.source.includes('function')?'function':'const' });
    }
  }
  return found;
}
function parseImports(source, file) {
  const imports = new Map();
  const pattern = /import(?:\s+type)?\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["']/g;
  for (const match of source.matchAll(pattern)) {
    const target = path.resolve(path.dirname(file), match[2].replace(/\.js$/, '.d.ts'));
    for (const item of splitTopLevel(match[1])) {
      const normalized = item.replace(/^type\s+/, '').trim();
      const [imported, local] = normalized.split(/\s+as\s+/).map((part) => part.trim());
      imports.set(local || imported, target);
    }
  }
  return imports;
}
function parseDefault(description) {
  const match = description.match(/\bDefault\s+`([^\`]+)`/i) || description.match(/\bdefault\s+`([^\`]+)`/i);
  if (!match) return undefined;
  const raw = match[1].trim();
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (raw === 'null') return null;
  if (/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) return Number(raw);
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) return raw.slice(1, -1);
  return raw;
}
function parseInlineObjectFields(type) {
  const value = type.trim();
  if (!value.startsWith('{')) return null;
  const close = findMatching(value, 0, '{', '}');
  if (close !== value.length - 1) return null;
  const body = value.slice(1, close);
  const fields = [];
  let cursor = 1;
  for (const segment of splitTopLevel(body, ';')) {
    const field = parseField(segment, value, cursor);
    if (field) fields.push(field);
    cursor += segment.length + 1;
  }
  return fields.length ? fields : null;
}
function parseLiteralValue(part) {
  const value = String(part).trim();
  const quoted = value.match(/^(['"])([\s\S]*)\1$/);
  if (quoted) return quoted[2];
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(value)) return Number(value);
  return undefined;
}
function parseField(segment, source, bodyStart) {
  const trimmed = segment.trim();
  if (!trimmed || trimmed.startsWith('[')) return null;
  const cleaned = trimmed.replace(/^(?:\/\*\*[\s\S]*?\*\/\s*)+/, '');
  const match = cleaned.match(/^(?:readonly\s+)?([A-Za-z_$][A-Za-z0-9_$]*)(\?)?\s*:\s*([\s\S]+)$/);
  if (!match) return null;
  const name = match[1];
  const relative = source.indexOf(match[0], bodyStart);
  const doc = relative >= 0 ? precedingDoc(source, relative) : '';
  const type = match[3].trim();
  const description = docDescription(doc);
  const unionParts = splitTopLevel(type, '|');
  const valueParts = unionParts.filter((part) => part.trim() !== 'undefined');
  const allowsUndefined = valueParts.length !== unionParts.length;
  const literals = valueParts.map(parseLiteralValue).filter((value) => value !== undefined);
  const literalUnion = unionParts.length > 0 && unionParts.every((part) => {
    const value = part.trim();
    return /^["'][^"']*["']$/.test(value) || /^(?:true|false|null|undefined|-?(?:\d+\.?\d*|\.\d+))$/.test(value);
  });
  const arrayLike = /\[[^\]]*\]|\b(?:ReadonlyArray|Array|ArrayLike)\s*</.test(type);
  const objectLike = /\b(?:Record|Map|Set|ReadonlyMap|ReadonlySet|Partial|Pick|Omit)\s*</.test(type) || /\{/.test(type);
  const primitiveArray = type.trim().match(/^(?:readonly\s+)?(number|string|boolean)\s*\[\s*\]$/)
    || type.trim().match(/^(?:ReadonlyArray|Array)\s*<\s*(number|string|boolean)\s*>$/);
  const itemKind = primitiveArray?.[1] || null;
  const recordMatch = type.trim().match(/^Record\s*<\s*string\s*,\s*([^,>]+)\s*>$/);
  const recordValueType = recordMatch?.[1]?.trim() || null;
  let kind = 'json';
  const simpleUnionKind = classifySimpleUnionBranches(valueParts);
  if (simpleUnionKind) kind = simpleUnionKind;
  else if (literalUnion && literals.length) kind = 'select';
  else if (itemKind) kind = 'array';
  else if (recordValueType) kind = 'record';
  else if (unionParts.length === 1 && !arrayLike && !objectLike && /\bboolean\b/.test(type)) kind = 'boolean';
  else if (unionParts.length === 1 && !arrayLike && !objectLike && /\bnumber\b/.test(type)) kind = 'number';
  else if (unionParts.length === 1 && !arrayLike && !objectLike && /\bstring\b/.test(type)) kind = 'string';
  let children = [];
  let discriminator;
  let variants;
  if (valueParts.length >= 2) {
    const branchFields = valueParts.map((part) => parseInlineObjectFields(part.trim()));
    if (branchFields.every(Boolean)) {
      const detected = findDiscriminator(branchFields.map((fields, index) => ({ name:String(index + 1), fields })));
      if (detected) {
        kind = 'discriminatedUnion';
        discriminator = detected.discriminator;
        variants = detected.variants;
      }
    }
  }
  if (type.startsWith('{') && unionParts.length === 1) {
    const open = type.indexOf('{');
    const close = findMatching(type, open, '{', '}');
    if (close > open) {
      const body = type.slice(open + 1, close);
      let cursor = open + 1;
      for (const childSegment of splitTopLevel(body, ';')) {
        const child = parseField(childSegment, type, cursor);
        if (child) children.push(child);
        cursor += childSegment.length + 1;
      }
      if (children.length) kind = 'object';
    }
  }
  const unionItemKind = (kind === 'array' && (/readonly\s+number\s*\[\]/.test(type) || /Float64Array/.test(type))) || ['numberOrArray','numberArrayOrString','booleanOrArray','numberStringOrArray'].includes(kind) ? 'number' : ['stringOrArray','nullableStringOrArray','booleanOrStringArray'].includes(kind) ? (/readonly\s+number\s*\[\]/.test(type) || /Sample/.test(type) ? 'number' : 'string') : kind === 'booleanOrBooleanArray' ? 'boolean' : null;
  return { key:name, optional:Boolean(match[2]) || allowsUndefined, type, kind, ...((itemKind || unionItemKind) ? { itemKind:itemKind || unionItemKind } : {}), ...(recordValueType ? { recordValueType } : {}), values:[...new Set(literals)], default:parseDefault(description), description, ...(children.length ? { children } : {}), ...(discriminator ? { discriminator, variants } : {}) };
}
async function resolveStringLiteralUnion(file, type, seen = new Set()) {
  const parts = splitTopLevel(type, '|').map((part) => part.trim());
  if (!parts.length) return null;
  const values = [];
  for (const part of parts) {
    const literal = part.match(/^"([^"]*)"|'([^']*)'$/);
    if (literal) { values.push(literal[1] ?? literal[2]); continue; }
    if (part === 'undefined') continue;
    if (/^[A-Z][A-Za-z0-9_$]*$/.test(part)) {
      const aliasValues = await resolveStringLiteralAlias(file, part, new Set(seen));
      if (!aliasValues?.length) return null;
      values.push(...aliasValues);
      continue;
    }
    return null;
  }
  return values.length ? [...new Set(values)] : null;
}
async function resolveTypeAlias(file, typeName, seen = new Set()) {
  const key = file + '::type::' + typeName;
  if (seen.has(key)) return null;
  seen.add(key);
  let source;
  try { source = await readText(file); } catch { return null; }
  const aliasPattern = new RegExp('(?:export\\s+)?type\\s+' + escapeRegExp(typeName) + '\\b\\s*=', 'm');
  const match = aliasPattern.exec(source);
  if (match) {
    const valueStart = match.index + match[0].length;
    const end = findStatementEnd(source, valueStart);
    return source.slice(valueStart, end).trim();
  }
  const target = parseImports(source, file).get(typeName);
  return target ? resolveTypeAlias(target, typeName, seen) : null;
}
async function resolveStringLiteralAlias(file, typeName, seen = new Set()) {
  const key = file + '::literal::' + typeName;
  if (seen.has(key)) return null;
  seen.add(key);
  let source;
  try { source = await readText(file); } catch { return null; }
  const aliasPattern = new RegExp('(?:export\\s+)?type\\s+' + escapeRegExp(typeName) + '\\b\\s*=', 'm');
  const match = aliasPattern.exec(source);
  if (match) {
    const valueStart = match.index + match[0].length;
    const end = findStatementEnd(source, valueStart);
    const aliasValue = source.slice(valueStart, end).trim();
    const values = await resolveStringLiteralUnion(file, aliasValue, seen);
    return values;
  }
  const target = parseImports(source, file).get(typeName);
  return target ? resolveStringLiteralAlias(target, typeName, seen) : null;
}
async function resolveLiteralUnionValues(file, type) {
  const parts = splitTopLevel(type, '|').map((part) => part.trim()).filter((part) => part !== 'undefined');
  if (parts.length < 2) return null;
  const values = [];
  for (const part of parts) {
    if (part === 'boolean') {
      values.push(true, false);
      continue;
    }
    const literal = parseLiteralValue(part);
    if (literal !== undefined) {
      values.push(literal);
      continue;
    }
    if (/^[A-Z][A-Za-z0-9_$]*$/.test(part)) {
      const aliasValues = await resolveStringLiteralAlias(file, part);
      if (!aliasValues?.length) return null;
      values.push(...aliasValues);
      continue;
    }
    return null;
  }
  return [...new Map(values.map((value) => [JSON.stringify(value), value])).values()];
}

async function resolveOptionField(file, field, seen, ownerTypeName, source) {
  if (field.kind === 'json' && /^[A-Z][A-Za-z0-9_$]*$/.test(field.type || '')) {
    const aliasType = await resolveTypeAlias(file, field.type);
    if (aliasType) {
      const aliasKind = classifySimpleUnionBranches(splitTopLevel(aliasType, '|'));
      if (aliasKind) {
        field.kind = aliasKind;
        if (aliasKind === 'array') field.itemKind = 'number';
      }
    }
  }
  if (field.kind === 'json') {
    // Resolve a closed string-literal alias used as either one value or a readonly array.
    // Use the same import-following resolver as string aliases; do not depend on the alias
    // being declared in the option interface's own source file.
    const aliasArray = field.type.match(/^(?:readonly\s+)?([A-Z][A-Za-z0-9_$]*)\s*\|\s*readonly\s+\1\s*\[\]$/)
      || field.type.match(/^readonly\s+([A-Z][A-Za-z0-9_$]*)\s*\[\]\s*\|\s*\1$/);
    if (aliasArray) {
      const values = await resolveStringLiteralAlias(file, aliasArray[1]);
      if (values?.length) {
        field.kind = 'stringOrArray';
        field.itemKind = 'string';
        field.suggestions = values;
      }
    }
    // Sample is explicitly a homogeneous numeric vector (readonly number[] | Float64Array).
    // A normal numeric array is a valid representation of either vector branch in the GUI.
    if (field.kind === 'json') {
      const parts = splitTopLevel(field.type, '|').map((part) => part.trim());
      const aliases = parts.filter((part) => /^[A-Z][A-Za-z0-9_$]*$/.test(part));
      if (parts.includes('number') && aliases.includes('Sample')) {
        const sampleType = await resolveTypeAlias(file, 'Sample');
        if (sampleType && /readonly\s+number\s*\[\]/.test(sampleType) && /Float64Array/.test(sampleType)) {
          field.kind = 'numberOrArray';
          field.itemKind = 'number';
        }
      } else if (parts.includes('boolean') && aliases.includes('Sample')) {
        const sampleType = await resolveTypeAlias(file, 'Sample');
        if (sampleType && /readonly\s+number\s*\[\]/.test(sampleType) && /Float64Array/.test(sampleType)) {
          field.kind = 'booleanOrArray';
          field.itemKind = 'number';
        }
      }
    }
  }
  if (field.kind === 'stringOrArray' && !field.suggestions?.length) {
    const aliasArray = field.type.match(/^(?:readonly\s+)?([A-Z][A-Za-z0-9_$]*)\s*\|\s*readonly\s+\1\s*\[\]$/)
      || field.type.match(/^readonly\s+([A-Z][A-Za-z0-9_$]*)\s*\[\]\s*\|\s*\1$/);
    if (aliasArray) {
      const values = await resolveStringLiteralAlias(file, aliasArray[1]);
      if (values?.length) {
        field.itemKind = 'string';
        field.suggestions = values;
      }
    }
  }
  if (field.kind === 'json') {
    const literalValues = await resolveLiteralUnionValues(file, field.type);
    if (literalValues?.length) {
      field.kind = 'select';
      field.values = literalValues;
    }
  }
  if (field.kind === 'json') {
    // A closed string literal choice combined with Sample (readonly number[] | Float64Array)
    // can be represented as a string-or-numeric-vector editor without changing element types.
    const parts = splitTopLevel(field.type, '|').map((part) => part.trim());
    if (parts.includes('Sample') && parts.some((part) => /^["']/.test(part)) &&
        parts.filter((part) => part !== 'Sample').every((part) => /^["'][\s\S]*["']$/.test(part))) {
      const sampleType = await resolveTypeAlias(file, 'Sample');
      if (sampleType && /readonly\s+number\s*\[\]/.test(sampleType) && /Float64Array/.test(sampleType)) {
        field.kind = 'stringOrArray';
        field.itemKind = 'number';
        field.suggestions = parts.filter((part) => /^["']/.test(part)).map((part) => parseLiteralValue(part));
      }
    }
  }
  if (field.kind === 'numberStringOrArray' && field.values?.length) {
    field.suggestions = field.values.filter((value) => typeof value === 'string');
  }
  if (field.kind === 'stringOrArray' && field.itemKind === 'number' && field.values?.length) {
    field.suggestions = field.values.filter((value) => typeof value === 'string');
  }
  if (field.kind === 'discriminatedUnion') {
    for (const variant of field.variants || []) {
      for (const child of variant.fields || []) await resolveOptionField(file, child, new Set(seen), ownerTypeName, source);
    }
    return;
  }
  if (field.kind === 'record') {
    const valueType = field.recordValueType || '';
    const values = await resolveStringLiteralUnion(file, valueType);
    if (values?.length) {
      field.valueKind = 'select';
      field.valueOptions = values;
    } else if (/^number$/.test(valueType)) field.valueKind = 'number';
    else if (/^boolean$/.test(valueType)) field.valueKind = 'boolean';
    else if (/^string$/.test(valueType)) field.valueKind = 'string';
    else field.kind = 'json';
  }
  if (field.kind === 'json') {
    const values = await resolveStringLiteralUnion(file, field.type);
    if (values?.length) {
      field.kind = 'select';
      field.values = values;
    } else if (/\(\s*string\s*&\s*\{\s*\}\s*\)/.test(field.type) || splitTopLevel(field.type, '|').some((part) => part.trim() === 'string')) {
      const aliases = [...field.type.matchAll(/\b[A-Z][A-Za-z0-9_$]*\b/g)].map((match) => match[0]);
      const suggestions = [...(field.values || [])];
      for (const alias of aliases) {
        const aliasValues = await resolveStringLiteralAlias(file, alias);
        if (aliasValues?.length) suggestions.push(...aliasValues);
      }
      if (suggestions.length) {
        field.kind = 'string';
        field.suggestions = [...new Set(suggestions)];
      }
    }
  }
  if (field.kind === 'numberOrString' || field.kind === 'nullableNumberOrString') {
    const aliases = [...field.type.matchAll(/\b[A-Z][A-Za-z0-9_$]*\b/g)].map((match) => match[0]);
    const suggestions = (field.values || []).filter((value) => typeof value === 'string');
    for (const alias of aliases) {
      const aliasType = await resolveTypeAlias(file, alias);
      if (aliasType) {
        const aliasValues = splitTopLevel(aliasType, '|').map(parseLiteralValue).filter((value) => typeof value === 'string');
        if (aliasValues.length) suggestions.push(...aliasValues);
      }
    }
    if (suggestions.length) field.suggestions = [...new Set(suggestions)];
  }
  if (!field.children?.length) {
    const nestedTypes = optionTypeNames(field.type);
    const children = [];
    for (const nestedType of nestedTypes) {
      if (nestedType !== ownerTypeName) children.push(...await resolveOptionType(file, nestedType, new Set(seen)));
    }
    if (children.length) {
      field.kind = 'object';
      field.children = [...new Map(children.map((child) => [child.key, child])).values()];
    }
  }
  for (const child of field.children || []) await resolveOptionField(file, child, new Set(seen), ownerTypeName);
}
async function resolveOptionType(file, typeName, seen = new Set()) {
  const key = file + '::' + typeName;
  if (seen.has(key)) return [];
  seen.add(key);
  let source;
  try { source = await readText(file); } catch { return []; }
  const interfacePattern = new RegExp('(?:export\\s+)?interface\\s+' + escapeRegExp(typeName) + '\\b([^\\{]*)\\{', 'm');
  const aliasPattern = new RegExp('(?:export\\s+)?type\\s+' + escapeRegExp(typeName) + '\\s*=\\s*\\{', 'm');
  let match = interfacePattern.exec(source);
  let bodyOpen = -1;
  let parents = [];
  if (match) {
    bodyOpen = match.index + match[0].lastIndexOf('{');
    const extendsText = match[1].replace(/^\s*extends\s+/, '').trim();
    if (extendsText) parents = splitTopLevel(extendsText).map((value) => value.match(/^([A-Za-z_$][A-Za-z0-9_$]*)/)?.[1]).filter(Boolean);
  } else {
    match = aliasPattern.exec(source);
    if (match) bodyOpen = match.index + match[0].lastIndexOf('{');
  }
  if (bodyOpen < 0) {
    const imports = parseImports(source, file);
    const target = imports.get(typeName);
    return target ? resolveOptionType(target, typeName, seen) : [];
  }
  const bodyClose = findMatching(source, bodyOpen, '{', '}');
  if (bodyClose < 0) return [];
  const body = source.slice(bodyOpen + 1, bodyClose);
  const fields = [];
  let cursor = bodyOpen + 1;
  for (const segment of splitTopLevel(body, ';')) {
    const field = parseField(segment, source, cursor);
    if (field) fields.push(field);
    cursor += segment.length + 1;
  }
  const imports = parseImports(source, file);
  for (const parent of parents) {
    const parentFields = await resolveOptionType(file, parent, seen);
    if (parentFields.length) fields.unshift(...parentFields);
    else if (imports.has(parent)) fields.unshift(...await resolveOptionType(imports.get(parent), parent, seen));
  }
  const unique = new Map();
  for (const field of fields) unique.set(field.key, field);
  const resolvedFields = [...unique.values()];
  for (const field of resolvedFields) await resolveOptionField(file, field, seen, typeName, source);
  return resolvedFields;
}
function optionTypeNames(type) {
  // Indexed-access, array, and map/record types describe a value shape, not the whole named interface.
  if (/\[[^\]]*\]|\b(?:ReadonlyArray|Array|ArrayLike|Record|Map|Set)\s*</.test(type)) return [];
  return [...new Set(type.match(/\b[A-Z][A-Za-z0-9_]*(?:Options|Control)\b/g) || [])];
}
function inferArgumentKind(param) {
  const type = param.type;
  if (/DataFrame/.test(type) || param.name === 'data') return 'data';
  if (/ArrayBuffer|Uint8Array|File/.test(type) || /file|input|bytes/i.test(param.name) && /string|ArrayBuffer|Uint8Array/.test(type)) return 'file';
  if (/=>/.test(type) || /^\(.*\)\s*=>/.test(type)) return 'expression';
  if (/formula/i.test(param.name)) return 'formula';
  if (/\bMatrix\b|number\[\]\[\]|readonly\s+number\[\]\[\]/.test(type)) return 'matrix';
  if (/\bSample\b|number\[\]|readonly\s+number/.test(type)) return 'column';
  if (param.values?.length) return 'enum';
  if (/\bboolean\b/.test(type)) return 'boolean';
  if (/\bnumber\b/.test(type)) return 'number';
  if (/\bstring\b/.test(type)) return 'string';
  if (/Array|\[\]/.test(type)) return 'vector';
  return 'json';
}
function defaultArgumentValue(param, kind) {
  if (kind === 'expression') return 'x => x';
  if (kind === 'formula') return 'y ~ x';
  if (kind === 'number') return '0';
  if (kind === 'boolean') return 'false';
  if (kind === 'string') return '';
  if (kind === 'enum') return String(param.values?.[0] ?? '');
  if (kind === 'vector') return '[]';
  if (kind === 'matrix') return '[[]]';
  if (kind === 'json') {
    if (/\bboolean\b/.test(param.type)) return 'false';
    if (/\bnumber\b/.test(param.type)) return '0';
    if (/\bstring\b/.test(param.type)) {
      const literal = param.type.match(/["']([^"']+)["']/);
      return JSON.stringify(literal?.[1] || '');
    }
    if (/\[\]|Array|Matrix/.test(param.type)) return '[]';
    return '{}';
  }
  return '';
}
function classifyJsonOptionShape(type) {
  const value = type.trim();
  if (/\b[A-Za-z_$][A-Za-z0-9_$]*\s*\[\s*["'\x60]/.test(value)) return 'indexed-access';
  if (/\b(?:Record|Map|Set|ReadonlyMap|ReadonlySet)\s*</.test(value)) return 'record/map';
  if (splitTopLevel(value, '|').length > 1) return 'union';
  if (/\[[^\]]*\]|\b(?:ReadonlyArray|Array|ArrayLike|Float32Array|Float64Array)\b/.test(value)) return 'array/tuple';
  if (/\{/.test(value)) return 'inline-object';
  if (/=>/.test(value)) return 'function';
  if (/^[A-Z][A-Za-z0-9_]*(?:<.*>)?$/.test(value)) return 'named/opaque';
  return 'other';
}
async function buildMetadata() {
  const output = {};
  let exportCount = 0, callableExportCount = 0, nonFunctionExportCount = 0;
  let signatureCount = 0, optionFieldCount = 0, uniqueOptionFieldCount = 0, optionKindConflictCount = 0;
  const optionKindConflictExamples = [];
  const nestedOptionFields = [];
  const jsonUnionTypeAudit = new Map();
  let optionalParameterCount = 0, optionalPositionalParameterCount = 0, restParameterCount = 0;
  const restParameterExamples = [];
  const argumentKindCounts = Object.create(null);
  const positionalArgumentKindCounts = Object.create(null);
  const optionKindCounts = Object.create(null);
  const jsonOptionShapeCounts = Object.create(null);
  const jsonOptionShapeExamples = Object.create(null);
  for (const area of areas) {
    const entry = path.join(packageRoot, 'dist', 'entries', area + '.d.ts');
    const entrySource = await readText(entry);
    const areaMetadata = {};
    const exportPattern = /export\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["']/g;
    for (const match of entrySource.matchAll(exportPattern)) {
      const modulePath = match[2];
      const target = path.resolve(path.dirname(entry), modulePath.replace(/\.js$/, '.d.ts'));
      let targetSource;
      try { targetSource = await readText(target); } catch { continue; }
      for (const raw of splitTopLevel(match[1])) {
        const item = raw.trim();
        if (!item || item.startsWith('type ')) continue;
        const [localName, exportedName] = item.split(/\s+as\s+/).map((part) => part.trim());
        const name = exportedName || localName;
        exportCount += 1;
        const signatures = extractFunctionDeclarations(targetSource, localName);
        if (!signatures.length) {
          nonFunctionExportCount += 1;
          continue;
        }
        callableExportCount += 1;
        for (const signature of signatures) {
          signature.params = signature.params.map((param) => {
            const kind = param.rest ? 'rest' : inferArgumentKind(param);
            argumentKindCounts[kind] = (argumentKindCounts[kind] || 0) + 1;
            if (param.rest || !/(?:Options|Control)\b/.test(param.type)) positionalArgumentKindCounts[kind] = (positionalArgumentKindCounts[kind] || 0) + 1;
            if (param.optional) {
              optionalParameterCount += 1;
              if (!/(?:Options|Control)\b/.test(param.type)) optionalPositionalParameterCount += 1;
            }
            if (param.rest) {
              restParameterCount += 1;
              restParameterExamples.push(area + '/' + name + ': ' + param.name + ' (' + param.type + ')');
            }
            return { ...param, kind, defaultValue:defaultArgumentValue(param, kind) };
          });
          const optionTypes = [...new Set(signature.params.flatMap((param) => optionTypeNames(param.type)))];
          const optionFields = [];
          for (const optionType of optionTypes) optionFields.push(...await resolveOptionType(target, optionType));
          signature.optionTypes = optionTypes;
          signature.optionFields = [...new Map(optionFields.map((field) => [field.key, field])).values()];
          optionFieldCount += signature.optionFields.length;
          for (const field of signature.optionFields) {
            const kind = field.kind || 'json';
            optionKindCounts[kind] = (optionKindCounts[kind] || 0) + 1;
            if (kind === 'json') {
              const shape = classifyJsonOptionShape(field.type);
              jsonOptionShapeCounts[shape] = (jsonOptionShapeCounts[shape] || 0) + 1;
              if (!jsonOptionShapeExamples[shape]) jsonOptionShapeExamples[shape] = [];
              if (jsonOptionShapeExamples[shape].length < 8 && !jsonOptionShapeExamples[shape].some((item) => item.method === area + '/' + name && item.key === field.key)) jsonOptionShapeExamples[shape].push({ method:area + '/' + name, key:field.key, type:field.type });
            }
          }
          signatureCount += 1;
        }
        areaMetadata[name] = { name, area, source:modulePath, signatures };
      }
    }
    for (const record of Object.values(areaMetadata)) {
      const methodFields = new Map();
      for (const signature of record.signatures) {
        for (const field of signature.optionFields || []) {
          if (!methodFields.has(field.key)) methodFields.set(field.key, []);
          methodFields.get(field.key).push(field);
        }
      }
      uniqueOptionFieldCount += methodFields.size;
      for (const [key, variants] of methodFields) {
        const nested = variants.find((field) => field.children?.length);
        if (nested) nestedOptionFields.push({ method:area + '/' + record.name, key, sourceType:nested.type, children:nested.children.map((child) => ({ key:child.key, type:child.type, children:(child.children || []).map((item) => item.key) })) });
        const unionTypes = [...new Set(variants
          .filter((field) => (field.kind || 'json') === 'json' && classifyJsonOptionShape(field.type) === 'union')
          .map((field) => field.type))];
        for (const type of unionTypes) {
          if (!jsonUnionTypeAudit.has(type)) jsonUnionTypeAudit.set(type, { count:0, examples:[] });
          const audit = jsonUnionTypeAudit.get(type);
          audit.count += 1;
          audit.examples.push(area + '/' + record.name + '.' + key);
        }
        const kinds = [...new Set(variants.map((field) => field.kind || 'json'))];
        if (kinds.length > 1) {
          optionKindConflictCount += 1;
          optionKindConflictExamples.push(area + '/' + record.name + '.' + key + ': ' + kinds.join(' vs '));
        }
      }
    }
    output[area] = areaMetadata;
  }
  if (!output.descriptive?.mean?.signatures?.length || !output.tests?.tTest?.signatures?.length || !output.numerics?.integrate?.signatures?.length) {
    throw new Error('Could not extract required API signatures from the pinned declarations.');
  }
  const file = path.join(root, 'src', 'data', 'rstats-api-signatures.generated.js');
  const generated = '// Generated by scripts/generate-rstats-api-metadata.mjs from @numero-uno-jpn/rstats 1.44.0 declarations. Do not edit manually.\nexport const apiSignatures = ' + JSON.stringify(output, null, 2) + ';\n';
  if (process.argv.includes('--check')) {
    let current;
    try { current = await fs.readFile(file, 'utf8'); }
    catch { throw new Error('Generated API metadata is missing. Run npm run generate:api first.'); }
    if (current !== generated) throw new Error('Generated API metadata is stale or non-reproducible. Run npm run generate:api and review the resulting changes.');
    console.log('API metadata reproducibility check passed.');
  } else {
    await fs.writeFile(file, generated, 'utf8');
  }
  console.log('Generated rStats.js API signatures: ' + Object.keys(output).length + ' areas, ' + exportCount + ' exported names (' + callableExportCount + ' callable, ' + nonFunctionExportCount + ' non-function/unresolved), ' + signatureCount + ' overload signatures, ' + optionFieldCount + ' option fields.');
  console.log('Parameter kinds per overload (including options-object slots): ' + JSON.stringify(argumentKindCounts));
  console.log('Positional argument kinds per overload (excluding options/control objects): ' + JSON.stringify(positionalArgumentKindCounts));
  console.log('Option field kinds per overload: ' + JSON.stringify(optionKindCounts));
  console.log('JSON option type shapes: ' + JSON.stringify({ counts:jsonOptionShapeCounts, examples:jsonOptionShapeExamples }));
  console.log('Unique nested-object option fields: ' + JSON.stringify(nestedOptionFields));
  console.log('Unique JSON union option fields by declaration type: ' + JSON.stringify([...jsonUnionTypeAudit].map(([type, audit]) => ({ type, ...audit })).sort((a, b) => b.count - a.count)));
  console.log('Unique method/option-key fields: ' + uniqueOptionFieldCount + '; repeated overload occurrences: ' + (optionFieldCount - uniqueOptionFieldCount) + '; keys with conflicting kinds: ' + optionKindConflictCount + '.');
  if (optionKindConflictExamples.length) console.log('Option kind conflict examples: ' + optionKindConflictExamples.join('; '));
  console.log('Optional parameters including options objects: ' + optionalParameterCount + '; optional positional parameters: ' + optionalPositionalParameterCount + '; rest parameters: ' + restParameterCount + '.');
  if (restParameterExamples.length) console.log('Rest parameter examples: ' + restParameterExamples.join('; '));
}

await buildMetadata();
