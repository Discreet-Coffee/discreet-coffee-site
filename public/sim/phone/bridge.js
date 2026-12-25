// This is the machine's own web page, exactly as it comes on its SD card. On the website there is no machine on the Wi-Fi, so what it asks
// goes to the pretend machine in the page around it (src/scripts/sim/machine.js). This file is the only thing added to it.
(() => {
  const outside = window.parent !== window ? window.parent : null, elsewhere = window.fetch.bind(window);
  if (!outside || !outside.discreet) { location.replace('/pull-a-shot'); return; }
  window.fetch = async (where, options = {}) => {
    const path = String(where && where.url || where); if (!path.startsWith('/api/')) return elsewhere(where, options);
    await new Promise((r) => setTimeout(r, 15));                              // about what the Wi-Fi takes
    if (options.body && typeof options.body !== 'string') return new Response('{"error":"Not on the pretend machine"}', { status: 403 });
    const m = outside.discreet.machine, a = m ? m.ask(options.method || 'GET', path, options.body || '') : null; if (!a || !a.code) throw new TypeError('the machine is off');
    return new Response(a.text, { status: a.code, headers: { 'Content-Type': a.type || 'application/json' } });
  };
})();
