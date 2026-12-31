// Lines and ellipses that treat all columns of a scatter plot alike (charts/types/scatter.js, scatter3d.js): the region
// where a share of the points lies when they follow a normal distribution, and the longest direction of the cloud.
// Means, covariances, quantiles and principal components are rStats.js's; here they are only turned into points.

/** The columns' means and the lower triangle L of their covariance matrix (L Lᵀ), null where the points lie on a line or plane. */
function shape(core, columns) {
  const means = columns.map((values) => core.mean(values));
  const L = columns.map(() => columns.map(() => 0));
  for (let i = 0; i < columns.length; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      const rest = core.cov(columns[i], columns[j]) - L[i].slice(0, j).reduce((sum, value, k) => sum + value * L[j][k], 0);
      if (i === j) {
        if (!(rest > 1e-10 * core.cov(columns[i], columns[i]))) return null;
        L[i][i] = Math.sqrt(rest);
      } else L[i][j] = rest / L[j][j];
    }
  }
  return { means, L };
}

/** How far the region reaches, in standard deviations: √(p · F(level; p, n − 1)), as the data ellipses of R's car and ggplot2. */
export const reach = (core, level, p, n) => Math.sqrt(p * core.qf(level, p, n - 1));

const circle = (steps = 72) => Array.from({ length: steps + 1 }, (_, i) => (2 * Math.PI * i) / steps);

/** The region as { centre, axes }: its surface is centre + Σ uᵢ axes[i] for every direction u of length 1. Null when there is none. */
export function regionOf(core, columns, level) {
  const [p, n] = [columns.length, columns[0].length];
  const found = n > p ? shape(core, columns) : null;
  if (!found) return null;
  const r = reach(core, level, p, n);
  return { centre: found.means, axes: columns.map((_, k) => found.L.map((row) => r * row[k])) };
}

/** Its surface as rings of points [x, y] or [x, y, z]: one for two columns, a net for three; [] without a region. */
export function regionRings(region) {
  if (!region) return [];
  const { centre, axes } = region;
  const at = (unit) => centre.map((mean, i) => mean + axes.reduce((sum, axis, k) => sum + axis[i] * unit[k], 0));
  if (axes.length === 2) return [circle().map((a) => at([Math.cos(a), Math.sin(a)]))];
  const radians = (degrees) => (degrees * Math.PI) / 180;
  return [
    ...[0, 30, 60, 90, 120, 150].map(radians).map((turn) => circle().map((a) => at([Math.sin(a) * Math.cos(turn), Math.sin(a) * Math.sin(turn), Math.cos(a)]))),
    ...[-60, -30, 0, 30, 60].map(radians).map((up) => circle().map((a) => at([Math.cos(up) * Math.cos(a), Math.cos(up) * Math.sin(a), Math.sin(up)]))),
  ];
}

/** The outline of a region of three columns on the screen: an ellipse again. @param put ([x, y, z]) => { x, y } in px, without perspective */
export function silhouette({ centre, axes }, put) {
  const c = put(centre);
  const ends = axes.map((axis) => put(centre.map((mean, i) => mean + axis[i]))).map(({ x, y }) => [x - c.x, y - c.y]);
  const total = (i, j) => ends.reduce((sum, end) => sum + end[i] * end[j], 0);
  const a = Math.sqrt(total(0, 0));
  const b = a ? total(0, 1) / a : 0;
  const d = Math.sqrt(Math.max(0, total(1, 1) - b * b));
  return circle().map((angle) => ({ x: c.x + a * Math.cos(angle), y: c.y + b * Math.cos(angle) + d * Math.sin(angle) }));
}

/** The line through the means along the longest direction of the points, as far as they reach: [from, to], or null. */
export function longestLine(core, columns) {
  const n = columns[0].length;
  if (n < 3 || columns.some((values) => new Set(values).size < 2)) return null;
  const means = columns.map((values) => core.mean(values));
  const { rotation, x } = core.prcomp(columns[0].map((_, i) => columns.map((values) => values[i])));
  const scores = x.map(([first]) => first);
  const at = (score) => means.map((mean, i) => mean + score * rotation[i][0]);
  return [at(scores.reduce((a, b) => Math.min(a, b))), at(scores.reduce((a, b) => Math.max(a, b)))];
}

/** The share of the points the region of a chart is to hold: one of the list, or one's own. */
export const ellipseShare = ({ ellipseLevel, ellipseOwnLevel }) => Number(ellipseLevel === 'own' ? ellipseOwnLevel : ellipseLevel);
