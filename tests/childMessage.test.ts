import { describe, expect, it } from 'vitest';
import { childMessage, failed, SOMETHING_WRONG } from '../src/lib/childMessage';

describe('what a child sees when something fails', () => {
  it('keeps Bengali words and drops bracketed technical details, nested too', () => {
    expect(childMessage(new Error('কথা শোনা এখন চলছে না। প্রশ্নটা লিখে পাঠাও। (Google refused a token (400: API key not valid.))'))).toBe(
      'কথা শোনা এখন চলছে না। প্রশ্নটা লিখে পাঠাও।',
    );
    expect(childMessage(new Error('Login-এর মেয়াদ শেষ। আবার Login করো (Session expired).'))).toBe('Login-এর মেয়াদ শেষ। আবার Login করো.');
  });

  it('never shows English-only or empty-after-cleaning text', () => {
    expect(childMessage(new Error('The login server answered 500.'))).toBe(SOMETHING_WRONG);
    expect(childMessage(new Error('(HTTP 502)'))).toBe(SOMETHING_WRONG);
    expect(childMessage('Unexpected token < in JSON')).toBe(SOMETHING_WRONG);
  });

  it('turns network and microphone problems into plain advice', () => {
    expect(childMessage(new TypeError('Failed to fetch'))).toMatch(/ইন্টারনেট/);
    expect(childMessage(Object.assign(new Error('denied'), { name: 'NotAllowedError' }))).toMatch(/মাইক/);
  });

  it('a failed request uses the server’s Bengali words, else a Bengali lead without the detail', () => {
    expect(childMessage(failed('দিদি এখন উত্তর দিতে পারল না।', 'দিদি এখন চালু নেই। দাদাকে জানাও।'))).toBe('দিদি এখন চালু নেই। দাদাকে জানাও।');
    expect(childMessage(failed('দিদি এখন উত্তর দিতে পারল না।', 'HTTP 500'))).toBe('দিদি এখন উত্তর দিতে পারল না।');
  });
});
