// Three dimensions on the screen for charts/types/scatter3d.js and histogram3d.js: a cube seen from far away (parallel
// lines stay parallel, so lengths along an axis can be compared), turned around its upright axis and tilted.
import { namesWidth, shortened, textWidth } from './chart-names.js';

/**
 * @param turn degrees around the upright axis @param tilt degrees: 0 from the side, 90 from above
 * @returns (x, y, z), each −0.5 to 0.5 (y: away from the viewer at turn 0, z: up) => { x, y (down), depth } for a cube of side 1
 */
export function projection(turn, tilt) {
  const [a, e] = [turn, tilt].map((degrees) => (degrees * Math.PI) / 180);
  const [sinA, cosA, sinE, cosE] = [Math.sin(a), Math.cos(a), Math.sin(e), Math.cos(e)];
  return (x, y, z) => {
    const away = x * sinA + y * cosA;
    return { x: x * cosA - y * sinA, y: -(z * cosE + away * sinE), depth: away * cosE - z * sinE };
  };
}

/** The sides of the cube away from the viewer, as −0.5 or 0.5: { x, y }. */
export function farSides(turn) {
  const a = (turn * Math.PI) / 180;
  return { x: Math.sin(a) >= 0 ? 0.5 : -0.5, y: Math.cos(a) >= 0 ? 0.5 : -0.5 };
}

/** An axis: { label, min, max, ticks: [{ at, text }] }; `place` puts a value between −0.5 and 0.5. */
export const place = ({ min, max }, value) => (max > min ? (value - min) / (max - min) - 0.5 : 0);

/**
 * The cube with its floor, the two walls behind, their grid and the labels.
 * @param axes { x, y, z } @param box { left, right, top, bottom } @param add svgMark's
 * @returns (x, y, z in the axes' values) => { x, y, depth } in px
 */
export function drawFrame(add, axes, box, { turn, tilt, fontSize, grid = true }) {
  const project = projection(turn, tilt);
  const far = farSides(turn);
  const e = (tilt * Math.PI) / 180;
  const room = fontSize * 3.4;
  // The same size whatever the turn, so that the cube does not grow and shrink while it is turned.
  const size = Math.max(40, Math.min((box.right - box.left - room * 3) / Math.SQRT2, (box.bottom - box.top - room * 1.8) / (Math.cos(e) + Math.SQRT2 * Math.sin(e))));
  const centre = [(box.left + box.right) / 2, (box.top + box.bottom) / 2 - room * 0.2];
  const at = (x, y, z) => { const p = project(x, y, z); return { x: centre[0] + p.x * size, y: centre[1] + p.y * size, depth: p.depth }; };
  const path = (...points) => points.map(([x, y, z], i) => { const p = at(x, y, z); return `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`; }).join('');
  const line = (points, opacity) => add('path', { d: path(...points), fill: 'none', stroke: 'currentColor', 'stroke-opacity': opacity });
  const [near, h] = [{ x: -far.x, y: -far.y }, 0.5];
  for (const side of [
    [[-h, -h, -h], [h, -h, -h], [h, h, -h], [-h, h, -h]], [[far.x, -h, -h], [far.x, h, -h], [far.x, h, h], [far.x, -h, h]], [[-h, far.y, -h], [h, far.y, -h], [h, far.y, h], [-h, far.y, h]],
  ]) add('path', { d: `${path(...side)}Z`, fill: 'currentColor', 'fill-opacity': 0.03, stroke: 'currentColor', 'stroke-opacity': 0.35 });
  if (grid) {
    for (const { at: value } of axes.x.ticks) { const x = place(axes.x, value); line([[x, near.y, -h], [x, far.y, -h], [x, far.y, h]], 0.13); }
    for (const { at: value } of axes.y.ticks) { const y = place(axes.y, value); line([[near.x, y, -h], [far.x, y, -h], [far.x, y, h]], 0.13); }
    for (const { at: value } of axes.z.ticks) { const z = place(axes.z, value); line([[near.x, far.y, z], [far.x, far.y, z], [far.x, near.y, z]], 0.13); }
  }
  const write = (x, y, text, anchor, bold) => add('text', { x: x.toFixed(2), y: y.toFixed(2), dy: '0.35em', 'text-anchor': anchor, fill: 'currentColor', 'font-size': fontSize, ...(bold ? { 'font-weight': 700 } : {}) }, text);
  // Labels along an edge, away from the middle of the cube; none where the edge is seen from its end.
  const label = (axis, point, middle, out) => {
    const [a, b] = [point(-h), point(h)];
    const length = Math.hypot(a.x - b.x, a.y - b.y);
    if (length < 36) return;
    const long = Math.hypot(...out) || 1;
    const [dx, dy] = out.map((part) => part / long);
    const anchor = dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle';
    const texts = axis.ticks.map(({ text }) => shortened(text, fontSize, 110));
    const widest = namesWidth(texts, fontSize);
    // The room one label takes along the edge.
    const needed = Math.min(((widest + 6) * length) / Math.max(1, Math.abs(a.x - b.x)), ((fontSize + 3) * length) / Math.max(1, Math.abs(a.y - b.y)));
    const every = Math.max(1, Math.ceil((needed * (texts.length - 1)) / length));
    axis.ticks.forEach(({ at: value }, i) => { if (i % every === 0) { const p = point(place(axis, value)); write(p.x + dx * 9, p.y + dy * 11, texts[i], anchor); } });
    const away = 14 + (anchor === 'middle' ? fontSize * 1.3 : widest * Math.abs(dx) + fontSize * 0.8);
    const name = shortened(axis.label, fontSize, 200);
    const x = middle.x + dx * away;
    // A little wider than reckoned: it is bold. Where it would stick out of the box, it is moved in.
    const width = textWidth(name, fontSize) * 1.08;
    const start = x - { start: 0, middle: width / 2, end: width }[anchor];
    write(x + Math.max(0, box.left - start) - Math.max(0, start + width - box.right), middle.y + dy * Math.max(away, fontSize * 2), name, anchor, true);
  };
  // Straight down where the floor is seen edge-on.
  const outward = (x, y) => { const p = project(x, y, 0); return [p.x, p.y + 0.12]; };
  label(axes.x, (x) => at(x, near.y, -h), at(0, near.y, -h), outward(0, near.y));
  label(axes.y, (y) => at(near.x, y, -h), at(near.x, 0, -h), outward(near.x, 0));
  if (Math.cos(e) > 0.2) {
    // The upright edge at the left.
    const corner = [[near.x, far.y], [far.x, near.y]].sort((p, q) => at(...p, 0).x - at(...q, 0).x)[0];
    const every = Math.max(1, Math.ceil(((fontSize + 3) * axes.z.ticks.length) / (size * Math.cos(e))));
    axes.z.ticks.forEach(({ at: value, text }, i) => { if (i % every === 0) { const p = at(...corner, place(axes.z, value)); write(p.x - 7, p.y, text, 'end'); } });
    const top = at(...corner, h);
    const name = shortened(axes.z.label, fontSize, 200);
    write(Math.max(box.left, top.x - textWidth(name, fontSize) / 2), top.y - fontSize * 1.3, name, 'start', true);
  }
  return (x, y, z) => at(place(axes.x, x), place(axes.y, y), place(axes.z, z));
}
