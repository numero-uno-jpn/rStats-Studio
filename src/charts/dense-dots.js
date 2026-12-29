// Many points of a figure as one image in which a place is the darker the more points lie on it. Every point is counted,
// none is left out. The axes and the lines stay vector. The same for bars, lines and marks of which there is one per row.
export const DENSE_FROM = 1000; // up to here each point is an element of its own
const SHOWN = 3; // pixels per unit on the screen and in a report (whose figures have a limit of size)
const SAVED = 6; // in a saved image and the figure editor
const MOST_PIXELS = 12_000_000;
const DARKEST = 0.95;
// The opacity of one point alone: where the points are opaque, and the most it may be; how much more in the way 'clear'.
const [LONE, MOST_LONE, CLEARER] = [0.45, 0.8, 1.8];
const SMALLER = 0.6;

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

/** The same for circles of different sizes: [x, y, radius]. */
export function circles(points, width, height) {
  const step = new Int32Array((width + 1) * height);
  for (const [px, py, r] of points) {
    for (let y = Math.max(0, Math.ceil(py - r - 0.5)); y < height && y + 0.5 <= py + r; y += 1) {
      const half = Math.sqrt(r * r - (y + 0.5 - py) ** 2);
      const from = Math.max(0, Math.min(width, Math.round(px - half)));
      const to = Math.max(0, Math.min(width, Math.round(px + half)));
      step[y * (width + 1) + from] += 1;
      step[y * (width + 1) + to] -= 1;
    }
  }
  const count = new Uint32Array(width * height);
  for (let y = 0; y < height; y += 1) for (let x = 0, sum = 0; x < width; x += 1) count[y * width + x] = sum += step[y * (width + 1) + x];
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

// A colour for each value of a number would make as many layers as there are points.
const MOST_COLOURS = 40;

/** The colours of the pixels (RGBA): where groups overlap, their colours are mixed by their numbers of points. */
export function blended(layers, opacity, pixels) {
  const total = new Uint32Array(pixels.length / 4);
  for (const { rgb, count } of layers) {
    count.forEach((n, i) => {
      if (!n) return;
      total[i] += n;
      for (let k = 0; k < 3; k += 1) pixels[i * 4 + k] += (rgb[k] - pixels[i * 4 + k]) * (n / total[i]);
    });
  }
  total.forEach((n, i) => { if (n) pixels[i * 4 + 3] = Math.round(255 * opacity(n, i)); });
  return pixels;
}

const MOST_COUNTED = 48_000_000; // pixels of all groups together

/** An empty image over the box [left, top, right, bottom], within the figure: its size in pixels, and what turns places into them. */
function pictureOf(box, { width, height }, saving, groups = 1, most = saving ? SAVED : SHOWN) {
  const [left, top] = [Math.max(0, box[0]), Math.max(0, box[1])];
  const [right, bottom] = [Math.max(left + 1, Math.min(width, box[2])), Math.max(top + 1, Math.min(height, box[3]))];
  const scale = Math.min(most, Math.sqrt(Math.min(MOST_PIXELS, MOST_COUNTED / groups) / ((right - left) * (bottom - top))));
  return { left, top, scale, width: Math.ceil((right - left) * scale), height: Math.ceil((bottom - top) * scale) };
}
function placed(document, layer, { left, top, scale, width, height }, canvas, count) {
  const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  for (const [name, value] of Object.entries({ x: left, y: top, width: width / scale, height: height / scale, href: canvas.toDataURL('image/png'), ...count })) image.setAttribute(name, value);
  layer.append(image);
  return layer;
}
const rgbOf = (pen, colour, text) => {
  pen.fillStyle = !colour || colour === 'currentColor' ? text : colour; // Plot leaves out its own default
  pen.fillRect(0, 0, 1, 1);
  return pen.getImageData(0, 0, 1, 1).data;
};
const boxOf = (index, across, up, room) => {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const i of index) {
    for (const x of across) { box[0] = Math.min(box[0], x[i] - room); box[2] = Math.max(box[2], x[i] + room); }
    for (const y of up) { box[1] = Math.min(box[1], y[i] - room); box[3] = Math.max(box[3], y[i] + room); }
  }
  return box;
};
function byColour(index, paints, paint) {
  const groups = new Map();
  for (const i of index) {
    const colour = paints ? paints[i] : paint;
    if (!groups.has(colour)) groups.set(colour, []);
    groups.get(colour).push(i);
  }
  return groups;
}

