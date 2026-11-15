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

// correct-answer key for the first edition (bcs-45), in deck order
const KEY45 = [0, 1, 0, 3, 1, 0, 1, 0, 1, 2, 0, 0];
const LETTERS = ['A', 'B', 'C', 'D'];
const GRAMMAR_Q = 'Who compiled the first grammar of the Bengali language?';
const CONSTITUTION_Q = 'The Constitution of Bangladesh was adopted on ___.';

const results = [];
const consoleErrors = [];
const pageErrors = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? ` :: ${detail}` : ''}`);
}

const browser = await chromium.launch({ executablePath: EXE, headless: true });

async function newPage(width, height) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`[${width}] ${m.text()}`);
  });
  page.on('pageerror', (e) => pageErrors.push(`[${width}] ${e.message}`));
  return { ctx, page };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
}
const wait = (page, ms = 650) => page.waitForTimeout(ms);
const faceHeights = (page) =>
  page
    .locator('.perspective-1200 [data-face]')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
const topFace = (page) =>
  page.evaluate(() => {
    const card = document.querySelector('.perspective-1200');
    if (!card) return null;
    const r = card.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.bottom - 16);
    return el?.closest('[data-face]')?.getAttribute('data-face') ?? null;
  });

/* ----------------------------- DESKTOP ----------------------------- */
{
  const { ctx, page } = await newPage(1440, 900);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 900);

  const h1 = await page.locator('h1').first().textContent();
  check('home: hero renders', /Master the Preliminary/.test(h1 || ''), h1);
  check('home: 3 edition cards', (await page.locator('article').count()) === 3);
  const headerPos = await page
    .locator('header')
    .evaluate((el) => getComputedStyle(el).position);
  check('home: header is fixed', headerPos === 'fixed', headerPos);

  // light theme sanity: page background must be light
  const bg = await page.evaluate(() => {
    const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    return c ? c.slice(0, 3).map(Number) : null;
  });
  check('theme: light background', !!bg && bg.every((v) => v > 200), JSON.stringify(bg));

  // pill nav: Practice + Review disabled while idle (desktop nav instance)
  const disabledPills = await page.locator('header nav').first().locator('[aria-disabled="true"]').count();
  check('nav: practice+review disabled when idle', disabledPills === 2, String(disabledPills));
  await shot(page, '01-home-desktop');

  // language toggle
  await page.getByRole('button', { name: 'Switch to Bangla' }).click();
  await wait(page, 500);
  const langBn = await page.evaluate(() => document.documentElement.lang);
  const h1bn = await page.locator('h1').first().textContent();
  check('i18n: switches to Bangla', langBn === 'bn' && /প্রিলিমিনারি/.test(h1bn || ''), `${langBn} / ${h1bn}`);
  await shot(page, '02-home-bangla');
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await wait(page, 400);

  // help dialog
  await page.getByRole('button', { name: 'Keyboard shortcuts' }).click();
  await wait(page, 450);
  check('help: shortcuts dialog opens', await page.getByRole('dialog', { name: 'Keyboard shortcuts' }).isVisible());
  await shot(page, '02b-help-dialog');
  await page.keyboard.press('Escape');
  await wait(page, 750);
  check('help: Escape closes dialog', !(await page.getByRole('dialog', { name: 'Keyboard shortcuts' }).isVisible().catch(() => false)));

  // global search from idle: "/" shortcut -> query -> Enter jumps to question
  await page.keyboard.press('/');
  await wait(page, 300);
  const combo = page.getByRole('combobox', { name: 'Search questions' });
  check('search: "/" focuses input', await combo.evaluate((el) => document.activeElement === el));
  check('search: dropdown expanded', (await combo.getAttribute('aria-expanded')) === 'true');
  await combo.fill('constitution');
  await wait(page, 350);
  const optCount = await page.getByRole('option').count();
  check('search: query returns result', optCount === 1, `options=${optCount}`);
  await shot(page, '02c-search-results');
  await page.keyboard.press('Enter');
  await wait(page, 900);
  check('search: Enter routes to practice', page.url().includes('/practice'), page.url());
  const jumpedQ = await page.locator('h2').first().textContent();
  check('search: jumps to matched question', jumpedQ === CONSTITUTION_Q, jumpedQ);
  // constitution question is 47-04: search must start the 47th edition at position 4
  check('search: cursor at question 4 of 12 (47th BCS)', await page.getByText('4 / 12').first().isVisible().catch(() => false));
  check('nav: practice pill enabled during session', await page.locator('header nav a[href="/practice"]').first().isVisible());
  await shot(page, '02d-search-jump');

  // search empty state + Escape
  await page.keyboard.press('/');
  await wait(page, 250);
  await page.getByRole('combobox', { name: 'Search questions' }).fill('zzzqqqxx');
  await wait(page, 300);
  check('search: empty state for no matches', await page.getByText('No matches').isVisible());
  await page.keyboard.press('Escape');
  await wait(page, 300);
  check('search: Escape closes dropdown', (await page.getByRole('combobox', { name: 'Search questions' }).getAttribute('aria-expanded')) === 'false');

  // exit the search-started session, discard, back to idle
  await page.getByRole('button', { name: 'Exit' }).click();
  await wait(page, 450);
  await page.getByRole('button', { name: 'Leave' }).click();
  await wait(page, 800);
  check('search session: home shows resume', await page.getByText('Resume session').isVisible());
  await page.getByRole('button', { name: 'Discard' }).click();
  await wait(page, 500);
  check('discard: resume card removed', !(await page.getByText('Resume session').isVisible().catch(() => false)));
  check('discard: nav disabled again', (await page.locator('header nav').first().locator('[aria-disabled="true"]').count()) === 2);

  // start first edition
  await page.locator('article').first().getByRole('button', { name: /Start/ }).click();
  await wait(page, 800);
  check('practice: routed', page.url().includes('/practice'), page.url());
  const qFront = await page.locator('h2').first().textContent();
  check('practice: question shown', !!qFront && qFront.length > 5, qFront);
  check('practice: 4 options', (await page.locator('button[aria-label^="A."], button[aria-label^="B."], button[aria-label^="C."], button[aria-label^="D."]').count()) === 4);
  await shot(page, '03-practice-front');

  // filter drawer (open, inspect, apply-all keeps order)
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 600);
  const drawerVisible = await page.getByRole('dialog', { name: 'Subjects' }).isVisible();
  check('filter: drawer opens', drawerVisible);
  const drawer = page.getByRole('dialog', { name: 'Subjects' });
  const subjectRows = await drawer.locator('li').count();
  check('filter: lists all 17 subjects', subjectRows === 17, String(subjectRows));
  const unavailable = await drawer.locator('button[disabled]').count();
  check('filter: subjects absent from this edition are disabled', unavailable === 5, String(unavailable));
  const hues = await drawer
    .locator('li button > span:first-child svg')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
  check(
    'filter: every subject hue resolves',
    hues.length === 17 &&
      hues.every((c) => c && c !== 'rgba(0, 0, 0, 0)') &&
      new Set(hues).size === 17,
    `${hues.length} hues / ${new Set(hues).size} distinct`,
  );
  await shot(page, '04-filter-drawer');
  await page.getByRole('button', { name: 'Apply' }).click();
  await wait(page, 600);

  // Q1 — answer WRONG on purpose (correct is index 0, choose 1)
  await page.locator('button[aria-label^="B."]').click();
  await wait(page, 500);
  const revealBtn = page.getByRole('button', { name: 'Reveal explanation' });
  check('practice: instant feedback locks answer', await revealBtn.isVisible());
  // correct option A should now carry a check (reveal), B a cross (incorrect)
  const bClass = await page.locator('button[aria-label^="B."]').getAttribute('class');
  check('practice: wrong option marked', /flag-red/.test(bClass || ''), bClass);
  await shot(page, '05-practice-incorrect');

  // flip to explanation
  await revealBtn.click();
  await wait(page, 850);
  const expl = await page.getByText('Explanation', { exact: false }).first().isVisible();
  check('practice: flip reveals explanation', expl);
  const heights = await faceHeights(page);
  check(
    'flip: back face height matches front',
    heights.length === 2 && Math.abs(heights[0] - heights[1]) <= 1,
    heights.map((h) => Math.round(h)).join('/'),
  );
  check('flip: back face covers the whole card', (await topFace(page)) === 'back');
  await shot(page, '06-practice-back');
  // keyboard flip back
  await page.keyboard.press('f');
  await wait(page, 850);
  check('flip: flipping back restores front face', (await topFace(page)) === 'front');

  // answer remaining questions correctly via keyboard + clicks
  // Q1 already answered (wrong). Move next with ArrowRight.
  await page.keyboard.press('ArrowRight');
  await wait(page, 500);
  for (let i = 1; i < 12; i++) {
    const idx = KEY45[i];
    await page.locator(`button[aria-label^="${LETTERS[idx]}."]`).click();
    await wait(page, 260);
    if (i < 11) {
      await page.getByRole('button', { name: /^Next/ }).click();
      await wait(page, 420);
    }
  }
  // last question -> Finish
  await page.getByRole('button', { name: /Finish/ }).click();
  await wait(page, 1200);

  const gradeH1 = await page.locator('h1').first().textContent();
  check('completion: results screen', !!gradeH1 && gradeH1.length > 2, gradeH1);
  const ringText = await page.locator('svg circle').count();
  check('completion: score ring present', ringText >= 2, String(ringText));
  const fireworksCanvas = await page.locator('[data-slot="fireworks-background"] canvas').count();
  check('completion: fireworks active (high accuracy)', fireworksCanvas >= 1, String(fireworksCanvas));
  check('completion: negative marking note', await page.getByText('Negative marking applied', { exact: false }).isVisible());
  check('nav: review pill enabled after completion', await page.locator('header nav a[href="/review"]').first().isVisible());
  await shot(page, '07-completion');

  // review
  await page.getByRole('button', { name: /Review answers/ }).click();
  await wait(page, 800);
  check('review: routed', page.url().includes('/review'), page.url());
  const reviewCards = await page.locator('article').count();
  check('review: 12 cards', reviewCards === 12, String(reviewCards));
  const railNodes = await page.locator('article span.border-2').count();
  check('review: timeline has 12 icon nodes', railNodes === 12, String(railNodes));
  await shot(page, '08-review');
  await page.getByRole('button', { name: /Incorrect/ }).click();
  await wait(page, 500);
  const incorrectCards = await page.locator('article').count();
  check('review: incorrect filter shows 1', incorrectCards === 1, String(incorrectCards));
  await shot(page, '09-review-incorrect');
  await page.getByRole('button', { name: 'Back to results' }).click();
  await wait(page, 700);

  // narrow-subject test on a restarted session
  await page.getByRole('button', { name: /Practice again/ }).click();
  await wait(page, 800);
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 600);
  await page.getByRole('button', { name: 'Clear' }).click();
  await wait(page, 200);
  // select a single subject (Mathematical Reasoning)
  await page.getByRole('button', { name: /Mathematical Reasoning/ }).click();
  await wait(page, 200);
  await page.getByRole('button', { name: 'Apply' }).click();
  await wait(page, 700);
  const counter = await page.locator('header').count(); // sanity
  const progressText = await page.getByText(/\/ 1$|\/ ১$/).count();
  check('filter: narrowing reduces deck', progressText >= 1, `matches=${progressText}`);
  await shot(page, '10-filtered-practice');

  // answer the single math question correctly (deck index 8 -> option B)
  await page.locator('button[aria-label^="B."]').click();
  await wait(page, 400);

  // exit via quit dialog
  await page.getByRole('button', { name: 'Exit' }).click();
  await wait(page, 500);
  const quitDialog = await page.getByRole('alertdialog').isVisible();
  check('quit: confirm dialog appears', quitDialog);
  await shot(page, '11-quit-dialog');
  await page.getByRole('button', { name: 'Leave' }).click();
  await wait(page, 800);
  check('quit: returns home with resume', page.url().endsWith('/') && (await page.getByText('Resume session').isVisible()));
  await shot(page, '12-home-resume');

  // search within the same edition: widens filtered scope, keeps answers
  await page.keyboard.press('/');
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill('grammar');
  await wait(page, 350);
  await page.keyboard.press('Enter');
  await wait(page, 900);
  const widenedQ = await page.locator('h2').first().textContent();
  check('search: same-edition jump works', widenedQ === GRAMMAR_Q, widenedQ);
  check('search: scope widened to full deck', await page.getByText('1 / 12').first().isVisible().catch(() => false));
  check('search: previous answer preserved', await page.getByText('1 / 12 answered').isVisible().catch(() => false));
  await shot(page, '12b-search-widen');

  await ctx.close();
}

/* ------------------------------ MOBILE ------------------------------ */
{
  const { ctx, page } = await newPage(390, 844);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 900);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check('mobile: no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  check('mobile: pill nav row visible', await page.locator('header nav').nth(1).isVisible());
  await shot(page, '13-home-mobile');

  await page.locator('article').first().getByRole('button', { name: /Start|Resume/ }).click();
  await wait(page, 800);
  // discard any persisted session mismatch: ensure practice visible
  const q = await page.locator('h2').first().textContent().catch(() => null);
  check('mobile: practice renders', !!q, q || '(no question — may be completion)');
  await shot(page, '14-practice-mobile');

  // answer + flip on mobile
  const optA = page.locator('button[aria-label^="A."]').first();
  if (await optA.isVisible().catch(() => false)) {
    await optA.click();
    await wait(page, 400);
    const rev = page.getByRole('button', { name: 'Reveal explanation' });
    if (await rev.isVisible().catch(() => false)) {
      await rev.click();
      await wait(page, 850);
      const mHeights = await faceHeights(page);
      check(
        'mobile: flip faces share one height',
        mHeights.length === 2 && Math.abs(mHeights[0] - mHeights[1]) <= 1,
        mHeights.map((h) => Math.round(h)).join('/'),
      );
      check('mobile: back face covers the whole card', (await topFace(page)) === 'back');
      await shot(page, '15-practice-mobile-back');
    }
  }
  // mobile filter drawer (bottom sheet)
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 650);
  await shot(page, '16-filter-mobile');
  const sheet = await page.getByRole('dialog', { name: 'Subjects' }).isVisible();
  check('mobile: filter bottom sheet opens', sheet);
  await page.getByRole('button', { name: 'Close' }).click();
  await wait(page, 400);

  // mobile search: tap -> type -> choose
  await page.getByRole('combobox', { name: 'Search questions' }).click();
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill('constitution');
  await wait(page, 350);
  const mOpts = await page.getByRole('option').count();
  check('mobile: search returns results', mOpts >= 1, `options=${mOpts}`);
  await shot(page, '17-search-mobile');
  await page.getByRole('option').first().click();
  await wait(page, 900);
  const mJump = await page.locator('h2').first().textContent().catch(() => null);
  check('mobile: search jumps to question', mJump === CONSTITUTION_Q, mJump);
  const mOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check('mobile: no overflow after search jump', mOverflow <= 1, `overflow=${mOverflow}px`);

  // longest subject label (Geography…) must stay inside the card header
  await page.getByRole('combobox', { name: 'Search questions' }).click();
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill('Sundarbans');
  await wait(page, 350);
  await page.getByRole('option').first().click();
  await wait(page, 900);
  const chipFits = await page.evaluate(() => {
    const chip = document.querySelector('span[title^="Geography"]');
    if (!chip) return false;
    const r = chip.getBoundingClientRect();
    return r.width > 40 && r.right <= window.innerWidth - 8;
  });
  check('mobile: long subject chip truncates inside card', chipFits);
  const geoOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check('mobile: no overflow on long-subject question', geoOverflow <= 1, `overflow=${geoOverflow}px`);
  await shot(page, '18-practice-long-subject');

  await ctx.close();
}

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log('\n================ SUMMARY ================');
console.log(`checks: ${results.length}, passed: ${results.length - failed.length}, failed: ${failed.length}`);
console.log(`console errors: ${consoleErrors.length}`);
consoleErrors.slice(0, 20).forEach((e) => console.log('  ERR ' + e));
console.log(`page errors: ${pageErrors.length}`);
pageErrors.slice(0, 20).forEach((e) => console.log('  PAGEERR ' + e));
console.log(`screenshots: ${SHOTS}`);
if (failed.length) {
  console.log('FAILED CHECKS:');
  failed.forEach((f) => console.log('  ' + f.name + ' :: ' + f.detail));
}
process.exit(failed.length || pageErrors.length ? 1 : 0);