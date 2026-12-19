import { describe, expect, it } from 'vitest';
import { PieceCutter } from '../src/lib/voice/speakable';
import { splitTopic, visibleReply } from '../src/lib/ai/tutor';

function feed(text: string, step = 3): string[] {
  const cutter = new PieceCutter();
  const out: string[] = [];
  for (let i = step; i < text.length; i += step) out.push(...cutter.next(text.slice(0, i)));
  out.push(...cutter.next(text, true));
  return out;
}

describe('PieceCutter (speaking a streamed reply)', () => {
  it('gives whole sentences as soon as the next character shows the sentence ended', () => {
    const cutter = new PieceCutter();
    expect(cutter.next('ঘর্ষণ একটি বল।')).toEqual([]);
    expect(cutter.next('ঘর্ষণ একটি বল। ত')).toEqual(['ঘর্ষণ একটি বল।']);
    expect(cutter.next('ঘর্ষণ একটি বল। তাই বাক্স থামে।', true)).toEqual(['তাই বাক্স থামে।']);
  });

  it('cuts the first piece at a comma once it is long enough, later ones only at sentence ends', () => {
    const text = 'মেঝেতে বাক্স ঠেললে প্রথমে সেটা নড়ে না, কারণ স্থির ঘর্ষণ বাধা দেয়, আর বল বাড়ালে তবে চলে। শেষ কথা, এটাই।';
    expect(feed(text)).toEqual(['মেঝেতে বাক্স ঠেললে প্রথমে সেটা নড়ে না,', 'কারণ স্থির ঘর্ষণ বাধা দেয়, আর বল বাড়ালে তবে চলে।', 'শেষ কথা, এটাই।']);
  });

  it('never cuts inside $...$ maths', () => {
    const text = 'ক্ষেত্রফল হবে $5.5 \\times 4. 2 = 23.1$ বর্গমিটার। ঠিক আছে।';
    expect(feed(text, 2)).toEqual(['ক্ষেত্রফল হবে $5.5 \\times 4. 2 = 23.1$ বর্গমিটার।', 'ঠিক আছে।']);
  });

  it('keeps every word exactly once whatever the chunk size', () => {
    const text = 'প্রথম বাক্য। দ্বিতীয় বাক্য, একটু লম্বা করে লেখা হলো যাতে কমা আসে, তারপর শেষ।\nতৃতীয় লাইন? হ্যাঁ!';
    for (const step of [1, 4, 9, 50]) expect(feed(text, step).join(' ').replace(/\s+/g, ' ')).toBe(text.replace(/\s+/g, ' '));
  });
});

describe('the topic line is never shown or spoken', () => {
  it('hides it while streaming and splits it off at the end', () => {
    const raw = 'ঘর্ষণ গতির বিরুদ্ধে কাজ করে।\nবিষয়: ঘর্ষণের দিক';
    expect(visibleReply(raw)).toBe('ঘর্ষণ গতির বিরুদ্ধে কাজ করে।');
    expect(visibleReply('ঘর্ষণ গতির বিরুদ্ধে কাজ করে।\n')).toBe('ঘর্ষণ গতির বিরুদ্ধে কাজ করে।');
    expect(splitTopic(raw)).toEqual({ reply: 'ঘর্ষণ গতির বিরুদ্ধে কাজ করে।', topic: 'ঘর্ষণের দিক' });
  });
});