// Dots that differ in size, shape, opacity or colour, or have an outline, look in the image as they do one by one.
const MOST_STAMPS = 1000;
const MOST_PAINTED = 150_000_000; // pixels painted for all dots: above it the image is less fine
function renderEach(mark, index, values, dimensions, { document }, layer, { text, saving }) {
  const width = Number(mark.strokeWidth ?? 1);
  const sizeOf = (i) => (values.r ? values.r[i] : mark.r);
  const area = index.reduce((sum, i) => sum + Math.PI * (sizeOf(i) + width) ** 2, 0);
  const fine = Math.max(1, Math.min(saving ? SAVED : SHOWN, Math.sqrt((MOST_PAINTED * (saving ? 2 : 1)) / area)));
  const picture = pictureOf(boxOf(index, [values.x], [values.y], index.reduce((most, i) => Math.max(most, sizeOf(i)), 0) * 2 + width + 1), dimensions, saving, 1, fine);
  const { canvas, pen } = canvasOf(document, picture.width, picture.height);
  const colour = (value) => (!value || value === 'currentColor' ? text : value);
  const all = Number(mark.opacity ?? 1);
  const of = (name, i) => Number((values[name] ? values[name][i] : mark[name]) ?? 1);
  // Each different dot is painted once and then copied: painting is what takes long.
  const stamps = new Map();
  const stampFor = (i) => {
    const r = Math.round(sizeOf(i) * picture.scale * 4) / (picture.scale * 4);
    const symbol = values.symbol ? values.symbol[i] : mark.symbol;
    const fill = values.fill ? values.fill[i] : mark.fill;
    const stroke = values.stroke ? values.stroke[i] : mark.stroke;
    const own = all * (values.opacity ? Number(values.opacity[i]) : 1);
    const [fillOpacity, strokeOpacity] = [own * of('fillOpacity', i), own * of('strokeOpacity', i)];
    if (!symbols.has(symbol)) symbols.set(symbol, symbols.size);
    const key = [r, symbols.get(symbol), fill, stroke, fillOpacity, strokeOpacity].join();
    if (stamps.has(key)) return stamps.get(key);
    const half = Math.ceil((r * 2 + width) * picture.scale) + 1;
    const stamp = canvasOf(document, half * 2, half * 2);
    stamp.pen.setTransform(picture.scale, 0, 0, picture.scale, half, half);
    stamp.pen.lineWidth = width;
    stamp.pen.beginPath();
    symbol.draw(stamp.pen, r * r * Math.PI);
    if (fill !== 'none') Object.assign(stamp.pen, { globalAlpha: fillOpacity, fillStyle: colour(fill) }).fill();
    if (stroke && stroke !== 'none') Object.assign(stamp.pen, { globalAlpha: strokeOpacity, strokeStyle: colour(stroke) }).stroke();
    if (stamps.size > MOST_STAMPS) stamps.clear();
    stamps.set(key, { canvas: stamp.canvas, half });
    return stamps.get(key);
  };
  const symbols = new Map();
  for (const i of index) {
    const { canvas: dot, half } = stampFor(i);
    pen.drawImage(dot, Math.round((values.x[i] - picture.left) * picture.scale) - half, Math.round((values.y[i] - picture.top) * picture.scale) - half);
  }
  return placed(document, layer, picture, canvas, { 'data-marks': index.length });
}

/**
 * How many of the boxes [left, top, right, bottom] (whole pixels, the last not included) cover each pixel, and how many
 * have their place on each pixel along `rows`, the axis on which they stand side by side.
 */
