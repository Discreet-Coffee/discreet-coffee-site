// All the website's tests, on a private copy (server.mjs): Chrome, Safari's engine and Firefox, on a computer and on phones. See README.md.
import { defineConfig } from '@playwright/test';
const at = (name, browserName, w, h, more = {}) => ({ name, use: { browserName, viewport: { width: w, height: h }, ...more } }), phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
export default defineConfig({
  testDir: '.', testMatch: '*.spec.mjs', timeout: 90000, workers: Number(process.env.WORKERS || 2), reporter: [['list', { printSteps: false }]], fullyParallel: true, outputDir: './results',
  use: { baseURL: process.env.SITE || 'http://localhost:4400', trace: 'off', screenshot: 'only-on-failure', launchOptions: {} }, webServer: process.env.SITE ? undefined : { command: `"${process.execPath}" server.mjs 4400`, port: 4400, reuseExistingServer: true },
  projects: [at('chrome computer', 'chromium', 1280, 800), at('safari computer', 'webkit', 1280, 800), at('firefox computer', 'firefox', 1280, 800), at('chrome phone', 'chromium', 390, 844, phone), at('safari phone', 'webkit', 390, 844, phone), at('firefox phone', 'firefox', 390, 844, { hasTouch: true }), at('tiny phone', 'chromium', 320, 568, phone)],
});
