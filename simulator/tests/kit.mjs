// The pretend machine for tests in Node: const m = await machine({ settings, files, boiler, tank, world })
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), site = path.join(here, '../..'), sim = JSON.parse(fs.readFileSync(path.join(site, 'src/data/sim.json'), 'utf8')), file = path.join(site, 'public', sim.machine);
const SETTINGS = { wifiSsid: 'Home', wifiPassword: 'homepass1', pidKp: 75, pidKi: 3, pidKd: 40, brewTempC: 90, tempOffsetC: 8, steamTempC: 135, targetWeightG: 36, weightOffsetG: 2, pidOnly: false, loadCellFactor: -642.9802, valveRelay: true, profile: 'Classic' };
export const make = (await import(pathToFileURL(file))).default;
export async function machine({ settings = {}, files = {}, card = null, boiler = 86, tank = 2100, world = '' } = {}) {
  const m = await make({ locateFile: (f) => path.join(path.dirname(file), f), print: () => {}, printErr: () => {} }); m.FS.mkdir('/card'); m.FS.mkdir('/card/profiles');
  const all = card ?? { 'config.json': JSON.stringify({ ...SETTINGS, ...settings }), ...Object.fromEntries(Object.entries(sim.profiles).map(([f, p]) => ['profiles/' + f, JSON.stringify(p)])), ...files }; for (const [f, t] of Object.entries(all)) m.FS.writeFile('/card/' + f, t);
  const set = (s) => m.ccall('vm_set', null, ['string'], [s]); if (world) set(world); m._vm_boot(boiler, tank, 1000);
  const ask = (method, target, body = '') => { const code = m.ccall('vm_request', 'number', ['string', 'string', 'string', 'number'], [method, target, body, new TextEncoder().encode(body).length]); return { code, text: m.UTF8ToString(m._vm_reply(), m._vm_reply_size()) }; };
  const get = (p) => JSON.parse(ask('GET', p).text), read = (f) => m.FS.readFile('/card/' + f, { encoding: 'utf8' }), files2 = () => { const o = {}, go = (d) => { for (const n of m.FS.readdir('/card' + d)) { if (n[0] === '.') continue; const p = d + '/' + n; if (m.FS.isDir(m.FS.stat('/card' + p).mode)) go(p); else o[p.slice(1)] = read(p.slice(1)); } }; go(''); return o; };
  return { m, set, ask, get, read, card: files2, run: (ms) => m._vm_run(ms), v: (i) => m._vm_get(i), status: () => get('/api/status'), post: (p, b) => ask('POST', p, JSON.stringify(b)), beeps: (since = 0) => m.ccall('vm_beeps', 'string', ['number'], [since]), alerts: () => get('/api/alerts') };
}
