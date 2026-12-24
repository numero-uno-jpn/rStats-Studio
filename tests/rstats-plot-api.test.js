import test from 'node:test';
import assert from 'node:assert/strict';
import { survfit, rmaMh, rmaPeto, lm, metagen, rma, baujat } from '@numero-uno-jpn/rstats/tests';
import { emmeans } from '@numero-uno-jpn/rstats/emmeans';
import { survTableData, labbePlotData, baujatPlotData, emmipData, emmPlotData } from '@numero-uno-jpn/rstats/plot';

test('survTableData returns engine-derived risk, event, and survival rows', () => {
  const fit = survfit([5, 8, 12, 12, 20], [1, 0, 1, 1, 0]);
  const rows = survTableData(fit, { times:[0, 10, 20] }).layers.rows;
  assert.deepEqual(rows.map((row) => row.nRisk), [5, 3, 1]);
  assert.ok('nEvent' in rows[0] && 'nCensor' in rows[0] && 'surv' in rows[0]);
});

test('labbePlotData and baujatPlotData accept a Mantel-Haenszel meta-analysis fit', () => {
  const fit = rmaMh({ measure:'OR', ai:[4, 6, 3], bi:[119, 300, 228], ci:[11, 29, 11], di:[128, 274, 209] });
  const labbe = labbePlotData(fit);
  const baujat = baujatPlotData(fit);
  assert.equal(labbe.layers.studies.length, 3);
  assert.equal(labbe.meta.measure, 'OR');
  assert.equal(baujat.layers.studies.length, 3);
  assert.ok(baujat.layers.studies.every((row) => Number.isFinite(row.x) && Number.isFinite(row.y)));
});

test('FE RmaResult plot data reproduces metagen Baujat coordinates', () => {
  const yi = [0.2, 0.4, -0.1, 0.35];
  const se = [0.1, 0.15, 0.12, 0.18];
  const meta = metagen(yi, se, { methodTau:'DL', methodTauCi:'QP', methodRandomCi:'classic' });
  const expected = baujat(meta);
  const fit = rma(yi, se.map((value) => value * value), { method:'FE', test:'z' });
  const plot = baujatPlotData(fit);
  assert.equal(plot.layers.studies.length, expected.x.length);
  assert.deepEqual(plot.layers.studies.map((row) => row.id), [1, 2, 3, 4]);
  for (let i = 0; i < expected.x.length; i++) {
    assert.ok(Math.abs(plot.layers.studies[i].x - expected.x[i]) < 1e-10);
    assert.ok(Math.abs(plot.layers.studies[i].y - expected.y[i]) < 1e-10);
  }
});

test('emmipData accepts a fitted model and produces interaction means with intervals', () => {
  const data = {
    y:[5, 7, 6, 9, 11, 10, 8, 12],
    a:['p','p','q','q','p','p','q','q'],
    b:['u','v','u','v','u','v','u','v'],
  };
  const fit = lm('y ~ a * b', data);
  const plot = emmipData(fit, 'a ~ b', { CIs:true });
  assert.ok(plot.layers.lines.length > 0);
  assert.ok('LCL' in plot.layers.lines[0] && 'UCL' in plot.layers.lines[0]);
});

test('emmPlotData accepts an estimated-marginal-means grid', () => {
  const data = { y:[5, 7, 6, 9, 11, 10], g:['a','a','b','b','c','c'] };
  const fit = lm('y ~ g', data);
  const grid = emmeans(fit, 'g');
  const plot = emmPlotData(grid);
  assert.equal(plot.layers.means.length, 3);
  assert.ok(plot.layers.means.every((row) => Number.isFinite(row['the.emmean'])));
  assert.deepEqual(plot.layers.means.map((row) => row['the.emmean']), [6, 7.5, 10.5]);
  assert.ok(plot.layers.means.every((row) => Number.isFinite(row['lower.CL']) && Number.isFinite(row['upper.CL'])));
});


test('L’Abbé plot options preserve group orientation and point-size bounds', () => {
  const fit = rmaMh({
    measure:'OR',
    ai:[4, 6, 3, 8],
    bi:[119, 300, 228, 170],
    ci:[11, 29, 11, 14],
    di:[128, 274, 209, 192],
    slab:['A','B','C','D'],
  });
  const normal = labbePlotData(fit, { plim:[1, 4] });
  const flipped = labbePlotData(fit, { flip:true, plim:[1, 4] });
  assert.deepEqual(normal.layers.studies.map((row) => row.label), ['A','B','C','D']);
  for (let i = 0; i < normal.layers.studies.length; i++) {
    assert.equal(flipped.layers.studies[i].x, normal.layers.studies[i].y);
    assert.equal(flipped.layers.studies[i].y, normal.layers.studies[i].x);
    assert.ok(normal.layers.studies[i].size >= 1 && normal.layers.studies[i].size <= 4);
  }
  assert.equal(normal.layers.identity.length, 2);
  assert.equal(normal.layers.pooled.length, 2);
  assert.equal(normal.meta.measure, 'OR');
});

test('EMM plot-data options expose requested intervals and comparison arrows', () => {
  const data = { y:[5, 7, 6, 9, 11, 10], g:['a','a','b','b','c','c'] };
  const fit = lm('y ~ g', data);
  const interaction = emmipData(fit, '~ g', { CIs:true, level:0.9 });
  assert.ok(interaction.layers.lines.length > 0);
  assert.ok(interaction.layers.lines.every((row) => Number.isFinite(row.LCL) && Number.isFinite(row.UCL)));
  const grid = emmeans(fit, 'g');
  const plot = emmPlotData(grid, { level:0.9, comparisons:true, comparisonAdjust:'tukey', alpha:0.05 });
  assert.equal(plot.layers.means.length, 3);
  assert.ok(plot.layers.means.every((row) => 'lcmpl' in row && 'rcmpl' in row));
});


test('labbePlotData accepts Peto and person-time Mantel-Haenszel fits', () => {
  const petoFit = rmaPeto({
    ai:[12,10,15], bi:[88,90,85], ci:[16,13,18], di:[84,87,82],
    slab:['A','B','C'],
  });
  const petoPlot = labbePlotData(petoFit, { flip:true, plim:[1,4] });
  assert.equal(petoPlot.meta.measure, 'PETO');
  assert.equal(petoPlot.layers.studies.length, 3);

  const rateFit = rmaMh({
    measure:'IRR',
    x1i:[10,14,8], t1i:[120,180,130],
    x2i:[15,18,12], t2i:[125,175,135],
  });
  const ratePlot = labbePlotData(rateFit);
  assert.equal(ratePlot.meta.measure, 'IRR');
  assert.equal(ratePlot.layers.studies.length, 3);
});
