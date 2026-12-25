// The buttons of Installer.astro: what is happening, what went wrong and what to do about it, in words. The work is in flash.js, card.js and listen.js.
import type { Stopped } from './files.js';
type More = Record<string, any>;
const WORDS: Record<string, (kind: string, m: More) => string> = {
  none: (k) => `No port picked. Is the cable in? Some USB cables only charge, so try another one.${k === 'screen' ? ' And check it’s in the UART1 port.' : ''}`,
  blocked: () => 'Your browser wouldn’t let this page do that. Try a normal window of Chrome or Edge.',
  busy: () => 'Something else is using that port. Close the Arduino IDE, or any other page that talks to it, and try again.',
  silent: (k) => k === 'screen' ? 'It didn’t answer. Check the small switch on the back is on UART1 and the cable is in the UART1 port, then try again.' : 'It didn’t answer. Unplug the USB. Hold the BOOT button on the ESP32, plug the USB back in, let go of BOOT, and try again.',
  wrong: (k, m) => k === 'screen' ? `That’s an ${m.found}${m.found === 'ESP32' ? ', like the one in the machine' : ''}, not the touchscreen. Nothing was written. Plug in the touchscreen and try again.` : `That’s an ${m.found}${m.found === 'ESP32-S3' ? ', like the one in the touchscreen' : ''}. Nothing was written. Plug in the machine’s own ESP32 and try again.`,
  small: (_, m) => `This one has only ${m.room} MB of memory, and Discreet needs 4 MB. Nothing was written.`,
  lost: () => 'It went away: the cable came out, or it lost power. Nothing is broken. Plug it in and start again.',
  offline: () => 'The files didn’t download. Check your internet connection and try again.',
  damaged: () => 'The file arrived damaged, so nothing was written. Reload the page and try again.',
  mismatch: () => 'What’s on it now isn’t what was sent. Try again, with another cable if you have one.',
  broke: () => 'It stopped part way. Nothing is broken: try again. If it keeps happening, copy the details and ask on the Discord.',
  nocard: () => 'No card picked.', disk: () => 'That looks like your computer’s own disk, not a card. Nothing was written.', cardfull: () => 'The card is full.', cardlocked: () => 'This card can’t be written to. Is the little lock on its side on?', cardlost: () => 'The card stopped answering. Push it in again and try once more.', cardbad: (_, m) => `${m.name} didn’t read back the way it was written. The card may be worn out: try another one.`,
};
const NOW: Record<string, string> = { connect: 'Connecting…', room: 'Clearing its memory. This can take half a minute.', write: 'Writing. Don’t unplug it.', check: 'Checking what was written.', start: 'Starting it, and listening.' };

