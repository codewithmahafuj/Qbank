import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const EXE =
  'C:/Users/Robo/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.QBANK_BASE || 'http://localhost:5174/';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* Real answer key parsed from the generated paper module */
const paperSrc = readFileSync(path.join(__dirname, '../src/data/papers/Q50.ts'), 'utf8');
const QS = [...paperSrc.matchAll(/id: ["'](q50-\d+)["'],\s*number: (\d+),\s*subject: ["']([^"']+)["'],\s*answer: (null|\d),/g)].map(
  (m) => ({ number: Number(m[2]), subject: m[3], answer: m[4] === 'null' ? null : Number(m[4]) }),
);
const GEO = QS.filter((q) => q.subject === 'GEOGRAPHY-ENVIRONMENT-AND-DIGESTER-MANAGEMENT');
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

// --- home layout survives repeated live resize ---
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
  const layout = await page.evaluate(() => {
    const heading = document.querySelector('#papers h1');
    const card = document.querySelector('#papers article');
    if (!heading || !card) return null;
    const hr = heading.getBoundingClientRect();
    const cr = card.getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      headingVisible: hr.width > 0 && hr.height > 0,
      cardVisible: cr.width > 0 && cr.height > 0,
    };
  });
  if (!layout || layout.overflow > 1 || !layout.headingVisible || !layout.cardVisible) resizeOk = false;
}
ok('home layout intact across 6 live resizes', resizeOk);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
ok('no horizontal overflow at 320px after resizes', overflow <= 1, `overflow=${overflow}`);

// --- repeated interaction: answer/flip/navigate back-and-forth on the 200-card deck ---
await page.locator('article').first().getByRole('button', { name: /Start|Resume/ }).click();
await wait(700);

// stress: rapid prev/next from a FLIPPED card — faces must never rotate mid-swap
await page.locator(`button[aria-label^="${LETTERS[QS[0].answer]}."]`).click();
await wait(300);
await page.keyboard.press('f');
await wait(700);
await page.evaluate(() => {
  window.__navProbe = { faceRotated: false, samples: 0 };
  window.__navTimer = setInterval(() => {
    const p = window.__navProbe;
    document.querySelectorAll('[data-face]').forEach((el) => {
      const tr = getComputedStyle(el).transform;
      const h = (el.__hist ||= []);
      if (h[h.length - 1] !== tr) h.push(tr);
      if (h.length >= 3) p.faceRotated = true;
    });
    p.samples++;
  }, 30);
});
for (let i = 0; i < 4; i++) {
  await page.keyboard.press('ArrowRight');
  await wait(180);
}
for (let i = 0; i < 4; i++) {
  await page.keyboard.press('ArrowLeft');
  await wait(180);
}
// second burst: navigate while a flip is in flight — must snap, not rotate
await page.keyboard.press('f');
await wait(150);
for (let i = 0; i < 3; i++) {
  await page.keyboard.press('ArrowRight');
  await wait(160);
}
for (let i = 0; i < 3; i++) {
  await page.keyboard.press('ArrowLeft');
  await wait(160);
}
const navProbe = await page.evaluate(() => {
  clearInterval(window.__navTimer);
  return window.__navProbe;
});
ok('rapid prev/next never rotates card faces mid-swap', navProbe.faceRotated === false && navProbe.samples > 10, JSON.stringify(navProbe));
ok('rapid prev/next navigation stable (back at Q1)', await page.getByText('1 / 200').first().isVisible().catch(() => false));

// narrow to the 5-question Geography deck for two full completion loops
await page.getByRole('button', { name: 'Subjects' }).click();
await wait(600);
await page.getByRole('button', { name: 'Clear' }).click();
await wait(200);
await page.getByRole('button', { name: /Geography/ }).click();
await wait(200);
await page.getByRole('button', { name: 'Apply' }).click();
await wait(700);
ok('geography deck has 5 cards', await page.getByText(`1 / ${GEO.length}`).first().isVisible().catch(() => false), `geo=${GEO.length}`);

async function completeDeck({ flipEach }) {
  for (let i = 0; i < GEO.length; i++) {
    await page.locator(`button[aria-label^="${LETTERS[GEO[i].answer]}."]`).click();
    await wait(flipEach ? 160 : 120);
    if (flipEach) {
      await page.keyboard.press('f');
      await wait(220);
      await page.keyboard.press('f');
      await wait(220);
    }
    if (i < GEO.length - 1) {
      await page.getByRole('button', { name: /^Next/ }).click();
      await wait(flipEach ? 260 : 200);
    }
  }
  await page.getByRole('button', { name: /Finish/ }).click();
  await wait(1000);
}

// run 1: flip every card open+closed to stress the 3D loop
await completeDeck({ flipEach: true });
const fw1 = await page.locator('[data-slot="fireworks-background"] canvas').count();
ok('completion fireworks canvas present (run 1)', fw1 === 1, `count=${fw1}`);
const perfectNote = await page.getByText('A clean sweep', { exact: false }).isVisible().catch(() => false);
ok('perfect run recognised (5/5 correct)', perfectNote);

// --- replay: practice again -> complete again, ensure no duplicated canvas/loops ---
await page.getByRole('button', { name: /Practice again/ }).click();
await wait(700);
await completeDeck({ flipEach: false });
const fw2 = await page.locator('[data-slot="fireworks-background"] canvas').count();
ok('replay completion has exactly one fireworks canvas (no duplication)', fw2 === 1, `count=${fw2}`);
const ringCount = await page.locator('svg circle').count();
ok('score ring intact after replay', ringCount >= 2, `circles=${ringCount}`);

await browser.close();
console.log('\nerrors:', errors.length);
errors.slice(0, 15).forEach((e) => console.log('  ' + e));
console.log(fails.length ? `FAILED: ${fails.join(', ')}` : 'ALL STRESS CHECKS OK');
process.exit(fails.length || errors.length ? 1 : 0);