export function coverage(boxes, width, height, rows) {
  const step = new Int32Array((width + 1) * (height + 1));
  const beside = new Int32Array((rows === 'x' ? width : height) + 1);
  const within = (value, most) => Math.max(0, Math.min(most, value));
  for (const [a, b, c, d] of boxes) {
    const [left, right, top, bottom] = [within(a, width), within(c, width), within(b, height), within(d, height)];
    step[top * (width + 1) + left] += 1; step[top * (width + 1) + right] -= 1;
    step[bottom * (width + 1) + left] -= 1; step[bottom * (width + 1) + right] += 1;
    beside[rows === 'x' ? left : top] += 1; beside[rows === 'x' ? right : bottom] -= 1;
  }
  const count = new Uint32Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0, sum = 0; x < width; x += 1) {
      sum += step[y * (width + 1) + x];
      count[y * width + x] = sum + (y ? count[(y - 1) * width + x] : 0);
    }
  }
  for (let i = 1; i < beside.length; i += 1) beside[i] += beside[i - 1];
  return { count, beside };
}

// A bar or line that is alone among many on the same pixels stays visible.
const ALONE = 0.25;

// The `render` of bars (rect) or straight lines (ruleY), one per row, side by side along `rows`: a pixel is the stronger
// the larger the part of the rows there whose bar reaches it.
const renderBars = ({ text, saving, clear, rows }) => function render(index, scales, values, dimensions, context, next) {
  const line = !values.y1;
  const groups = index.length > DENSE_FROM && byColour(index, line ? values.stroke : values.fill, line ? this.stroke : this.fill);
  if (!groups || groups.size > MOST_COLOURS) return next(index, scales, values, dimensions, context);
  const { document } = context;
  const { x1, x2, y1 = values.y, y2 = values.y } = values;
  const half = line ? Number(this.strokeWidth ?? 1) / 2 : 0;
  const picture = pictureOf(boxOf(index, [x1, x2], [y1, y2], half), dimensions, saving, groups.size);
  const { left, top, scale, width, height } = picture;
  const { canvas, pen } = canvasOf(document, width, height);
  // At least one pixel wide where the rows stand side by side; as long as the value.
  const span = (a, b, from, wide) => {
    const low = Math.round((Math.min(a, b) - from) * scale);
    return [low, Math.max(low + (wide || a !== b ? 1 : 0), Math.round((Math.max(a, b) - from) * scale))];
  };
  const beside = new Int32Array((rows === 'x' ? width : height) + 1);
  const layers = [...groups].map(([colour, list]) => {
    const covered = coverage(list.map((i) => {
      const [a, c] = span(x1[i], x2[i], left, rows === 'x');
      const [b, d] = span(y1[i] - half, y2[i] + half, top, rows === 'y');
      return [a, b, c, d];
    }), width, height, rows);
    covered.beside.forEach((n, i) => { beside[i] += n; });
    return { rgb: rgbOf(pen, colour, text), count: covered.count };
  });
  const own = Number((line ? this.strokeOpacity : this.fillOpacity) ?? 1) * Number(this.opacity ?? 1);
  const least = clear ? ALONE * CLEARER : ALONE;
  const pixels = pen.createImageData(width, height);
  blended(layers, (n, i) => own * (least + (1 - least) * Math.min(1, n / beside[rows === 'x' ? i % width : Math.floor(i / width)])), pixels.data);
  pen.putImageData(pixels, 0, 0);
  const layer = next([], scales, values, dimensions, context);
  layer.removeAttribute('opacity');
  return placed(document, layer, picture, canvas, { 'data-rows': index.length });
};

