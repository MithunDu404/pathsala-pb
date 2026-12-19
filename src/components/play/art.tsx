import type { CSSProperties, ReactNode } from 'react';

const vars = (v: Record<string, string>) => v as CSSProperties;

const SCRAPS: [number, number, number, string][] = [
  [34, 104, 12, '#1f53d6'], [52, 108, -20, '#fffaf0'], [70, 103, 30, '#ff9ad1'], [86, 109, 5, '#f2331f'], [102, 104, -14, '#0c8f7f'],
  [118, 108, 24, '#fffaf0'], [60, 96, 40, '#ffcf33'], [94, 97, -32, '#1f53d6'], [78, 95, 12, '#fffaf0'], [130, 103, 8, '#f2331f'],
];

function Comb() {
  return (
    <>
      {SCRAPS.map(([x, y, r, c], i) => (
        <g key={i} className="art-jump" style={vars({ '--d': `${(i % 5) * 45}ms`, '--up': `${-34 - (i % 4) * 5}px` })}>
          <path d="M-7 -5L2 -8L8 -2L5 6L-5 7Z" fill={c} transform={`translate(${x} ${y}) rotate(${r})`} />
        </g>
      ))}
      <g className="art-sway">
        <path d="M28 22h104q8 0 8 8v6q0 6-6 6H26q-6 0-6-6v-6q0-8 8-8Z" fill="#0d6b60" stroke="#fffaf0" strokeWidth="4" />
        <path d="M32 29h96" stroke="#5cc4b4" strokeWidth="3.5" strokeLinecap="round" />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={26 + i * 8.1} y="40" width="4.4" height="24" rx="2" fill="#0d6b60" />
        ))}
      </g>
    </>
  );
}

const SLICES: [number, string][] = [[84, '#2746e0'], [60, '#fff3d6'], [60, '#0c8f7f'], [72, '#ffcf33'], [84, '#3a0f2e']];
const onCircle = (deg: number, r: number) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r].map((n) => n.toFixed(1));

function Pie() {
  return (
    <g transform="translate(80 66)">
      <ellipse cx="4" cy="9" rx="52" ry="50" fill="#2a0a12" opacity=".2" />
      {SLICES.map(([deg, colour], i) => {
        const from = SLICES.slice(0, i).reduce((sum, [d]) => sum + d, -90);
        const [x, y] = onCircle(from + deg / 2, 9);
        return (
          <path
            key={i}
            className="art-slice"
            d={`M0 0L${onCircle(from, 48).join(' ')}A48 48 0 0 1 ${onCircle(from + deg, 48).join(' ')}Z`}
            fill={colour}
            stroke="#fffaf0"
            strokeWidth="3"
            strokeLinejoin="round"
            style={vars({ '--x': `${x}px`, '--y': `${y}px`, '--d': `${i * 40}ms` })}
          />
        );
      })}
    </g>
  );
}

function Cloud() {
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} className="art-rain" d={`M${38 + i * 11} ${74 + (i % 3) * 5}l-4 13`} stroke="#bfe6ff" strokeWidth="3.4" strokeLinecap="round" style={vars({ '--d': `${((i * 37) % 11) * 45}ms` })} />
      ))}
      <path className="art-bolt" d="M86 66L70 92h12l-6 22 24-30H87l8-18Z" fill="#ffcf33" stroke="#fffaf0" strokeWidth="3" strokeLinejoin="round" />
      <g className="art-sway">
        <path d="M40 72a21 21 0 0 1 2-42a29 29 0 0 1 53-8a24 24 0 0 1 32 24a14 14 0 0 1-3 26Z" fill="#e9f1f3" stroke="#fffaf0" strokeWidth="4" strokeLinejoin="round" />
        <path d="M44 62a13 13 0 0 1 3-25M66 34a20 20 0 0 1 20-11M98 44a15 15 0 0 1 20 4" fill="none" stroke="#b7cbd1" strokeWidth="4" strokeLinecap="round" />
      </g>
    </>
  );
}

/** The landing page's three lessons as small paper pictures; they play when their card (`.art-host`) is touched. */
export function SubjectArt({ id, className = '' }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 160 124" className={`overflow-visible ${className}`} aria-hidden="true">
      {id === 'math' ? <Pie /> : id === 'english' ? <Cloud /> : <Comb />}
    </svg>
  );
}

