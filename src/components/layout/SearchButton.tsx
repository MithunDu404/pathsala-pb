import MiniSearch from 'minisearch';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { SUBJECTS } from '../../content/catalog';
import { allLessonIds, getChapterContent, getLessonRef, isChapterLive } from '../../content/registry';
import Sheet from '../Sheet';
import Icon from '../Icon';

interface Doc {
  id: string;
  title: string;
  detail: string;
  to: string;
  live: boolean;
}

function buildIndex() {
  const docs: Doc[] = [];
  for (const subject of SUBJECTS) {
    for (const chapter of subject.chapters) {
      const live = isChapterLive(subject.id, chapter.id);
      docs.push({
        id: `ch:${subject.id}/${chapter.id}`,
        title: `${chapter.numberBn} ${chapter.titleBn}`,
        detail: `${subject.titleBn} · ${chapter.titleEn}`,
        to: `/chapter/${subject.id}/${chapter.id}`,
        live,
      });
      for (const term of getChapterContent(subject.id, chapter.id)?.glossary ?? []) {
        docs.push({
          id: `term:${term.id}`,
          title: term.termEn ? `${term.termBn} (${term.termEn})` : term.termBn,
          detail: `শব্দকোষ · ${chapter.titleBn}`,
          to: `/chapter/${subject.id}/${chapter.id}`,
          live,
        });
      }
    }
  }
  for (const id of allLessonIds()) {
    const ref = getLessonRef(id)!;
    docs.push({
      id: `lesson:${id}`,
      title: ref.lesson.titleBn,
      detail: `${ref.subject.titleBn} · ${ref.chapter.titleBn} · ${ref.lesson.titleEn}`,
      to: `/lesson/${id}`,
      live: true,
    });
  }
  const index = new MiniSearch<Doc>({
    fields: ['title', 'detail'],
    storeFields: ['title', 'detail', 'to', 'live'],
    tokenize: (text) => text.split(/[\s,.;:!?()·।/-]+/u).filter(Boolean),
    searchOptions: { prefix: true, fuzzy: 0.15, boost: { title: 2 } },
  });
  index.addAll(docs);
  return index;
}

export default function SearchButton() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const index = useMemo(() => (open ? buildIndex() : null), [open]);
  const input = useRef<HTMLInputElement>(null);
  const results = index && query.trim() ? index.search(query.trim()).slice(0, 12) : [];

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="grid size-12 place-items-center rounded-full text-ink-2" aria-label="খোঁজো">
        <Icon name="search" />
      </button>
      <Sheet open={open} onClose={close} title="খোঁজো">
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          enterKeyHint="search"
          aria-label="খোঁজো"
          placeholder="অধ্যায়, পাঠ বা শব্দ লেখো…"
          className="tactile min-h-12 w-full px-4 text-base outline-none"
        />
        <ul className="mt-3 space-y-2">
          {results.map((r) => (
            <li key={r.id}>
              <Link to={r.to as string} onClick={close} className="tactile block px-4 py-2.5">
                <span className="font-semibold">{r.title as string}</span>
                {!r.live && <span className="ml-2 text-[13px] text-ink-3">শীঘ্রই আসছে</span>}
                <span className="block text-[14px] text-ink-3">{r.detail as string}</span>
              </Link>
            </li>
          ))}
          {query.trim() && results.length === 0 && <li className="p-4 text-center text-ink-3">কিছু পাওয়া যায়নি</li>}
        </ul>
      </Sheet>
    </>
  );
}
