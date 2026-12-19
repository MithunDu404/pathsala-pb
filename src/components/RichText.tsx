import katex from 'katex';
import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { glossaryTerm } from '../content/registry';

const INLINE = /(\$[^$\n]+\$|\*\*[^*\n]+\*\*|\[\[[a-z0-9-]+\]\])/g;

const rendered = new Map<string, string>();

function toHtml(tex: string, block: boolean): string {
  const key = `${block ? 'B' : 'I'}${tex}`;
  let html = rendered.get(key);
  if (html === undefined) {
    // Lesson formulas are checked by the validator; a slip in a tutor's reply shows as plain text, never as a crash.
    html = katex.renderToString(tex, { displayMode: block, throwOnError: false, errorColor: 'currentColor', strict: 'ignore' });
    if (rendered.size > 2000) rendered.clear();
    rendered.set(key, html);
  }
  return html;
}

export function TeX({ tex, block }: { tex: string; block?: boolean }) {
  const html = toHtml(tex, Boolean(block));
  if (block) return <BlockTeX html={html} />;
  return <span className="whitespace-nowrap" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A formula on its own line: shrinks (down to 70%) to stay on one line on narrow phones instead of being cut off. */
function BlockTeX({ html }: { html: string }) {
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const inner = el.firstElementChild as HTMLElement | null;
      if (!inner) return;
      inner.style.fontSize = '';
      const ratio = el.clientWidth / inner.scrollWidth;
      const next = ratio < 1 ? Math.max(0.7, ratio) : 1;
      inner.style.fontSize = next < 1 ? `${next}em` : '';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [html]);
  return <span ref={box} className="block overflow-x-auto py-1" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Term({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const meaning = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const m = meaning.current;
    if (!open || !m) return;
    const over = m.getBoundingClientRect().right - (document.documentElement.clientWidth - 12);
    if (over > 0) m.style.left = `${-over}px`;
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onTap = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onTap);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onTap);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const term = glossaryTerm(id);
  if (!term) return <>{id}</>;
  return (
    <span ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="font-semibold text-[var(--subject-science)] underline decoration-dotted underline-offset-4"
      >
        {term.termBn}
      </button>
      {open && (
        <span ref={meaning} role="note" className="absolute left-0 top-full z-30 mt-1 block w-64 rounded-xl border border-line bg-card p-3 text-[15px] font-normal shadow-lg">
          <strong>{term.termBn}</strong>
          {term.termEn && <span lang="en"> ({term.termEn})</span>}
          <span className="block">{term.meaningBn}</span>
        </span>
      )}
    </span>
  );
}

function inline(text: string, keyBase: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) return <TeX key={key} tex={part.slice(1, -1)} />;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('[[') && part.endsWith(']]')) return <Term key={key} id={part.slice(2, -2)} />;
    return part;
  });
}

function RichText({ text, className, inline: asInline }: { text: string; className?: string; inline?: boolean }) {
  if (asInline) return <span className={className}>{inline(text.trim().replace(/\s*\n\s*/g, ' '), 'i')}</span>;
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className={`space-y-2 ${className ?? ''}`}>
      {blocks.map((block, bi) => {
        const lines = block.split('\n');
        if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
          return (
            <ul key={bi} className="list-disc space-y-1 pl-6">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*[-•]\s+/, ''), `${bi}-${li}`)}</li>
              ))}
            </ul>
          );
        }
        if (/^\$\$[\s\S]+\$\$$/.test(block.trim())) return <TeX key={bi} tex={block.trim().slice(2, -2)} block />;
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <span key={li}>
                {li > 0 && <br />}
                {inline(l, `${bi}-${li}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export default memo(RichText);

export function plainText(text: string): string {
  return text
    .replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) => glossaryTerm(id)?.termBn ?? id)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^\s*[-•]\s+/gm, '');
}
