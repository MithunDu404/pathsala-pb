import { useEffect } from 'react';

export type SkyName = 'home' | 'science' | 'math' | 'english' | 'day' | 'exam';

const TOP: Record<SkyName, string> = { home: '#1237b8', science: '#ffd23d', math: '#ff7a5a', english: '#12343d', day: '#58b4ff', exam: '#06322f' };

export const skyOf = (subjectId: string): SkyName => (subjectId === 'math' || subjectId === 'english' ? subjectId : 'science');

/** The landing page's skies behind the student pages, one per subject (colours from SKY in public/welcome/scene.js). */
export default function Sky({ name }: { name: SkyName }) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const before = meta.content;
    meta.content = TOP[name];
    return () => {
      meta.content = before;
    };
  }, [name]);
  return <div className="sky" data-sky={name} aria-hidden="true" />;
}