/** How many of the segments [x1, y1, x2, y2] cross each pixel; `thick`: their height in pixels. */
export function crossings(segments, width, height, thick) {
  const count = new Uint32Array(width * height);
  const step = new Int32Array(width * (height + 1));
  for (const [x1, y1, x2, y2] of segments) {
    const [from, to] = [Math.max(0, Math.round(x1)), Math.min(width, Math.round(x2))];
    const slope = (y2 - y1) / (x2 - x1 || 1);
    // A steep line covers all the pixels between one column and the next.
    const tall = Math.max(thick, Math.abs(slope));
    for (let x = from; x < to; x += 1) {
      const middle = y1 + slope * (x + 0.5 - x1);
      const top = Math.max(0, Math.min(height, Math.round(middle - tall / 2)));
      const bottom = Math.max(0, Math.min(height, Math.max(top + 1, Math.round(middle + tall / 2))));
      step[top * width + x] += 1;
      step[bottom * width + x] -= 1;
    }
  }
  for (let i = 0; i < count.length; i += 1) {
    if (i >= width) step[i] += step[i - width];
    count[i] = step[i];
  }
  return count;
}

const MOST_STEPS = 80_000_000; // columns of all segments: above it the image is less fine

// The `render` of a line mark with one line (z) per row, whose points follow each other in the data from left to right.
const renderLines = ({ text, saving, clear }) => function render(index, scales, values, dimensions, context, next) {
  const { x, y, z } = values;
  const segments = [];
  let lines = index.length ? 1 : 0;
  for (let k = 1; k < index.length; k += 1) if (z[index[k]] === z[index[k - 1]]) segments.push(k); else lines += 1;
  const groups = lines > DENSE_FROM && byColour(segments, values.stroke && Array.from(index, (i) => values.stroke[i]), this.stroke);
  if (!groups || groups.size > MOST_COLOURS) return next(index, scales, values, dimensions, context);
  const { document } = context;
  const thick = Number(this.strokeWidth ?? 1);
  const columns = segments.reduce((sum, k) => sum + Math.abs(x[index[k]] - x[index[k - 1]]), 0);
  const fine = saving ? SAVED : SHOWN;
  const picture = pictureOf(boxOf(index, [x], [y], thick), dimensions, saving, groups.size, Math.max(1, Math.min(fine, (MOST_STEPS * (saving ? 2 : 1)) / columns)));
  const { left, top, scale, width, height } = picture;
  const { canvas, pen } = canvasOf(document, width, height);
  const place = (k) => [(x[index[k]] - left) * scale, (y[index[k]] - top) * scale];
  const layers = [...groups].map(([colour, list]) => ({ rgb: rgbOf(pen, colour, text), count: crossings(list.map((k) => [...place(k - 1), ...place(k)]), width, height, Math.max(1, thick * scale)) }));
  const own = Number(this.strokeOpacity ?? 1) * Number(this.opacity ?? 1);
  const pixels = pen.createImageData(width, height);
  blended(layers, darkness(crowded(layers.map(({ count }) => count)), clear ? Math.min(MOST_LONE, own * CLEARER) : own), pixels.data);
  pen.putImageData(pixels, 0, 0);
  const layer = next([], scales, values, dimensions, context);
  layer.removeAttribute('opacity');
  return placed(document, layer, picture, canvas, { 'data-rows': lines });
};

const MOST_LAYERS = 4; // dots over each other, on average: more would be one solid mass, so they become shades

