// The counting and painting behind charts/dense-dots.js: plain numbers in, a canvas out. It runs beside the page
// (workers/dense.worker.js) or, where that is not possible, in it.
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

/** The rows of `size` numbers in a flat list. */
function* rowsOf(flat, size) {
  const row = new Array(size);
  for (let i = 0; i < flat.length; i += size) {
    for (let k = 0; k < size; k += 1) row[k] = flat[i + k];
    yield row;
  }
}

/**
 * The image of a job of dense-dots.js. `makeCanvas(width, height)`: a canvas of the page or of a worker.
 * job: { kind, width, height, … }
 *  - 'dots': layers [{ rgb, flat: x, y (, radius) }], stamp [[dx, dy]] or none (circles of their own size), one
 *  - 'bars': layers [{ rgb, flat: left, top, right, bottom }], rows 'x' | 'y', own, least
 *  - 'lines': layers [{ rgb, flat: x1, y1, x2, y2 }], thick, one
 *  - 'copies': stamps [ImageData], places: which, left, top
 */
export function paintDense(job, makeCanvas) {
  const { kind, width, height } = job;
  const canvas = makeCanvas(width, height);
  const pen = canvas.getContext('2d');
  if (kind === 'copies') {
    const stamps = job.stamps.map((stamp) => {
      const small = makeCanvas(stamp.width, stamp.height);
      small.getContext('2d').putImageData(stamp, 0, 0);
      return small;
    });
    for (const [which, left, top] of rowsOf(job.places, 3)) pen.drawImage(stamps[which], left, top);
    return canvas;
  }
  let beside = null;
  const layers = job.layers.map(({ rgb, flat }) => {
    if (kind === 'lines') return { rgb, count: crossings(rowsOf(flat, 4), width, height, job.thick) };
    if (kind === 'dots') return { rgb, count: job.stamp ? overlaps(rowsOf(flat, 2), job.stamp, width, height) : circles(rowsOf(flat, 3), width, height) };
    const covered = coverage(rowsOf(flat, 4), width, height, job.rows);
    if (beside) covered.beside.forEach((n, i) => { beside[i] += n; }); else beside = covered.beside;
    return { rgb, count: covered.count };
  });
  const opacity = kind === 'bars'
    ? (n, i) => job.own * (job.least + (1 - job.least) * Math.min(1, n / beside[job.rows === 'x' ? i % width : Math.floor(i / width)]))
    : darkness(crowded(layers.map(({ count }) => count)), job.one);
  const pixels = pen.createImageData(width, height);
  blended(layers, opacity, pixels.data);
  pen.putImageData(pixels, 0, 0);
  return canvas;
}
