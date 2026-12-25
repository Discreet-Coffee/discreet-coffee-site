// The machine and the touchscreen together, with no browser: node tests/both.mjs <folder for pictures>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), sim = (process.env.SIM || path.join(here, '../../public/sim')), out = process.argv[2]; const load = async (f) => (await import(pathToFileURL(path.join(sim, f)))).default;
const m = await (await load('machine.js'))({ locateFile: (f) => path.join(sim, f) }); const card = path.join(here, '../../../Discreet_V2.0/sdcard');
m.FS.mkdir('/card'); m.FS.mkdir('/card/profiles'); for (const f of fs.readdirSync(path.join(card, 'profiles'))) m.FS.writeFile('/card/profiles/' + f, fs.readFileSync(path.join(card, 'profiles', f)));
m.FS.writeFile('/card/config.json', JSON.stringify({ wifiSsid: 'Home', wifiPassword: 'homepass1', pidKp: 75, pidKi: 3, pidKd: 40, brewTempC: 90, tempOffsetC: 8, steamTempC: 135, targetWeightG: 36, weightOffsetG: 1, pidOnly: false, loadCellFactor: -642.9802, valveRelay: true, profile: 'Classic' }));
const ask = (method, target, body) => { const code = m.ccall('vm_request', 'number', ['string', 'string', 'string', 'number'], [method, target, body, new TextEncoder().encode(body).length]); return { code, text: m.UTF8ToString(m._vm_reply(), m._vm_reply_size()) }; };
m._vm_boot(82, 2100, 1000); let asked = 0;
const s = await (await load('screen.js'))({ locateFile: (f) => path.join(sim, f), ask: (...a) => { asked++; return ask(...a); }, ownWifi: () => m._vm_get(11), keep: () => {}, restart: () => console.log('the screen wants to restart') });
for (const [k, v] of [['wifiSsid', 'Home'], ['wifiPass', 'homepass1']]) s.ccall('scr_preference', null, ['string', 'string'], [k, v]); s._scr_boot();
let work = 0; const run = (ms) => { for (let t = 0; t < ms; t += 20) { m._vm_run(20); const t0 = performance.now(); s._scr_run(20); work += performance.now() - t0; } };
const picture = (name) => { const p = s._scr_picture(), a = s.HEAPU8.slice(p, p + 1024 * 600 * 4); fs.writeFileSync(path.join(out, name + '.rgba'), a); };
const tap = (x, y) => { s._scr_touch(x, y, 1); run(100); s._scr_touch(x, y, 0); run(300); };
run(5000); picture('1_ready'); console.log('requests from the touchscreen so far:', asked); m.ccall('vm_set', null, ['string'], ['switch=1']); run(20000); picture('2_shot'); run(14000); m.ccall('vm_set', null, ['string'], ['switch=0']); run(1500); picture('3_done'); tap(660, 32); run(800); picture('4_tab'); console.log('drawing', (work / (5 + 20 + 14 + 1.5 + 1.2)).toFixed(1), 'ms of work a second'); process.exit(0);
