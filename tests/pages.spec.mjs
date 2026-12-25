// Every page: it opens, nothing goes wrong on it, nothing sticks out sideways, and it can be read with large letters.
import { test, expect } from '@playwright/test'; import { PAGES } from './list.mjs';
const wide = () => { const w = document.documentElement.clientWidth, over = []; for (const e of document.querySelectorAll('main *, header *, footer *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > w + 1.5 && !e.closest('.table-wrap, pre, .sim-machine, .sim-scene, [data-may-scroll], .skip, .trap, .sr') && getComputedStyle(e).position !== 'fixed') over.push(e.tagName + '.' + e.className + ' ' + Math.round(r.right - w) + 'px'); } return { page: document.documentElement.scrollWidth - w, over: over.slice(0, 4) }; };
for (const p of PAGES) test(`page ${p}`, async ({ page }) => {
  const bad = []; page.on('pageerror', (e) => bad.push('error: ' + e)); page.on('console', (m) => { if (m.type() === 'error' && !/404 \(Not Found\)/.test(m.text() + p)) bad.push('console: ' + m.text()); }); page.on('response', (r) => { if (r.status() >= 400 && !(p === '/404')) bad.push(r.status() + ' ' + r.url()); });
  const r = await page.goto(p); expect(r.status()).toBe(200); await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); }); await page.waitForTimeout(150);
  expect(await page.locator('h1').count(), 'one main heading').toBe(1); expect((await page.title()).length).toBeGreaterThan(10); expect((await page.locator('meta[name=description]').getAttribute('content')).length).toBeLessThan(175);
  let w = await page.evaluate(wide); expect(w.page, 'sideways: ' + w.over.join(', ')).toBeLessThanOrEqual(1);
  const skips = await page.evaluate(() => { const h = [...document.querySelectorAll('main h1, main h2, main h3, main h4')].filter((e) => e.offsetParent).map((e) => +e.tagName[1]); return h.filter((n, i) => i && n > h[i - 1] + 1).length; }); expect(skips, 'headings that skip a level').toBe(0);
  expect(await page.evaluate(() => [...document.images].filter((i) => !i.hasAttribute('alt')).length), 'pictures with no description').toBe(0);
  await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 34px }' }); await page.waitForTimeout(120); w = await page.evaluate(wide); expect(w.page, 'sideways with large letters: ' + w.over.join(', ')).toBeLessThanOrEqual(1);
  expect(bad).toEqual([]);
});