document.querySelectorAll<HTMLElement>('.inst').forEach((box) => {
  const kind = box.dataset.kind!, $ = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!, says = $('.inst-says'), bar = $('.inst-bar'), log = $('.inst-log'), pre = $('.inst-log pre'), heard = $('.inst-heard'), steps = $('.inst-steps'), go = $<HTMLButtonElement>('[data-go]'), hand = box.parentElement?.querySelector<HTMLDetailsElement>('.by-hand');
  if (!(box.dataset.can! in navigator) && !(box.dataset.can! in window)) { box.classList.add('cannot'); $('.inst-no').hidden = false; if (hand && kind === 'card') hand.open = true; return; }
  let more: HTMLElement | null = null, stop: any = null; const tell = (t: string) => { says.textContent = t; says.hidden = false; }, progress = (x: number) => { bar.hidden = false; (bar.firstElementChild as HTMLElement).style.width = (x * 100).toFixed(1) + '%'; }, write = (t: string) => { log.hidden = false; pre.textContent = (pre.textContent + t).slice(-24000); pre.scrollTop = pre.scrollHeight; };
  const step = (s: string) => { if (steps) { steps.hidden = false; let past = true; steps.querySelectorAll<HTMLElement>('li').forEach((l) => { if (l.dataset.step === s) past = false; l.className = l.dataset.step === s ? 'now' : past ? 'done' : ''; }); } tell(NOW[s]); if (s !== 'check') progress(s === 'start' ? 1 : 0); };
  const buttons = (list: [string, () => void, string?][]) => { more?.remove(); more = document.createElement('div'); more.className = 'inst-more'; for (const [t, f, c] of list) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (c || ''); b.textContent = t; b.onclick = f; more.append(b); } says.after(more); };
  const begin = () => { box.classList.remove('good', 'stopped'); box.classList.add('busy'); more?.remove(); pre.textContent = ''; heard.textContent = ''; heard.hidden = true; }, busy = (e: BeforeUnloadEvent) => { e.preventDefault(); };
  const wrong = (e: any) => { const s = e as Stopped & { more: More }; if (!s.why) { console.error(e); write(String(e) + '\n'); } if (s.more?.error) write(s.more.error + '\n'); box.classList.add('stopped'); tell((WORDS[s.why] || WORDS.broke)(kind, s.more || {})); buttons([['Try again', () => run(), 'btn-blue'], ...(s.why === 'none' ? [['Show every port', () => run(true)] as [string, () => void]] : [])]); };
  const lines = new Map<string, HTMLElement>(); let ex: any = null; const hear = (line: string) => { let x = ex?.(line); if (!x) return; if (kind === 'machine' && x.key === 'E5') return; if (kind === 'machine' && x.key === 'card' && x.mood === 'bad') x = { key: 'card', mood: 'note', text: 'No SD card in it yet. That’s the next step.' };        // (just flashed: it has never had one)
     let li = lines.get(x.key); if (!li || !li.isConnected) { li = document.createElement('li'); lines.set(x.key, li); heard.append(li); } li.className = x.mood; li.textContent = x.text + ' '; if (x.link) { const a = document.createElement('a'); a.href = x.link; a.textContent = 'What to do'; li.append(a); } heard.hidden = false; };

  async function run(every = false) {
    begin();
    try {
      if (kind === 'card') {
        const c = await import('./card.js'), dir = await c.pickCard(); tell('Fetching the files.'); progress(0); const list = await c.files((x: number) => progress(x * 0.2)), found = await c.look(dir, list);
        const fill = async () => { more?.remove(); tell(found.used ? 'This card is in use. Your settings, your profiles and what it has learnt stay. Writing the rest.' : 'Writing the files.'); const { written, kept } = await c.write(dir, list, { progress: (x: number) => progress(0.2 + x * 0.8) }); box.classList.add('good'); tell(kept ? `The card is ready. ${written} files are new and checked, and ${kept} of yours were left alone. Eject it, then push it into the reader on the board.` : `The card is ready: ${written} files, each one checked. Eject it, then push it into the reader on the board.`); buttons([['Do another card', () => run()]]); };
        if (found.others.length) { tell(`There’s something else in there: ${found.others.slice(0, 4).join(', ')}${found.others.length > 4 ? ' and more' : ''}. Nothing is deleted, but is this the card?`); buttons([['Yes, use it', () => { fill().catch(wrong); }, 'btn-blue'], ['Pick another', () => run()]]); } else await fill(); return;
      }
      const f = await import('./flash.js'), l = await import('./listen.js'); ex = l.explain; const port = await f.pickPort(every);
      if (kind === 'listen') { stop = {}; tell('Listening. It’s starting again.'); buttons([['Stop', () => stop.end?.()]]); await l.listen(port, { restart: true, log: write, stop, heard: (t: string) => { hear(t); if (/Discreet V2, built|\[BOOT\] Starting/.test(t)) tell('This is what it says. Leave it running and try things: touch the wires, press the load cell.'); } }); tell('Stopped listening.'); buttons([['Listen again', () => run(), 'btn-blue']]); return; }
      addEventListener('beforeunload', busy); const { version, started } = await f.flash(kind as 'machine' | 'screen', port, { step, progress, log: write, heard: hear }); steps.querySelectorAll('li').forEach((x) => { x.className = 'done'; }); box.classList.add('good'); const it = kind === 'screen' ? 'touchscreen' : 'ESP32';
      tell(started ? `Done. Version ${version} is on the ${it}, checked, and it started.${kind === 'machine' && [...lines.values()].some((x) => /No SD card/.test(x.textContent || '')) ? ' The SD card is next.' : ''}` : `Done. Version ${version} is on the ${it}, and checked. I couldn’t hear it start: ${kind === 'screen' ? 'unplug it and plug it back in.' : 'press EN on the ESP32.'}`); buttons([['Do it again', () => run()]]);
    } catch (e) { wrong(e); } finally { removeEventListener('beforeunload', busy); if (kind !== 'listen') box.classList.remove('working'); }
  }
  go.addEventListener('click', () => run());
  $('[data-copy]').addEventListener('click', async (e) => { const b = e.currentTarget as HTMLElement; try { await navigator.clipboard.writeText(pre.textContent || ''); b.textContent = 'Copied'; } catch { getSelection()?.selectAllChildren(pre); b.textContent = 'Selected: copy it now'; } setTimeout(() => { b.textContent = 'Copy the details'; }, 2500); });
});
