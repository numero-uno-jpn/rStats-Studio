// The made-up data drawn in the small figures of the explanations (components/TipFigure.vue). The numbers written beside
// them are checked against these data in tests/figure-tips.test.js.

/** Confidence intervals (95%) of 20 repeats of one study whose true value is 0: one of them misses it. */
export const REPEATED_INTERVALS = [[-2.92, 1.24], [-2.39, 1.7], [-1.48, 2.86], [-1.68, 2.44], [-2.51, 1.64], [-3.46, 0.4], [-3.08, 1.1], [-2.6, 1.73], [-1.1, 2.54], [-2.89, 1.41],
  [-4.24, -0.29], [-2.3, 1.61], [-1.82, 2.14], [-1.41, 2.01], [-3.65, 0.41], [-3.63, 0.71], [-2.24, 1.97], [-1.8, 1.54], [-2.46, 1.12], [-2.4, 1.84]];

/** 25 values with a mean of 120 and a standard deviation of 10, and the half widths drawn below them. */
export const SPREAD = {
  values: [1, 3, 4, 6, 7, 9, 9, 10, 12, 13, 15, 17].flatMap((distance) => [120 - distance, 120 + distance]).concat(120).sort((a, b) => a - b),
  sd: 10, ci: 4.1, sem: 2,
};

/** Three scatter plots with their coefficients. */
export const CORRELATIONS = [
  { name: 'line', points: [[8, 36], [16, 24], [24, 25], [33, 36], [41, 38], [50, 46], [58, 55], [67, 60], [75, 72], [84, 71], [92, 82]], pearson: 0.95, spearman: 0.95 },
  { name: 'curve', points: [[8, 6], [16, 7], [24, 8], [33, 9], [41, 11], [50, 13], [58, 17], [67, 23], [75, 33], [84, 54], [92, 92]], pearson: 0.83, spearman: 1 },
  { name: 'far', points: [[28, 30], [31, 37], [22, 28], [32, 15], [15, 31], [8, 32], [25, 20], [18, 14], [23, 18], [27, 25], [92, 90]], pearson: 0.87, spearman: 0.15 },
];

/** Follow-up of four people: how long, and whether it ended with the event. */
export const FOLLOW_UP = [{ time: 5, event: true }, { time: 12, event: false }, { time: 8, event: true }, { time: 9, event: false }];
