import { doubtPlace } from '../content/registry';
import { SUBJECTS } from '../content/catalog';
import type { Profile } from '../lib/cloud/session';
import { doubts } from './api';
import { btn, card, Empty, ErrorText, Loading, useLoad, useMore, when } from './ui';

export default function DoubtsTab({ student }: { student: Profile }) {
  const { data, error, reload } = useLoad(() => doubts(student.id, 200), [student.id]);
  const { shown, left, more } = useMore(data ?? [], 25);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;
  if (data.length === 0) return <Empty title="No tutor questions yet">Questions asked to the tutor on lesson or assignment pages will appear here.</Empty>;

  return (
    <div className="space-y-3">
      <p className="text-[14px] text-ink-3">Only the question text and topic are saved, not voice recordings.</p>
      <ul className="space-y-2">
        {shown.map((d) => {
          const place = doubtPlace(d.card_id);
          const subject = SUBJECTS.find((s) => s.id === d.subject_id);
          return (
            <li key={d.id} className={card}>
              <p className="text-[13.5px] text-ink-3">
                {when(d.created_at)} · {subject?.titleBn ?? d.subject_id}
                {place ? ` · ${place}` : ''}
              </p>
              <p className="mt-1 text-[15.5px]">{d.question_text}</p>
              {d.topic_summary && <p className="mt-1 text-[14px] font-semibold text-ink-2">Topic: {d.topic_summary}</p>}
            </li>
          );
        })}
      </ul>
      {left > 0 && (
        <button type="button" onClick={more} className={`${btn} w-full`}>
          Show more ({left} left)
        </button>
      )}
    </div>
  );
}
