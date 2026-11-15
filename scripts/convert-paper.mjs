/**
 * Converts an exported BCS question-paper HTML fragment into a typed paper
 * module (src/data/papers/Q<ordinal>.ts).
 *
 * Usage: node scripts/convert-paper.mjs <paper.html> <meta.json> <out.ts>
 *
 * The HTML is parsed in headless Chromium so we get a real DOM parser and
 * serializer. MathJax v2 artifacts (preview spans, SVG frames, tex scripts)
 * are collapsed into the native MathML they carry; everything else is
 * whitelist-sanitized. Question content stays in its original language.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const EXE =
  process.env.CHROME_PATH ??
  'C:/Users/Robo/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';

const [inputPath, metaPath, outPath] = process.argv.slice(2);
if (!inputPath || !metaPath || !outPath) {
  console.error('usage: node scripts/convert-paper.mjs <paper.html> <meta.json> <out.ts>');
  process.exit(1);
}

const html = fs.readFileSync(inputPath, 'utf8');
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
const subjectsSrc = fs.readFileSync(
  path.resolve(import.meta.dirname, '../src/data/subjects.ts'),
  'utf8',
);
const validSubjects = new Set(
  [...subjectsSrc.matchAll(/id: '([^']+)'/g)].map((m) => m[1]),
);

const browser = await chromium.launch({ executablePath: EXE, headless: true });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });

const questions = await page.evaluate(
  ({ overrides, valid }) => {
    const ALLOWED = new Set([
      'p', 'div', 'span', 'strong', 'b', 'em', 'i', 'u', 'sup', 'sub', 'br',
      'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
      'caption', 'blockquote', 'img',
      'math', 'mrow', 'mn', 'mi', 'mo', 'mfrac', 'msqrt', 'mroot', 'msub',
      'msup', 'msubsup', 'mtext', 'mspace', 'munder', 'mover', 'munderover',
      'mtable', 'mtr', 'mtd', 'mpadded', 'mstyle',
    ]);
    const DROP = new Set([
      'script', 'style', 'svg', 'iframe', 'object', 'embed', 'link', 'meta',
      'noscript', 'form', 'input', 'button', 'select', 'option', 'textarea',
      'annotation', 'annotation-xml', 'semantics',
    ]);

    const sanitize = (root) => {
      // MathJax v2: keep the assistive MathML, remember the TeX for search text.
      root.querySelectorAll('span.MathJax_SVG').forEach((span) => {
        const math = span.querySelector('math');
        const next = span.nextElementSibling;
        const tex =
          next && next.tagName === 'SCRIPT' ? next.textContent.trim() : '';
        if (math) {
          if (tex) math.setAttribute('data-tex', tex);
          span.replaceWith(math);
        } else {
          span.remove();
        }
      });
      root.querySelectorAll('span.MathJax_Preview').forEach((el) => el.remove());

      const walk = (node) => {
        for (const child of [...node.childNodes]) {
          if (child.nodeType === 3) {
            child.nodeValue = child.nodeValue.replace(/ /g, ' ');
            continue;
          }
          if (child.nodeType !== 1) {
            child.remove();
            continue;
          }
          const tag = child.tagName.toLowerCase();
          if (DROP.has(tag)) {
            child.remove();
            continue;
          }
          if (!ALLOWED.has(tag)) {
            walk(child);
            child.replaceWith(...child.childNodes);
            continue;
          }
          for (const attr of [...child.attributes]) {
            const n = attr.name.toLowerCase();
            const keep =
              (tag === 'img' && (n === 'src' || n === 'alt')) ||
              (tag === 'math' && (n === 'display' || n === 'data-tex')) ||
              (tag === 'mi' && n === 'mathvariant') ||
              (tag === 'mspace' && n === 'width') ||
              ((tag === 'td' || tag === 'th') &&
                (n === 'colspan' || n === 'rowspan'));
            if (!keep) child.removeAttribute(attr.name);
          }
          if (tag === 'img') {
            const src = child.getAttribute('src') ?? '';
            if (!/^data:image\/(png|jpe?g|gif|webp);base64,/.test(src)) {
              child.remove();
            } else {
              child.setAttribute('alt', '');
              child.setAttribute('loading', 'lazy');
            }
            continue;
          }
          walk(child);
        }
      };
      walk(root);
      root.querySelectorAll('p, div').forEach((el) => {
        if (!el.textContent.trim() && !el.querySelector('img, math, table, br'))
          el.remove();
      });
      return root;
    };

    const toText = (root) => {
      const clone = root.cloneNode(true);
      clone.querySelectorAll('math').forEach((m) => {
        const tex = m.getAttribute('data-tex') || m.textContent;
        m.replaceWith(document.createTextNode(` ${tex} `));
      });
      clone.querySelectorAll('br').forEach((b) =>
        b.replaceWith(document.createTextNode(' ')),
      );
      clone
        .querySelectorAll('p, div, li, tr, td, th, caption, blockquote')
        .forEach((el) => el.append(document.createTextNode(' ')));
      return clone.textContent.replace(/\s+/g, ' ').trim();
    };

    const clean = (node) => {
      if (!node) return { html: '', text: '' };
      const box = document.createElement('div');
      box.append(node.cloneNode(true));
      sanitize(box);
      const text = toText(box);
      box.querySelectorAll('[data-tex]').forEach((el) =>
        el.removeAttribute('data-tex'),
      );
      return { html: box.innerHTML.trim(), text };
    };

    const validSet = new Set(valid);
    const out = [];
    for (const block of document.querySelectorAll('div.single-question')) {
      const number = Number(
        (block.querySelector('h4')?.textContent ?? '').replace(/\D/g, ''),
      );
      let subject = (block.getAttribute('data-subject') ?? '').trim();
      if (!subject) subject = overrides[String(number)] ?? '';
      if (!validSet.has(subject))
        throw new Error(`Q${number}: unknown subject "${subject}"`);

      const rawAnswer = (block.getAttribute('data-answer') ?? '')
        .replace(/[\s ]/g, '')
        .toLowerCase();
      const answer = rawAnswer.length === 1 ? 'abcd'.indexOf(rawAnswer) : -1;

      const prompt = clean(
        block.querySelector('div.p-2 > div') ?? block.querySelector('div.p-2'),
      );
      const optionNodes = [
        ...block.querySelectorAll('ul.list-unstyled > li label'),
      ].map((label) => label.querySelector('span:not(.options_label)'));
      const options = optionNodes.map((n) => clean(n));
      const explanation = clean(block.querySelector('div.solve-note'));

      if (!prompt.html) throw new Error(`Q${number}: empty prompt`);
      if (options.length !== 4 || options.some((o) => !o.html))
        throw new Error(`Q${number}: expected 4 non-empty options`);

      out.push({
        number,
        subject,
        answer: answer === -1 ? null : answer,
        prompt: prompt.html,
        promptText: prompt.text,
        options: options.map((o) => o.html),
        optionsText: options.map((o) => o.text),
        explanation: explanation.html,
        explanationText: explanation.text,
      });
    }
    return out;
  },
  {
    overrides: meta.subjectOverrides ?? {},
    valid: [...validSubjects],
  },
);

await browser.close();

questions.sort((a, b) => a.number - b.number);
const pad = (n) => String(n).padStart(3, '0');
const name = `Q${meta.ordinal}`;

const body = questions
  .map((q) => {
    const lines = [
      '    {',
      `      id: ${JSON.stringify(`${meta.id.replace('bcs-', 'q')}-${pad(q.number)}`)},`,
      `      number: ${q.number},`,
      `      subject: ${JSON.stringify(q.subject)},`,
      `      answer: ${q.answer === null ? 'null' : q.answer},`,
      `      prompt: ${JSON.stringify(q.prompt)},`,
      `      promptText: ${JSON.stringify(q.promptText)},`,
      `      options: [${q.options.map((o) => JSON.stringify(o)).join(', ')}],`,
      `      optionsText: [${q.optionsText.map((o) => JSON.stringify(o)).join(', ')}],`,
      `      explanation: ${JSON.stringify(q.explanation)},`,
      `      explanationText: ${JSON.stringify(q.explanationText)},`,
      '    },',
    ];
    return lines.join('\n');
  })
  .join('\n');

const ts = `import type { Paper } from '../types';

// ${meta.label.en} Preliminary — converted verbatim from the official paper HTML
// by scripts/convert-paper.mjs. Content language is preserved; only UI chrome
// is translated. MathML, tables and embedded images survive the conversion.
export const ${name}: Paper = {
  id: '${meta.id}',
  ordinal: ${meta.ordinal},
  label: { en: ${JSON.stringify(meta.label.en)}, bn: ${JSON.stringify(meta.label.bn)} },
  questions: [
${body}
  ],
};
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, ts, 'utf8');

const bySubject = {};
for (const q of questions) bySubject[q.subject] = (bySubject[q.subject] ?? 0) + 1;
const noKey = questions.filter((q) => q.answer === null).map((q) => q.number);
const count = (re) => (ts.match(re) ?? []).length;
console.log(
  JSON.stringify(
    {
      file: outPath,
      bytes: ts.length,
      questions: questions.length,
      bySubject,
      noKey,
      math: count(/<math/g),
      images: count(/<img/g),
      tables: count(/<table/g),
      scripts: count(/<script/g),
    },
    null,
    2,
  ),
);