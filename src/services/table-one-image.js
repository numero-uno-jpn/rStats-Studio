// Table 1 as an image: an <svg> of texts and lines (not a picture of the screen), so that it stays sharp and can be
// edited. Black on white with the three rules of a printed table, whatever the theme. The same measuring gives a column
// the width of its content on the screen (components/TableOneBuilder.vue).

export const MIN_COLUMN_WIDTH = 48;
// System fonts only: an SVG shown as an image cannot use the page's web fonts, and the text is measured with these.
const FONT = 'Arial, Helvetica, "Yu Gothic UI", "Hiragino Sans", "Noto Sans CJK JP", "Malgun Gothic", "Microsoft YaHei", sans-serif';
const SIZE = 14;
const LINE = 20;
const PAD_X = 10;
const PAD_Y = 6;
const MARGIN = 16;
const INDENT = 7; // per leading space of a level's name
const SVG_NS = 'http://www.w3.org/2000/svg';

let context = null;
/** The width of a text in px. */
export function measureText(text, { bold = false, size = SIZE, font = FONT } = {}) {
  context ??= document.createElement('canvas').getContext('2d');
  context.font = `${bold ? 700 : 400} ${size}px ${font}`;
  return context.measureText(text).width;
}

// Where a line may break: after a space, and on either side of a Chinese, Japanese or Korean character.
const pieces = (text) => text.match(/[\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]|[^\s\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]+\s*|\s+/g) ?? [];

/** The text in lines no wider than `width`; a word that is wider on its own is broken. */
export function wrapText(text, width, measure) {
  const lines = [];
  let line = '';
  const push = () => { if (line.trim()) lines.push(line.trim()); line = ''; };
  for (const piece of pieces(text)) {
    if (measure((line + piece).trimEnd()) <= width) { line += piece; continue; }
    push();
    if (measure(piece.trimEnd()) <= width) { line = piece; continue; }
    for (const character of piece) {
      if (line && measure(line + character) > width) push();
      line += character;
    }
  }
  push();
  return lines.length ? lines : [''];
}

/**
 * The widths of the present columns, in their order: the kept ones ({ key: px }), and for a column without one the
 * width of its content. null while no present column has a kept width (the table then lays itself out).
 */
export function columnWidths(keys, kept, contentWidth) {
  const valid = (key) => Number.isFinite(kept?.[key]);
  if (!keys.some(valid)) return null;
  return keys.map((key, index) => Math.max(MIN_COLUMN_WIDTH, Math.round(valid(key) ? kept[key] : contentWidth(index))));
}

/** What the image shows of a matrix (createTableOneFormatter): the header and the rows as cells { text, mark, bold, indent, pad }. */
function cellsOf({ header, body, marked, strong, pads }) {
  const plain = (text, bold) => ({ text: text.trimStart(), mark: '', bold, indent: (text.length - text.trimStart().length) * INDENT });
  return {
    head: header.map((text) => plain(text, true)),
    rows: body.map((row, at) => row.map((text, index) => {
      if (index === marked.column && marked.cells[at]) return { ...plain(marked.cells[at].value, false), mark: marked.cells[at].mark };
      return { ...plain(text, index === 0 && strong[at]), pad: pads?.[at][index] ?? '' };
    })),
  };
}
const markSize = (raised) => (raised ? 10 : SIZE);
const cellWidth = (cell, raised, measure) => cell.indent + measure(cell.text, { bold: cell.bold }) + (cell.mark ? measure(cell.mark, { size: markSize(raised) }) : 0) + (cell.pad ? measure(cell.pad) : 0);

/** The places of everything in the image, from the matrix and the widths (null: as wide as the content). */
export function layoutImage(matrix, widths, measure = measureText) {
  const { head, rows } = cellsOf(matrix);
  const { raised } = matrix.marked;
  const columns = widths ?? head.map((cell, index) => Math.ceil(Math.max(MIN_COLUMN_WIDTH, ...[cell, ...rows.map((row) => row[index])].map((item) => cellWidth(item, raised, measure) + 2 * PAD_X))) + 1);
  const lay = (cells) => {
    const placed = cells.map((cell, index) => {
      const mark = cell.mark ? measure(cell.mark, { size: markSize(raised) }) : 0;
      const padWidth = cell.pad ? measure(cell.pad) : 0;
      const room = Math.max(10, columns[index] - 2 * PAD_X - cell.indent - mark - padWidth);
      return { ...cell, markWidth: mark, padWidth, lines: wrapText(cell.text, room, (text) => measure(text, { bold: cell.bold })) };
    });
    return { cells: placed, height: Math.max(...placed.map((cell) => cell.lines.length)) * LINE + 2 * PAD_Y };
  };
  const tableWidth = columns.reduce((sum, width) => sum + width, 0);
  const width = Math.max(tableWidth, 320);
  const notes = matrix.marked.notes.map(({ mark, text }) => {
    const indent = mark ? measure(mark, { size: markSize(raised) }) + 4 : 0;
    return { mark, indent, lines: wrapText(text, width - indent, (line) => measure(line)) };
  });
  return { columns, tableWidth, width, raised, head: lay(head), rows: rows.map(lay), notes };
}

function element(name, attributes, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The table as a standalone <svg>. */
export function buildTableOneSvg(matrix, widths, title) {
  const layout = layoutImage(matrix, widths);
  const { columns, tableWidth, raised } = layout;
  const body = element('g', { fill: '#000000', 'font-size': SIZE });
  let y = MARGIN;
  const rule = (thickness) => body.append(element('line', { x1: MARGIN, x2: MARGIN + tableWidth, y1: y, y2: y, stroke: '#000000', 'stroke-width': thickness }));
  const markText = (x, baseline, mark) => element('text', { x, y: raised ? baseline - 5 : baseline, 'font-size': markSize(raised) }, mark);
  const draw = ({ cells, height }) => {
    let x = MARGIN;
    cells.forEach((cell, index) => {
      cell.lines.forEach((line, at) => {
        const baseline = y + PAD_Y + at * LINE + 15;
        const mark = cell.mark && at === cell.lines.length - 1 ? cell.markWidth : 0;
        const right = x + columns[index] - PAD_X - cell.padWidth;
        if (line) body.append(element('text', { ...(index === 0 ? { x: x + PAD_X + cell.indent } : { x: right - mark, 'text-anchor': 'end' }), y: baseline, ...(cell.bold ? { 'font-weight': 700 } : {}) }, line));
        if (mark) body.append(markText(right - mark, baseline, cell.mark));
      });
      x += columns[index];
    });
    y += height;
  };
  rule(1.5);
  draw(layout.head);
  rule(0.75);
  layout.rows.forEach(draw);
  rule(1.5);
  y += 6;
  for (const note of layout.notes) {
    note.lines.forEach((line, at) => {
      if (at === 0 && note.mark) body.append(markText(MARGIN, y + 15, note.mark));
      body.append(element('text', { x: MARGIN + note.indent, y: y + 15 }, line));
      y += LINE;
    });
  }
  const width = Math.ceil(layout.width + 2 * MARGIN);
  const height = Math.ceil(y + MARGIN);
  const svg = element('svg', { xmlns: SVG_NS, width, height, viewBox: `0 0 ${width} ${height}`, 'font-family': FONT, role: 'img' });
  svg.append(element('title', {}, title), element('rect', { width, height, fill: '#ffffff' }), body);
  return svg;
}

export const svgSource = (svg) => new XMLSerializer().serializeToString(svg);
