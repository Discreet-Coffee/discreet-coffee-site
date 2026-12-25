// Listens to the machine or the touchscreen on a USB cable, and says in plain words what it said. The lines are the firmware's own (Serial.println in its code).
import { Stopped } from './files.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** heard(line) for every line. restart: start the ESP32 again first. Ends when until(line) says so, after `most` milliseconds, or when stop.now is set. */
export async function listen(port, { heard = () => {}, log = () => {}, restart = false, until = () => false, most = Infinity, stop = {} } = {}) {
  try { await port.open({ baudRate: 115200 }); } catch (e) { throw new Stopped('busy', { error: String(e) }); } const lines = [], read = port.readable.getReader(), text = new TextDecoder(), end = performance.now() + most; let rest = '', done = false; stop.end = () => { stop.now = true; read.cancel().catch(() => {}); };
  const reading = (async () => { try { while (!done) { const r = await read.read(); if (r.done) break; const s = text.decode(r.value, { stream: true }); log(s.replace(/[^\x09\x0a\x0d\x20-\x7e\u00a0-\uffff]/g, '')); const all = (rest + s).split(/\r?\n/); rest = all.pop().slice(-400); for (const l of all) { const t = l.replace(/[^\x20-\x7e]/g, '').trim(); if (!t) continue; lines.push(t); heard(t); if (until(t)) { await wait(350); done = true; read.cancel().catch(() => {}); } } } } catch (e) { log('\n' + String(e) + '\n'); stop.lost = true; } finally { done = true; } })();
  // the two control lines of the USB chip: RTS holds the ESP32 in reset, DTR would hold it in flashing mode
  try { if (restart) { await port.setSignals({ dataTerminalReady: false, requestToSend: true }); await wait(120); } await port.setSignals({ dataTerminalReady: false, requestToSend: false }); } catch { /* some ports have no such lines: then it needs the EN button */ }
  while (!done && !stop.now && performance.now() < end) await wait(100); done = true; await read.cancel().catch(() => {}); await reading; read.releaseLock(); await port.close().catch(() => {}); if (stop.lost) throw new Stopped('lost'); return lines;
}
const day = (s) => { const d = new Date(s + ' 12:00'); return isNaN(d) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };        // ("Dec 24 2026")
// What a line means: [pattern, key (a later line with the same key replaces it), good | bad | note, words, link]
const SAYS = [
  [/^Discreet V2, built (.+?) \d\d:/, 'start', 'good', (m) => `The firmware started. It was built on ${day(m[1])}.`],
  [/^Last restart: (.+)/, 'why', 'note', (m) => `Why it started: ${m[1]}.`],
  [/SD card initialized/, 'card', 'good', () => 'It found the SD card.'],
  [/SD card initialization failed/, 'card', 'bad', () => 'It can’t find an SD card. Push the card in again, and check it is 32 GB or smaller and formatted FAT32.', '/beep-codes#e5'],
  [/\[scale\] load cell found/, 'cell', 'good', () => 'It found the load cell.'],
  [/^No Wi-Fi set/, 'wifi', 'note', () => 'No Wi-Fi set yet, so it runs its own.'],
  [/^WiFi Connected/, 'wifi', 'good', () => 'It’s on your Wi-Fi.'],
  [/^FAILED connecting to WiFi/, 'wifi', 'bad', () => 'It couldn’t join your Wi-Fi. Check the password. It only uses 2.4 GHz.', '/troubleshooting'],
  [/own Wi-Fi "(.+?)" on, at ([\d.]+)/, 'own', 'good', (m) => `Its own Wi-Fi is on. Join “${m[1]}” (password discreetcoffee) and open http://${m[2]}.`],
  [/access at (http:\/\/discreet\.local)/, 'page', 'good', () => 'Its page is at http://discreet.local.'],
  [/\[settings\] .*could not/, 'settings', 'bad', () => 'Something is wrong with the settings file on the card.', '/beep-codes#h5'],
  [/\[fault\] (E\d+) raised: (.+)/, (m) => m[1], 'bad', (m) => `${m[1]}: ${m[2]}.`, (m) => '/beep-codes#' + m[1].toLowerCase()],
  [/\[fault\] (E\d+) cleared/, (m) => m[1], 'good', (m) => `${m[1]} has cleared.`],
  [/\[heads-up\] (H\d+): (.+)/, (m) => m[1], 'note', (m) => `${m[1]}: ${m[2]}.`, (m) => '/beep-codes#' + m[1].toLowerCase()],
  [/\[guard\] the main loop was stuck/, 'guard', 'bad', () => 'The program stopped for a moment. The heater and pump went off while it did.'],
  [/Brownout detector was triggered/i, 'power', 'bad', () => 'Its 5 V dipped too low and it restarted. Try another USB cable or port, and check the 5 V and GND joints.', '/troubleshooting'],
  [/Guru Meditation Error/i, 'crash', 'bad', () => 'The program crashed and is starting again. Copy the details and show them on the Discord.'],
  [/waiting for download/, 'boot', 'bad', () => 'It’s waiting to be flashed, because BOOT was held as it started. Press EN.'],
  [/\[BOOT\] Starting initialization/, 'start', 'good', () => 'The touchscreen started.'], [/\[BOOT\] Touch initialized/, 'touch', 'good', () => 'The touch panel answers.'], [/\[BOOT\] UI build complete/, 'pages', 'good', () => 'Its pages are ready.'], [/\[net\] on the machine's own network/, 'net', 'good', () => 'It joined the machine’s own Wi-Fi.'],
];
export function explain(line) { for (const [re, key, mood, words, link] of SAYS) { const m = line.match(re); if (m) return { key: typeof key === 'function' ? key(m) : key, mood, text: words(m), link: typeof link === 'function' ? link(m) : link }; } return null; }
