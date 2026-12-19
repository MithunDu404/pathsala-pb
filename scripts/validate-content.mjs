import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';
import { load as loadYaml } from 'js-yaml';
import { ChapterContentSchema } from '../src/schemas/curriculum.ts';
import { SUBJECTS } from '../src/content/catalog.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HAS_BOOK_PAGES = fs.existsSync(path.join(ROOT, 'public', 'book-pages'));
const CONTENT = path.join(ROOT, 'src', 'content');
const EXPLAIN_MAX_WORDS = 70;
const BOOK_EXERCISE = /কষে দেখি|হাতেকলমে|Activity\s*\d|Let['’]s (?:talk|share|do|work together)/i;
const toId = (f) => f.replace(/\.tsx$/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const KNOWN_VISUALS = new Set(fs.readdirSync(path.join(ROOT, 'src', 'components', 'figures')).filter((f) => /^Fig.*\.tsx$/.test(f)).map(toId));

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const words = (s) => s.replace(/\$[^$]*\$/g, ' x ').split(/\s+/).filter(Boolean).length;

function strings(value, at, out = []) {
  if (typeof value === 'string') out.push([at, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${at}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, at ? `${at}.${k}` : k, out);
  return out;
}

const BENGALI = /[ঀ-৿]/;
const INLINE_MAX = 26;
const LINE_MAX = 34;
const UNIT_MAX = 12;

/** Roughly how many characters a formula takes on screen. */
function visible(tex) {
  let s = tex.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\(left|right)\b/g, '').replace(/\\cancel\{([^{}]*)\}/g, '$1');
  for (let i = 0; i < 4; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b));
  return s.replace(/\\[a-zA-Z]+/g, '#').replace(/[\^_{}\s]/g, '').length;
}

/** Formulas must read cleanly on a phone: words outside maths, short formulas inline, one equation per line. */
function checkLayout(at, s, where) {
  if (/(^|\.)(title|titleBn|titleEn|termBn|termEn|meaningBn)$/.test(at)) {
    if (s.includes('$')) fail(where, `${at}: shown as plain text, so no $...$: write 90°, x², ×, ½ directly in "${s.slice(0, 50)}"`);
    return;
  }
  if (/modelAnswerBn|keyPointsBn/.test(at)) return;
  if (at === 'mathLatex' || at.endsWith('.mathLatex')) {
    for (const line of s.split(/\\\\/)) {
      if (/\\q?quad|\\;|\\,\s*\\,/.test(line)) fail(where, `${at}: one equation per line — split "${line.trim()}" with \\\\ instead of \\quad`);
      if (visible(line) > LINE_MAX) fail(where, `${at}: line too long for a phone (${visible(line)} > ${LINE_MAX}): "${line.trim()}" — split it into steps or lines`);
      const outside = line.replace(/\\text\{[^{}]*\}/g, '');
      if (BENGALI.test(outside)) fail(where, `${at}: Bengali outside \\text{} in "${line.trim()}"`);
      for (const m of line.matchAll(/\\text\{([^{}]*)\}/g)) {
        if (BENGALI.test(m[1]) && m[1].trim().length > UNIT_MAX) fail(where, `${at}: words "${m[1].trim()}" inside the formula — keep only a unit there, put the words in labelBn/explanationBn`);
      }
    }
    return;
  }
  for (const para of s.split(/\n\s*\n/)) {
    if (para.includes('$$') && !/^\s*\$\$[^$]+\$\$\s*$/.test(para)) fail(where, `${at}: $$...$$ must be a paragraph of its own (blank line before and after)`);
  }
  for (const m of s.replace(/\$\$[^$]+\$\$/g, '').matchAll(/\$([^$\n]+)\$/g)) {
    if (BENGALI.test(m[1])) fail(where, `${at}: Bengali words inside $${m[1]}$ — keep words outside the maths: "দৈর্ঘ্য $\\times$ প্রস্থ" → "দৈর্ঘ্য × প্রস্থ", "$5\\text{ মিটার}$" → "$5$ মিটার"`);
    else if (visible(m[1]) > INLINE_MAX) fail(where, `${at}: long formula inside a sentence breaks lines unevenly: put $${m[1]}$ on its own line as $$...$$ (blank line before and after)`);
  }
}

function checkStrings(obj, where, terms) {
  for (const [at, s] of strings(obj, '')) {
    checkLayout(at, s, where);
    if (/[\t\f\v\b\r]/.test(s)) fail(where, `${at}: contains a control character (a "\\t" or "\\f" inside a double-quoted YAML string? write \\\\times / \\\\frac there)`);
    if (/\$[^$\n]*\\\\[a-zA-Z][^$\n]*\$/.test(s) || (/\\\\[a-zA-Z]/.test(s) && /mathLatex$/.test(at))) fail(where, `${at}: "\\\\command" in math (in a | block write single backslashes)`);
    for (const m of s.matchAll(/\$([^$\n]+)\$/g)) {
      try {
        katex.renderToString(m[1], { throwOnError: true, strict: 'ignore' });
      } catch (err) {
        fail(where, `${at}: bad KaTeX "${m[1]}": ${err.message}`);
      }
    }
    if (at === 'mathLatex' || at.endsWith('.mathLatex')) {
      try {
        katex.renderToString(s, { throwOnError: true, strict: 'ignore', displayMode: true });
      } catch (err) {
        fail(where, `${at}: bad KaTeX: ${err.message}`);
      }
    }
    for (const m of s.matchAll(/\[\[([a-z0-9-]+)\]\]/g)) if (!terms.has(m[1])) fail(where, `${at}: unknown glossary term [[${m[1]}]]`);
    if (((s.match(/\$/g) ?? []).length - (s.match(/\$\$/g) ?? []).length * 2) % 2 === 1) fail(where, `${at}: unbalanced $ in "${s.slice(0, 60)}…"`);
  }
}

let files = 0;
for (const subject of SUBJECTS) {
  for (const chapter of subject.chapters) {
    const file = path.join(CONTENT, subject.id, chapter.id, 'lessons.yaml');
    if (!fs.existsSync(file)) continue;
    files += 1;
    const rel = path.relative(ROOT, file);
    const parsed = ChapterContentSchema.safeParse(loadYaml(fs.readFileSync(file, 'utf8')));
    if (!parsed.success) {
      parsed.error.issues.forEach((i) => fail(rel, `${i.path.join('.')}: ${i.message}`));
      continue;
    }
    const data = parsed.data;
    if (data.subjectId !== subject.id || data.chapterId !== chapter.id) fail(rel, `says ${data.subjectId}/${data.chapterId}, folder is ${subject.id}/${chapter.id}`);
    const terms = new Set(data.glossary.map((t) => t.id));
    const [chStart, chEnd] = chapter.bookPages;
    data.glossary.forEach((t) => checkStrings(t, `${rel} glossary ${t.id}`, terms));
    data.lessons.forEach((l) => checkStrings({ titleBn: l.titleBn, titleEn: l.titleEn }, `${rel} ${l.id}`, terms));

    data.lessons.forEach((lesson, li) => {
      const where = `${rel} ${lesson.id}`;
      if (lesson.id !== `${subject.lessonPrefix}-${chapter.id}-l${li + 1}`) fail(where, `lesson ${li + 1} must have id ${subject.lessonPrefix}-${chapter.id}-l${li + 1}`);
      const [start, end] = lesson.bookPages;
      if (start < chStart || end > chEnd) fail(where, `bookPages ${start}-${end} fall outside the chapter (${chStart}-${chEnd})`);
      for (let p = start; p <= end && HAS_BOOK_PAGES; p++) {
        const img = path.join(ROOT, 'public', 'book-pages', subject.id, `p${String(p).padStart(3, '0')}.webp`);
        if (!fs.existsSync(img)) fail(where, `missing book page image ${path.relative(ROOT, img)}`);
      }
      for (const q of lesson.assignment.questions) {
        if (BOOK_EXERCISE.test(q.promptBn)) fail(`${where} ${q.id}`, `assignment questions are our own concept questions; the book's exercises ("${q.promptBn.match(BOOK_EXERCISE)[0]}") go in the separate book-questions section later`);
        if (q.bookPage < chStart || q.bookPage > chEnd) fail(`${where} ${q.id}`, `bookPage ${q.bookPage} is outside the chapter's pages ${chStart}-${chEnd} (exercises may sit after the lesson's pages)`);
        checkStrings(q, `${where} ${q.id}`, terms);
      }
      const on = lesson.assignment.questions.map((q) => q.answerOn ?? 'any');
      if (!on.includes('draw')) fail(where, 'assignment needs at least one "draw" question (a labelled drawing on paper)');
      if (on.filter((a) => a !== 'any').length < 2) fail(where, 'assignment needs at least two questions answered on paper ("paper" or "draw")');
      const kinds = lesson.assignment.questions.map((q) => q.kind);
      if (!kinds.includes('core')) fail(where, 'assignment needs at least one "core" question (explain a main idea in his own words)');
      if (!kinds.includes('creative')) fail(where, 'assignment needs at least one "creative" question (his own idea, test or example)');
      const pageIds = new Set(lesson.cards.map((c) => c.id));
      const covered = new Set();
      for (const q of lesson.assignment.questions) {
        for (const id of q.covers) {
          if (!pageIds.has(id)) fail(`${where} ${q.id}`, `covers "${id}", which is not a page of this lesson`);
          covered.add(id);
        }
      }
      const uncovered = lesson.cards.filter((c) => c.kind === 'explain' && !covered.has(c.id)).map((c) => c.id);
      if (uncovered.length) fail(where, `no assignment question tests page(s) ${uncovered.join(', ')}`);
      lesson.cards.forEach((card, ci) => {
        const cw = `${where} card ${ci + 1} (${card.id})`;
        if (card.id !== `${lesson.id}-c${ci + 1}`) fail(cw, `card ${ci + 1} must have id ${lesson.id}-c${ci + 1}`);
        if (card.bookPage !== undefined && (card.bookPage < start || card.bookPage > end)) fail(cw, `bookPage ${card.bookPage} is outside the lesson's pages ${start}-${end}`);
        if (card.visual && !KNOWN_VISUALS.has(card.visual)) fail(cw, `unknown visual "${card.visual}" (have: ${[...KNOWN_VISUALS].join(', ')})`);
        if (card.kind === 'explain') {
          const n = words(card.bodyBn);
          if (n > EXPLAIN_MAX_WORDS) fail(cw, `explain body has ${n} words (max ${EXPLAIN_MAX_WORDS})`);
          for (const field of ['realLifeBn', 'keyIdeaBn']) {
            if (card[field] && words(card[field]) > 30) fail(cw, `${field} has ${words(card[field])} words (max 30)`);
          }
        }
        const statements = card.kind === 'explain' ? [card.title, card.bodyBn, card.realLifeBn, card.keyIdeaBn] : [card.title, ...card.steps.flatMap((st) => [st.labelBn, st.explanationBn])];
        for (const st of statements) if (st && /[?？]/.test(st)) fail(cw, `pages teach, they don't ask: remove the question in "${st.slice(0, 50)}…"`);
        checkStrings(card, cw, terms);
        if (subject.id === 'english' && card.kind === 'explain' && card.bilingual) checkEnglishPage(card, cw);
      });
    });
    if (subject.id === 'english') checkStoryCovered(data, chapter.id, rel);
  }
}

function checkEnglishPage(card, cw) {
  const { lines, vocab } = card.bilingual;
  lines.forEach((l, i) => {
    if (!l.pronBn || !BENGALI.test(l.pronBn)) fail(cw, `line ${i + 1} needs pronBn: how "${l.en.slice(0, 40)}…" sounds, in Bengali letters`);
  });
  const text = lines.map((l) => l.en.replace(/\*\*/g, '')).join(' ').toLowerCase();
  const listed = new Set(vocab.map((v) => v.word.toLowerCase()));
  for (const m of lines.flatMap((l) => [...l.en.matchAll(/\*\*([^*]+)\*\*/g)])) {
    if (!listed.has(m[1].toLowerCase())) fail(cw, `"${m[1]}" is marked as a book word but has no entry in vocab`);
  }
  for (const v of vocab) if (!text.includes(v.word.toLowerCase())) fail(cw, `vocab word "${v.word}" does not appear in this page's lines`);
}

function normEn(s) { return (
  s.replace(/\*\*/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+([,.!?;:])/g, '$1').replace(/"\s+/g, '"').replace(/\s+"/g, '"').replace(/\s+/g, ' ').trim()); }

/** Every story paragraph [P1]… of authoring/eng-<id>/TRANSCRIPT.md must appear verbatim, in order, in the lessons. */
function checkStoryCovered(data, chapterId, rel) {
  const file = path.join(ROOT, 'authoring', `eng-${chapterId}`, 'TRANSCRIPT.md');
  if (!fs.existsSync(file)) return fail(rel, `missing ${path.relative(ROOT, file)} (the book text every English line is checked against)`);
  const paras = new Map();
  for (const m of fs.readFileSync(file, 'utf8').matchAll(/^\[P(\d+)(?: cont\.)?\]\s*(.+)$/gm)) paras.set(m[1], `${paras.get(m[1]) ?? ''} ${m[2]}`);
  const story = normEn([...paras.values()].join(' '));
  let pos = 0;
  for (const l of data.lessons.flatMap((x) => x.cards.flatMap((c) => c.bilingual?.lines ?? []))) {
    const t = normEn(l.en);
    const at = story.indexOf(t, pos);
    if (at < 0) continue;
    if (at > pos + 1) fail(rel, `story text left out or changed: "${story.slice(pos, at).trim().slice(0, 90)}"`);
    pos = at + t.length;
  }
  if (pos < story.length - 1) fail(rel, `story text left out or changed: "${story.slice(pos).trim().slice(0, 90)}"`);
}

if (errors.length) {
  console.error(`Content check failed (${errors.length}):\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`Content OK: ${files} chapter file(s).`);
