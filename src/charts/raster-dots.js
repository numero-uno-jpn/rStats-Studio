// The points of a small figure as one image instead of an element each: thousands of elements in every cell of the pairs
// grid hold up the page. The axes and the lines stay vector.
export const RASTER_FROM = 1500;
const SCALE = 3; // pixels per unit, for sharp points also in a saved image

/** An Observable Plot mark (a function) that draws `count` points; at(i) gives [x, y] in the data's units. */
export function rasterDots(count, at, { r, fill = null, stroke = null, opacity = 1 }) {
  return (_index, { x, y }, _channels, { width, height }, { document }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width * SCALE;
    canvas.height = height * SCALE;
    // One point, drawn once and stamped.
    const stamp = document.createElement('canvas');
    const edge = Math.ceil((r + 1.5) * SCALE);
    stamp.width = edge * 2;
    stamp.height = edge * 2;
    const pen = stamp.getContext('2d');
    pen.arc(edge, edge, r * SCALE, 0, 2 * Math.PI);
    if (fill) { pen.fillStyle = fill; pen.fill(); }
    if (stroke) { pen.strokeStyle = stroke; pen.lineWidth = 1.5 * SCALE; pen.stroke(); }
    const context = canvas.getContext('2d');
    context.globalAlpha = opacity;
    for (let i = 0; i < count; i += 1) {
      const [px, py] = at(i);
      context.drawImage(stamp, Math.round(x(px) * SCALE - edge), Math.round(y(py) * SCALE - edge));
    }
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    for (const [name, value] of Object.entries({ width, height, href: canvas.toDataURL('image/png'), 'data-points': count })) image.setAttribute(name, value);
    return image;
  };
}

/** The smallest and the largest of several lists of numbers. */
export function extentOf(...lists) {
  let low = Infinity;
  let high = -Infinity;
  for (const list of lists) {
    for (const value of list) {
      if (value < low) low = value;
      if (value > high) high = value;
    }
  }
  return low < high ? [low, high] : [low - 0.5, low + 0.5];
}
