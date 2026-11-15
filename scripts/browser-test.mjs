import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const EXE_PATH =
  process.env.CHROME_PATH ??
  'C:/Users/Robo/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = process.env.QBANK_BASE || 'http://localhost:5174/';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(__dirname, '_shots');
mkdirSync(SHOTS, { recursive: true });

/* ---- real dataset: parse the generated paper module for ids + key ---- */
const paperSrc = readFileSync(
  path.join(__dirname, '../src/data/papers/Q50.ts'),
  'utf8',
);
const QS = [...paperSrc.matchAll(/id: ["'](q50-\d+)["'],\s*number: (\d+),\s*subject: ["']([^"']+)["'],\s*answer: (null|\d),/g)].map(
  (m) => ({ id: m[1], number: Number(m[2]), subject: m[3], answer: m[4] === 'null' ? null : Number(m[4]) }),
);
const IDS = QS.map((q) => q.id);
const KEY = QS.map((q) => q.answer);
const LETTERS = ['A', 'B', 'C', 'D'];
const TOTAL = QS.length; // 200
const MATH_COUNT = QS.filter((q) => q.subject === 'MATHEMATICAL-REASONING').length;

// unique haystack queries verified against the converted data
const Q_SEARCH = { query: 'ghz', number: 125 };
const Q_NOKEY = { query: 'unfccc', number: 21 };
const Q_MATH = { query: 'সমান্তরাল', number: 53 };
const Q_GEO = { query: 'ভঙ্গিল', number: 111 };
const Q_TABLE = { query: 'এপিকালচার', number: 14 };
const Q_IMG = { query: 'মিনিটের কাঁটা', number: 200 };

/* ---- second paper: 49th BCS (100 questions, 3 keyless) ---- */
const paper49Src = readFileSync(
  path.join(__dirname, '../src/data/papers/Q49.ts'),
  'utf8',
);
const QS49 = [...paper49Src.matchAll(/id: ["'](q49-\d+)["'],\s*number: (\d+),\s*subject: ["']([^"']+)["'],\s*answer: (null|\d),/g)].map(
  (m) => ({ id: m[1], number: Number(m[2]), subject: m[3], answer: m[4] === 'null' ? null : Number(m[4]) }),
);
const IDS49 = QS49.map((q) => q.id);
const KEY49 = QS49.map((q) => q.answer);
const TOTAL49 = QS49.length; // 100
const MATH49 = QS49.filter((q) => q.subject === 'MATHEMATICAL-REASONING').length; // 20
const SUBJ49 = new Set(QS49.map((q) => q.subject)).size; // 7
// Q49-unique queries (verified absent from Q50, single match in Q49)
const Q49_FIRST = { query: 'নর্থ আটলান্টিক', number: 1 };
const Q49_NOKEY = { query: 'despot', number: 48 };
const Q49_IMG = { query: 'পেরেক', number: 61 };

/* ---- third paper: 47th BCS (200 questions, 12 subjects, 3 keyless) ---- */
const paper47Src = readFileSync(
  path.join(__dirname, '../src/data/papers/Q47.ts'),
  'utf8',
);
const QS47 = [...paper47Src.matchAll(/id: ["'](q47-\d+)["'],\s*number: (\d+),\s*subject: ["']([^"']+)["'],\s*answer: (null|\d),/g)].map(
  (m) => ({ id: m[1], number: Number(m[2]), subject: m[3], answer: m[4] === 'null' ? null : Number(m[4]) }),
);
const IDS47 = QS47.map((q) => q.id);
const KEY47 = QS47.map((q) => q.answer);
const TOTAL47 = QS47.length; // 200
const MATH47 = QS47.filter((q) => q.subject === 'MATHEMATICAL-REASONING').length; // 15
const SUBJ47 = new Set(QS47.map((q) => q.subject)).size; // 12
// Q47-unique queries (verified single-question matches across all three papers)
const Q47_FIRST = { query: 'গুরু পুছিঅ', number: 1 };
const Q47_MATH = { query: 'dot9', number: 161 };
const Q47_EMPTY = { query: 'বর্গক্ষেত্রের প্রত্যেক', number: 162 };
const Q47_NOKEY = { query: 'Fordow', number: 110 };

const results = [];
const consoleErrors = [];
const pageErrors = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? ` :: ${detail}` : ''}`);
}

const browser = await chromium.launch({ executablePath: EXE_PATH, headless: true });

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
const frontText = (page) =>
  page.locator('[data-face="front"] .rich-text').first().textContent();
const option = (page, letter) => page.locator(`button[aria-label^="${letter}."]`);

/* Samples face transforms through a card swap. A snap (one instantaneous
 * change) is fine; an ANIMATED rotation shows >=3 consecutive differing
 * transforms on the same element and fails the check. */
async function installNavProbe(page) {
  await page.evaluate(() => {
    window.__navProbe = { faceRotated: false, cardMoved: false, samples: 0 };
    window.__navTimer = setInterval(() => {
      const p = window.__navProbe;
      document.querySelectorAll('[data-face]').forEach((el) => {
        const tr = getComputedStyle(el).transform;
        const h = (el.__hist ||= []);
        if (h[h.length - 1] !== tr) h.push(tr);
        if (h.length >= 3) p.faceRotated = true;
      });
      const wrap = document.querySelector('.perspective-1200')?.parentElement;
      if (wrap) {
        const tr = getComputedStyle(wrap).transform;
        const op = Number(getComputedStyle(wrap).opacity);
        if ((tr !== 'none' && tr !== 'matrix(1, 0, 0, 1, 0, 0)') || op < 0.99) p.cardMoved = true;
      }
      p.samples++;
    }, 30);
  });
}
async function readNavProbe(page) {
  return page.evaluate(() => {
    clearInterval(window.__navTimer);
    return window.__navProbe;
  });
}

async function searchJump(page, query, { first = false } = {}) {
  await page.keyboard.press('/');
  await wait(page, 250);
  await page.getByRole('combobox', { name: 'Search questions' }).fill(query);
  await wait(page, 350);
  const count = await page.getByRole('option').count();
  if (first) await page.getByRole('option').first().click();
  else await page.keyboard.press('Enter');
  await wait(page, 900);
  return count;
}

async function exitAndDiscard(page) {
  await page.getByRole('button', { name: 'Exit' }).click();
  await wait(page, 450);
  await page.getByRole('button', { name: 'Leave' }).click();
  await wait(page, 700);
  const discard = page.getByRole('button', { name: 'Discard' });
  if (await discard.isVisible().catch(() => false)) {
    await discard.click();
    await wait(page, 450);
  }
}

/** Seed a finished run: ~10% wrong, ~4% skipped, every keyless question answered
 *  ungraded. Defaults to the 200-question 50th paper; pass Q49 data for the 49th. */
async function seedComplete(page, { questions = QS, ids = IDS, total = TOTAL, paperId = 'bcs-50' } = {}) {
  const answers = {};
  questions.forEach((q, i) => {
    if (i % 25 === 7) return; // skipped
    if (q.answer === null) {
      answers[q.id] = { selectedIndex: 0, correct: null };
    } else if (i % 10 === 3) {
      answers[q.id] = { selectedIndex: (q.answer + 1) % 4, correct: false };
    } else {
      answers[q.id] = { selectedIndex: q.answer, correct: true };
    }
  });
  const now = Date.now();
  await page.evaluate(
    ({ state }) => localStorage.setItem('qbank-session', JSON.stringify(state)),
    {
      state: {
        state: {
          paperId,
          activeSubjects: [],
          shuffle: false,
          orderedIds: ids,
          cursor: total - 1,
          answers,
          status: 'complete',
          startedAt: now - 1000 * 60 * 42,
          completedAt: now,
        },
        version: 3,
      },
    },
  );
  await page.goto(BASE + 'practice', { waitUntil: 'networkidle' });
  await wait(page, 1200);
}

/* ----------------------------- DESKTOP ----------------------------- */
{
  const { ctx, page } = await newPage(1440, 900);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 900);

  const h1 = await page.locator('h1').first().textContent();
  check('home: papers heading renders', /Choose a paper/.test(h1 || ''), h1);
  check('home: three paper cards', (await page.locator('article').count()) === 3);
  check(
    'home: first paper card shows 200 questions',
    await page.locator('article').first().getByText('200', { exact: true }).isVisible(),
  );
  check(
    'home: second paper card is 49th BCS with 100 questions',
    (await page.locator('article').nth(1).getByText('49th BCS').isVisible()) &&
      (await page.locator('article').nth(1).getByText('100', { exact: true }).isVisible()),
  );
  check(
    'home: third paper card is 47th BCS with 200 questions and 12 subjects',
    (await page.locator('article').nth(2).getByText('47th BCS').isVisible()) &&
      (await page.locator('article').nth(2).getByText('200', { exact: true }).isVisible()) &&
      (await page.locator('article').nth(2).getByText('12', { exact: true }).isVisible()),
  );
  const headerPos = await page
    .locator('header')
    .evaluate((el) => getComputedStyle(el).position);
  check('home: header is fixed', headerPos === 'fixed', headerPos);

  const bg = await page.evaluate(() => {
    const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    return c ? c.slice(0, 3).map(Number) : null;
  });
  check('theme: light background', !!bg && bg.every((v) => v > 200), JSON.stringify(bg));

  const disabledPills = await page.locator('header nav').first().locator('[aria-disabled="true"]').count();
  check('nav: practice+review disabled when idle', disabledPills === 2, String(disabledPills));
  await shot(page, '01-home-desktop');

  // language toggle: UI translates, paper content must not
  await page.getByRole('button', { name: 'Switch to Bangla' }).click();
  await wait(page, 500);
  const langBn = await page.evaluate(() => document.documentElement.lang);
  const h1bn = await page.locator('h1').first().textContent();
  check('i18n: switches to Bangla', langBn === 'bn' && /প্রশ্নপত্র বেছে নিন/.test(h1bn || ''), `${langBn} / ${h1bn}`);
  check('i18n: Bangla nav label', await page.locator('header nav').first().getByText('প্রশ্নপত্র').first().isVisible());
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

  // global search from idle: "/" -> unique query -> Enter jumps to Q125
  await page.keyboard.press('/');
  await wait(page, 300);
  const combo = page.getByRole('combobox', { name: 'Search questions' });
  check('search: "/" focuses input', await combo.evaluate((el) => document.activeElement === el));
  check('search: dropdown expanded', (await combo.getAttribute('aria-expanded')) === 'true');
  await combo.fill(Q_SEARCH.query);
  await wait(page, 350);
  const optCount = await page.getByRole('option').count();
  check('search: unique query returns 1 result', optCount === 1, `options=${optCount}`);
  await shot(page, '02c-search-results');
  await page.keyboard.press('Enter');
  await wait(page, 900);
  check('search: Enter routes to practice', page.url().includes('/practice'), page.url());
  const jumpedQ = await frontText(page);
  check('search: jumps to matched question', /GHz/.test(jumpedQ || ''), jumpedQ);
  check('search: cursor at 125 / 200', await page.getByText('125 / 200').first().isVisible().catch(() => false));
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

  // answer Q125 WRONG on purpose (key index 1 -> choose C)
  await option(page, 'C').click();
  await wait(page, 500);
  const revealBtn = page.getByRole('button', { name: 'Reveal explanation' });
  check('practice: instant feedback locks answer', await revealBtn.isVisible());
  const cClass = await option(page, 'C').getAttribute('class');
  check('practice: wrong option marked', /flag-red/.test(cClass || ''), cClass);
  await shot(page, '05-practice-incorrect');

  // flip to explanation
  await revealBtn.click();
  await wait(page, 850);
  check('practice: flip reveals explanation', await page.getByText('Explanation', { exact: false }).first().isVisible());
  const heights = await faceHeights(page);
  check(
    'flip: back face height matches front',
    heights.length === 2 && Math.abs(heights[0] - heights[1]) <= 1,
    heights.map((h) => Math.round(h)).join('/'),
  );
  check('flip: back face covers the whole card', (await topFace(page)) === 'back');
  await shot(page, '06-practice-back');

  // navigation must travel the whole card; faces must never rotate mid-swap
  await installNavProbe(page);
  await page.getByRole('button', { name: /^Next/ }).click();
  await wait(page, 120);
  await page.screenshot({ path: path.join(SHOTS, '24-nav-midswap.png') });
  await wait(page, 880);
  const navProbe = await readNavProbe(page);
  check(
    'navigation: faces keep their rotation during card swap (no flip)',
    navProbe.faceRotated === false && navProbe.samples > 10,
    JSON.stringify(navProbe),
  );
  check(
    'navigation: whole card translates/fades as one object',
    navProbe.cardMoved === true,
    JSON.stringify(navProbe),
  );
  check('navigation: landed on next question front', await page.getByText('126 / 200').first().isVisible().catch(() => false));

  // reveal flip still works on the newly entered card
  await option(page, LETTERS[KEY[125]]).click();
  await wait(page, 400);
  await page.keyboard.press('f');
  await wait(page, 850);
  check('flip: reveal still flips after navigation', (await topFace(page)) === 'back');
  await page.keyboard.press('f');
  await wait(page, 850);
  check('flip: flipping back restores front face', (await topFace(page)) === 'front');

  // navigating MID-FLIP: the leaving card must snap, never animate a rotation
  await page.keyboard.press('f');
  await wait(page, 150);
  await installNavProbe(page);
  await page.getByRole('button', { name: /^Next/ }).click();
  await wait(page, 150);
  await page.screenshot({ path: path.join(SHOTS, '25-nav-midflip.png') });
  await wait(page, 850);
  const midProbe = await readNavProbe(page);
  check(
    'navigation: mid-flip exit snaps without rotating',
    midProbe.faceRotated === false && midProbe.samples > 10,
    JSON.stringify(midProbe),
  );
  check('navigation: mid-flip swap lands on next front', await page.getByText('127 / 200').first().isVisible().catch(() => false));

  await exitAndDiscard(page);
  check('discard: nav disabled again', (await page.locator('header nav').first().locator('[aria-disabled="true"]').count()) === 2);

  // start the paper from its card
  await page.locator('article').first().getByRole('button', { name: /Start/ }).click();
  await wait(page, 800);
  check('practice: routed', page.url().includes('/practice'), page.url());
  const qFront = await frontText(page);
  check('practice: question shown', !!qFront && qFront.length > 5, qFront);
  check('practice: 4 options', (await page.locator('button[aria-label^="A."], button[aria-label^="B."], button[aria-label^="C."], button[aria-label^="D."]').count()) === 4);
  check('practice: full-deck progress bar (no 200 segments)', (await page.getByRole('progressbar').count()) === 1);
  await shot(page, '03-practice-front');

  // filter drawer
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 600);
  const drawer = page.getByRole('dialog', { name: 'Subjects' });
  check('filter: drawer opens', await drawer.isVisible());
  const subjectRows = await drawer.locator('li').count();
  check('filter: lists all 17 subjects', subjectRows === 17, String(subjectRows));
  const unavailable = await drawer.locator('button[disabled]').count();
  check('filter: 5 subjects absent from this paper are disabled', unavailable === 5, String(unavailable));
  const hues = await drawer
    .locator('li button > span:first-child svg')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
  check(
    'filter: every subject hue resolves',
    hues.length === 17 && hues.every((c) => c && c !== 'rgba(0, 0, 0, 0)') && new Set(hues).size === 17,
    `${hues.length} hues / ${new Set(hues).size} distinct`,
  );
  check(
    'filter: real per-subject counts (math 21 Q)',
    await drawer.getByRole('button', { name: /Mathematical Reasoning/ }).getByText(`${MATH_COUNT} Q`).isVisible(),
  );
  await shot(page, '04-filter-drawer');
  await page.getByRole('button', { name: 'Apply' }).click();
  await wait(page, 600);

  // live answers: Q1 wrong, Q2+Q3 correct
  await option(page, LETTERS[(KEY[0] + 1) % 4]).click();
  await wait(page, 350);
  for (let i = 1; i <= 2; i++) {
    await page.getByRole('button', { name: /^Next/ }).click();
    await wait(page, 420);
    await option(page, LETTERS[KEY[i]]).click();
    await wait(page, 300);
  }
  check('practice: 3 / 200 answered', await page.getByText('3 / 200 answered').isVisible().catch(() => false));

  // exit keeps progress -> resume card
  await page.getByRole('button', { name: 'Exit' }).click();
  await wait(page, 500);
  check('quit: confirm dialog appears', await page.getByRole('alertdialog').isVisible());
  await shot(page, '11-quit-dialog');
  await page.getByRole('button', { name: 'Leave' }).click();
  await wait(page, 800);
  check('quit: returns home with resume', page.url().endsWith('/') && (await page.getByText('Resume session').isVisible()));
  await shot(page, '12-home-resume');

  // finished-run surfaces via a seeded complete session
  await seedComplete(page);
  const gradeH1 = await page.locator('h1').first().textContent();
  check('completion: results screen', !!gradeH1 && gradeH1.length > 2, gradeH1);
  check('completion: score ring present', (await page.locator('svg circle').count()) >= 2);
  check('completion: fireworks active (high accuracy)', (await page.locator('[data-slot="fireworks-background"] canvas').count()) >= 1);
  check('completion: negative marking note', await page.getByText('Negative marking applied', { exact: false }).isVisible());
  check('completion: ungraded note for keyless questions', await page.getByText('4 questions had no official key', { exact: false }).isVisible());
  check('completion: score 158 out of 196', await page.getByText('158').first().isVisible() && page.getByText('out of 196').first().isVisible().catch(() => false));
  check('nav: review pill enabled after completion', await page.locator('header nav a[href="/review"]').first().isVisible());
  await shot(page, '07-completion');

  // review of the full run
  await page.getByRole('button', { name: /Review answers/ }).click();
  await wait(page, 1200);
  check('review: routed', page.url().includes('/review'), page.url());
  const reviewCards = await page.locator('article').count();
  check('review: 200 cards', reviewCards === TOTAL, String(reviewCards));
  const railNodes = await page.locator('article span.border-2').count();
  check('review: timeline has 200 icon nodes', railNodes === TOTAL, String(railNodes));
  check('review: keyless badges present', (await page.getByText('No official key', { exact: true }).count()) >= 4);
  await shot(page, '08-review');
  await page.getByRole('button', { name: /Incorrect/ }).click();
  await wait(page, 700);
  check('review: incorrect filter shows 20', (await page.locator('article').count()) === 20, String(await page.locator('article').count()));
  await shot(page, '09-review-incorrect');
  await page.getByRole('button', { name: /Skipped/ }).click();
  await wait(page, 700);
  check('review: skipped filter shows 8', (await page.locator('article').count()) === 8);
  await page.getByRole('button', { name: 'Back to results' }).click();
  await wait(page, 700);

  // narrow to Mathematical Reasoning on a restarted session
  await page.getByRole('button', { name: /Practice again/ }).click();
  await wait(page, 800);
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 600);
  await page.getByRole('button', { name: 'Clear' }).click();
  await wait(page, 200);
  await page.getByRole('button', { name: /Mathematical Reasoning/ }).click();
  await wait(page, 200);
  await page.getByRole('button', { name: 'Apply' }).click();
  await wait(page, 700);
  check('filter: narrowing reduces deck to 21', await page.getByText(`1 / ${MATH_COUNT}`).first().isVisible().catch(() => false));
  check('filter: segmented tracker returns for small deck', (await page.locator('[aria-current="step"]').count()) === 1);
  await shot(page, '10-filtered-practice');
  const firstMath = QS.findIndex((q) => q.subject === 'MATHEMATICAL-REASONING');
  await option(page, LETTERS[KEY[firstMath]]).click();
  await wait(page, 400);

  // search widens the filtered scope and keeps the answer
  const widenCount = await searchJump(page, Q_SEARCH.query);
  check('search: same-paper jump works', widenCount === 1 && /GHz/.test((await frontText(page)) || ''), String(widenCount));
  check('search: scope widened to full deck', await page.getByText('125 / 200').first().isVisible().catch(() => false));
  check('search: previous answer preserved', await page.getByText('1 / 200 answered').isVisible().catch(() => false));
  await shot(page, '12b-search-widen');
  await exitAndDiscard(page);

  // keyless question: neutral chosen state + info back face
  await searchJump(page, Q_NOKEY.query);
  check('nokey: jumped to Q21', await page.getByText('21 / 200').first().isVisible().catch(() => false));
  await option(page, 'A').click();
  await wait(page, 450);
  const chosenClass = await option(page, 'A').getAttribute('class');
  check('nokey: chosen option uses neutral brand state', /border-brand-500/.test(chosenClass || '') && !/flag-red|border-success/.test(chosenClass || ''), chosenClass);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  check('nokey: back face shows no-official-key notice', await page.getByText('The source paper lists no single correct option', { exact: false }).first().isVisible());
  const nkHeights = await faceHeights(page);
  check('nokey: flip faces share one height', nkHeights.length === 2 && Math.abs(nkHeights[0] - nkHeights[1]) <= 1, nkHeights.map((h) => Math.round(h)).join('/'));
  await shot(page, '19-practice-nokey');
  await exitAndDiscard(page);

  // MathML renders natively on a math question
  await searchJump(page, Q_MATH.query, { first: true });
  const mathInfo = await page.evaluate(() => {
    const face = document.querySelector('[data-face="front"]');
    const maths = [...face.querySelectorAll('math')];
    return {
      count: maths.length,
      heights: maths.slice(0, 4).map((m) => Math.round(m.getBoundingClientRect().height)),
    };
  });
  check('math: MathML present in prompt/options', mathInfo.count >= 3, JSON.stringify(mathInfo));
  check('math: MathML actually renders (non-zero boxes)', mathInfo.heights.every((h) => h > 8), JSON.stringify(mathInfo.heights));
  await shot(page, '20-practice-math');
  await exitAndDiscard(page);

  // explanation table survives conversion
  await searchJump(page, Q_TABLE.query);
  await option(page, LETTERS[KEY[Q_TABLE.number - 1]]).click();
  await wait(page, 400);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  const tableRows = await page.locator('[data-face="back"] table tr').count();
  check('table: explanation table rendered', tableRows >= 3, `rows=${tableRows}`);
  await shot(page, '21-practice-table');
  await exitAndDiscard(page);

  // embedded base64 image survives conversion
  await searchJump(page, Q_IMG.query);
  await option(page, LETTERS[KEY[Q_IMG.number - 1]]).click();
  await wait(page, 400);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 1200);
  const imgOk = await page
    .locator('[data-face="back"] img')
    .first()
    .evaluate((el) => el.complete && el.naturalWidth > 0)
    .catch(() => false);
  check('image: embedded explanation image loads', imgOk === true);
  await shot(page, '22-practice-image');
  await exitAndDiscard(page);

  /* ------------------------- 49th BCS paper ------------------------- */
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 800);

  // start the 49th paper from its card (second article)
  await page.locator('article').nth(1).getByRole('button', { name: /Start/ }).click();
  await wait(page, 800);
  check('q49: routed to practice', page.url().includes('/practice'), page.url());
  check('q49: full deck is 100 cards', await page.getByText('1 / 100').first().isVisible().catch(() => false));
  const q49Front = await frontText(page);
  check('q49: Q1 prompt shown verbatim', /নর্থ আটলান্টিক/.test(q49Front || ''), q49Front);
  check('q49: 4 options', (await page.locator('button[aria-label^="A."], button[aria-label^="B."], button[aria-label^="C."], button[aria-label^="D."]').count()) === 4);
  await shot(page, '26-q49-practice-front');

  // answer Q1 correctly (key index 2 -> C): lock + green state
  await option(page, LETTERS[KEY49[0]]).click();
  await wait(page, 450);
  check('q49: answer locks with reveal button', await page.getByRole('button', { name: 'Reveal explanation' }).isVisible());
  const q49CorrectClass = await option(page, LETTERS[KEY49[0]]).getAttribute('class');
  check('q49: correct option marked green', /border-success/.test(q49CorrectClass || ''), q49CorrectClass);

  // filter drawer reflects the 49th paper's 7 subjects (10 of 17 absent)
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 600);
  const drawer49 = page.getByRole('dialog', { name: 'Subjects' });
  check('q49: filter lists all 17 subjects', (await drawer49.locator('li').count()) === 17);
  const unavailable49 = await drawer49.locator('button[disabled]').count();
  check('q49: 10 subjects absent from this paper are disabled', unavailable49 === 17 - SUBJ49, String(unavailable49));
  check('q49: real per-subject math count (20 Q)', await drawer49.getByRole('button', { name: /Mathematical Reasoning/ }).getByText(`${MATH49} Q`).isVisible());
  await shot(page, '27-q49-filter-drawer');
  // narrow to Mathematical Reasoning -> first math card is Q3 with MathML options
  await page.getByRole('button', { name: 'Clear' }).click();
  await wait(page, 200);
  await page.getByRole('button', { name: /Mathematical Reasoning/ }).click();
  await wait(page, 200);
  await page.getByRole('button', { name: 'Apply' }).click();
  await wait(page, 700);
  check('q49: narrowing reduces deck to 20', await page.getByText(`1 / ${MATH49}`).first().isVisible().catch(() => false));
  const math49 = await page.evaluate(() => {
    const face = document.querySelector('[data-face="front"]');
    const maths = [...face.querySelectorAll('math')];
    return { count: maths.length, heights: maths.slice(0, 4).map((m) => Math.round(m.getBoundingClientRect().height)) };
  });
  check('q49: MathML renders natively in options', math49.count >= 4 && math49.heights.every((h) => h > 8), JSON.stringify(math49));
  await shot(page, '28-q49-math');
  await exitAndDiscard(page);

  // keyless question on the 49th paper: neutral chosen state + info notice
  await searchJump(page, Q49_NOKEY.query);
  check('q49: keyless jump to Q48', await page.getByText('48 / 100').first().isVisible().catch(() => false));
  await option(page, 'A').click();
  await wait(page, 450);
  const nk49Class = await option(page, 'A').getAttribute('class');
  check('q49: keyless chosen option uses neutral brand state', /border-brand-500/.test(nk49Class || '') && !/flag-red|border-success/.test(nk49Class || ''), nk49Class);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  check('q49: keyless back face shows no-official-key notice', await page.getByText('The source paper lists no single correct option', { exact: false }).first().isVisible());
  await shot(page, '29-q49-nokey');
  await exitAndDiscard(page);

  // embedded image on the 49th paper survives conversion
  await searchJump(page, Q49_IMG.query);
  check('q49: image jump to Q61', await page.getByText('61 / 100').first().isVisible().catch(() => false));
  await option(page, LETTERS[KEY49[Q49_IMG.number - 1]]).click();
  await wait(page, 400);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 1200);
  const img49Ok = await page.locator('[data-face="back"] img').first().evaluate((el) => el.complete && el.naturalWidth > 0).catch(() => false);
  check('q49: embedded explanation image loads', img49Ok === true);
  await shot(page, '30-q49-image');

  // cross-paper search: from the 49th session, a 50th-only query switches papers
  const crossCount = await searchJump(page, Q_SEARCH.query);
  check(
    'q49: cross-paper search switches to 50th paper',
    crossCount === 1 && /GHz/.test((await frontText(page)) || '') && (await page.getByText('125 / 200').first().isVisible().catch(() => false)),
    String(crossCount),
  );
  await shot(page, '31-q49-cross-paper-search');
  await exitAndDiscard(page);

  // seeded finished 49th run: 10 wrong, 4 skipped, 3 keyless -> 78 / 97
  await seedComplete(page, { questions: QS49, ids: IDS49, total: TOTAL49, paperId: 'bcs-49' });
  check('q49: completion score ring present', (await page.locator('svg circle').count()) >= 2);
  check('q49: fireworks active (high accuracy)', (await page.locator('[data-slot="fireworks-background"] canvas').count()) >= 1);
  check('q49: ungraded note for 3 keyless questions', await page.getByText('3 questions had no official key', { exact: false }).isVisible());
  check('q49: score 78 out of 97', (await page.getByText('78').first().isVisible()) && (await page.getByText('out of 97').first().isVisible().catch(() => false)));
  await shot(page, '32-q49-completion');
  await page.getByRole('button', { name: /Review answers/ }).click();
  await wait(page, 1200);
  check('q49: review shows 100 cards', (await page.locator('article').count()) === TOTAL49, String(await page.locator('article').count()));
  check('q49: review keyless badges present', (await page.getByText('No official key', { exact: true }).count()) >= 3);
  await page.getByRole('button', { name: /Incorrect/ }).click();
  await wait(page, 700);
  check('q49: review incorrect filter shows 10', (await page.locator('article').count()) === 10, String(await page.locator('article').count()));
  await page.getByRole('button', { name: /Skipped/ }).click();
  await wait(page, 700);
  check('q49: review skipped filter shows 4', (await page.locator('article').count()) === 4);
  await shot(page, '33-q49-review');
  await page.getByRole('button', { name: 'Back to results' }).click();
  await wait(page, 600);

  /* ------------------------- 47th BCS paper ------------------------- */
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 800);
  await page.locator('article').nth(2).getByRole('button', { name: /Start/ }).click();
  await wait(page, 800);
  check('q47: routed to practice', page.url().includes('/practice'), page.url());
  check('q47: full deck is 200 cards', await page.getByText('1 / 200').first().isVisible().catch(() => false));
  const q47first = await frontText(page).catch(() => null);
  check('q47: Q1 bangla literature prompt renders', !!q47first && /গুরু পুছিঅ/.test(q47first), q47first || '(no question)');
  await shot(page, '36-q47-practice-front');
  await option(page, LETTERS[KEY47[0]]).click();
  await wait(page, 400);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  check('q47: keyed back face shows worked explanation', await page.getByText('প্রকাশ করেন', { exact: false }).first().isVisible());
  check(
    'q47: no fallback note when explanation exists',
    !(await page.getByText('No worked explanation is bundled', { exact: false }).isVisible().catch(() => false)),
  );
  await page.getByRole('button', { name: /Back to question/ }).click();
  await wait(page, 600);

  // MathML section (Q161-175) renders natively
  const mathCount47 = await searchJump(page, Q47_MATH.query);
  check('q47: math query is a single match', mathCount47 === 1, String(mathCount47));
  check('q47: jumped to Q161', await page.getByText('161 / 200').first().isVisible().catch(() => false));
  const math47front = await page.evaluate(() => {
    const face = document.querySelector('[data-face="front"]');
    const maths = [...face.querySelectorAll('math')];
    return { count: maths.length, heights: maths.slice(0, 4).map((m) => Math.round(m.getBoundingClientRect().height)) };
  });
  check('q47: MathML renders on Q161', math47front.count >= 3 && math47front.heights.every((h) => h > 8), JSON.stringify(math47front));
  await shot(page, '37-q47-math');

  // Q162's source explanation was a figure only -> graceful empty-explanation note
  await searchJump(page, Q47_EMPTY.query);
  check('q47: jumped to Q162', await page.getByText('162 / 200').first().isVisible().catch(() => false));
  await option(page, LETTERS[KEY47[Q47_EMPTY.number - 1]]).click();
  await wait(page, 400);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  check('q47: empty explanation shows fallback note', await page.getByText('No worked explanation is bundled', { exact: false }).first().isVisible());
  check('q47: correct answer still shown on back', await page.getByText('Correct answer', { exact: false }).first().isVisible());
  await shot(page, '38-q47-empty-explanation');
  await page.getByRole('button', { name: /Back to question/ }).click();
  await wait(page, 600);

  // keyless question (source data-answer="Blank") stays ungraded
  await searchJump(page, Q47_NOKEY.query);
  check('q47: jumped to keyless Q110', await page.getByText('110 / 200').first().isVisible().catch(() => false));
  await option(page, 'A').click();
  await wait(page, 450);
  const chosen47 = await option(page, 'A').getAttribute('class');
  check('q47: keyless chosen option uses neutral brand state', /border-brand-500/.test(chosen47 || '') && !/flag-red|border-success/.test(chosen47 || ''), chosen47);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  check('q47: keyless back face shows no-official-key notice', await page.getByText('The source paper lists no single correct option', { exact: false }).first().isVisible());
  await shot(page, '39-q47-nokey');
  await page.getByRole('button', { name: /Back to question/ }).click();
  await wait(page, 600);

  // filter: 12 of 17 subjects present (5 disabled)
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 600);
  const drawer47 = page.getByRole('dialog', { name: 'Subjects' });
  check('q47: filter lists all 17 subjects', (await drawer47.locator('li').count()) === 17);
  check('q47: 5 subjects absent are disabled', (await drawer47.locator('button[disabled]').count()) === 17 - SUBJ47, String(await drawer47.locator('button[disabled]').count()));
  check('q47: math count is 15 Q', await drawer47.getByRole('button', { name: /Mathematical Reasoning/ }).getByText(`${MATH47} Q`).isVisible());
  check('q47: bangla literature count is 19 Q', await drawer47.getByRole('button', { name: /Bangla Literature/ }).getByText('19 Q').isVisible());
  await shot(page, '40-q47-filter');
  await page.getByRole('button', { name: 'Apply' }).click();
  await wait(page, 600);
  await exitAndDiscard(page);

  // seeded finished 47th run: 20 wrong, 8 skipped, 3 keyless -> 159 / 197
  await seedComplete(page, { questions: QS47, ids: IDS47, total: TOTAL47, paperId: 'bcs-47' });
  check('q47: completion score ring present', (await page.locator('svg circle').count()) >= 2);
  check('q47: fireworks active (high accuracy)', (await page.locator('[data-slot="fireworks-background"] canvas').count()) >= 1);
  check('q47: ungraded note for 3 keyless questions', await page.getByText('3 questions had no official key', { exact: false }).isVisible());
  check('q47: score 159 out of 197', (await page.getByText('159').first().isVisible()) && (await page.getByText('out of 197').first().isVisible().catch(() => false)));
  await shot(page, '41-q47-completion');
  await page.getByRole('button', { name: /Review answers/ }).click();
  await wait(page, 1500);
  check('q47: review shows 200 cards', (await page.locator('article').count()) === TOTAL47, String(await page.locator('article').count()));
  check('q47: review keyless badges present', (await page.getByText('No official key', { exact: true }).count()) >= 3);
  check('q47: review shows 8 empty-explanation fallbacks', (await page.getByText('No worked explanation is bundled', { exact: false }).count()) === 8, String(await page.getByText('No worked explanation is bundled', { exact: false }).count()));
  await page.getByRole('button', { name: /Incorrect/ }).click();
  await wait(page, 900);
  check('q47: review incorrect filter shows 20', (await page.locator('article').count()) === 20, String(await page.locator('article').count()));
  await page.getByRole('button', { name: /Skipped/ }).click();
  await wait(page, 900);
  check('q47: review skipped filter shows 8', (await page.locator('article').count()) === 8, String(await page.locator('article').count()));
  await shot(page, '42-q47-review');
  await page.getByRole('button', { name: 'Back to results' }).click();
  await wait(page, 600);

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
  const q = await frontText(page).catch(() => null);
  check('mobile: practice renders', !!q, q || '(no question)');
  await shot(page, '14-practice-mobile');

  // answer + flip on mobile
  await option(page, LETTERS[KEY[0]]).click();
  await wait(page, 400);
  await page.getByRole('button', { name: 'Reveal explanation' }).click();
  await wait(page, 850);
  const mHeights = await faceHeights(page);
  check(
    'mobile: flip faces share one height',
    mHeights.length === 2 && Math.abs(mHeights[0] - mHeights[1]) <= 1,
    mHeights.map((h) => Math.round(h)).join('/'),
  );
  check('mobile: back face covers the whole card', (await topFace(page)) === 'back');
  await shot(page, '15-practice-mobile-back');
  await page.keyboard.press('f');
  await wait(page, 700);

  // mobile filter drawer (bottom sheet)
  await page.getByRole('button', { name: 'Subjects' }).click();
  await wait(page, 650);
  await shot(page, '16-filter-mobile');
  check('mobile: filter bottom sheet opens', await page.getByRole('dialog', { name: 'Subjects' }).isVisible());
  await page.getByRole('button', { name: 'Close' }).click();
  await wait(page, 400);

  // mobile search: tap -> type -> choose
  await page.getByRole('combobox', { name: 'Search questions' }).click();
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill(Q_SEARCH.query);
  await wait(page, 350);
  const mOpts = await page.getByRole('option').count();
  check('mobile: search returns results', mOpts === 1, `options=${mOpts}`);
  await shot(page, '17-search-mobile');
  await page.getByRole('option').first().click();
  await wait(page, 900);
  const mJump = await frontText(page).catch(() => null);
  check('mobile: search jumps to question', /GHz/.test(mJump || ''), mJump);
  const mOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check('mobile: no overflow after search jump', mOverflow <= 1, `overflow=${mOverflow}px`);

  // longest subject label (Geography…) must stay inside the card header
  await page.getByRole('combobox', { name: 'Search questions' }).click();
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill(Q_GEO.query);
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

  // math + bangla content on a narrow viewport
  await page.getByRole('combobox', { name: 'Search questions' }).click();
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill(Q_MATH.query);
  await wait(page, 350);
  await page.getByRole('option').first().click();
  await wait(page, 900);
  const mathOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check('mobile: no overflow on MathML question', mathOverflow <= 1, `overflow=${mathOverflow}px`);
  check('mobile: MathML visible', (await page.locator('[data-face="front"] math').count()) >= 3);
  await shot(page, '23-practice-mobile-math');

  // 49th paper card + practice on a narrow viewport
  await exitAndDiscard(page);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 800);
  check('mobile: three paper cards present', (await page.locator('article').count()) === 3);
  const cardsOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: no overflow with three paper cards', cardsOverflow <= 1, `overflow=${cardsOverflow}px`);
  await shot(page, '34-q49-home-mobile');
  await page.locator('article').nth(1).getByRole('button', { name: /Start/ }).click();
  await wait(page, 800);
  const q49m = await frontText(page).catch(() => null);
  check('mobile: 49th paper practice renders', !!q49m && /নর্থ আটলান্টিক/.test(q49m), q49m || '(no question)');
  check('mobile: 49th deck is 100 cards', await page.getByText('1 / 100').first().isVisible().catch(() => false));
  const q49mOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: no overflow on 49th paper', q49mOverflow <= 1, `overflow=${q49mOverflow}px`);
  await shot(page, '35-q49-practice-mobile');

  // 47th paper (full 200-card deck) on a narrow viewport
  await exitAndDiscard(page);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(page, 800);
  await page.locator('article').nth(2).getByRole('button', { name: /Start/ }).click();
  await wait(page, 800);
  check('mobile: 47th deck is 200 cards', await page.getByText('1 / 200').first().isVisible().catch(() => false));
  const q47m = await frontText(page).catch(() => null);
  check('mobile: 47th Q1 renders', !!q47m && /গুরু পুছিঅ/.test(q47m), q47m || '(no question)');
  const q47mOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: no overflow on 47th paper', q47mOverflow <= 1, `overflow=${q47mOverflow}px`);
  await shot(page, '43-q47-practice-mobile');
  await page.getByRole('combobox', { name: 'Search questions' }).click();
  await wait(page, 300);
  await page.getByRole('combobox', { name: 'Search questions' }).fill(Q47_MATH.query);
  await wait(page, 350);
  await page.getByRole('option').first().click();
  await wait(page, 900);
  check('mobile: 47th MathML visible', (await page.locator('[data-face="front"] math').count()) >= 3);
  const q47mMathOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: no overflow on 47th math question', q47mMathOverflow <= 1, `overflow=${q47mMathOverflow}px`);
  await shot(page, '44-q47-math-mobile');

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