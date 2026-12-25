// "Ask for a shot" (src/components/AskForAShot.astro): every choice is a shot by the real firmware (profile/run.js), drawn over the one before it.
import { chart } from './sim/chart.js';
import { STARTS } from './profile/starts.js';
import { copy, toCode } from './profile/model.js';
import asked from '../data/asked.json';
const root = document.getElementById('ask')!, $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!, form = $<HTMLFormElement>('form'), graph = $('.ask-graph'), weight = $<HTMLInputElement>('#ask-weight'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let shape = 0, now: any = { ...asked, bar: 9 }, before: any = null, turn = 0;
const width = () => Math.max(330, Math.min(700, graph.clientWidth)), profile = () => ({ ...copy(STARTS[shape]), stopAtWeightG: +weight.value });
function draw(fresh: boolean) { graph.innerHTML = chart(now, { w: width(), aim: +weight.value, ghosts: before ? [before] : [] }); graph.classList.toggle('drawing', fresh && !calm.matches); if (fresh) for (const p of graph.querySelectorAll('path[stroke-width="2.6"]')) p.setAttribute('pathLength', '1'); }
async function ask(fresh: boolean) {
  const mine = ++turn, p = profile(), code = toCode(p); $<HTMLAnchorElement>('[data-draw]').href = '/draw-a-profile#' + code; $<HTMLAnchorElement>('[data-machine]').href = '/pull-a-shot?profile=' + code;
  try { const { pull } = await import('./profile/run.js'); if (mine !== turn) return; const s: any = await pull(p); if (mine !== turn) return; if (fresh) before = now; now = { ...s, bar: Math.max(...s.points.map((q: number[]) => q[1])) }; draw(fresh); $('.ask-says').innerHTML = s.end === 'weight' ? `<b>${Math.round(s.seconds)} seconds, ${s.grams.toFixed(1)} grams.</b> It stopped by itself${p.atWeight === 'rampDown' && s.grams > p.stopAtWeightG + 1.2 ? ', and lets the pressure fall slowly, so a little more drips through' : ''}.` : `<b>${Math.round(s.seconds)} seconds, ${s.grams.toFixed(1)} grams.</b> ${s.end === 'limit' ? 'It ran to the 90 second limit.' : s.title + '.'}`; } catch (e) { console.error(e); $('.ask-says').textContent = 'The pretend machine didn’t start here. The buttons still work.'; }
}
form.addEventListener('submit', (e) => e.preventDefault()); form.addEventListener('change', (e) => { const t = e.target as HTMLInputElement; if (t.name === 'shape') { shape = +t.value; weight.value = String(STARTS[shape].stopAtWeightG); $('output').textContent = weight.value + ' g'; ask(true); } });
weight.addEventListener('input', () => { $('output').textContent = weight.value + ' g'; before = null; ask(false); });
for (const k of ['pointerenter', 'focusin']) form.addEventListener(k, () => { import('./profile/run.js').then((r) => r.limits()).catch(() => {}); }, { once: true });
let t = 0, w = 0; new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(() => { if (Math.abs(graph.clientWidth - w) > 8) { w = graph.clientWidth; draw(false); } }, 120); }).observe(graph);
