import { useEffect, useRef } from 'react';

const COLOURS = ['#fffaf0', '#f2331f', '#ffcf33', '#1f53d6', '#0c8f7f', '#ff9ad1'];
const { sin, cos, abs, hypot, min, PI } = Math;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Paper scraps: `drift` float on the page and dodge the finger; `burst` shoot up once and fall, for a passed lesson. */
export default function Scraps({ mode, className = '' }: { mode: 'drift' | 'burst'; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const burst = mode === 'burst';
    const dpr = min(2, devicePixelRatio);
    let W = 0;
    let H = 0;
    let raf = 0;
    const size = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const scraps = Array.from({ length: burst ? 90 : min(34, Math.round(W / 22)) }, (_, i) => ({
      x: burst ? W / 2 + rnd(-40, 40) : rnd(0, W),
      y: burst ? H * 0.75 : rnd(0, H),
      vx: burst ? rnd(-420, 420) : rnd(-8, 8),
      vy: burst ? rnd(-1050, -420) : rnd(5, 16),
      a: rnd(0, 2 * PI),
      va: rnd(-1, 1) * (burst ? 7 : 0.8),
      flip: rnd(0, 2 * PI),
      size: rnd(5, 11),
      colour: COLOURS[i % COLOURS.length],
      shape: Array.from({ length: 6 }, () => rnd(0.65, 1.15)),
    }));
    const hand = { x: -999, y: -999 };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      hand.x = e.clientX - r.left;
      hand.y = e.clientY - r.top;
    };
    let last = performance.now();
    const frame = (now: number) => {
      const dt = min(0.033, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, W, H);
      let alive = !burst;
      for (const s of scraps) {
        if (burst) {
          s.vy = min(190, s.vy + 900 * dt);
          s.vx *= 1 - 1.2 * dt;
          if (s.y < H + 30) alive = true;
        } else {
          const dx = s.x - hand.x;
          const dy = s.y - hand.y;
          const d = hypot(dx, dy) || 1;
          if (d < 110) {
            const push = (110 - d) * 14 * dt;
            s.vx += (dx / d) * push;
            s.vy += (dy / d) * push;
          }
          s.vx += (sin(now / 1900 + s.flip) * 7 - s.vx) * dt * 0.9;
          s.vy += (11 - s.vy) * dt * 0.9;
          if (s.y > H + 20) s.y = -20;
          if (s.y < -24) s.y = H + 16;
          if (s.x > W + 20) s.x = -20;
          if (s.x < -24) s.x = W + 16;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.a += s.va * dt;
        s.flip += dt * (burst ? 7 : 0.9);
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.a);
        g.scale(1, 0.35 + 0.65 * abs(cos(s.flip)));
        g.fillStyle = s.colour;
        g.beginPath();
        s.shape.forEach((r, i) => g.lineTo(cos((i / 3) * PI) * r * s.size, sin((i / 3) * PI) * r * s.size));
        g.fill();
        g.restore();
      }
      if (alive) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    if (!burst) addEventListener('pointermove', move, { passive: true });
    addEventListener('resize', size);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('resize', size);
    };
  }, [mode]);

  return <canvas ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true" />;
}
