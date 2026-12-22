// Copying and saving a table in the six formats of the "Copy / save" menu (components/TableOneExportMenu.vue), for
// Table 1 and the result tables. `matrix` is the table as text, `svg()` draws it as an image.
import { canCopyImage, copyPng, svgToPngBlob, triggerChartDownload } from './chart-export.js';
import { mountOffscreen } from './pairs-grid-export.js';
import { tableOneClipboard, tableOneFile } from './table-one-format.js';
import { svgSource } from './table-one-image.js';

async function withPng(svg, run) {
  const unmount = mountOffscreen(svg);
  try { return await run(svg); } finally { unmount(); }
}

export async function copyTable(kind, { matrix, svg }) {
  if (kind === 'png') { await withPng(svg(), (image) => copyPng(image, { scale: 2 })); return; }
  if (kind === 'svg') { await navigator.clipboard.writeText(svgSource(svg())); return; }
  const text = tableOneClipboard(matrix, kind);
  // As HTML for word processors (a table is pasted), and as its source for text editors.
  if (kind === 'html' && canCopyImage()) await navigator.clipboard.write([new window.ClipboardItem({ 'text/html': new Blob([text], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
  else await navigator.clipboard.writeText(text);
}

export async function saveTable(kind, { matrix, svg, name, title, lang }) {
  if (kind === 'png') { triggerChartDownload(await withPng(svg(), (image) => svgToPngBlob(image, { scale: 2 })), name + '.png'); return; }
  if (kind === 'svg') { triggerChartDownload(new Blob([svgSource(svg())], { type: 'image/svg+xml;charset=utf-8' }), name + '.svg'); return; }
  const { text, type, extension } = tableOneFile(matrix, kind, { title, lang });
  triggerChartDownload(new Blob([text], { type: type + ';charset=utf-8' }), `${name}.${extension}`);
}
