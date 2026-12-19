// Answer photos kept on this device only (IndexedDB: too big for localStorage, never in backups):
// 'draft' = not graded yet, 'sent' = the last photos graded for a question that still has to be redone.
const DB_NAME = 'wbbse8_photos';
const STORE = 'drafts';

/** In cloud mode: whose photos these are, so students sharing a phone never see each other's. */
let owner = '';

let dbPromise: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => {
      dbPromise = null;
      reject(new Error(`ছবি রাখার জায়গা খোলা গেল না (${open.error?.message ?? 'IndexedDB'})`));
    };
  });
  return dbPromise;
}

function request<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const tx = d.transaction(STORE, mode);
        const req = run(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(new Error(`ছবি রাখা গেল না (${tx.error?.message ?? 'IndexedDB'})`));
        tx.onabort = () => reject(new Error(`ছবি রাখা গেল না (${tx.error?.message ?? 'জায়গা নেই'})`));
      }),
  );
}

export type PhotoSlot = 'draft' | 'sent';

const key = (lessonId: string, questionId: string, slot: PhotoSlot) => `${owner && `${owner}|`}${lessonId}/${questionId}${slot === 'sent' ? '/sent' : ''}`;

export function setPhotoOwner(userId: string) {
  owner = userId;
}

/** Moves one student's saved photos to another id (the same student, after the move to Neon). */
export async function movePhotoOwner(fromId: string, toId: string): Promise<void> {
  const keys = (await request('readonly', (s) => s.getAllKeys())).map(String).filter((k) => k.startsWith(`${fromId}|`));
  for (const k of keys) {
    const photos = await request('readonly', (s) => s.get(k));
    await request('readwrite', (s) => s.put(photos, `${toId}|${k.slice(fromId.length + 1)}`));
    await request('readwrite', (s) => s.delete(k));
  }
}

/** Photos saved before they carried a student's name get one. */
export async function adoptOldPhotos(userId: string): Promise<void> {
  const keys = (await request('readonly', (s) => s.getAllKeys())).map(String).filter((k) => !k.includes('|'));
  for (const k of keys) {
    const photos = await request('readonly', (s) => s.get(k));
    await request('readwrite', (s) => s.put(photos, `${userId}|${k}`));
    await request('readwrite', (s) => s.delete(k));
  }
}

export async function loadPhotoDrafts(lessonId: string, questionIds: string[], slot: PhotoSlot = 'draft'): Promise<Record<string, string[]>> {
  const lists = await Promise.all(questionIds.map((id) => request('readonly', (s) => s.get(key(lessonId, id, slot)) as IDBRequest<string[] | undefined>)));
  return Object.fromEntries(questionIds.flatMap((id, i) => (lists[i]?.length ? [[id, lists[i]]] : [])));
}

export function savePhotoDraft(lessonId: string, questionId: string, photos: string[], slot: PhotoSlot = 'draft'): Promise<unknown> {
  const k = key(lessonId, questionId, slot);
  return photos.length ? request('readwrite', (s) => s.put(photos, k)) : request('readwrite', (s) => s.delete(k));
}

export function clearAllPhotoDrafts(): Promise<unknown> {
  return request('readwrite', (s) => s.clear());
}
