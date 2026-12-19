import { lazy, type ComponentType } from 'react';

/**
 * Like React.lazy, but once the code has arrived (also through `preload()`) it renders directly. A plain lazy
 * component suspends on every first render, and React keeps a fallback it has shown for at least 300 ms.
 */
export function preloadable<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  let ready: ComponentType<P> | null = null;
  let pending: Promise<{ default: ComponentType<P> }> | null = null;
  const preload = () =>
    (pending ??= load().then(
      (m) => {
        ready = m.default;
        return m;
      },
      (err: unknown) => {
        pending = null;
        throw err;
      },
    ));
  const Lazy = lazy(preload);
  function Preloadable(props: P) {
    const Ready = ready;
    return Ready ? <Ready {...props} /> : <Lazy {...props} />;
  }
  return Object.assign(Preloadable, { preload });
}
