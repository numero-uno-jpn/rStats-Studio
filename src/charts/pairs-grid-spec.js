// The Plot options of one figure of the pairs grid (services/pairs-grid.js cells), from the grid's settings
// (charts/pairs-options.js). Shared by the screen (components/PairsGrid.vue) and the image export
// (services/pairs-grid-export.js), so both draw the same figure. Axes only on the outer row and column.
import { paletteColors } from './palettes.js';
import { jitterOffsets } from './chart-layout.js';
import { extentOf, RASTER_FROM, rasterDots } from './raster-dots.js';

/** The palette's colours with the theme's (charts/theme-colors.js) where it needs them. */
export function pairsPalette(options, colors) {
  return paletteColors(options.palette, { series: colors.series, base: options.gradientBase || colors.categorical || '#1d4ed8', background: colors.background, order: options.paletteOrder });
}

/** (Plot, { colors }) → Plot options for the cell, without width and height (PlotFigure sets them). */
export function pairsCellSpec(cell, { showX, showY, options }) {
  return (Plot, { colors }) => {
    const palette = pairsPalette(options, colors);
    const ink = palette[0] ?? colors.series?.[0] ?? '#1d4ed8';
    const accent = palette[1] ?? ink;
    const categoryLeft = cell.kind === 'heatmap' || (cell.kind === 'box' && cell.horizontal);
    const base = {
      marginLeft: showY ? (categoryLeft ? 58 : 40) : 8, marginBottom: showX ? 28 : 8, marginTop: 8, marginRight: 8,
      x: { label: null, axis: showX ? 'bottom' : null, ticks: 3, grid: options.grid },
      y: { label: null, axis: showY ? 'left' : null, ticks: 3, grid: options.grid },
    };
    const r = options.pointSize;
    const alpha = options.opacity;
    if (cell.kind === 'scatter') {
      // Two lists of numbers from the worker, or a list of points.
      const { points } = cell;
      const [xs, ys] = points.x ? [points.x, points.y] : ['x', 'y'].map((key) => points.map((point) => point[key]));
      // Many points as one image; the scales are then given, as the image has none.
      const raster = points.length > RASTER_FROM;
      const heights = [
        ...(cell.band ?? []).flatMap((row) => (options.band ? [row.fit, row.confLower, row.confUpper] : [row.fit])),
        ...(cell.smooth ?? []).map((point) => point.y),
      ];
      return {
        ...base,
        ...(raster ? { x: { ...base.x, domain: extentOf(xs) }, y: { ...base.y, domain: extentOf(ys, heights) } } : {}),
        marks: [
          ...(cell.band && options.band ? [Plot.areaY(cell.band, { x: 'x', y1: 'confLower', y2: 'confUpper', fill: accent, fillOpacity: 0.2 })] : []),
          raster
            ? rasterDots(points.length, (i) => [xs[i], ys[i]], { r, fill: ink, opacity: alpha })
            : Plot.dot({ length: points.length }, { x: xs, y: ys, r, fill: ink, fillOpacity: alpha }),
          ...(cell.band ? [Plot.line(cell.band, { x: 'x', y: 'fit', stroke: accent, strokeWidth: 1.5 })] : []),
          ...(cell.smooth ? [Plot.line(cell.smooth, { x: 'x', y: 'y', stroke: palette[2] ?? accent, strokeWidth: 1.5, strokeDasharray: '4,3' })] : []),
        ],
      };
    }
    if (cell.kind === 'histogram') {
      return {
        ...base,
        marks: [
          Plot.rectY(cell.bars, { x1: 'x0', x2: 'x1', y: 'count', fill: ink, fillOpacity: Math.max(alpha, 0.5), inset: 0.5 }),
          ...(cell.normal ? [Plot.line(cell.normal, { x: 'x', y: 'y', stroke: accent, strokeWidth: 1.5 })] : []),
          ...(cell.density ? [Plot.line(cell.density, { x: 'x', y: 'y', stroke: palette[2] ?? accent, strokeWidth: 1.5, strokeDasharray: '4,3' })] : []),
          Plot.ruleY([0]),
        ],
      };
    }
    if (cell.kind === 'bars') {
      return { ...base, x: { ...base.x, type: 'band', domain: cell.bars.map((bar) => bar.level), tickRotate: cell.bars.length > 3 ? -30 : 0 }, marks: [Plot.barY(cell.bars, { x: 'level', y: 'n', fill: ink, fillOpacity: Math.max(alpha, 0.5) }), Plot.ruleY([0])] };
    }
    if (cell.kind === 'heatmap') {
      const max = Math.max(1, ...cell.cells.map((c) => c.n));
      const percent = options.heatmapValue === 'percent';
      return {
        ...base, color: { type: 'linear', domain: [0, max], range: [colors.background, ink] },
        x: { ...base.x, type: 'band', domain: cell.xLevels, grid: false }, y: { ...base.y, type: 'band', domain: [...cell.yLevels].reverse(), grid: false }, // the first at the bottom, as beside it in the boxes
        marks: [
          Plot.cell(cell.cells, { x: 'x', y: 'y', fill: 'n', inset: 1 }),
          Plot.text(cell.cells, { x: 'x', y: 'y', className: 'figure-value', text: (d) => (percent ? Math.round(d.share * 1000) / 10 + '%' : String(d.n)), fill: (d) => (d.n > max / 2 ? colors.background : colors.text) }),
        ],
      };
    }
    // Boxes, the categories at whole-number positions (so that points can be spread around them).
    const h = cell.horizontal;
    const position = new Map(cell.levels.map((level, index) => [level, index]));
    const at = (group) => position.get(group) ?? 0;
    const half = 0.3;
    const across = { type: 'linear', domain: [-0.6, cell.levels.length - 0.4], ticks: cell.levels.length, tickFormat: (i) => cell.levels[i] ?? '', grid: false };
    const boxes = cell.boxes.map((box) => ({ ...box, c: at(box.group) }));
    const points = (cell.points ?? []).map((point, index, all) => ({ ...point, c: at(point.group) + jitterOffsets(all.length, 0.22)[index] }));
    // Outliers only with "outliers"; "all" draws every point instead, "none" no point.
    const outliers = options.boxPoints === 'outliers' ? (cell.outliers ?? []).map((point) => ({ ...point, c: at(point.group) })) : [];
    const means = (cell.means ?? []).map((mean) => ({ ...mean, c: at(mean.group) }));
    const raster = points.length + outliers.length > RASTER_FROM;
    const dots = (list, style, vector) => (raster ? rasterDots(list.length, (i) => (h ? [list[i].y, list[i].c] : [list[i].c, list[i].y]), { r, ...style }) : Plot.dot(list, vector));
    const domain = raster ? { domain: extentOf(...[points, outliers, means].map((list) => list.map((point) => point.y)), boxes.flatMap((box) => [box.lower, box.upper])) } : {};
    const marks = h
      ? [
        Plot.ruleY(boxes, { y: 'c', x1: 'lower', x2: 'upper', stroke: ink }),
        Plot.rect(boxes, { y1: (d) => d.c - half, y2: (d) => d.c + half, x1: 'q1', x2: 'q3', fill: ink, fillOpacity: 0.3, stroke: ink }),
        Plot.ruleX(boxes, { x: 'median', y1: (d) => d.c - half, y2: (d) => d.c + half, stroke: ink, strokeWidth: 2 }),
        dots(points, { fill: ink, opacity: alpha }, { y: 'c', x: 'y', r, fill: ink, fillOpacity: alpha }),
        dots(outliers, { stroke: ink }, { y: 'c', x: 'y', r, stroke: ink }),
        Plot.dot(means, { y: 'c', x: 'y', r: r + 1.5, symbol: 'diamond', fill: accent }),
      ]
      : [
        Plot.ruleX(boxes, { x: 'c', y1: 'lower', y2: 'upper', stroke: ink }),
        Plot.rect(boxes, { x1: (d) => d.c - half, x2: (d) => d.c + half, y1: 'q1', y2: 'q3', fill: ink, fillOpacity: 0.3, stroke: ink }),
        Plot.ruleY(boxes, { y: 'median', x1: (d) => d.c - half, x2: (d) => d.c + half, stroke: ink, strokeWidth: 2 }),
        dots(points, { fill: ink, opacity: alpha }, { x: 'c', y: 'y', r, fill: ink, fillOpacity: alpha }),
        dots(outliers, { stroke: ink }, { x: 'c', y: 'y', r, stroke: ink }),
        Plot.dot(means, { x: 'c', y: 'y', r: r + 1.5, symbol: 'diamond', fill: accent }),
      ];
    return h
      ? { ...base, x: { ...base.x, ...domain }, y: { ...base.y, ...across }, marks }
      : { ...base, x: { ...base.x, ...across }, y: { ...base.y, ...domain }, marks };
  };
}