// The `render` of a dot mark, which Plot has placed already. Few points are drawn by Plot (`next`).
const renderDense = ({ text, saving, clear, circle, crowd, rows }) => function render(index, scales, values, dimensions, context, next) {
  const { document } = context;
  const { x, y } = values;
  const plain = () => next(index, scales, values, dimensions, context);
  if (index.length <= DENSE_FROM || this.rotate || values.rotate) return plain();
  const each = () => {
    const layer = next([], scales, values, dimensions, context);
    layer.removeAttribute('opacity');
    return renderEach(this, index, values, dimensions, context, layer, { text, saving });
  };
  const sizes = values.r;
  const largest = sizes ? index.reduce((most, i) => Math.max(most, sizes[i]), 0) : this.r;
  if (rows || sizes) {
    const box = boxOf(index, [x], [y], largest);
    const covered = index.reduce((sum, i) => sum + Math.PI * (sizes ? sizes[i] : this.r) ** 2, 0) / ((box[2] - box[0]) * (box[3] - box[1]));
    if (covered <= MOST_LAYERS || this.fill === 'none' || Number(this.fillOpacity ?? 1) === 0 || (sizes && this.symbol !== circle)) return each();
  }
  if ((!sizes && !Number.isFinite(this.r)) || typeof this.symbol?.draw !== 'function' || values.symbol || values.opacity || values.fillOpacity || values.strokeOpacity) return each();
  const stroked = this.fill === 'none';
  const ring = stroked && this.symbol === circle; // rings over each other are a black mass: small dots instead
  const [paints, paint, given] = stroked ? [values.stroke, this.stroke, this.strokeOpacity] : [values.fill, this.fill, this.fillOpacity];
  const groups = new Map();
  for (const i of index) {
    const colour = paints ? paints[i] : paint;
    if (!groups.has(colour)) groups.set(colour, []);
    groups.get(colour).push(i);
    if (groups.size > MOST_COLOURS) return each();
  }
  const layer = next([], scales, values, dimensions, context);
  layer.removeAttribute('opacity');
  const own = Number(given ?? 1) * Number(this.opacity ?? 1);
  const soft = crowd || ring || own >= 1 ? LONE : own;
  const one = clear ? Math.max(soft, Math.min(MOST_LONE, soft * CLEARER)) : soft;
  const r = largest * (ring || crowd ? SMALLER : 1);
  const line = stroked && !ring ? Number(this.strokeWidth) || 1.5 : 0;
  const room = r * 2 + line + 1;
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const i of index) {
    left = Math.min(left, x[i]); right = Math.max(right, x[i]);
    top = Math.min(top, y[i]); bottom = Math.max(bottom, y[i]);
  }
  left -= room; top -= room; right += room; bottom += room;
  const scale = Math.min(saving ? SAVED : SHOWN, Math.sqrt(MOST_PIXELS / ((right - left) * (bottom - top))));
  const [width, height] = [Math.ceil((right - left) * scale), Math.ceil((bottom - top) * scale)];
  const stamp = !sizes && stampOf(document, { symbol: this.symbol, r, line, scale });
  const { canvas, pen } = canvasOf(document, width, height);
  const layers = [...groups].map(([colour, list]) => {
    return { rgb: rgbOf(pen, colour, text), count: sizes ? circles(list.map((i) => [(x[i] - left) * scale, (y[i] - top) * scale, sizes[i] * scale]), width, height) : overlaps(list.map((i) => [(x[i] - left) * scale, (y[i] - top) * scale]), stamp, width, height) };
  });
  const pixels = pen.createImageData(width, height);
  blended(layers, darkness(crowded(layers.map(({ count }) => count)), one), pixels.data);
  pen.putImageData(pixels, 0, 0);
  const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  for (const [name, value] of Object.entries({ x: left, y: top, width: width / scale, height: height / scale, href: canvas.toDataURL('image/png'), 'data-points': index.length })) image.setAttribute(name, value);
  layer.append(image);
  return layer;
};

/**
 * Plot whose dot() draws more than DENSE_FROM points as one image. `text`: the colour that "currentColor" stands for;
 * `saving`: for a file, with more pixels; `drawing`: the setting of composables/usePointDrawing.js. A dot mark with `crowd: true` (a figure without a setting for the opacity) then has smaller, fainter dots.
 * `rows` on a rect, ruleY or line mark: there is one per row of the data, side by side along that axis (a line: true); on a dot mark: its dots look as they do one by one.
 */
export function densePlot(Plot, { text, saving = false, drawing = 'shade' }) {
  if (drawing === 'each') return Plot;
  const circle = Plot.dot([]).symbol;
  const dot = (data, { crowd = false, rows, ...options } = {}) => Plot.dot(data, { ...options, render: renderDense({ text, saving, clear: drawing === 'clear', circle, crowd, rows }) });
  const clear = drawing === 'clear';
  const perRow = (name, render) => ({ value: (data, { rows, ...options } = {}) => Plot[name](data, rows ? { ...options, render: render({ text, saving, clear, rows }) } : options) });
  return Object.create(Plot, { dot: { value: dot }, rect: perRow('rect', renderBars), ruleY: perRow('ruleY', renderBars), line: perRow('line', renderLines) });
}
