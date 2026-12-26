// The install film: only its still loads with the page, one press plays it with its sound, phones get the smaller one, and it's there without scripts too.
import { test, expect } from '@playwright/test';
const WHERE = ['/', '/wire-it-in', '/updates'], FILES = ['/video/discreet-2.4.0-install.mp4', '/video/discreet-2.4.0-install-phone.mp4'];
for (const p of WHERE) test(`the install film on ${p}`, async ({ page, viewport }) => {
  const asked = []; page.on('request', (r) => { if (/install(-phone)?\.mp4/.test(r.url())) asked.push(new URL(r.url()).pathname); });
  await page.goto(p); const play = page.getByRole('button', { name: /^Play the film/ }); await play.scrollIntoViewIfNeeded(); await expect.poll(() => page.locator('.watch img').evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(100);
  expect(asked, 'nothing of the film before somebody presses play').toEqual([]); await expect(page.locator('video.watch-film')).toHaveCount(0); const was = await page.locator('.watch').boundingBox();
  await play.click(); const v = page.locator('video.watch-film'); await expect(v).toBeVisible(); await expect(v).toBeFocused(); await expect(play).toHaveCount(0); const is = await v.boundingBox(); expect(Math.abs(is.height - was.height), 'it takes the place of the still').toBeLessThan(2); expect(await v.evaluate((e) => [e.muted, e.controls])).toEqual([false, true]);
  // the browsers that come with the tests can't all play a film like this one: a real Chrome, Safari and Firefox can
  if (await v.evaluate((e) => !e.canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"'))) return;
  await expect.poll(() => v.evaluate((e) => e.currentTime), { timeout: 30000 }).toBeGreaterThan(0.4); expect(await v.evaluate((e) => Math.round(e.duration * 10) / 10)).toBeCloseTo(129.6, 0); expect(new URL(await v.evaluate((e) => e.currentSrc)).pathname, "phones get the smaller one").toBe(FILES[viewport.width <= 700 ? 1 : 0]);
});
test('the install film is there without scripts', async ({ browser, baseURL }) => { const c = await browser.newContext({ javaScriptEnabled: false, baseURL }), page = await c.newPage(); for (const p of WHERE) { await page.goto(p); await expect(page.locator('video.watch-film')).toBeVisible(); await expect(page.locator('.watch')).toBeHidden(); } await c.close(); });
test('the film’s files can be hosted, and start before they have all arrived', async ({ request, browserName, viewport }) => {
  test.skip(browserName !== 'chromium' || viewport.width !== 1280, 'once is enough');
  for (const f of FILES) {
    const r = await request.get(f, { headers: { Range: 'bytes=0-262143' } }); expect(r.status(), f).toBe(206); expect(r.headers()['content-type']).toBe('video/mp4'); const size = Number(r.headers()['content-range'].split('/')[1]), b = await r.body(); expect(size, 'Cloudflare takes no file over 25 MB').toBeLessThan(25 * 1024 * 1024); expect(size).toBeGreaterThan(5e6);
    const boxes = []; for (let at = 0; at + 8 <= b.length && boxes.length < 5; ) { boxes.push(b.toString('latin1', at + 4, at + 8)); at += b.readUInt32BE(at) || b.length; } expect(boxes.indexOf('moov'), f + ': its list of contents comes first').toBeLessThan(boxes.includes('mdat') ? boxes.indexOf('mdat') : 9); expect(boxes).toContain('moov');
  }
});
