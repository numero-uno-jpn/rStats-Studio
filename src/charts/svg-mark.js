// Shapes Observable Plot has no mark for (sectors, ribbons, circles that overlap), as a Plot mark: Plot takes a function
// that returns an SVG element, so the title, legend, saving, copying and enlarging work as for every other chart.
const SVG = 'http://www.w3.org/2000/svg';

/**
 * @param draw ({ add, width, height, left, top, right, bottom }) => void; `add(name, attributes, text)` appends an element
 *   (attributes `title`: its tooltip) and returns it
 */
export function svgMark(draw) {
  return (index, scales, values, { width, height, marginLeft, marginTop, marginRight, marginBottom }, { document }) => {
    const root = document.createElementNS(SVG, 'g');
    const add = (name, { title, ...attributes } = {}, text) => {
      const element = document.createElementNS(SVG, name);
      for (const [key, value] of Object.entries(attributes)) if (value !== undefined && value !== null) element.setAttribute(key, value);
      if (text !== undefined) element.textContent = text;
      if (title) element.appendChild(document.createElementNS(SVG, 'title')).textContent = title;
      root.appendChild(element);
      return element;
    };
    draw({ add, width, height, left: marginLeft, top: marginTop, right: width - marginRight, bottom: height - marginBottom });
    return root;
  };
}

/** A mark without shapes that gives the chart its colour scale, for the legend. */
export const legendMark = (Plot) => Plot.dot([], { x: 0, y: 0, fill: (d) => d });

/** A text over shapes: with a halo of the background. */
export const haloText = (background) => ({ fill: 'currentColor', stroke: background || 'white', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });
