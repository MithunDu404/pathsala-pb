import { useEffect, useRef } from 'react';
import { loadPuppets, type Puppet, type PuppetKind } from '../../lib/puppet';

export type Act = 'idle' | 'wave' | 'listen' | 'think' | 'talk' | 'cheer' | 'sorry' | 'search' | 'point';
type Trick = 'giggle' | 'wow' | 'cheeky' | 'dizzy';

const { sin, cos, hypot } = Math;
const JOKES: [Trick, string][] = [
  ['giggle', 'কাতুকুতু লাগে!'],
  ['wow', 'আরে আরে!'],
  ['cheeky', 'ধরতে পারবে না!'],
  ['giggle', 'হি হি হি!'],
];
const pointer = { x: 0, y: 0, at: -1e9 };
let tracking = false;

function trackPointer() {
  if (tracking) return;
  tracking = true;
  const seen = (e: PointerEvent) => Object.assign(pointer, { x: e.clientX, y: e.clientY, at: performance.now() });
  addEventListener('pointermove', seen, { passive: true });
  addEventListener('pointerdown', seen, { passive: true });
}

function arm(k: Puppet, side: 'l' | 'r', x: number, y: number, spread = 0.4, point = 0) {
  Object.assign(k.want, {
    [`${side}xh`]: x,
    [`${side}yh`]: y,
    [`${side}bend`]: y > -121 ? 1 : -1,
    [`${side}sp`]: spread,
    [`${side}pt`]: point,
  });
}

function pose(k: Puppet, act: Act | Trick, t: number, calm: boolean) {
  const w = k.want;
  const s = (rate: number) => (calm ? 0 : sin(t * rate));
  Object.assign(w, { lean: 0, tilt: 0, st: 0, walk: 0, talk: 0, sk: s(1.1) * 2 });
  arm(k, 'l', -32, -92);
  arm(k, 'r', 32, -92);
  switch (act) {
    case 'idle':
      k.face('smile');
      w.tilt = s(0.7) * 3;
      break;
    case 'wave':
      k.face('smile');
      arm(k, 'l', -68 + s(9) * 9, -184, 1);
      w.tilt = -4;
      break;
    case 'listen':
      k.face('curious');
      arm(k, 'r', 50, -174, 0.6);
      w.tilt = 8;
      w.lean = 3;
      break;
    case 'think':
      k.face('think');
      arm(k, 'r', 17, -143, 0.1, 0.5);
      Object.assign(w, { s: 2, ba: -5, by: -5, bd: 5 });
      k.look(-160 + s(0.9) * 60, -420);
      w.tilt = 5 + s(0.9) * 2;
      break;
    case 'talk':
      k.face('smile');
      w.talk = calm ? 0 : 1;
      arm(k, 'l', -54 + s(2.1) * 6, -130 + s(3.3) * 12, 0.9);
      w.tilt = s(1.7) * 4;
      break;
    case 'cheer':
      k.face('joy');
      arm(k, 'l', -70, -184 + s(9) * 6, 1);
      arm(k, 'r', 70, -184 - s(9) * 6, 1);
      if (!calm && !k.air && Math.random() < 0.03) k.hop(260);
      break;
    case 'sorry':
      k.face('calm');
      Object.assign(w, { ba: -15, by: -4, s: -3, tilt: -6 });
      break;
    case 'search':
      k.face('curious');
      arm(k, 'l', -30, -202, 0.1);
      k.look(s(1.6) * 400, -230);
      w.lean = s(1.6) * 4;
      break;
    case 'point':
      k.face('smile');
      arm(k, 'l', -76, -138 + s(3) * 3, 0.2, 1);
      w.tilt = -3;
      break;
    case 'giggle':
      k.face('joy');
      w.lean = s(22) * 2.4;
      w.tilt = s(11) * 7;
      arm(k, 'l', -14, -104, 0.3);
      arm(k, 'r', 16, -100, 0.3);
      break;
    case 'wow':
      k.face('wow');
      arm(k, 'l', -72, -176 + s(20) * 4, 1);
      arm(k, 'r', 72, -176 - s(20) * 4, 1);
      break;
    case 'cheeky':
      k.face('cheeky');
      w.tilt = -9;
      w.lean = 3;
      arm(k, 'l', -60, -184 + s(14) * 3, 1);
      break;
    case 'dizzy':
      k.face('dizzy');
      w.lean = s(5) * 7;
      w.tilt = calm ? 0 : cos(t * 5) * 10;
      arm(k, 'l', -54, -126 + s(5) * 12, 0.9);
      arm(k, 'r', 54, -126 - s(5) * 12, 0.9);
      break;
  }
}

