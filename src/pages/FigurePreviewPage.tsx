import { useParams, useSearchParams } from 'react-router';
import CardVisual from '../components/cards/CardVisual';
import { subjectStyle } from '../lib/subjectTheme';

/** Dev only (#/dev/figure/<id>?subject=math): one figure alone at phone width, for checking a figure while drawing it. */
export default function FigurePreviewPage() {
  const { visualId = '' } = useParams();
  const [params] = useSearchParams();
  return (
    <main className="mx-auto max-w-[390px] overflow-x-clip px-5 py-3" style={subjectStyle(params.get('subject') ?? 'math')} data-figure-preview={visualId}>
      <CardVisual id={visualId} cardId="preview" />
    </main>
  );
}
