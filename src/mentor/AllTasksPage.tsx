import { Link } from 'react-router';
import { dueLabel, sortOpenTasks } from '../components/TaskItem';
import { listStudents, openTasks } from './api';
import TaskComposer from './TaskComposer';
import { Avatar, Badge, card, Empty, ErrorText, Loading, PageHead, useLoad } from './ui';

/** Give the same work to several students at once, and see everyone's open tasks in one place. */
export default function AllTasksPage() {
  const { data, error, reload } = useLoad(async () => {
    const students = await listStudents();
    const open = await openTasks(students.map((s) => s.id));
    return { students, open };
  }, []);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;
  const { students, open } = data;

  return (
    <div lang="en" className="space-y-5">
      <PageHead title="Assign work" desc="Assign tasks to one or more students at once. Tap a name to edit or view past tasks." />
      {students.length === 0 ? (
        <Empty title="Create a student account first">
          <Link to="/mentor" className="font-semibold text-[var(--subject-science)] underline">
            Go to Students
          </Link>
        </Empty>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[7fr_5fr]">
          <TaskComposer key={students.map((s) => s.id).join(',')} students={students} initial={students.length === 1 ? [students[0].id] : []} onAdded={reload} />
          <section className="space-y-4">
            <h2 className="text-lg">All open tasks ({open.length})</h2>
            <ErrorText error={error} onRetry={reload} />
            {students.map((s) => {
              const mine = open.filter((t) => t.student_id === s.id);
              const late = sortOpenTasks(mine).filter((t) => dueLabel(t)?.tone === 'late').length;
              return (
                <div key={s.id} className={`${card} space-y-3`}>
                  <Link to={`/mentor/s/${s.id}/tasks`} className="flex min-h-11 items-center gap-3">
                    <Avatar name={s.display_name} />
                    <span className="min-w-0 flex-1 font-semibold">{s.display_name}</span>
                    {late > 0 && <Badge tone="bad">{late} overdue</Badge>}
                    <Badge>{mine.length} open</Badge>
                  </Link>
                  {mine.length > 0 && (
                    <ul className="divide-y divide-line border-t border-line text-[14.5px]">
                      {sortOpenTasks(mine)
                        .slice(0, 5)
                        .map((t) => {
                          const label = dueLabel(t);
                          return (
                            <li key={t.id} className="flex justify-between gap-3 py-1.5">
                              <span className="min-w-0 truncate">{t.title_bn}</span>
                              <span className={`shrink-0 ${label?.tone === 'late' ? 'font-semibold text-wrong-ink' : 'text-ink-3'}`}>{label?.text ?? 'No due date'}</span>
                            </li>
                          );
                        })}
                    </ul>
                  )}
                  {mine.length > 0 && (
                    <Link to={`/mentor/s/${s.id}/tasks`} className="inline-block text-[14.5px] font-semibold text-[var(--subject-science)] underline">
                      {mine.length > 5 ? `View & edit all ${mine.length} →` : 'View & edit →'}
                    </Link>
                  )}
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
