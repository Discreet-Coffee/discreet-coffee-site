// Fetches one of the two programs (public/sim) and gets it ready to start, once. A request can hang for good, for instance while a new version of the
// site goes live, so one that takes too long is asked for again. Every start after the first uses the same compiled program: a new machine is then a matter of milliseconds.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function patient(ask, { tries = 3, ms = 8000 } = {}) { for (let i = 0; ; i++) { let t = 0; try { return await Promise.race([ask(i), new Promise((_, no) => { t = setTimeout(() => no(new Error('it took too long')), ms * (i + 1)); })]); } catch (e) { if (i + 1 >= tries) throw e; await wait(300 * (i + 1)); } finally { clearTimeout(t); } } }
export function program(js) {
  const wasm = js.replace(/\.js$/, '.wasm'), again = (u, i) => i ? `${u}?again=${i}` : u; let got = null;
  const get = () => { got ??= Promise.all([patient((i) => import(/* @vite-ignore */ again(js, i))), patient(async (i) => { const r = await fetch(again(wasm, i)); if (!r.ok) throw new Error('no program: ' + r.status); return WebAssembly.compile(await r.arrayBuffer()); })]).then(([m, code]) => (o) => m.default({ locateFile: (f) => wasm.slice(0, wasm.lastIndexOf('/') + 1) + f, instantiateWasm: (imports, done) => { WebAssembly.instantiate(code, imports).then((x) => done(x, code)); return {}; }, ...o })); got.catch(() => { got = null; }); return got; }; return get;
}
