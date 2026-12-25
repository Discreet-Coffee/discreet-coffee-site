// Writes the firmware onto an ESP32 on a USB cable, from the page. The talking to the chip is Espressif's own esptool-js (Apache 2.0); what is here is the
// order of things, the checks round it, and words a person can use. Only Chrome, Edge and the like can do this.
import { ESPLoader, Transport } from 'esptool-js';
import { Stopped, fetchFile, firmware, md5 } from './files.js';
import { listen } from './listen.js';
export const WHAT = { machine: { chip: 'ESP32', baud: 115200, needs: 4 }, screen: { chip: 'ESP32-S3', baud: 921600, needs: 8 } };
const USB = [0x1a86, 0x10c4, 0x303a, 0x0403].map((usbVendorId) => ({ usbVendorId })), wait = (ms) => new Promise((r) => setTimeout(r, ms));        // the makers of the USB chips on these boards
export const canFlash = () => 'serial' in navigator;
/** asks the person for the port. every: show all of them, not only the likely ones */
export async function pickPort(every = false) { try { return await navigator.serial.requestPort(every ? {} : { filters: USB }); } catch (e) { throw new Stopped(e.name === 'NotFoundError' ? 'none' : 'blocked', { error: String(e) }); } }
/** step(name): connect, room, write, check, start; progress(0 to 1); log(text): what esptool says; heard(line): what the machine says as it starts */
export async function flash(kind, port, { step, progress, log, heard }) {
  const { chip, baud, needs } = WHAT[kind], info = firmware[kind]; step('connect'); const image = await fetchFile(info, (x) => progress(x * 0.5));
  const transport = new Transport(port, false), loader = new ESPLoader({ transport, baudrate: baud, romBaudrate: 115200, terminal: { clean() {}, writeLine: (s) => log(s + '\n'), write: (s) => log(s) } }); let gone = false; const away = () => { gone = true; }; transport.setDeviceLostCallback(away); port.addEventListener?.('disconnect', away, { once: true });
  const lost = (e) => gone || /device has been lost|port is closed|NetworkError|data stream stopped|No serial data/i.test(String(e)),        // (a cable that comes out is only a silence to the library)
     close = () => transport.disconnect().catch(() => {});
  try {
    try { await loader.detectChip('default_reset', 5); } catch (e) { log(String(e) + '\n'); throw new Stopped(/open/i.test(String(e)) && !/Failed to connect/.test(String(e)) ? 'busy' : /chip (id|magic)/i.test(String(e)) ? 'wrong' : gone ? 'lost' : 'silent', { error: String(e), found: 'ESP chip of another kind' }); }
    if (loader.chip.CHIP_NAME !== chip) throw new Stopped('wrong', { found: loader.chip.CHIP_NAME });
    log(`Chip is ${await loader.chip.getChipDescription(loader)}\n`); await loader.chip.postConnect?.(loader); progress(0.8); await loader.runStub(); if (baud !== 115200) await loader.changeBaud(); const room = parseInt(await loader.detectFlashSize().catch(() => '') || '0'); if (room && room < needs) throw new Stopped('small', { room }); progress(1);
    step('room'); await loader.eraseFlash(); step('write'); let last = 0; const sum = md5(image);
    await loader.writeFlash({ fileArray: [{ data: image, address: 0 }], flashMode: 'keep', flashFreq: 'keep', flashSize: 'keep', eraseAll: false, compress: true, calculateMD5Hash: () => sum, reportProgress: (_, n, all) => { const x = n / all; if (x - last > 0.004 || x === 1) { last = x; progress(x); if (x === 1) step('check'); } } });
    step('start'); await transport.disconnect(); await wait(150);
  } catch (e) { await close(); if (e instanceof Stopped) throw e; log(String(e) + '\n'); throw new Stopped(lost(e) ? 'lost' : /MD5/.test(String(e)) ? 'mismatch' : 'broke', { error: String(e) }); }
  return listen(port, { heard, log, restart: true, until: (l) => /UI build complete|own Wi-Fi .* on, at|mDNS started/.test(l), most: 14000 }).then((lines) => ({ version: info.version, started: lines.some((l) => /Discreet V2, built|\[BOOT\]/.test(l)), lines }), () => ({ version: info.version, started: false, lines: [] }));
}
