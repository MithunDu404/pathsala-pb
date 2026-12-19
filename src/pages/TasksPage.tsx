import { useState } from 'react';
import { Navigate } from 'react-router';
import TaskItem, { sortOpenTasks } from '../components/TaskItem';
import { useAuth } from '../lib/cloud/session';
import { syncNow, useSyncStatus } from '../lib/cloud/sync';
import { useTaskCache } from '../lib/cloud/tasks';
import { toBnDigits } from '../lib/bn';
import Notice from '../components/Notice';
import Character from '../components/play/Character';

const timeFmt = new Intl.DateTimeFormat('bn-IN', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

export default function TasksPage() {
  const auth = useAuth();
  const userId = auth.kind === 'signedIn' ? auth.userId : null;
  const cache = useTaskCache(userId);
  const sync = useSyncStatus();
  const [showDone, setShowDone] = useState(false);
  if (!userId) return <Navigate to="/" replace />;

  const tasks = cache?.tasks ?? [];
  const open = sortOpenTasks(tasks);
  const done = tasks.filter((t) => t.status === 'done').sort((a, b) => (b.done_at ?? '').localeCompare(a.done_at ?? ''));

  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-[38px] leading-tight">কাজ</h1>
        <button type="button" onClick={() => void syncNow()} disabled={sync.kind === 'syncing'} className="min-h-11 text-[15px] font-semibold underline underline-offset-4">
          {sync.kind === 'syncing' ? 'আনা হচ্ছে…' : 'নতুন কাজ দেখো'}
        </button>
      </div>
      {cache && <p className="-mt-3 text-[14px]">শেষ দেখা হয়েছে {timeFmt.format(new Date(cache.fetchedAt))}</p>}
      {sync.kind === 'error' && <Notice action={{ label: 'আবার চেষ্টা করো', onClick: () => void syncNow() }}>{sync.message}</Notice>}
      {sync.kind === 'offline' && <Notice tone="hint">ইন্টারনেট নেই। আগের তালিকাটা দেখানো হচ্ছে।</Notice>}

      {open.length ? (
        <ul className="space-y-3">
          {open.map((t, i) => (
            <TaskItem key={t.id} task={t} userId={userId} primary={i === 0} />
          ))}
        </ul>
      ) : (
        <div className="paper flex items-end gap-4 px-5 pt-6">
          <p className="flex-1 self-center pb-5 font-display text-xl font-bold">{cache ? 'এখন কোনো কাজ বাকি নেই।' : 'কাজের তালিকা এখনও আসেনি।'}</p>
          <Character who="kite" act={cache ? 'cheer' : 'search'} className="h-[170px] shrink-0" />
        </div>
      )}

      {done.length > 0 && (
        <section>
          <button type="button" onClick={() => setShowDone((s) => !s)} className="min-h-11 font-semibold">
            {showDone ? 'শেষ হওয়া কাজ লুকাও' : `শেষ হওয়া কাজ (${toBnDigits(done.length)})`}
          </button>
          {showDone && (
            <ul className="mt-2 space-y-3">
              {done.slice(0, 30).map((t) => (
                <TaskItem key={t.id} task={t} userId={userId} />
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
