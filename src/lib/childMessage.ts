const NETWORK = /failed to fetch|networkerror|load failed|network request|timed? ?out/i;
const BENGALI = /[ঀ-৿]/;
/** A bracketed part with no Bengali in it: details for the console (HTTP codes, provider words, ids). */
const DETAIL = /\s*\([^()ঀ-৿]*\)/g;
export const SOMETHING_WRONG = 'কিছু একটা গোলমাল হয়েছে। একটু পরে আবার চেষ্টা করো।';

/** What went wrong, in words a child can use. The technical details belong in the console, not on the page. */
export function childMessage(err: unknown): string {
  const name = err instanceof Error ? err.name : '';
  const text = err instanceof Error ? err.message : String(err);
  if (name === 'NotAllowedError') return 'মাইক ব্যবহারের অনুমতি নেই। ফোনের Settings থেকে এই অ্যাপকে মাইকের অনুমতি দাও, তারপর আবার চেষ্টা করো।';
  if (name === 'NotFoundError') return 'এই ফোনে মাইক্রোফোন পাওয়া যায়নি।';
  if (name === 'TimeoutError' || NETWORK.test(text)) return 'ইন্টারনেট ঠিকমতো চলছে না। একটু পরে আবার চেষ্টা করো।';
  let plain = text;
  for (let before = ''; before !== plain; ) {
    before = plain;
    plain = plain.replace(DETAIL, '');
  }
  plain = plain.trim();
  return BENGALI.test(plain) ? plain : SOMETHING_WRONG;
}

/** A failed request: the server's own Bengali words if it sent some, else a Bengali lead with the detail kept for the console. */
export function failed(lead: string, detail: string): Error {
  return new Error(BENGALI.test(detail) ? detail : `${lead} (${detail})`);
}
