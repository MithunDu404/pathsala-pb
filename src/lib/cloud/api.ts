import { fetchWithTimeout } from './client';
import { accessToken } from './session';

/** One POST to this site's /api with the login token. Throws the server's own message on failure. */
export async function postApi<T>(path: string, body: unknown): Promise<T> {
  const token = await accessToken();
  if (!token) throw new Error('Login-এর মেয়াদ শেষ। আবার Login করো (Session expired).');
  const r = await fetchWithTimeout(path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  const json = (await r.json().catch(() => undefined)) as (T & { error?: { message?: string } }) | undefined;
  if (!r.ok || json === undefined) throw new Error(json?.error?.message ?? `Server সাড়া দেয়নি (${r.status})`);
  return json;
}
