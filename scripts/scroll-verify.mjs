import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const EXE =
  'C:/Users/Robo/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.QBANK_BASE || 'http://localhost:5174/';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(__dirname, '_shots');
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({ executablePath: EXE, headless: true });
const fails = [];
const pageErrors = [];

async function run(width, height, tag) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => pageErrors.push(`[${tag}] ${e.message}`));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  // Scroll through each paper card so every progressive reveal fires
  const cards = page.locator('#papers article');
  const cardCount = await cards.count();
  for (let i = 0; i < cardCount; i++) {
    await cards.nth(i).scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
  }
  const cardOpacities = await cards.evaluateAll((els) =>
    els.map((el) => Number(getComputedStyle(el).opacity)),
  );
  const cardsVisible = cardOpacities.length === 3 && cardOpacities.every((o) => o > 0.95);
  console.log(`${cardsVisible ? 'PASS' : 'FAIL'} — ${tag}: paper cards revealed on scroll :: ${JSON.stringify(cardOpacities)}`);
  if (!cardsVisible) fails.push(`${tag} card`);
  await page.screenshot({ path: path.join(SHOTS, `scroll-${tag}-papers.png`) });

  // Scroll to how-it-works (last section before footer)
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const stepOpacities = await page
    .locator('section:last-of-type .card-soft')
    .evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
  const stepsVisible = stepOpacities.length === 4 && stepOpacities.every((o) => o > 0.95);
  console.log(`${stepsVisible ? 'PASS' : 'FAIL'} — ${tag}: how-it-works steps revealed on scroll :: ${JSON.stringify(stepOpacities)}`);
  if (!stepsVisible) fails.push(`${tag} steps`);
  await page.screenshot({ path: path.join(SHOTS, `scroll-${tag}-steps.png`) });

  await ctx.close();
}

await run(1440, 900, 'desktop');
await run(390, 844, 'mobile');
await browser.close();

console.log('\npage errors:', pageErrors.length);
pageErrors.forEach((e) => console.log('  ' + e));
console.log(fails.length ? `FAILED: ${fails.join(', ')}` : 'ALL SCROLL REVEALS OK');
process.exit(fails.length || pageErrors.length ? 1 : 0);