interface Props {
  who: PuppetKind;
  act?: Act;
  className?: string;
  /** What the child says when tapped; null when the joke is over. */
  onSay?: (words: string | null) => void;
}

/** A living paper person: looks at the finger or mouse, plays `act`, laughs when tapped. Decoration only, so hidden from screen readers. */
export default function Character({ who, act = 'idle', className = '', onSay }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const redraw = useRef(() => {});
  const live = useRef({ act, onSay });
  live.current = { act, onSay };

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gone = false;
    let stop = () => {};
    trackPointer();
    loadPuppets().then(
      (engine) => {
        if (gone) return;
        const k = engine.make(svg, who, calm);
        const born = performance.now();
        let last = born;
        let raf = 0;
        let timer = 0;
        let trick: { name: Trick; until: number } | null = null;
        let pokes = 0;
        let fast = 0;
        let pokedAt = -1e9;
        let onScreen = false;

        const frame = (now: number) => {
          const dt = Math.min(1 / 30, Math.max(0.001, (now - last) / 1000));
          last = now;
          const t = (now - born) / 1000;
          if (trick && now > trick.until) {
            trick = null;
            live.current.onSay?.(null);
          }
          k.read();
          const [px, py] = k.local(pointer.x, pointer.y);
          const near = now - pointer.at < 3500 && hypot(px, py + 200) < 900;
          if (near && !calm) k.look(px, py);
          else k.look(calm ? 0 : sin(t * 0.5) * 220, -190);
          pose(k, trick?.name ?? live.current.act, t, calm);
          k.tick(calm ? 1 / 60 : dt);
          raf = !calm && onScreen ? requestAnimationFrame(frame) : 0;
        };
        const wake = () => {
          if (raf) return;
          last = performance.now();
          raf = requestAnimationFrame(frame);
        };
        const tap = () => {
          const now = performance.now();
          fast = now - pokedAt < 900 ? fast + 1 : 0;
          pokedAt = now;
          k.poke();
          const dizzy = fast >= 5;
          const [name, words]: [Trick, string] = dizzy ? ['dizzy', 'মাথা ঘুরছে!'] : JOKES[pokes++ % JOKES.length];
          if (dizzy) fast = 0;
          trick = { name, until: now + (dizzy ? 2600 : 1600) };
          if (name === 'wow') k.hop(330);
          if (name === 'giggle') k.hop(210);
          live.current.onSay?.(words);
          wake();
          if (calm) {
            clearTimeout(timer);
            timer = window.setTimeout(wake, dizzy ? 2700 : 1700);
          }
        };
        const io = new IntersectionObserver(([e]) => {
          onScreen = e.isIntersecting;
          if (onScreen) wake();
        });
        io.observe(svg);
        svg.addEventListener('click', tap);
        redraw.current = wake;
        stop = () => {
          io.disconnect();
          svg.removeEventListener('click', tap);
          cancelAnimationFrame(raf);
          clearTimeout(timer);
          redraw.current = () => {};
        };
      },
      (err: unknown) => console.warn('The characters could not be loaded; the page works without them.', err),
    );
    return () => {
      gone = true;
      stop();
      svg.textContent = '';
    };
  }, [who]);

  useEffect(() => redraw.current(), [act]);

  return (
    <svg
      ref={ref}
      viewBox={who === 'didi' ? '-70 -292 140 306' : '-70 -262 140 276'}
      className={`cursor-pointer select-none overflow-visible ${className}`}
      aria-hidden="true"
    />
  );
}
