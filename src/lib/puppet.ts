export interface Puppet {
  want: Record<string, number>;
  readonly air: boolean;
  read(): boolean;
  local(clientX: number, clientY: number): [number, number];
  face(name: 'calm' | 'curious' | 'think' | 'smile' | 'joy' | 'wow' | 'scared' | 'cheeky' | 'dizzy'): void;
  look(x: number, y: number): void;
  hop(speed: number): void;
  poke(): void;
  tick(dt: number): void;
}

export type PuppetKind = 'didi' | 'girl' | 'pal' | 'boy' | 'kite';

interface Engine {
  make(svg: SVGSVGElement, kind: PuppetKind, calm: boolean): Puppet;
}

declare global {
  interface Window {
    Puppet?: Engine;
  }
}

let loading: Promise<Engine> | undefined;

/** The landing page has no build step, so the engine is one plain script in public/ that both load. */
export function loadPuppets(): Promise<Engine> {
  loading ??= new Promise((resolve, reject) => {
    if (window.Puppet) return resolve(window.Puppet);
    const script = document.createElement('script');
    script.src = '/welcome/puppet.js';
    script.onload = () => (window.Puppet ? resolve(window.Puppet) : reject(new Error('puppet.js did not define Puppet.')));
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error('puppet.js could not be loaded.'));
    };
    document.head.append(script);
  });
  return loading;
}
