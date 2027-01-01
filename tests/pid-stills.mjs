// The stills of the PID only build, for browsers without scripts or 3D, and for paper: node pid-stills.mjs [out folder]. Needs the built site (server.mjs runs on 4400). Then: resize to 900 wide, WebP.
import { chromium } from '@playwright/test'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const out = process.argv[2] || 'results/pid'; fs.mkdirSync(out, { recursive: true }); const server = spawn(process.execPath, ['server.mjs', '4410'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 1500));
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1500, height: 1000 }, reducedMotion: 'reduce' }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text())); p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.goto('http://localhost:4410/pid-only'); await p.addStyleTag({ content: '.wi .b3{width:900px!important;height:640px!important;min-height:0!important}.wi{grid-template-columns:900px 1fr!important}.site-header{display:none!important}' });
for (const [name, css, files] of [['board', '.sb', ['sockets', 'small', 'connectors', 'modules']], ['cables-step', '.mc', null], ['wire-step', '.ww', null]]) {
  const box = p.locator(`${css} .b3`); await box.scrollIntoViewIfNeeded(); await p.waitForFunction((c) => document.querySelector(c + ' .b3').classList.contains('live'), css, { timeout: 60000 }); const n = await p.locator(`${css} [data-step]`).count();
  for (let i = 0; i < n; i++) { if (i) await p.locator(`${css} [data-next]`).click(); await p.waitForTimeout(400); await box.scrollIntoViewIfNeeded(); await p.waitForFunction((c) => document.querySelector(c + ' .b3').dataset.still === '1', css, { timeout: 60000 }); await p.waitForTimeout(300); await box.screenshot({ path: `${out}/${name}-${files ? files[i] : i}.png` }); }
}
await b.close(); server.kill();