export function Kite({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-34 -40 68 112" className={`overflow-visible ${className}`} aria-hidden="true">
      <path d="M0 34Q12 44 0 52T4 70" fill="none" stroke="#d92413" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
      <path d="M0 -36L28 -2L0 36L-28 -2Z" fill="#fffaf0" stroke="#fffaf0" strokeWidth="6" strokeLinejoin="round" />
      <path d="M0 -36L28 -2H0Z" fill="#f2331f" />
      <path d="M0 -36L-28 -2H0Z" fill="#1f53d6" />
      <path d="M0 36L28 -2H0Z" fill="#ffcf33" />
      <path d="M0 36L-28 -2H0Z" fill="#f2331f" />
      <circle cy="-2" r="8" fill="#fffaf0" />
    </svg>
  );
}

export function DidiFace({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-30 -32 60 60" className="shrink-0 overflow-visible" aria-hidden="true">
      <circle r="28" cy="-2" fill="#fffaf0" />
      <path d="M-24 2C-30 -36 30 -36 24 2Q22 18 12 20H-12Q-22 18 -24 2Z" fill="#241712" />
      <path d="M-20 -4C-20 -26 20 -26 20 -4C21 12 10 22 0 22C-10 22 -21 12 -20 -4Z" fill="#d39a68" />
      <path d="M1 -24C-20 -26 -28 -8 -23 6C-20 -6 -10 -14 1 -16C12 -14 20 -6 23 6C28 -8 21 -26 1 -24Z" fill="#241712" />
      <circle cy="-9" r="2" fill="#d92413" />
      <circle cx="-8" cy="1" r="3" fill="#2a1712" />
      <circle cx="8" cy="1" r="3" fill="#2a1712" />
      <path d="M-7 10Q0 17 7 10Z" fill="#7d1a26" stroke="#2a1712" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M17 -16L28 -25" stroke="#2f9e6e" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export type TabArt = 'home' | 'tasks' | 'revision' | 'progress' | 'settings';

const TAB: Record<TabArt, ReactNode> = {
  home: (
    <>
      <path d="M6 14h20v13H6Z" fill="#fff3d6" stroke="#caa65a" strokeWidth="1.5" />
      <path d="M2.5 15.5L16 4l13.5 11.5Z" fill="#d92413" />
      <path d="M13 19h6v8h-6Z" fill="#0d6b60" />
    </>
  ),
  tasks: (
    <>
      <path d="M6 4h20v24H6Z" fill="#fff3d6" stroke="#caa65a" strokeWidth="1.5" />
      <path d="M10 16l5 5L27 8" fill="none" stroke="#d92413" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  revision: (
    <>
      <path d="M5 6h22v21H5Z" fill="#1f53d6" />
      <path d="M8 4h19v20H8Z" fill="#fffefa" stroke="#1f53d6" strokeWidth="1.5" />
      <path d="M12 10h11M12 14.5h11M12 19h7" stroke="#f08a94" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  progress: (
    <>
      <path d="M4 18h6v10H4Z" fill="#0c8f7f" />
      <path d="M13 13h6v15h-6Z" fill="#1f53d6" />
      <path d="M22 16h6v12h-6Z" fill="#d92413" />
      <path d="M16 1l1.600 3.300 3.600.5-2.600 2.500.6 3.600L16 9.200l-3.200 1.700.6-3.600-2.600-2.500 3.600-.5Z" fill="#e58a00" />
    </>
  ),
  settings: (
    <>
      <path d="M13.500 3h5l.8 3.600 2.200 1.200 3.500-1.200 2.500 4.300-2.700 2.500v2.400l2.700 2.500-2.500 4.300-3.500-1.200-2.200 1.200-.8 3.600h-5l-.8-3.600-2.200-1.200L7 22.600l-2.500-4.300 2.700-2.500v-2.400L4.500 10.900 7 6.600l3.500 1.200 2.200-1.200Z" fill="#8e1b4e" transform="translate(0 1.400)" />
      <circle cx="16" cy="16" r="4.600" fill="#ffcf33" />
    </>
  ),
};

export function TabIcon({ name }: { name: TabArt }) {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" className="tab-art" aria-hidden="true">
      {TAB[name]}
    </svg>
  );
}
