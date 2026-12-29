// What a figure of a report may hold (services/safe-svg.js): a project file can come from someone else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeReportHtml } from '../src/services/report-export.js';
import { safeSvg } from '../src/services/safe-svg.js';

const svg = (inside, attributes = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"${attributes}>${inside}</svg>`;

test('a figure is kept as it is drawn', () => {
  const figure = svg('<style>:where(.plot-d6a7b5) { --plot-background: white; display: block }</style><g aria-label="dot" transform="translate(0.5,0)" fill="url(#shade)" style="font-family: &quot;Noto Sans&quot;, sans-serif; fill: rgb(1, 2, 3)"><circle cx="1" cy="2" r="3"></circle><text>a &lt; b &amp; c</text><image href="data:image/png;base64,iVBORw0KGgo=" data-points="1200"></image></g>', ' class="plot-d6a7b5"');
  assert.equal(safeSvg(figure), figure);
});

test('what runs, reads from elsewhere or leaves the figure is taken out', () => {
  const bad = [
    ['<script>MARK</script>'], ['<SCRIPT>MARK</SCRIPT>'], ['<foreignObject><iframe src="https://MARK"></iframe></foreignObject>'],
    ['<a href="javascript:MARK"><text>x</text></a>'], ['<set attributeName="href" to="MARK"/>'], ['<animate onbegin="MARK"/>'],
    ['', ' onload="MARK"'], ['', ' ONLOAD="MARK"'], ['<rect\nonclick="MARK"/>'],
    ['<image href="https://MARK/a.png"/>'], ['<image xlink:href="//MARK"/>'], ['<use href="https://MARK#a"/>'], ['<image href="data:image/svg+xml;base64,MARK"/>'],
    ['<image href="&#104;ttps://MARK"/>'], ['<rect fill="url(https://MARK)"/>'], ['<rect fill="&#117;rl(//MARK)"/>'], ['<rect style="fill: url(&quot;https://MARK&quot;)"/>'],
    ['<rect style="fill: u\\72l(//MARK)"/>'], ['<style>@import "//MARK";</style>'], ['<style>body { content: "MARK" }</style>'], ['<style>:where(.plot-a), body { fill: MARK }</style>'],
    ['<rect style="position: MARK"/>'], ['<!-- MARK --><?MARK?>'],
  ];
  for (const [inside, attributes] of bad) assert.doesNotMatch(safeSvg(svg(inside, attributes)), /MARK/, inside + (attributes ?? ''));
  // Not one whole SVG: nothing of it.
  for (const text of [svg('') + '<script>MARK</script>', '<p>MARK</p>', svg('</g>MARK'), '<svg><g>MARK</svg>', '<svg>MARK', '<svg a=b>MARK</svg>', svg('') + 'MARK', '<svg title="</style>MARK"></svg>', undefined, null, 5]) assert.equal(safeSvg(text), '', String(text));
});

test('a report made from the project of someone else runs nothing', () => {
  const html = serializeReportHtml({ title: 'R', sections: [{ id: 'a', included: true, includeResult: true, snapshot: { section: 'groups', title: 'T', result: {}, figures: [{ title: '<b>F', svg: svg('<script>MARK</script><rect x="1"/>', ' onload="MARK"') }] } }] }, 'en');
  assert.doesNotMatch(html, /MARK|<script|onload|<b>/);
  assert.match(html, /<rect x="1">/);
  const pictured = (src) => serializeReportHtml({ title: 'R', sections: [{ id: 'a', included: true, includeResult: true, snapshot: { section: 'groups', title: 'T', result: {}, figures: [{ title: 'F', picture: { src, width: 600 } }] } }] }, 'en');
  assert.match(pictured('data:image/png;base64,iVBORw0KGgo='), /<img alt="F" width="600" src="data:image\/png;base64,iVBORw0KGgo=">/);
  assert.doesNotMatch(pictured('https://MARK') + pictured('data:image/png;base64,A" onerror="MARK'), /MARK|<img/);
  assert.match(html, /Content-Security-Policy" content="default-src 'none'/);
});
