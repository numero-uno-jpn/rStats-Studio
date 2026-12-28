// Many points of a figure as one image in which a place is the darker the more points lie on it. Every point is counted,
// none is left out; one point alone stays as visible as when it is drawn by itself. The axes and the lines stay vector.
export const DENSE_FROM = 1000; // up to here each point is an element of its own
const SHOWN = 3; // pixels per unit on the screen and in a report (whose figures have a limit of size)
const SAVED = 6; // in a saved image and the figure editor
const MOST_PIXELS = 12_000_000;
const DARKEST = 0.95;

/** How many of the points cover each pixel. `stamp`: the pixels of one point, [dx, dy] from its middle. */
export function overlaps(points, stamp, width, height) {
  const count = new Uint32Array(width * height);
  for (const [px, py] of points) {
    const [cx, cy] = [Math.round(px), Math.round(py)];
    for (const [dx, dy] of stamp) {
      const [x, y] = [cx + dx, cy + dy];
      if (x >= 0 && x < width && y >= 0 && y < height) count[y * width + x] += 1;
    }
  }
  return count;
}

/** The number of points that only the fullest 0.5 % of the covered pixels exceed: a single crowded spot does not make the rest pale. */
export function crowded(counts) {
  const seen = [];
  let covered = 0;
  for (const count of counts) for (const n of count) if (n) { seen[n] = (seen[n] ?? 0) + 1; covered += 1; }
  let below = 0;
  for (let n = 1; n < seen.length; n += 1) {
    below += seen[n] ?? 0;
    if (below >= covered * 0.995) return n;
  }
  return 1;
}

/** (n) → the opacity where n points lie: `one` for a point alone, rising with n to that of `most` points over each other. */
export function darkness(most, one) {
  const full = Math.max(one, Math.min(DARKEST, 1 - (1 - one) ** most));
  return (n) => (most < 2 ? one : one + (full - one) * Math.min(1, Math.sqrt((n - 1) / (most - 1))));
}

const canvasOf = (document, width, height) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  return { canvas, pen: canvas.getContext('2d', { willReadFrequently: true }) };
};

// The pixels of one point in its shape, a symbol of Plot.
function stampOf(document, { symbol, r, line, scale }) {
  const half = Math.ceil((r * 2 + line) * scale) + 1;
  const { pen } = canvasOf(document, half * 2, half * 2);
  pen.translate(half, half);
  pen.scale(scale, scale);
  pen.beginPath();
  symbol.draw(pen, r * r * Math.PI);
  if (line) { pen.lineWidth = line; pen.stroke(); } else pen.fill();
  const { data } = pen.getImageData(0, 0, half * 2, half * 2);
  const stamp = [];
  for (let i = 0; i < half * half * 4; i += 1) if (data[i * 4 + 3] > 127) stamp.push([(i % (half * 2)) - half, Math.floor(i / (half * 2)) - half]);
  return stamp;
}

/**
 * The `render` of a dot mark of Observable Plot, which has placed the points already. `text`: the colour that
 * "currentColor" stands for; `saving`: for a file, with more pixels.
 */
export const denseDots = ({ text, saving = false }) => function render(index, scales, values, dimensions, context, next) {
  const { document } = context;
  const layer = next([], scales, values, dimensions, context);
  const { x, y } = values;
  const stroked = this.fill === 'none';
  const [paints, paint, one] = stroked ? [values.stroke, this.stroke, this.strokeOpacity] : [values.fill, this.fill, this.fillOpacity];
  const line = stroked ? Number(this.strokeWidth) || 1.5 : 0;
  const room = this.r * 2 + line + 1;
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  const groups = new Map();
  for (const i of index) {
    left = Math.min(left, x[i]); right = Math.max(right, x[i]);
    top = Math.min(top, y[i]); bottom = Math.max(bottom, y[i]);
    const colour = paints ? paints[i] : paint;
    if (!groups.has(colour)) groups.set(colour, []);
    groups.get(colour).push(i);
  }
  if (!groups.size) return layer;
  left -= room; top -= room; right += room; bottom += room;
  const scale = Math.min(saving ? SAVED : SHOWN, Math.sqrt(MOST_PIXELS / ((right - left) * (bottom - top))));
  const [width, height] = [Math.ceil((right - left) * scale), Math.ceil((bottom - top) * scale)];
  const stamp = stampOf(document, { symbol: this.symbol, r: this.r, line, scale });
  const counts = [...groups].map(([colour, list]) => [colour, list.length, overlaps(list.map((i) => [(x[i] - left) * scale, (y[i] - top) * scale]), stamp, width, height)]);
  const opacity = darkness(crowded(counts.map(([, , count]) => count)), Number(one ?? 1));
  const { canvas, pen } = canvasOf(document, width, height);
  for (const [colour, points, count] of counts) {
    pen.fillStyle = !colour || colour === 'currentColor' ? text : colour; // Plot leaves out its own default
    pen.fillRect(0, 0, 1, 1);
    const [red, green, blue] = pen.getImageData(0, 0, 1, 1).data;
    const pixels = pen.createImageData(width, height);
    count.forEach((n, i) => { if (n) pixels.data.set([red, green, blue, Math.round(255 * opacity(n))], i * 4); });
    pen.putImageData(pixels, 0, 0);
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    for (const [name, value] of Object.entries({ x: left, y: top, width: width / scale, height: height / scale, href: canvas.toDataURL('image/png'), 'data-points': points })) image.setAttribute(name, value);
    layer.append(image);
  }
  return layer;
};
