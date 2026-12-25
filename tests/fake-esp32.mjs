// A pretend ESP32 on a pretend USB cable, for the installer's tests: it answers as the chip's own loader does (Espressif's serial protocol), keeps what is
// written to its flash, and starts its "program" when it is reset the right way. fakePort(o) runs in the page. o.chip: ESP32 or ESP32-S3; o.deaf: its
// buttons are not wired to the cable, so it needs BOOT held; o.busy: another program has the port; o.corrupt: one byte goes wrong; o.dropAt: unplugged at block n; o.slow: ms for every block; o.says: what it prints as it starts
export function fakePort(o) {
  const enc = new TextEncoder(), S3 = o.chip === 'ESP32-S3', int = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0, le = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  class Port {
    constructor() { this.readable = null; this.writable = null; this.dtr = this.rts = false; this.running = true; this.mode = o.deaf ? 'app' : 'app'; this.stub = false; this.flash = new Uint8Array(4 * 1024 * 1024).fill(0x11); this.in = []; this.blocks = []; this.erased = 0; this.did = []; }
    getInfo() { return { usbVendorId: 0x1a86, usbProductId: S3 ? 0x55d3 : 0x7523 }; }
    async open({ baudRate }) {
      if (o.busy) throw new DOMException("Failed to execute 'open' on 'SerialPort': Failed to open serial port.", 'NetworkError'); if (this.writable) throw new DOMException('The port is already open.', 'InvalidStateError'); this.did.push('open ' + baudRate); this.#stream(); this.writable = new WritableStream({ write: (b) => this.#got(b) });
    }
    #stream() { this.readable = new ReadableStream({ start: (c) => { this.c = c; }, cancel: () => { setTimeout(() => { if (this.writable) this.#stream(); }); } }); }
    async close() { this.readable = this.writable = null; this.did.push('close'); }
    async setSignals({ dataTerminalReady: d, requestToSend: r }) { if (d !== undefined) this.dtr = d; if (r !== undefined) this.rts = r; if (o.deaf) return; const run = !(this.rts && !this.dtr); if (run && !this.running) { const boot = this.dtr && !this.rts; this.mode = boot ? 'rom' : 'app'; this.stub = false; if (boot) this.#print('ets Jul 29 2019 12:21:46\r\n\r\nrst:0x1 (POWERON_RESET),boot:0x3 (DOWNLOAD_BOOT(UART0/UART1/SDIO_REI_REO_V2))\r\nwaiting for download\r\n'); else this.#start(); } this.running = run; }
    async #start() { this.did.push('start'); await wait(60); for (const l of o.says || []) { this.#print(l + '\r\n'); await wait(15); } }
    #print(t) { try { this.c?.enqueue(enc.encode(t)); } catch { /* nobody listens */ } }
    #frame(bytes) { const b = [0xc0]; for (const x of bytes) x === 0xc0 ? b.push(0xdb, 0xdc) : x === 0xdb ? b.push(0xdb, 0xdd) : b.push(x); b.push(0xc0); try { this.c.enqueue(Uint8Array.from(b)); } catch { /* gone */ } }
    #reply(op, val = 0, data = []) { const d = [...data, ...(this.stub ? [0, 0] : [0, 0, 0, 0])]; this.#frame([1, op, d.length & 255, d.length >> 8, ...le(val), ...d]); }
    #got(bytes) { if (this.mode !== 'rom') return; for (const x of bytes) { if (x === 0xc0) { if (this.in.length) { const p = []; for (let i = 0; i < this.in.length; i++) p.push(this.in[i] === 0xdb ? (this.in[++i] === 0xdc ? 0xc0 : 0xdb) : this.in[i]); this.in = []; this.todo = (this.todo || Promise.resolve()).then(() => this.#do(Uint8Array.from(p))); } } else this.in.push(x); } }
    async #do(p) {
      const op = p[1], n = p[2] | (p[3] << 8), chk = int(p, 4), d = p.subarray(8, 8 + n), xor = (b) => b.reduce((a, x) => a ^ x, 0xef);
      if (op === 0x08) { for (let i = 0; i < 8; i++) this.#reply(op, this.stub ? 0 : 0x20120707); return; }
      if (op === 0x14) { if (S3) return this.#reply(op, 0, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0, 0, 0, 0]); return this.#frame([1, 0, 4, 0, 0, 0, 0, 0, 1, 5, 0, 0]); }
      if (op === 0x0a) { const a = int(d, 0); return this.#reply(op, a === 0x40001000 ? (S3 ? 0x9 : 0x00f01d83) : a === 0x3ff40014 ? 347 : (a & 0xfff) === (S3 ? 0x58 : 0x80) && a > 0x3ff00000 ? (o.small ? 0x1540c8 : S3 ? 0x1840c8 : 0x1640c8) : 0); }
      if (op === 0x06) { this.#reply(op); await wait(5); this.stub = true; this.#frame(enc.encode('OHAI')); return; }
      if (op === 0xd0) { await wait(60); this.flash.fill(0xff); this.erased++; return this.#reply(op); }
      if (op === 0x10) { this.size = int(d, 0); this.at = int(d, 12); this.blocks = []; return this.#reply(op); }
      if (op === 0x11) { if (o.slow) await wait(o.slow); const len = int(d, 0), seq = int(d, 4), b = d.slice(16, 16 + len); if (o.dropAt === seq) { this.c.error(new DOMException('The device has been lost.', 'NetworkError')); this.did.push('lost'); return; } if (xor(b) !== (chk & 255) || seq !== this.blocks.length) return this.#frame([1, op, 2, 0, 0, 0, 0, 0, 1, 7]); this.blocks.push(b); return this.#reply(op); }
      if (op === 0x12) return this.#reply(op);
      if (op === 0x13) { const at = int(d, 0), size = int(d, 4), all = new Uint8Array(await new Response(new Blob(this.blocks).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); this.flash.set(all, this.at); if (o.corrupt) this.flash[4242] ^= 1; let s = ''; const part = this.flash.subarray(at, at + size); for (let i = 0; i < part.length; i += 32768) s += String.fromCharCode(...part.subarray(i, i + 32768)); const m = await window.nodeHash('md5', btoa(s)); return this.#reply(op, 0, m.match(/../g).map((x) => parseInt(x, 16))); }
      this.#reply(op);
    }
  }
  const port = (window.fakeEsp = new Port()); Object.defineProperty(navigator, 'serial', { configurable: true, value: { requestPort: async (w) => { port.asked = w; if (o.none && w?.filters) throw new DOMException("Failed to execute 'requestPort' on 'Serial': No port selected by the user.", 'NotFoundError'); return port; }, getPorts: async () => [], addEventListener() {}, removeEventListener() {} } });
}
