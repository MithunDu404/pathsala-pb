const TEX_WORDS: [RegExp, string][] = [
  [/\\times/g, ' গুণ '],
  [/\\div/g, ' ভাগ '],
  [/\\approx/g, ' প্রায় '],
  [/\\cdot/g, ' গুণ '],
  [/\\cancel\{([^{}]*)\}/g, '$1'],
  [/\^\{?\\circ\}?/g, ' ডিগ্রি '],
  [/\\angle\s*/g, ' কোণ '],
  [/\\therefore/g, ' অতএব '],
  [/\\neq?(?![a-z])/g, ' সমান নয় '],
  [/\^\{?2\}?/g, ' এর বর্গ '],
  [/\^\{?3\}?/g, ' এর ঘন '],
  [/\^\{?(\d+)\}?/g, ' এর ঘাত $1 '],
  [/=/g, ' সমান '],
  [/\+/g, ' যোগ '],
  [/(?<=[\w)}\s])\s*[-−]\s*(?=[\w({\\])/g, ' বিয়োগ '],
];

export function texToSpeech(tex: string): string {
  let s = tex;
  for (let i = 0; i < 4 && /\\frac/.test(s); i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 ভাগ $2 ');
  }
  s = s.replace(/\\text\{([^{}]*)\}/g, ' $1 ').replace(/\\mathrm\{([^{}]*)\}/g, ' $1 ');
  for (const [re, word] of TEX_WORDS) s = s.replace(re, word);
  return s
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}^_\\]/g, ' ')
    .replace(/\//g, ' প্রতি ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toSpeakable(text: string): string {
  return text
    .replace(/\$\$([^$]+)\$\$/g, (_, tex: string) => ` ${texToSpeech(tex)} `)
    .replace(/\$([^$\n]+)\$/g, (_, tex: string) => ` ${texToSpeech(tex)} `)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[\[([a-z0-9-]+)\]\]/g, '$1')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\p{Extended_Pictographic}️?/gu, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

const MAX_PIECE = 400;

export function splitSentences(text: string): string[] {
  const pieces = text
    .split(/(?<=[।?!])\s+|(?<=[.])\s+(?=[A-Z])|\n+/u)
    .map((p) => p.trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p));
  const out: string[] = [];
  for (const piece of pieces) {
    if (piece.length <= MAX_PIECE) {
      out.push(piece);
      continue;
    }
    let rest = piece;
    while (rest.length > MAX_PIECE) {
      const cut = rest.lastIndexOf(' ', MAX_PIECE);
      const at = cut > 40 ? cut : MAX_PIECE;
      out.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

/**
 * For the English subject: Bengali runs are read in the Bengali voice and English words or sentences (in Latin
 * letters) in the English voice. Short Latin bits inside Bengali (a bracketed term) stay with the Bengali voice.
 */
export function mixedPieces(text: string): { text: string; lang: 'bn-IN' | 'en-IN' }[] {
  const out: { text: string; lang: 'bn-IN' | 'en-IN' }[] = [];
  for (const sentence of splitSentences(toSpeakable(text))) {
    const runs = sentence.match(/[A-Za-z][A-Za-z0-9'’",.!?;:\- ]*[A-Za-z0-9.!?'’"]|[^A-Za-z]+/g) ?? [sentence];
    for (const raw of runs) {
      const run = raw.trim();
      if (!/[\p{L}\p{N}]/u.test(run)) continue;
      const lang = /[A-Za-z]/.test(run) && run.split(/\s+/).length >= 2 ? 'en-IN' : 'bn-IN';
      const last = out[out.length - 1];
      if (last && last.lang === lang) last.text = `${last.text} ${run}`;
      else out.push({ text: run, lang });
    }
  }
  return out;
}

const FIRST_CUT_AT = 30;

/**
 * Cuts a reply that is still streaming in into pieces the voice can start on: whole sentences, and for the very
 * first piece already a clause ending in a comma, so the student hears the start while the rest is written.
 * Never cuts inside $...$ maths. Feed it the full text so far; it returns only the new finished pieces.
 */
export class PieceCutter {
  private used = 0;
  private first = true;

  next(soFar: string, final = false): string[] {
    const rest = soFar.slice(this.used);
    let cut = -1;
    let dollars = 0;
    for (let i = 0; i < rest.length; i++) {
      const ch = rest[i];
      if (ch === '$') dollars++;
      if (dollars % 2) continue;
      const after = rest[i + 1];
      const sentenceEnd = ch === '\n' ||((ch === '।' || ch === '?' || ch === '!') && after !== undefined) || (ch === '.' && after === ' ');
      const clauseEnd = this.first && cut < 0 && i >= FIRST_CUT_AT && (ch === ',' || ch === ';') && after === ' ';
      if (sentenceEnd || clauseEnd) {
        cut = i + 1;
        if (clauseEnd) break;
      }
    }
    if (final) cut = rest.length;
    if (cut <= 0) return [];
    this.used += cut;
    this.first = false;
    const piece = rest.slice(0, cut).trim();
    return /[\p{L}\p{N}]/u.test(piece) ? [piece] : [];
  }
}
