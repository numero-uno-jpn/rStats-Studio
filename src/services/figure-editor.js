// Editing a drawn figure for a paper (components/FigureEditor.vue): its words, looks and added marks.
// What shows the data stays where it is: points, bars, curves and intervals change in colour and line width only, the
// numbers of an axis in their looks only, and what is hidden is hidden as a whole layer, never one point.
import { SVG } from '@svgdotjs/svg.js';

const MARKS = 'circle, ellipse, rect, line, path, polygon, polyline, use, image';
const LINE_WIDTH = 1.5;
export const TEXT_SIZE = 12;
/** With two ends (x1 y1 x2 y2 in data-points): drawn again from them when an end moves. */
export const DRAWN = ['line', 'arrow', 'box', 'bracket'];

const layerOf = (node, root) => {
  const layer = node.closest('[aria-label]');
  if (layer && layer !== root) return layer;
  const parent = node.closest('[data-part]') ?? node.parentNode;
  // Beside other layers, not in one.
  return parent === root || parent.querySelector(':scope > [aria-label]') ? node : parent;
};
const paintOf = (node) => {
  const { fill, stroke } = getComputedStyle(node);
  const seen = (value) => value && value !== 'none' && !/, 0\)$/.test(value);
  return seen(fill) ? fill : seen(stroke) ? stroke : 'none';
};
export const hexOf = (colour) => {
  const parts = /^rgba?\((\d+), (\d+), (\d+)/.exec(colour ?? '');
  return parts ? `#${parts.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, '0')).join('')}` : '#000000';
};

const NUMBER = /^[-+\u2212]?[\d.,\s]+(e[-+\u2212]?\d+)?\s?[%\u2030a-z\u00b5]?$/i;
/** A tick label that must stay true: a time, or a number on a scale of numbers (groups can be drawn on one, with their names). */
export const isMeasure = (text, scale) => ['utc', 'time'].includes(scale)
  || (Boolean(scale) && !['band', 'point', 'ordinal'].includes(scale) && NUMBER.test(text.trim()));

/**
 * Gives every part that can be chosen an id (data-edit), once: each text; the marks of a layer that share a colour.
 * `scales`: the types of the axes' scales ({ x: 'point', y: 'linear' }).
 */
export function prepareFigure(svg, scales = {}) {
  let count = 0;
  for (const node of svg.querySelectorAll('text')) {
    if (node.closest('[aria-label="tip"], defs, text text') || !node.textContent.trim()) continue;
    const name = layerOf(node, svg).getAttribute('aria-label') ?? '';
    node.dataset.edit = `t${count += 1}`;
    const axis = /^(f?[xy])-axis tick label/.exec(name)?.[1];
    if (axis) node.dataset.tick = isMeasure(node.textContent, scales[axis]) ? 'number' : 'name';
  }
  const layers = new Map();
  for (const node of svg.querySelectorAll(MARKS)) {
    if (node.closest('[aria-label="tip"], defs, clipPath, mask, marker')) continue;
    const layer = layerOf(node, svg);
    if (!layers.has(layer)) layers.set(layer, new Map());
    const paints = layers.get(layer);
    const paint = paintOf(node);
    if (!paints.has(paint)) paints.set(paint, `m${count += 1}`);
    node.dataset.edit = paints.get(paint);
    layer.dataset.layer ??= `l${count}`;
  }
}

/** What can be chosen, in the order of the drawing: { id, kind: 'text' | 'marks' | an added kind, name, text }. */
export function figureParts(svg) {
  const parts = new Map();
  for (const node of svg.querySelectorAll('[data-edit]')) {
    const id = node.dataset.edit;
    if (parts.has(id) || node.closest('[data-hidden]')) continue;
    if (node.dataset.added) parts.set(id, { id, kind: node.dataset.added, name: '', text: textOf(node) });
    else if (node.matches('text')) parts.set(id, { id, kind: 'text', name: '', text: textOf(node) });
    else parts.set(id, { id, kind: 'marks', name: layerOf(node, svg).getAttribute('aria-label') ?? layerOf(node, svg).dataset?.part ?? '', text: '' });
  }
  return [...parts.values()];
}

export const nodesOf = (svg, id) => [...svg.querySelectorAll(`[data-edit="${id}"]`)];
/** The part at an event: an added group before the shapes in it. */
export const partAt = (target) => (target.closest('[data-added]') ?? target.closest('[data-edit]'))?.dataset.edit ?? null;

const wordsOf = (node) => (node.matches('text') ? node : node.querySelector('text'));
function textOf(node) {
  const text = wordsOf(node);
  if (!text) return '';
  const lines = [...text.children].filter((child) => child.matches('tspan'));
  return lines.length ? lines.map((line) => line.textContent).join('\n') : text.textContent;
}
export function setText(node, value) {
  const text = wordsOf(node);
  const lines = value.split('\n');
  const old = [...text.children].filter((child) => child.matches('tspan'));
  if (old.length === lines.length) { old.forEach((line, i) => { line.textContent = lines[i]; }); return; }
  if (lines.length === 1) { text.textContent = value; return; }
  text.replaceChildren(...lines.map((line, i) => {
    const part = document.createElementNS(text.namespaceURI, 'tspan');
    part.setAttribute('x', text.getAttribute('x') ?? '0');
    if (i) part.setAttribute('dy', '1.2em');
    part.textContent = line || '\u00a0';
    return part;
  }));
}

/** What the panel shows of a part, and what may be done with it. */
export function lookOf(svg, id) {
  const [node] = nodesOf(svg, id);
  if (!node) return null;
  const added = node.dataset.added ?? null;
  const text = wordsOf(node);
  const shape = added && added !== 'text' ? node.querySelector('[data-shape]') : node;
  const style = getComputedStyle(text ?? shape);
  return {
    id, added, kind: added ?? (text ? 'text' : 'marks'),
    text: textOf(node), size: text ? Math.round(parseFloat(style.fontSize) * 10) / 10 : null,
    bold: Number(style.fontWeight) >= 600, italic: style.fontStyle === 'italic',
    colour: hexOf(paintOf(added && added !== 'text' ? shape : node) === 'none' ? getComputedStyle(shape).stroke : paintOf(added && added !== 'text' ? shape : node)),
    width: text && !DRAWN.includes(added) ? null : Math.round(parseFloat(getComputedStyle(shape).strokeWidth) * 100) / 100,
    tick: node.dataset.tick ?? null,
    movable: Boolean(added) || (Boolean(text) && !node.dataset.tick),
    writable: Boolean(text) && node.dataset.tick !== 'number',
  };
}

/** `whole`: all the labels of the axis (one label in another size than the others is seldom meant). */
export function setLook(svg, id, { colour, size, bold, italic, width }, whole = true) {
  let nodes = nodesOf(svg, id);
  if (whole && nodes[0]?.dataset.tick) nodes = [...layerOf(nodes[0], svg).querySelectorAll('text[data-tick]')];
  // A colour and its key in the legend change together.
  if (colour && nodes[0]?.matches(MARKS)) {
    const paint = paintOf(nodes[0]);
    const others = svg.querySelectorAll(nodes[0].closest('[data-part="legend"]') ? '[data-edit^="m"]' : '[data-part="legend"] [data-edit^="m"]');
    nodes = [...new Set([...nodes, ...[...others].filter((node) => paintOf(node) === paint)])];
  }
  for (const node of nodes) {
    const text = wordsOf(node);
    if (size > 0 && text) text.style.fontSize = `${size}px`;
    if (bold !== undefined && text) text.style.fontWeight = bold ? '700' : '400';
    if (italic !== undefined && text) text.style.fontStyle = italic ? 'italic' : 'normal';
    if (width >= 0 && !(text && !DRAWN.includes(node.dataset.added))) node.style.strokeWidth = String(width);
    if (colour && node.dataset.added) node.style.color = colour;
    else if (colour) {
      const paint = paintOf(node);
      const { fill, stroke } = getComputedStyle(node);
      if (fill === paint) node.style.fill = colour;
      if (stroke === paint) node.style.stroke = colour;
    }
    if (DRAWN.includes(node.dataset.added)) drawShape(node);
  }
}

/** Moves words or an added mark by a step in the drawing's px. The original transform (a rotated title) stays after it. */
export function moveBy(svg, id, dx, dy) {
  if (!lookOf(svg, id)?.movable) return;
  const [node] = nodesOf(svg, id);
  if (DRAWN.includes(node.dataset.added)) {
    const [x1, y1, x2, y2] = pointsOf(node);
    setPoints(node, [x1 + dx, y1 + dy, x2 + dx, y2 + dy]);
    return;
  }
  node.dataset.base ??= node.getAttribute('transform') ?? '';
  const [x, y] = (node.dataset.moved ?? '0 0').split(' ').map(Number);
  node.dataset.moved = `${x + dx} ${y + dy}`;
  node.setAttribute('transform', `translate(${x + dx},${y + dy}) ${node.dataset.base}`.trim());
}

export const pointsOf = (node) => node.dataset.points.split(' ').map(Number);
export function setPoints(node, points) {
  node.dataset.points = points.map((value) => Math.round(value * 100) / 100).join(' ');
  drawShape(node);
}

const BRACKET_LEG = 6;
function drawShape(node) {
  const [x1, y1, x2, y2] = pointsOf(node);
  const kind = node.dataset.added;
  const width = parseFloat(node.style.strokeWidth) || LINE_WIDTH;
  const shape = node.querySelector('[data-shape]');
  const hit = node.querySelector('[data-hit]');
  let path = `M${x1},${y1}L${x2},${y2}`;
  if (kind === 'box') path = `M${x1},${y1}H${x2}V${y2}H${x1}Z`;
  if (kind === 'bracket') path = `M${x1},${y1 + BRACKET_LEG}V${y1}H${x2}V${y1 + BRACKET_LEG}`;
  hit.setAttribute('d', path);
  if (kind === 'arrow') {
    // A head of its own, not an SVG marker, which other programs leave out.
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
    const head = Math.min(length, 5 + width * 3);
    const [bx, by] = [x2 - ux * head, y2 - uy * head];
    path = `M${x1},${y1}L${bx},${by}`;
    node.querySelector('[data-head]').setAttribute('d', `M${x2},${y2}L${bx - uy * head * 0.4},${by + ux * head * 0.4}L${bx + uy * head * 0.4},${by - ux * head * 0.4}Z`);
  }
  shape.setAttribute('d', path);
  if (kind === 'bracket') {
    const text = node.querySelector('text');
    text.setAttribute('x', (x1 + x2) / 2);
    // Stars sit high in their line: closer to the bracket than words.
    text.setAttribute('y', y1 - (/^\*+$/.test(text.textContent) ? 0 : 5));
  }
}

let added = 0;
/** Adds a mark at `points` ([x, y] for words, [x1, y1, x2, y2] otherwise), on top of the figure; gives its id. */
export function addPart(svg, kind, points, text = '') {
  added += 1;
  while (svg.querySelector(`[data-edit="a${added}"]`)) added += 1;
  const id = `a${added}`;
  const root = SVG(svg);
  if (kind === 'text') {
    const words = root.plain(text);
    words.attr({ x: points[0], y: points[1], 'text-anchor': 'start', fill: 'currentColor', stroke: 'none', 'data-added': kind, 'data-edit': id });
    words.node.style.fontSize = `${TEXT_SIZE}px`;
    words.node.style.color = '#000000';
    return id;
  }
  const group = root.group();
  group.attr({ fill: 'none', stroke: 'currentColor', 'data-added': kind, 'data-edit': id });
  Object.assign(group.node.style, { color: '#000000', strokeWidth: String(LINE_WIDTH) });
  group.path('').attr({ 'data-hit': '', stroke: 'transparent', 'pointer-events': 'stroke' }).node.style.strokeWidth = '14';
  group.path('').attr({ 'data-shape': '' });
  if (kind === 'arrow') group.path('').attr({ 'data-head': '', fill: 'currentColor', stroke: 'none' });
  if (kind === 'bracket') {
    group.plain(text).attr({ 'text-anchor': 'middle', fill: 'currentColor', stroke: 'none' }).node.style.fontSize = `${TEXT_SIZE + 2}px`;
    points = [Math.min(points[0], points[2]), points[1], Math.max(points[0], points[2]), points[1]];
  }
  setPoints(group.node, points);
  return id;
}

/** An added mark goes; words are hidden; marks are hidden with their whole layer. */
export function takeAway(svg, id) {
  const [node] = nodesOf(svg, id);
  if (!node) return;
  if (node.dataset.added) node.remove();
  else hide(node.matches('text') ? node : layerOf(node, svg));
}
function hide(node) {
  node.dataset.hidden = '';
  node.style.display = 'none';
}
export const hiddenCount = (svg) => svg.querySelectorAll('[data-hidden]').length;
export function showHidden(svg) {
  for (const node of svg.querySelectorAll('[data-hidden]')) { delete node.dataset.hidden; node.style.removeProperty('display'); }
}

/** The pointer in the drawing's own px. */
export const pointAt = (svg, event) => { const { x, y } = SVG(svg).point(event.clientX, event.clientY); return [x, y]; };
/** The box around a part in the drawing's px: { x, y, width, height }. */
export function boxOf(svg, id) {
  const boxes = nodesOf(svg, id).map((node) => (node.querySelector('[data-shape]') && node.dataset.added !== 'bracket' ? node.querySelector('[data-shape]') : node).getBoundingClientRect())
    .filter((box) => box.width || box.height);
  if (!boxes.length) return null;
  const edge = (pick, key) => pick(...boxes.map((box) => box[key]));
  const from = SVG(svg).point(edge(Math.min, 'left'), edge(Math.min, 'top'));
  const to = SVG(svg).point(edge(Math.max, 'right'), edge(Math.max, 'bottom'));
  return { x: from.x, y: from.y, width: to.x - from.x, height: to.y - from.y };
}

/** Lines up several parts on one side of the box around them. */
export function alignParts(svg, ids, side) {
  const boxes = ids.filter((id) => lookOf(svg, id)?.movable).map((id) => ({ id, ...boxOf(svg, id) }));
  if (boxes.length < 2) return;
  const across = ['left', 'centre', 'right'].includes(side);
  const [at, long] = across ? ['x', 'width'] : ['y', 'height'];
  const share = { left: 0, top: 0, centre: 0.5, middle: 0.5, right: 1, bottom: 1 }[side];
  const from = Math.min(...boxes.map((box) => box[at]));
  const to = Math.max(...boxes.map((box) => box[at] + box[long]));
  for (const box of boxes) {
    const step = from + (to - from) * share - (box[at] + box[long] * share);
    moveBy(svg, box.id, across ? step : 0, across ? 0 : step);
  }
}

/** The figure to save: without what is hidden and what only the editor needs. */
export function finishedFigure(svg) {
  const copy = svg.cloneNode(true);
  copy.querySelectorAll('[data-hidden], [data-hit], [aria-label="tip"]').forEach((node) => node.remove());
  for (const node of copy.querySelectorAll('*')) for (const { name } of [...node.attributes]) if (name.startsWith('data-')) node.removeAttribute(name);
  return copy;
}

/** Undo and redo over whole drawings (as markup): at most `most` steps, and not more than `room` characters. */
export function createHistory(start, { most = 100, room = 30_000_000 } = {}) {
  const steps = [start];
  let at = 0;
  return {
    get canUndo() { return at > 0; },
    get canRedo() { return at < steps.length - 1; },
    add(markup) {
      if (markup === steps[at]) return;
      steps.splice(at + 1, Infinity, markup);
      while (steps.length > 2 && (steps.length > most || steps.reduce((sum, step) => sum + step.length, 0) > room)) steps.shift();
      at = steps.length - 1;
    },
    undo() { if (at > 0) at -= 1; return steps[at]; },
    redo() { if (at < steps.length - 1) at += 1; return steps[at]; },
  };
}
