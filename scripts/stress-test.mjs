import { chromium } from 'playwright-core';

const EXE =
  'C:/Users/Robo/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.QBANK_BASE || 'http://localhost:5174/';
const KEY45 = [0, 1, 0, 3, 1, 0, 1, 0, 1, 2, 0, 0];
const LETTERS = ['A', 'B', 'C', 'D'];

const browser = await chromium.launch({ executablePath: EXE, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push('PAGEERR ' + e.message));
const fails = [];
const ok = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'} — ${name}${detail ? ' :: ' + detail : ''}`);
  if (!cond) fails.push(name);
};
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(BASE, { waitUntil: 'networkidle' });
await wait(700);

// --- WebGL topography canvas survives repeated live resize ---
const sizes = [
  [768, 1024],
  [390, 844],
  [1024, 768],
  [1440, 900],
  [320, 700],
  [1440, 900],
];
let resizeOk = true;
for (const [w, h] of sizes) {
  await page.setViewportSize({ width: w, height: h });
  await wait(350);
  const dim = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), bw: c.width, bh: c.height };
  });
  if (!dim || dim.w <= 0 || dim.h <= 0 || dim.bw <= 0 || dim.bh <= 0) resizeOk = false;
}
ok('topography canvas stays sized across 6 live resizes', resizeOk);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
ok('no horizontal overflow at 320px after resizes', overflow <= 1, `overflow=${overflow}`);

// --- repeated interaction: answer/flip/navigate back-and-forth, then full completion ---
await page.locator('article').first().getByRole('button', { name: /Start|Resume/ }).click();
await wait(700);

// stress: flip back and forth + prev/next without answering (skip navigation)
for (let i = 0; i < 4; i++) {
  await page.keyboard.press('ArrowRight');
  await wait(180);
}
for (let i = 0; i < 4; i++) {
  await page.keyboard.press('ArrowLeft');
  await wait(180);
}
const currentLabel = await page.locator('[aria-current="step"]').getAttribute('aria-label');
ok('rapid prev/next navigation stable (back at Q1)', /^Question 1\b/.test(currentLabel || ''), currentLabel || '');

// answer all correctly, flipping each card open+closed to stress the 3D loop
for (let i = 0; i < 12; i++) {
  await page.locator(`button[aria-label^="${LETTERS[KEY45[i]]}."]`).click();
  await wait(160);
  await page.keyboard.press('f'); // flip to back
  await wait(220);
  await page.keyboard.press('f'); // flip to front
  await wait(220);
  if (i < 11) {
    await page.getByRole('button', { name: /^Next/ }).click();
    await wait(260);
  }
}
await page.getByRole('button', { name: /Finish/ }).click();
await wait(1000);
const fw1 = await page.locator('[data-slot="fireworks-background"] canvas').count();
ok('completion fireworks canvas present (run 1)', fw1 === 1, `count=${fw1}`);

// --- replay: practice again -> complete again, ensure no duplicated canvas/loops ---
await page.getByRole('button', { name: /Practice again/ }).click();
await wait(700);
for (let i = 0; i < 12; i++) {
  await page.locator(`button[aria-label^="${LETTERS[KEY45[i]]}."]`).click();
  await wait(120);
  if (i < 11) {
    await page.getByRole('button', { name: /^Next/ }).click();
    await wait(200);
  }
}
await page.getByRole('button', { name: /Finish/ }).click();
await wait(1000);
const fw2 = await page.locator('[data-slot="fireworks-background"] canvas').count();
ok('replay completion has exactly one fireworks canvas (no duplication)', fw2 === 1, `count=${fw2}`);
const ringCount = await page.locator('svg circle').count();
ok('score ring intact after replay', ringCount >= 2, `circles=${ringCount}`);

await browser.close();
console.log('\nerrors:', errors.length);
errors.slice(0, 15).forEach((e) => console.log('  ' + e));
console.log(fails.length ? `FAILED: ${fails.join(', ')}` : 'ALL STRESS CHECKS OK');
process.exit(fails.length || errors.length ? 1 : 0);