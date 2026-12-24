// Fake time for every page and iframe, so the film renders one exact frame at a time, however slow the machine is.
// tick(dt) moves the clock, timers, requestAnimationFrame and every CSS / WAAPI animation forward by dt ms.
(() => {
  let now = 0,
    id = 1;
  const RealDate = Date,
    base = new RealDate(2026, 11, 28, 18, 42).getTime(),
    timers = new Map(),
    seen = new WeakSet();
  let frames = new Map();
  performance.now = () => now;
  window.Date = class extends RealDate {
    constructor(...a) {
      a.length ? super(...a) : super(base + now);
    }
    static now() {
      return base + now;
    }
  };
  window.setTimeout = (fn, ms = 0, ...a) => (timers.set(id, { at: now + Math.max(0, +ms || 0), fn, a }), id++);
  window.setInterval = (fn, ms = 0, ...a) => (
    timers.set(id, { at: now + Math.max(1, +ms || 0), fn, a, every: Math.max(1, +ms || 0) }),
    id++
  );
  window.clearTimeout = window.clearInterval = (i) => timers.delete(i);
  window.requestAnimationFrame = (fn) => (frames.set(id, fn), id++);
  window.cancelAnimationFrame = (i) => frames.delete(i);
  navigator.vibrate = () => true;

  window.tick = (dt) => {
    // animations made before this frame move on by dt; ones made during it start at 0
    for (const a of document.getAnimations()) {
      if (!seen.has(a)) {
        seen.add(a);
        if (a.playState === 'paused') continue;
        a.driven = true;
      }
      if (!a.driven) continue;
      const end = a.effect.getComputedTiming().endTime,
        t = a.fresh === false ? a.currentTime + dt : 0; // real time may have run since it was made
      a.fresh = false;
      a.pause();
      if (t >= end && Number.isFinite(+end)) a.finish();
      else a.currentTime = t;
    }
    now += dt;
    for (;;) {
      const due = [...timers].filter(([, t]) => t.at <= now).sort((x, y) => x[1].at - y[1].at)[0];
      if (!due) break;
      const [i, t] = due;
      t.every ? (t.at += t.every) : timers.delete(i);
      typeof t.fn === 'function' && t.fn(...t.a);
    }
    const run = frames;
    frames = new Map();
    run.forEach((fn) => fn(now));
  };
})();
