// YAML for files that people read (docs/UI_SPECIFICATION.ja.md §81). Writing is done here, for the layout: one row of data in
// a line, and texts of several lines as they are. Reading is js-yaml, loaded when it is needed.

const WIDTH = 110;
// Words that some reader of YAML takes for something else than text: yes, no, on, null …
const RESERVED = /^(?:~|null|true|false|yes|no|on|off|y|n)$/i;
const PLAIN = /^[\p{L}_][\p{L}\p{N}\p{M}_ ()./%+*=<>^~|&'–-]*$/u;
const LONG_KEY = 900; // a longer key has to be written with "?"
// Not allowed as they are, or taken for the end of a line.
const SPECIAL = /[\u007f-\u009f\u2028\u2029\ufeff]/g;
const NOT_LITERAL = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u2028\u2029\ufeff]/;

function scalar(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return '.nan';
    if (!Number.isFinite(value)) return value > 0 ? '.inf' : '-.inf';
    // 1e-7 without a point is text for readers of YAML 1.1 (Python).
    return String(value).replace(/^(-?\d+)e/, '$1.0e');
  }
  if (typeof value === 'boolean') return String(value);
  const text = String(value);
  if (PLAIN.test(text) && !text.endsWith(' ') && !RESERVED.test(text)) return text;
  // The text of JSON is YAML too.
  return JSON.stringify(text).replace(SPECIAL, (char) => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
}
const isNested = (value) => value !== null && typeof value === 'object';
const isEmpty = (value) => isNested(value) && !entriesOf(value).length;
function entriesOf(value) { return Array.isArray(value) ? value.map((item) => [null, item]) : Object.entries(value).filter(([, item]) => item !== undefined); }
function keyOf(key) {
  const text = scalar(key);
  return text.length > LONG_KEY ? `? ${text} ` : text;
}

/** In one line: { a: 1, b: [2, 3] }; null when it takes more than `room` characters. */
function inline(value, room = Infinity) {
  if (!isNested(value)) {
    const text = scalar(value);
    return text.length > room ? null : text;
  }
  const list = Array.isArray(value);
  const parts = [];
  let left = room - 4;
  for (const [key, item] of entriesOf(value)) {
    const before = list ? '' : keyOf(key) + ': ';
    const text = inline(item, left - before.length);
    if (text === null) return null;
    parts.push(before + text);
    left -= before.length + text.length + 2;
  }
  if (list) return `[${parts.join(', ')}]`;
  return parts.length ? `{ ${parts.join(', ')} }` : '{}';
}

/** A text of several lines as it is, under "|"; null when it has to be quoted. */
function literal(text, indent) {
  if (!text.includes('\n') || !text.trim() || NOT_LITERAL.test(text) || /[ \t]$/.test(text)) return null;
  const [, body, ends] = /^([^]*?)(\n*)$/.exec(text);
  const chomp = ['-', ''][ends.length] ?? '+';
  const lines = (body + ends.slice(1)).split('\n').map((line) => (line ? indent + line : ''));
  return `|${/^\s/.test(text) ? 2 : ''}${chomp}\n${lines.join('\n')}`;
}

/** Many plain values, in lines of a moderate width. */
function wrapped(values, indent) {
  const lines = [''];
  for (const value of values) {
    const text = scalar(value) + ', ';
    if (lines.at(-1) && lines.at(-1).length + text.length > WIDTH) lines.push('');
    lines[lines.length - 1] += text;
  }
  // The bracket at the end of the last line: in a line of its own it would have to stand further in than the key.
  return `[\n${lines.map((line) => indent + line.trimEnd()).join('\n').slice(0, -1)}]`;
}

const hasLines = (value) => typeof value === 'string' && value.includes('\n');
const isFlat = (value) => Object.values(value).every((item) => !isNested(item) && !hasLines(item));

/** What follows "key: " or "- "; null for what goes into lines of its own. */
function beside(value, room, inner, inList) {
  if (!isNested(value)) return (typeof value === 'string' && literal(value, inner)) || scalar(value);
  if (isEmpty(value)) return Array.isArray(value) ? '[]' : '{}';
  const flat = isFlat(value);
  // A table: every row in a line of its own.
  if (Array.isArray(value) && value.length > 1 && value.some((item) => isNested(item) && !Array.isArray(item))) return null;
  if (inList && flat && !Array.isArray(value)) return inline(value);
  return inline(value, room) ?? (flat && Array.isArray(value) ? wrapped(value, inner) : null);
}

function block(value, indent, lines) {
  const list = Array.isArray(value);
  const inner = indent + '  ';
  for (const [key, item] of entriesOf(value)) {
    const name = list ? '' : keyOf(key);
    const before = indent + (list ? '- ' : `${name.startsWith('? ') ? `${name.trimEnd()}\n${indent}` : name}: `);
    const text = beside(item, WIDTH - before.length, inner, list);
    if (text !== null) lines.push(before + text);
    else if (list) {
      // The first line of the item follows the dash.
      const first = lines.length;
      block(item, inner, lines);
      lines[first] = before + lines[first].slice(inner.length);
    } else {
      lines.push(before.trimEnd());
      block(item, inner, lines);
    }
  }
}

/** Plain data (what JSON can hold, and NaN and Infinity) as YAML. `comment`: lines at the top of the file. */
export function writeYaml(value, { comment = '' } = {}) {
  const lines = comment ? comment.split('\n').map((line) => `# ${line}`) : [];
  if (isNested(value) && !isEmpty(value)) block(value, '', lines); else lines.push(inline(value));
  return lines.join('\n') + '\n';
}

/** The data in a YAML text (JSON is YAML too). Dates stay text. Throws when it cannot be read. */
export async function readYaml(text) {
  const { load, CORE_SCHEMA } = await import('js-yaml');
  return load(text.replace(/^\uFEFF/, ''), { schema: CORE_SCHEMA });
}
