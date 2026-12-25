// Puts the machine's files on an SD card from the page: every file read back and compared, and on a card that is in use the settings, the profiles and
// what it has learnt left alone. Only Chrome, Edge and the like can do this.
import { Stopped, fetchFile, firmware, unzip } from './files.js';
export const canWrite = () => 'showDirectoryPicker' in window;
export async function pickCard() { try { return await showDirectoryPicker({ id: 'discreet-card', mode: 'readwrite' }); } catch (e) { throw new Stopped(e.name === 'AbortError' ? 'nocard' : 'blocked', { error: String(e) }); } }
/** what is on it: is it a Discreet card, and what else is there */
export async function look(dir, files) { const names = []; try { for await (const n of dir.keys()) names.push(n); } catch (e) { throw new Stopped('cardlost', { error: String(e) }); } const low = names.map((n) => n.toLowerCase()); if (['windows', 'users', 'program files', 'applications', 'library', 'etc'].some((n) => low.includes(n))) throw new Stopped('disk'); const ours = new Set([...files.map((f) => f.name.split('/')[0].toLowerCase()), 'tank.json', 'predict.json', 'shots.json', 'flowtest.csv', 'system volume information', 'config.json.bak', 'config.bak', 'config.tmp']); return { used: low.includes('config.json'), others: names.filter((n) => !ours.has(n.toLowerCase()) && !/^(\.|\$|shotlog_|opvtest_|installtest_|predict|config)/i.test(n)) }; }
/** one profile, on a card of the machine's. false if it isn't one */
export async function addProfile(dir, name, text) { try { await dir.getFileHandle('config.json'); } catch { return false; } const d = await dir.getDirectoryHandle('profiles', { create: true }), w = await (await d.getFileHandle(name + '.json', { create: true })).createWritable(); await w.write(text); await w.close(); return true; }
export const files = async (progress) => unzip(await fetchFile(firmware.card, progress));
export async function write(dir, list, { progress = () => {} } = {}) {
  let done = 0, kept = 0; const there = async (d, n) => { try { await d.getFileHandle(n); return true; } catch { return false; } };
  for (const { name, data } of list) {
    const way = name.split('/'), last = way.pop(); let d = dir; try { for (const w of way) d = await d.getDirectoryHandle(w, { create: true }); if ((name === 'config.json' || way[0] === 'profiles') && await there(d, last)) { kept++; progress(++done / list.length, name); continue; }
      const h = await d.getFileHandle(last, { create: true }), w = await h.createWritable(); await w.write(data); await w.close(); const back = new Uint8Array(await (await h.getFile()).arrayBuffer()); if (back.length !== data.length || back.some((b, i) => b !== data[i])) throw new Stopped('cardbad', { name }); }
    catch (e) { if (e instanceof Stopped) throw e; throw new Stopped(e.name === 'QuotaExceededError' ? 'cardfull' : e.name === 'NotAllowedError' || e.name === 'NoModificationAllowedError' ? 'cardlocked' : 'cardlost', { error: String(e) }); } progress(++done / list.length, name);
  } return { written: list.length - kept, kept };
}
