// The figures of a report are kept as SVG text, also in project files, which may come from someone else. Before one goes into a
// page it is written anew from what is known: these elements and attributes, and nothing that runs or that reads from
// elsewhere. Works on the text, so that it is the same in the browser and in the tests.
const ELEMENTS = new Set(['svg', 'g', 'defs', 'symbol', 'use', 'title', 'desc', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'textPath', 'image', 'clipPath', 'mask', 'pattern', 'marker', 'linearGradient', 'radialGradient', 'stop', 'style']);
const ATTRIBUTES = new Set(['xmlns', 'xmlns:xlink', 'version', 'viewBox', 'preserveAspectRatio', 'id', 'class', 'role', 'lang', 'xml:space', 'tabindex', 'focusable',
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'fr', 'dx', 'dy', 'd', 'points', 'width', 'height', 'transform', 'transform-origin', 'rotate',
  'offset', 'gradientUnits', 'gradientTransform', 'spreadMethod', 'patternUnits', 'patternContentUnits', 'patternTransform', 'clipPathUnits', 'maskUnits', 'maskContentUnits',
  'markerWidth', 'markerHeight', 'markerUnits', 'orient', 'refX', 'refY', 'textLength', 'lengthAdjust', 'startOffset', 'pathLength',
  'color', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin',
  'stroke-miterlimit', 'opacity', 'stop-color', 'stop-opacity', 'clip-path', 'clip-rule', 'mask', 'marker-start', 'marker-mid', 'marker-end', 'paint-order', 'vector-effect',
  'display', 'visibility', 'overflow', 'filter', 'pointer-events', 'mix-blend-mode', 'shape-rendering', 'text-rendering', 'image-rendering',
  'font', 'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'letter-spacing', 'word-spacing', 'text-anchor', 'text-decoration', 'dominant-baseline',
  'alignment-baseline', 'baseline-shift', 'writing-mode', 'direction']);
// Of a style: what could cover the page around the figure, or change by itself.
const PROPERTIES_OUT = /^(position|inset.*|top|right|bottom|left|z-index|margin.*|animation.*|transition.*|content|behavior|cursor|-moz-binding)$/i;
const OWN_PART = /^#[\p{L}\p{N}_:.-]+$/u;
const PICTURE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const TOKEN = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<\/([A-Za-z][\w:.-]*)\s*>|<([A-Za-z][\w:.-]*)((?:\s+[A-Za-z_:][\w:.-]*\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>|[^<]+/gy;
const ATTRIBUTE = /([A-Za-z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

const decoded = (text) => text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, decimal, hex, name) => {
  if (name) return NAMED[name] ?? '';
  const code = decimal ? Number(decimal) : parseInt(hex, 16);
  return code <= 0x10ffff ? String.fromCodePoint(code) : '';
});
const encoded = (text) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

/** Nothing from elsewhere: url() only of a part of the figure itself, and no escapes that could hide one. */
const readsNothing = (css) => !/[\\<]|\/\*|@|expression\s*\(|image-set|image\s*\(|src\s*\(/i.test(css)
  && [...css.matchAll(/url\s*\(\s*(["']?)([^)]*)/gi)].every(([, , target]) => target.startsWith('#'));

/** `a: b; c: d` without what is not allowed; a `;` in quotes or brackets does not end a declaration. */
const safeDeclarations = (css) => (css.match(/(?:"[^"]*"|'[^']*'|\([^)]*\)|[^;"'(])+/g) ?? [])
  .filter((item) => item.includes(':') && readsNothing(item) && !PROPERTIES_OUT.test(item.slice(0, item.indexOf(':')).trim()))
  .map((item) => item.trim()).join('; ');

/** The rules of Observable Plot for its own class only: any other would change the page around the figure. */
function safeRules(css) {
  if (!readsNothing(css)) return '';
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(/,(?![^(]*\))/).every((selector) => /^\s*:where\(\.plot-[\w-]+/.test(selector)))
    .map(([, selectors, declarations]) => `${selectors.trim()} { ${safeDeclarations(declarations)} }`).join('\n');
}

function safeAttribute(element, name, value) {
  if (name === 'href' || name === 'xlink:href') return OWN_PART.test(value) || (element === 'image' && PICTURE.test(value)) ? value : null;
  if (name === 'style') return safeDeclarations(value) || null;
  if (!ATTRIBUTES.has(name) && !/^(aria|data)-[\w-]+$/.test(name)) return null;
  if (name.startsWith('xmlns')) return /^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)$/.test(value) ? value : null;
  return /^(aria|data)-/.test(name) || !/url\s*\(/i.test(value) || readsNothing(value) ? value : null;
}

/** The figure, or '' when the text is not one whole SVG. */
export function safeSvg(source) {
  const text = String(source ?? '').trim();
  const out = [];
  const open = []; // the names of the elements the text is in
  let left = 0; // how deep in an element that is left out
  let at = 0;
  let done = false;
  TOKEN.lastIndex = 0;
  while (at < text.length) {
    TOKEN.lastIndex = at;
    const token = TOKEN.exec(text);
    if (!token) return '';
    at = TOKEN.lastIndex;
    const [whole, closing, opening, attributes, alone] = token;
    if (closing) {
      if (open.pop() !== closing) return '';
      if (left) left -= 1;
      else out.push(`</${closing}>`);
      done = !open.length;
    } else if (opening) {
      if (done || (!open.length && opening !== 'svg')) return '';
      if (left || !ELEMENTS.has(opening)) { if (!alone) { open.push(opening); left += 1; } continue; }
      const kept = [];
      for (const [, name, double, single] of attributes.matchAll(ATTRIBUTE)) {
        const value = safeAttribute(opening, name, decoded(double ?? single));
        if (value !== null) kept.push(` ${name}="${encoded(value)}"`);
      }
      out.push(`<${opening}${kept.join('')}>`);
      if (alone) out.push(`</${opening}>`);
      else open.push(opening);
      done = !open.length;
    } else if (!/^<[!?]/.test(whole)) {
      if (!open.length) { if (whole.trim()) return ''; continue; }
      if (!left) out.push(open.at(-1) === 'style' ? safeRules(decoded(whole)) : encoded(decoded(whole)));
    }
  }
  return done ? out.join('') : '';
}
