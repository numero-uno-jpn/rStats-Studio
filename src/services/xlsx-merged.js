// The merged cells of an Excel sheet. A merged block holds its value in the upper left cell only and the others are read as
// missing (as in R), which the reader does not say: the import says it (App.vue, components/transforms/JoinSettings.vue).

const text = new TextDecoder();
const unescapeXml = (value) => value.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(lt|gt|quot|apos|amp));/gi, (_, hex, decimal, name) => (
  name ? { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[name.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(decimal))));

/** The files in a zip: name → { method, start, size }, from its central directory. */
function zipEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end -= 1;
  if (end < 0) return new Map();
  const entries = new Map();
  let at = view.getUint32(end + 16, true);
  for (let i = view.getUint16(end + 10, true); i > 0 && view.getUint32(at, true) === 0x02014b50; i -= 1) {
    const [nameLength, extraLength, commentLength] = [28, 30, 32].map((offset) => view.getUint16(at + offset, true));
    const local = view.getUint32(at + 42, true);
    entries.set(text.decode(bytes.subarray(at + 46, at + 46 + nameLength)), {
      method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true),
      start: local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true),
    });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

async function readEntry(bytes, entry) {
  if (!entry) return '';
  const part = bytes.subarray(entry.start, entry.start + entry.size);
  if (entry.method === 0) return text.decode(part);
  return new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
}

export const attribute = (tag, name) => {
  const found = new RegExp(`\\s(?:\\w+:)?${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag);
  return found ? unescapeXml(found[1] ?? found[2]) : null;
};

const rowOf = (range) => Number(/[0-9]+/.exec(range));

/** The parts of a workbook that say how a sheet is laid out: { workbook, xml, styles() } as XML text; null when there is no such sheet. */
export async function openSheet(buffer, sheetName) {
  const bytes = new Uint8Array(buffer);
  const entries = zipEntries(bytes);
  const workbook = await readEntry(bytes, entries.get('xl/workbook.xml'));
  const sheet = [...workbook.matchAll(/<(?:\w+:)?sheet\s[^>]*>/g)].map(([tag]) => tag).find((tag) => attribute(tag, 'name') === sheetName);
  if (!sheet) return null;
  const id = /\s\w+:id\s*=\s*["']([^"']*)["']/.exec(sheet)?.[1];
  const relations = await readEntry(bytes, entries.get('xl/_rels/workbook.xml.rels'));
  const relation = [...relations.matchAll(/<(?:\w+:)?Relationship\s[^>]*>/g)].map(([tag]) => tag).find((tag) => attribute(tag, 'Id') === id);
  const target = relation && attribute(relation, 'Target');
  if (!target) return null;
  const xml = await readEntry(bytes, entries.get(target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//, '')));
  return { workbook, xml, styles: () => readEntry(bytes, entries.get('xl/styles.xml')) };
}

/** The merged blocks ("A2:A4") of a sheet, by its name, from the top of the sheet; [] when there are none or they cannot be read. */
export async function mergedCells(buffer, sheetName) {
  try {
    const { xml } = await openSheet(buffer, sheetName);
    return [...xml.matchAll(/<(?:\w+:)?mergeCell\s[^>]*>/g)].map(([tag]) => attribute(tag, 'ref')).filter((ref) => ref?.includes(':'))
      .sort((a, b) => rowOf(a) - rowOf(b) || a.length - b.length || (a < b ? -1 : 1));
  } catch { return []; }
}
