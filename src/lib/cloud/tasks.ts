import { useSyncExternalStore } from 'react';
import { postApi } from './api';

export interface Task {
  id: string;
  student_id: string;
  kind: 'lesson' | 'chapter' | 'custom';
  subject_id: string | null;
  chapter_id: string | null;
  lesson_id: string | null;
  title_bn: string;
  note_bn: string | null;
  due_date: string | null;
  status: 'pending' | 'done' | 'cancelled';
  done_at: string | null;
  student_note: string | null;
  created_at: string;
  updated_at: string;
}

const TASKS_KEY = 'wbbse8_tasks_v1';

interface Cache {
  userId: string;
  tasks: Task[];
  fetchedAt: string;
}

function read(): Cache | null {
  const raw = localStorage.getItem(TASKS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Cache;
  } catch (err) {
    console.error(`Saved tasks in ${TASKS_KEY} could not be read.`, err);
    return null;
  }
}

let cache: Cache | null | undefined;
const listeners = new Set<() => void>();

function current(): Cache | null {
  if (cache === undefined) cache = read();
  return cache;
}

export function useTaskCache(userId: string | null): Cache | null {
  const c = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    current,
  );
  return c && c.userId === userId ? c : null;
}

/** Fetches this student's tasks, open ones first, then the latest finished ones (cancelled ones are left out). */
export async function refreshTasks(userId: string): Promise<void> {
  const { tasks } = await postApi<{ tasks: Task[] }>('./api/student', { action: 'tasks' });
  cache = { userId, tasks, fetchedAt: new Date().toISOString() };
  localStorage.setItem(TASKS_KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}

export async function completeCustomTask(userId: string, id: string, note: string): Promise<void> {
  await postApi('./api/student', { action: 'completeTask', id, note });
  await refreshTasks(userId);
}

export function clearTaskCache() {
  cache = null;
  localStorage.removeItem(TASKS_KEY);
  listeners.forEach((l) => l());
}

export function istToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
}

export type TaskTiming = 'overdue' | 'today' | 'later' | 'none';

export function timingOf(task: Pick<Task, 'due_date'>, today = istToday()): TaskTiming {
  if (!task.due_date) return 'none';
  if (task.due_date < today) return 'overdue';
  if (task.due_date === today) return 'today';
  return 'later';
}
