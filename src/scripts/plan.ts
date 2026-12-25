// The planner (src/pages/plan.astro): shows the parts, the price, the wiring and the steps for what is picked, and drops the parts onto the live board.
import { mountBoard } from './board/mount.js';
import { onBoard } from '../data/board';
import { START, read, write, tidy, needs, say, type Build, type How } from './build';
const root = document.getElementById('plan')!, $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!, all = <T extends HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)], form = $<HTMLFormElement>('.plan-pick'), KEEP = 'discreetPlan', GOT = 'discreetGot';
const keep = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* not kept */ } }, kept = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
let now: Build = read(location.hash.slice(1)) ?? read(kept(KEEP)) ?? { ...START }, board: any = null, shown = 0; const got = new Set<string>((kept(GOT) || '').split(' ').filter(Boolean));

const field = (n: string) => form.elements.namedItem(n) as any, usd = (n: number) => '$' + Math.round(n);
function set(b: Build) { field('pump').checked = b.pump; field('weight').checked = b.weight; field('how').value = b.how; field('relay').checked = b.relay; field('screen').checked = b.screen; field('board').value = b.board; field('machine').value = b.other ? 'other' : 'classic'; }
const get = (): Build => ({ pump: field('pump').checked, weight: field('weight').checked, how: field('how').value as How, relay: field('relay').checked, screen: field('screen').checked, board: field('board').value, other: field('machine').value === 'other' });
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function count(to: number) { const e = $('[data-total]'), from = shown; shown = to; if (calm.matches || !from) { e.textContent = usd(to); return; } const t0 = performance.now(); let over = false; const go = (t: number) => { if (over || shown !== to) return; const x = Math.min(1, (t - t0) / 420); e.textContent = usd(from + (to - from) * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); setTimeout(() => { if (shown === to) { over = true; e.textContent = usd(to); } }, 480); }       /* the right price is there after half a second, however few frames a busy phone draws */

function show(note = '') {
  const need = needs(now), wires = now.board === 'v1' && (need.includes('cell') || need.includes('relay')), on = (e: HTMLElement) => { const d = e.dataset; return !(d.need && !need.includes(d.need as any)) && !(d.lack && need.includes(d.lack as any)) && !(d.how && !(now.weight && now.how === d.how)) && !(d.wires && !(wires && d.wires === now.board)) && !(d.machine && !(now.other && d.machine === 'other')) && !(d.v2 !== undefined && wires) && !(d.if === 'weight' && !now.weight) && !(d.if === 'wires' && !(need.includes('cell') || need.includes('relay'))); };
  all('[data-need], [data-lack], [data-how], [data-wires], [data-machine], [data-v2], [data-if]').forEach((e) => { e.hidden = !on(e); }); all('[data-group]').forEach((g) => { g.hidden = ![...g.querySelectorAll<HTMLElement>('li')].some((l) => !l.hidden); });
  let total = 0, left = 0, n = 0, have = 0; all('.buy li').forEach((l) => { if (l.hidden) return; const p = +l.dataset.price!, box = l.querySelector('input')!; n++; total += p; if (box.checked) have++; else left += p; });
  $('[data-paper]').textContent = `${say(now)[0].toUpperCase()}${say(now).slice(1)}. ${n} things to buy, about ${usd(total)} before postage. This plan is at discreetcoffee.co.uk/b/${write(now).replace(/,/g, '+')}`;
  count(total); $('[data-count]').textContent = `${n} things to buy, before postage`; $('[data-left]').textContent = have ? (have === n ? 'You have everything.' : `Still to buy: about ${usd(left)}.`) : ''; $('[data-weight-cost]').textContent = now.how === 'cell' ? '+$2' : 'free';
  const parts: Record<string, boolean> = { sd: true, max: true, buzzer: true, ssr: true, cell: need.includes('cell'), sensor: now.pump, dimmer: now.pump, relay: now.relay, screen: now.screen }; all('.plan-wires [data-part]').forEach((g) => g.toggleAttribute('data-off', !parts[(g as HTMLElement).dataset.part!]));
  const tell = $('.pick-note'); tell.textContent = note; tell.hidden = !note;
  const code = write(now); keep(KEEP, code); history.replaceState(null, '', '#' + code); $<HTMLAnchorElement>('[data-try]').href = '/pull-a-shot?build=' + code; drop();
}
const drop = () => board?.only(onBoard.filter((o) => needs(now).includes(o.need) && !(now.board === 'v1' && ['cell', 'relay', 'out5'].includes(o.key))).map((o) => o.key));

form.addEventListener('change', (e) => { const n = (e.target as HTMLInputElement).name, { build, note } = tidy(get(), ['pump', 'weight', 'how', 'relay'].includes(n) ? (n as any) : undefined); now = build; set(now); show(note); }); form.addEventListener('submit', (e) => e.preventDefault());
all<HTMLInputElement>('.buy input').forEach((b) => { b.checked = got.has(b.value); b.addEventListener('change', () => { b.checked ? got.add(b.value) : got.delete(b.value); keep(GOT, [...got].join(' ')); show(); }); });
addEventListener('hashchange', () => { const b = read(location.hash.slice(1)); if (b && write(b) !== write(now)) { now = b; set(now); show(); } });
$('[data-print]').addEventListener('click', () => print());
$('[data-copy]').addEventListener('click', async (e) => {
  const b = e.currentTarget as HTMLElement, things = all('.buy li').filter((l) => !l.hidden).length, words = `My Discreet plan: ${say(now)}. ${things} parts, about ${$('[data-total]').textContent}. https://discreetcoffee.co.uk/b/${write(now).replace(/,/g, '+')}`;
  try { await navigator.clipboard.writeText(words); b.textContent = 'Copied: paste it anywhere'; } catch { const t = document.createElement('textarea'); t.value = words; t.readOnly = true; t.className = 'plan-copy'; t.setAttribute('aria-label', 'Your plan, to copy'); b.after(t); t.select(); } setTimeout(() => { b.textContent = 'Copy my plan'; }, 2600);
});
set(now); show(); root.classList.add('ready');
const tip = $('.plan-tip'); mountBoard($('.plan-see .b3'), { view: { round: -24, tip: 40 }, onPick: (k: string | null) => { const o = onBoard.find((x) => x.key === k); tip.hidden = !o; tip.innerHTML = ''; if (o) { const s = document.createElement('b'); s.textContent = o.name + '. '; tip.append(s, o.what); } }, ready: (b: any) => { board = b; drop(); } });
