// The panel of the autopilot, for the people who make the app: in Japanese only. Alt+Shift+A hides it and brings it back.
import { SCRIPTS } from './scripts/index.js';

const STYLE = `
.panel { position: absolute; left: 12px; bottom: 12px; width: 290px; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; background: #111827; color: #f9fafb; font-size: 14px; line-height: 1.5; box-shadow: 0 8px 28px rgb(0 0 0 / .4); pointer-events: auto; z-index: 6; }
.panel h2 { margin: 0 0 6px; font-size: 14px; }
.panel .row { display: flex; gap: 6px; margin-top: 6px; }
.panel :is(button, select, input) { box-sizing: border-box; min-width: 0; min-height: 30px; padding: 3px 8px; border: 1px solid #6b7280; border-radius: 6px; background: #1f2937; color: inherit; font: inherit; }
.panel :is(select, input) { flex: 1; }
.panel button { cursor: pointer; white-space: nowrap; }
.panel button:disabled { opacity: .45; cursor: default; }
.panel :focus-visible { outline: 3px solid #fbbf24; outline-offset: 1px; }
.panel output { display: block; max-height: 7.5em; margin-top: 6px; overflow: auto; color: #d1d5db; font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }
`;
const HTML = `
<h2>オートパイロット</h2>
<div class="row"><select data-id="script" aria-label="台本"></select><button data-id="start">開始</button></div>
<div class="row"><input data-id="seed" type="number" value="1" aria-label="探索の番号"><button data-id="explore">ひとりで探索</button></div>
<div class="row"><button data-id="pause">一時停止</button><button data-id="next">1 手進む</button><button data-id="stop" title="Esc でも止まります">止める (Esc)</button></div>
<div class="row"><select data-id="pace" aria-label="速さ"><option value="show">見せる</option><option value="fast">速い</option></select><button data-id="save">記録を保存</button><button data-id="hide" title="Alt+Shift+A で戻す">隠す</button></div>
<div class="row"><input data-id="command" aria-label="命令" placeholder='命令 {"do":"view","id":"chart"}' spellcheck="false"></div>
<output data-id="say" aria-live="polite"></output>`;

export function createPanel({ stage, runner, pace, setPace, startScript, explore, command, save }) {
  const panel = Object.assign(document.createElement('div'), { className: 'panel', innerHTML: HTML });
  stage.root.append(Object.assign(document.createElement('style'), { textContent: STYLE }), panel);
  const part = Object.fromEntries([...panel.querySelectorAll('[data-id]')].map((element) => [element.dataset.id, element]));
  part.script.append(...SCRIPTS.map(({ id, title }) => new Option(title.ja, id)));
  part.start.onclick = () => startScript(part.script.value);
  part.explore.onclick = () => explore(Number(part.seed.value) || 1);
  part.pause.onclick = () => { runner.state.paused = !runner.state.paused; refresh(); };
  part.next.onclick = () => { Object.assign(runner.state, { paused: true, one: true }); refresh(); };
  const stop = () => { Object.assign(runner.state, { stopped: true, paused: false }); refresh(); };
  part.stop.onclick = stop;
  part.pace.onchange = () => setPace(part.pace.value);
  part.save.onclick = save;
  part.hide.onclick = () => show(false);
  part.command.onkeydown = async (event) => {
    if (event.key !== 'Enter' || event.isComposing || !part.command.value.trim()) return;
    part.say.textContent = '…';
    try { part.say.textContent = JSON.stringify(await command(part.command.value), null, 1); } catch (error) { part.say.textContent = String(error.message ?? error); }
  };
  const show = (on) => { panel.hidden = !on; };
  window.addEventListener('keydown', (event) => {
    // Pressed by a person, not by the autopilot: it stops, and the app does not get the key.
    if (event.key === 'Escape' && event.isTrusted && runner.state.running) { event.preventDefault(); event.stopImmediatePropagation(); stop(); return; }
    if (event.altKey && event.shiftKey && event.code === 'KeyA') { event.preventDefault(); show(panel.hidden); }
  }, true);

  function refresh() {
    const { running, paused, stopped } = runner.state;
    part.pace.value = pace();
    for (const name of ['start', 'explore']) part[name].disabled = running;
    for (const name of ['pause', 'next', 'stop']) part[name].disabled = !running || stopped;
    part.pause.textContent = paused ? '続ける' : '一時停止';
    const last = runner.log.at(-1);
    if (last) part.say.textContent = `${runner.log.length}. ${JSON.stringify(last.step)}\n${last.ok ? '' : '✕ ' + last.error.text}${last.problems.map(({ text }) => '\n⚠ ' + text).join('')}`;
  }
  refresh();
  return { show, refresh };
}
