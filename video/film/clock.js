(() => {
  const seedOf = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let now = 0, id = 0;
  const queue = new Map();
  Math.random = seedOf(8);
  performance.now = () => now;
  window.requestAnimationFrame = (f) => { queue.set(++id, f); return id; };
  window.cancelAnimationFrame = (i) => queue.delete(i);
  window.__reseed = () => { Math.random = seedOf(88); };
  window.__tick = (n = 1) => {
    for (let i = 0; i < n; i++) { now += 1000 / (window.HZ || 60); const due = [...queue.values()]; queue.clear(); due.forEach((f) => f(now)); }
  };
})();
