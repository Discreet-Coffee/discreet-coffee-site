// "Make the cables": the steps, the live drawing, and that every connector really ends up on its wire.
import { test, expect } from '@playwright/test';
const live = async (page) => { await page.locator('.mc .b3').scrollIntoViewIfNeeded(); await page.waitForFunction(() => document.querySelector('.mc').classList.contains('flat') || document.querySelector('.mc .b3').classList.contains('live'), null, { timeout: 60000 }); return page.evaluate(() => !!window.discreetCables); };
const title = (page) => page.locator('.mc [data-step].now h2'), press = (page, name) => page.locator(`.mc [data-${name}]`).click();
test.describe('make the cables', () => {
  test.describe.configure({ timeout: 120000 });
  test('the steps go forward and back', async ({ page }) => {
    await page.goto('/make-the-cables'); await expect(title(page)).toHaveText('What goes on the bench'); await expect(page.locator('.mc [data-back]')).toBeDisabled(); for (let i = 1; i <= 11; i++) await expect(async () => { if (!(await page.locator(`.mc [data-step="${i}"].now`).count())) await press(page, 'next'); await expect(page.locator(`.mc [data-step="${i}"].now`)).toHaveCount(1, { timeout: 500 }); }).toPass({ timeout: 20000 }); /* the page may still be scrolling to the drawing, and a press then misses the button */ await expect(title(page)).toHaveText('That’s the lot'); await expect(page.locator('.mc [data-next]')).toBeHidden(); await press(page, 'back'); await expect(title(page)).toHaveText('The thin pair from the SSR to the board');
    await page.locator('.wi-jump').getByRole('button', { name: 'Dimmer', exact: true }).click(); await expect(title(page)).toHaveText('Solder three wires to the dimmer');
  });
  test('the drawing follows, and every connector ends up on its wire', async ({ page }) => {
    await page.goto('/make-the-cables'); test.skip(!(await live(page)), 'no 3D in this browser'); await page.locator('.wi-line input').fill('3.5'); await expect(title(page)).toHaveText('Make the second, then screw both on');
    await page.locator('.wi-line input').fill('11'); await page.waitForFunction(() => window.discreetCables.posed === 11, null, { timeout: 60000 }); expect(await page.locator('.mc [data-step]').count()).toBe(12);
    const r = await page.evaluate(() => { const s = window.discreetCables; return { ends: Object.entries(s.ends).map(([n, e]) => [n, e.g.visible, e.g.position.distanceTo(s.at[e.wire][e.side].p)]), tools: Object.values(s.tool).some((t) => t.visible) }; }); for (const [n, seen, far] of r.ends) { expect(seen, n + ' is there').toBe(true); expect(far, n + ' is on its wire').toBeLessThan(18); } expect(r.tools, 'the tools are away').toBe(false);
  });
  test('a link to one step opens it', async ({ page }) => { await page.goto('/make-the-cables'); const id = await page.locator('.mc [data-step="8"] h2').getAttribute('id'); expect(id).toBeTruthy(); await page.goto('about:blank'); await page.goto('/make-the-cables#' + id); await expect(title(page)).toHaveText('Two jumper plugs on the LED driver'); });
  test('without scripts every step is there, with its picture', async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }), page = await c.newPage(); await page.goto('/make-the-cables'); expect(await page.locator('.mc [data-step]:visible').count()).toBe(12); expect(await page.locator('.wi-still:visible').count()).toBe(12); await expect(page.locator('.wi-stage')).toBeHidden(); await c.close(); });
  test('without 3D it shows the pictures', async ({ page }) => { await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }); await page.goto('/make-the-cables'); await expect(page.locator('.mc')).toHaveClass(/flat/, { timeout: 30000 }); await expect(page.locator('.wi-still:visible')).toHaveCount(1); });
});
