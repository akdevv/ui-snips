// ---- Today banners ----

// every banner Today can show, in priority order (at most 3 at once)
const BANNERS = {
  sync: () => syncHTML(),
  stale: () => watchCard(),
  mem: () => memHTML(),
  plan: () => planHTML(),
  missed: () => missHTML(),
  auto: () => autoHTML(),
  best: () => bestHTML('pulldown'),
  best5k: () => bestHTML('run'),
};
const dismissed = new Set(JSON.parse(sessionStorage.getItem('kurl-gone') || '[]'));
const momentHTML = (k, i) =>
  BANNERS[k]().replace('<article class="', `<article data-m="${k}" style="--d:${i}" class="moment bnm `);
// banners on Today = a stacked deck: the top one in full, the next ones peek out underneath as layered edges.
// The stack is as tall as the banner on top, so different banner sizes never leave gaps.
// Today shows only what's true's data (synced, membership 71 days out); ?moments=all shows the whole set in order
const SHOWN = PARAMS.get('moments') === 'all' ? Object.keys(BANNERS) : ['plan', 'best', 'best5k'];
const momentsHTML = () => {
  const list = SHOWN.filter((k) => !dismissed.has(k)).slice(0, 3);
  return list.length
    ? `<div class="moments intro" id="moments"><div class="mstack">${list.map(momentHTML).join('')}</div></div>`
    : '';
};
// the back cards are sized to the front one (only their bottom edge shows)
const stackFit = (st) => {
  const f = st.firstElementChild;
  if (f) st.style.setProperty('--fh', f.offsetHeight + 'px');
  st.dataset.n = st.children.length;
};
new MutationObserver(() =>
  document.querySelectorAll('.mstack:not([data-fit])').forEach((st) => {
    st.dataset.fit = 1;
    stackFit(st);
  }),
).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', () => document.querySelectorAll('.mstack').forEach(stackFit));

// drag the top banner, tuned after Apple's "Designing Fluid Interfaces" (WWDC18 803):
//  · springs are set by response (s) + damping ratio, mass 1: k = (2π/response)², c = 4π·ζ/response
//  · the card tracks the finger almost 1:1 (a very fast critically-damped spring smooths jitter), with a slight pick-up give
//  · up/down = UIScrollView's rubber band: (1 − 1/(x·0.55/d + 1))·d
//  · on release, velocity from the last ~80 ms is projected forward (deceleration .99) to decide: throw away or come home
//  · every phase hands its velocity to the next spring, and the card can be caught again mid-motion
//  · the card below is revealed as the top one leaves, and the whole stack grows to it, so the tiles below glide instead of being covered
const PEEK = [
  [1, 0],
  [0.95, 9],
  [0.9, 18],
]; // [scale, drop px] for front, 2nd, 3rd
const springFrom = (response, z) => ({ k: ((2 * Math.PI) / response) ** 2, c: (4 * Math.PI * z) / response });
const TRACK = springFrom(0.07, 1),
  HOME = springFrom(0.42, 0.78),
  AWAY = springFrom(0.32, 1),
  PRESS = springFrom(0.2, 0.9);
const rubber = (x, d) => Math.sign(x) * (1 - 1 / ((Math.abs(x) * 0.55) / d + 1)) * d;
const grip = (v, D) => v - 0.4 * D * Math.tanh(v / D); // pick-up: the first ~24 px give at 60%, then 1:1
const project = (v) => ((v / 1000) * 0.99) / (1 - 0.99); // where a flick would coast to (px)
const ease = (t) => t * t * (3 - 2 * t);
let swipe = null,
  activeBody = null; // sw = the finger, bd = the body
const bodyFor = (m) => {
  if (activeBody?.m === m) return activeBody;
  const n = m.nextElementSibling,
    st = m.parentNode;
  let nh = 0;
  if (n) {
    n.getAnimations().forEach((a) => a.cancel());
    n.style.height = 'auto';
    nh = n.offsetHeight;
    n.style.height = '';
  }
  return (activeBody = {
    m,
    n,
    st,
    fh: m.offsetHeight,
    nh,
    pad: parseFloat(getComputedStyle(st).paddingBottom) || 0,
    w: m.offsetWidth,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    s: 1,
    vs: 0,
    tx: 0,
    ty: 0,
    ts: 1,
    mode: 'held',
    raf: 0,
    last: 0,
  });
};
const step = (b, k, v, t, P, dt) => {
  b[v] += (-P.k * (b[k] - t) - P.c * b[v]) * dt;
  b[k] += b[v] * dt;
};
function paintBody(b) {
  const { m, n, st } = b,
    rot = Math.max(-8, Math.min(8, b.x / 40 + b.vx * 0.0015));
  m.style.translate = `${b.x}px ${b.y}px`;
  m.style.rotate = `${rot}deg`;
  m.style.scale = b.s;
  m.style.opacity = Math.max(0, Math.min(1, 1 - (Math.abs(b.x) - b.w * 0.55) / (b.w * 0.5)));
  if (n) {
    const d = Math.abs(b.x) + Math.abs(b.y) * 0.5,
      p = ease(Math.min(1, d / (b.w * 0.45))),
      q = Math.min(1, d / 36),
      h = b.fh + (b.nh - b.fh) * p;
    n.style.scale = PEEK[1][0] + (1 - PEEK[1][0]) * p;
    n.style.translate = `0 ${PEEK[1][1] * (1 - p)}px`;
    n.style.setProperty('--cv', (1 - q).toFixed(3));
    n.style.height = h + 'px';
    st.style.height = Math.max(b.fh, h) + b.pad + 'px';
  }
}
function settle(b) {
  b.raf = 0;
  activeBody = null;
  ['translate', 'rotate', 'scale', 'height', 'opacity'].forEach((k) => {
    b.m.style[k] = '';
    b.n && (b.n.style[k] = '');
  });
  b.n?.style.removeProperty('--cv');
  b.st.style.height = '';
}
function runBody(b) {
  if (b.raf) return;
  b.last = performance.now();
  const f = (now) => {
    const dt = Math.min(1 / 30, (now - b.last) / 1000);
    b.last = now;
    const P = b.mode === 'held' ? TRACK : b.mode === 'away' ? AWAY : HOME;
    for (let i = 0; i < 4; i++) {
      step(b, 'x', 'vx', b.tx, P, dt / 4);
      step(b, 'y', 'vy', b.ty, P, dt / 4);
      step(b, 's', 'vs', b.ts, PRESS, dt / 4);
    } // 4 substeps: stiff springs stay stable
    paintBody(b);
    if (b.mode === 'away' && Math.abs(b.x) > b.w * 1.02) {
      b.raf = 0;
      activeBody = null;
      b.st.style.height = '';
      dismiss(b.m);
      return;
    }
    if (
      b.mode === 'home' &&
      Math.abs(b.x) + Math.abs(b.y) < 0.25 &&
      Math.abs(b.vx) + Math.abs(b.vy) < 6 &&
      Math.abs(b.s - 1) < 0.001
    )
      return settle(b);
    b.raf = requestAnimationFrame(f);
  };
  b.raf = requestAnimationFrame(f);
}
document.addEventListener('pointerdown', (e) => {
  const m = e.target.closest('.mstack > .moment:first-child');
  if (!m || e.target.closest('button, .cat') || activeBody?.mode === 'away') return;
  m.getAnimations().forEach((a) => a.cancel());
  const b = bodyFor(m);
  b.mode = 'held';
  b.tx = b.x;
  b.ty = b.y;
  b.ts = 0.975; // a touch presses it in a hair; a moving card stops in your hand
  swipe = { b, x0: e.clientX, y0: e.clientY, ox: b.x, oy: b.y, on: false, hist: [[e.timeStamp, e.clientX, e.clientY]] };
  if (!REDUCED_MOTION.matches) runBody(b);
});
document.addEventListener('pointermove', (e) => {
  if (!swipe) return;
  const b = swipe.b,
    dx = e.clientX - swipe.x0,
    dy = e.clientY - swipe.y0;
  swipe.hist.push([e.timeStamp, e.clientX, e.clientY]);
  while (swipe.hist.length > 2 && e.timeStamp - swipe.hist[0][0] > 80) swipe.hist.shift();
  if (!swipe.on) {
    if (Math.hypot(dx, dy) < 6) return;
    swipe.on = true;
    b.ts = 1.015;
    b.m.classList.add('drag');
    navigator.vibrate?.(4);
  }
  b.tx = swipe.ox + grip(dx, 24);
  b.ty = rubber(swipe.oy + dy, 60);
  if (REDUCED_MOTION.matches) {
    b.x = b.tx;
    b.y = b.ty;
    paintBody(b);
  }
});
const endSwipe = () => {
  if (!swipe) return;
  const { b, on, hist } = swipe;
  swipe = null;
  b.m.classList.remove('drag');
  b.ts = 1;
  const [t0, x0, y0] = hist[0],
    [t1, x1, y1] = hist.at(-1),
    dt = Math.max(8, t1 - t0),
    stale = performance.now() - t1 > 80;
  const vx = stale ? 0 : ((x1 - x0) / dt) * 1000,
    vy = stale ? 0 : ((y1 - y0) / dt) * 1000; // finger speed, px/s
  const ahead = b.tx + project(vx); // decide from where the finger put it, not where the card has caught up to
  if (on && Math.abs(ahead) > b.w * 0.45) {
    // thrown: a spring to just past the edge, starting at the finger's speed
    navigator.vibrate?.(8);
    if (REDUCED_MOTION.matches) {
      activeBody = null;
      dismiss(b.m);
      return;
    }
    const dir = Math.sign(ahead);
    b.mode = 'away';
    b.tx = dir * (b.w + 80);
    b.ty = b.y + rubber(project(vy) * 0.3, 30);
    b.vx = vx;
    b.vy = vy * 0.5;
    return runBody(b);
  }
  b.mode = 'home';
  b.tx = b.ty = 0;
  b.vx = vx;
  b.vy = vy; // comes home carrying the flick: swings a little past, then settles
  if (REDUCED_MOTION.matches) return settle(b);
  runBody(b);
};
document.addEventListener('pointerup', endSwipe);
document.addEventListener('pointercancel', endSwipe);
// fly off along (ux, uy) (a unit-ish direction), keeping the throw's speed v (px/ms)
const flingOut = (m, ux, uy = 0, v = 1.2) => {
  const [fx, fy] = (m.style.translate || '0px 0px').split(' ').map((n) => parseFloat(n) || 0),
    n = Math.hypot(ux, uy) || 1,
    dist = m.offsetWidth + 120,
    tx = fx + (ux / n) * dist,
    ty = fy + (uy / n) * dist,
    d = Math.max(180, Math.min(380, dist / Math.max(0.8, Math.abs(v))));
  navigator.vibrate?.(8);
  return m
    .animate(
      [
        { translate: `${fx}px ${fy}px`, rotate: m.style.rotate || '0deg', opacity: 1 },
        { translate: `${tx}px ${ty}px`, rotate: `${Math.sign(ux || 1) * 16}deg`, opacity: 0.2 },
      ],
      { duration: d, easing: 'cubic-bezier(.25, .7, .45, 1)', fill: 'forwards' },
    )
    .finished.then(() => dismiss(m));
};
const dismissOut = (m) => (m.closest('.mstack') ? flingOut(m, -1) : Promise.resolve(dismiss(m)));
// the next card steps forward (scale + drop spring to the front pose, its content fades in), the stack's height springs to the new front
function dismiss(m) {
  dismissed.add(m.dataset.m);
  sessionStorage.setItem('kurl-gone', JSON.stringify([...dismissed]));
  const st = m.parentNode,
    wrap = st?.closest('.moments');
  if (!st) return;
  const h0 = st.offsetHeight,
    rest = [...st.children].filter((c) => c !== m);
  st.getAnimations().forEach((a) => a.cancel());
  const hs = rest.map((c) => c.offsetHeight);
  const was = rest.map((c) => [
    c.style.scale || PEEK[[...st.children].indexOf(c)][0],
    c.style.translate || `0 ${PEEK[[...st.children].indexOf(c)][1]}px`,
  ]);
  const shown = rest[0] && rest[0].style.getPropertyValue('--cv') === '0';
  if (rest.length) {
    m.remove();
    rest.forEach((c) => {
      c.style.scale = c.style.translate = c.style.height = '';
      c.style.removeProperty('--cv');
    });
  }
  if (!rest.length) {
    // last one gone: drop the empty deck at once and FLIP whatever sits below it up into the space,
    // on the iOS sheet curve (no overshoot, so nothing bounces past its final place); a small stagger lets the rows settle in turn
    const below = [...wrap.parentNode.children].filter(
      (el) => wrap.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const tiles = below.flatMap((el) => (el.id === 'tilewrap' ? [...el.querySelectorAll('.tiles > *')] : [el]));
    const t0 = tiles.map((el) => el.getBoundingClientRect().top); // measured while the deck still holds its space
    wrap.remove();
    if (REDUCED_MOTION.matches) return;
    tiles.forEach((el, i) => {
      const d = t0[i] - el.getBoundingClientRect().top;
      if (Math.abs(d) < 0.5) return;
      el.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], {
        duration: 520,
        delay: Math.min(i, 5) * 22,
        easing: 'cubic-bezier(.32, .72, 0, 1)',
        fill: 'backwards',
        composite: 'add',
      });
    });
    return;
  }
  st.style.height = '';
  stackFit(st);
  rest.forEach((c, i) => {
    const h1 = c.offsetHeight;
    c.animate(
      [
        { scale: was[i][0], translate: was[i][1], height: hs[i] + 'px' },
        { scale: PEEK[i][0], translate: `0 ${PEEK[i][1]}px`, height: h1 + 'px' },
      ],
      SPRINGS.soft,
    );
  });
  if (!shown)
    [...rest[0].children].forEach((k, i) =>
      k.animate(
        [
          { opacity: 0, translate: '0 6px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 320, delay: 60 + i * 40, easing: 'ease-out', fill: 'backwards' },
      ),
    );
  st.animate([{ height: h0 + 'px' }, { height: st.offsetHeight + 'px' }], SPRINGS.soft);
}
document.addEventListener('click', (e) => {
  const l = e.target.closest('.moment .later');
  if (l && !l.closest('.cat')) {
    dismissOut(l.closest('.moment'));
    return;
  }
});

// ---- sync failing banner ----

let lastTry = Date.now() - 2 * 60e3;
const ago = () => {
  const m = Math.floor((Date.now() - lastTry) / 60e3);
  return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : `${Math.floor(m / 60)}h ago`;
};
const RETRY_STATES = { idle: ['Retry', ''], ok: ['Retry', ''], busy: ['Retrying', 'busy'], fail: ['Still offline', 'fail'] };
const SYNC_OK = ['Back in sync', '<em>12 changes</em> sent<i class="sep"></i>just now'];
let syncWorks = false;
const syncHTML = () => `<article class="bx bn gs bad sy sync1 bg3"><div class="hd"><i class="lead">${ICONS['globe-x']}</i>
    <div class="m"><b class="t">Can't reach your server</b><p class="s"><em>12 pending</em><i class="sep"></i>tried <span class="lt">${ago()}</span></p></div>
    <button class="pill rt" data-retry><span class="ico">${ICONS['arrow-clockwise']}<svg class="arc" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="24 14"/></svg></span><span class="lb">Retry</span></button></div></article>`;

// Retry: the pill's width springs between labels, the label crossfades, the icon swaps arrow → spinning arc
function setRT(b, st) {
  setPill(b, RETRY_STATES[st][0], RETRY_STATES[st][1]);
}
function setPill(b, label, cls) {
  const lb = b.querySelector('.lb'),
    w0 = b.offsetWidth;
  b.classList.remove('busy', 'fail', 'ext');
  cls && b.classList.add(cls);
  lb.textContent = label;
  if (REDUCED_MOTION.matches) return;
  const w1 = b.offsetWidth;
  b.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], SPRINGS.snappy);
  lb.animate(
    [
      { opacity: 0, translate: '0 5px', filter: 'blur(2px)' },
      { opacity: 1, translate: '0 0', filter: 'blur(0)' },
    ],
    { duration: 220, easing: 'ease-out' },
  );
}
// banner action pills: press = soft squash + a shade that pools under the finger + the icon winds back; release = a springy pop back
const PILLS = '[data-retry], [data-prun], [data-fix], [data-wsync], [data-renew], [data-do], [data-skip]',
  POP = { k: 320, c: 14 };
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest(PILLS);
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--px', e.clientX - r.left + 'px');
  b.style.setProperty('--py', e.clientY - r.top + 'px');
  b.classList.add('down');
  springTo(b, { sx: 0.95, sy: 0.9 }, PHYS.press);
  navigator.vibrate?.(4);
});
['pointerup', 'pointercancel'].forEach((ev) =>
  document.addEventListener(
    ev,
    () =>
      document.querySelectorAll(PILLS).forEach((b) => {
        b.classList.remove('down');
        b._sp && b._sp.sx.to !== 1 && springTo(b, { sx: 1, sy: 1 }, POP);
      }),
    true,
  ),
);
document.addEventListener('pointermove', (e) => {
  const b = document.querySelector(
    PILLS.split(', ')
      .map((x) => x + '.down')
      .join(', '),
  );
  if (b && !b.contains(document.elementFromPoint(e.clientX, e.clientY))) {
    b.classList.remove('down');
    springTo(b, { sx: 1, sy: 1 }, POP);
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-retry]');
  if (!b || b.classList.contains('busy') || b.classList.contains('fail')) return;
  const card = b.closest('.sy');
  navigator.vibrate?.(8);
  setRT(b, 'busy');
  setTimeout(() => {
    lastTry = Date.now();
    document.querySelectorAll('.sy .lt').forEach((x) => (x.textContent = ago()));
    if (syncWorks) {
      // it worked: the tint glides red → green, the globe becomes a tick, the pill steps away, then the banner leaves
      const t = card.querySelector('.t'),
        sub = card.querySelector('.s'),
        lead = card.querySelector('.lead');
      setRT(b, 'ok');
      card.classList.add('ok');
      swapIn(t, SYNC_OK[0]);
      swapIn(sub, SYNC_OK[1]);
      swapIn(lead, ICONS['check-reg']);
      navigator.vibrate?.([10, 60, 10]);
      setTimeout(() => dismissOut(card), 1800);
      return;
    }
    syncWorks = true;
    setRT(b, 'fail');
    if (!REDUCED_MOTION.matches) {
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
    }
    navigator.vibrate?.([20, 40, 20]);
    setTimeout(() => setRT(b, 'idle'), 1800);
  }, 1500);
});
setInterval(() => document.querySelectorAll('.sy .lt').forEach((x) => (x.textContent = ago())), 15e3);
// Backup & sync top card: the sync banner's pill, at a fixed width (no width animation = no jank). Tap → "Syncing" (icon → spinning arc) → "Synced" → "Sync now".
// One run at a time: locked from the tap until it's back to "Sync now".
const swapLabel = (b, txt) => {
  const lb = b.querySelector('.lb');
  if (REDUCED_MOTION.matches) {
    lb.textContent = txt;
    return;
  }
  lb.animate(
    [
      { opacity: 1, translate: '0 0' },
      { opacity: 0, translate: '0 -4px' },
    ],
    { duration: 110, easing: 'ease-in', fill: 'forwards' },
  ).finished.then(() => {
    lb.textContent = txt;
    lb.animate(
      [
        { opacity: 0, translate: '0 4px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 200, easing: 'cubic-bezier(.2, 0, 0, 1)', fill: 'forwards' },
    );
  });
};
// a banner pill that runs a task: data-prun = "busy|done|idle" labels, data-pt = "busy title|done title", data-ps = sub line when done, data-then = what follows.
// Fixed width, label slide + fade, icon → spinning arc, double haptic when done; locked from the tap until it's idle again.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-prun]');
  if (!b || b.dataset.lock) return;
  b.dataset.lock = 1;
  b.setAttribute('aria-disabled', 'true');
  const [busy, done, idle] = b.dataset.prun.split('|'),
    [tb, td] = (b.dataset.pt || '|').split('|'),
    card = b.closest('.bksy'),
    t = card.querySelector('.t'),
    sub = card.querySelector('.s'),
    t0 = t.innerHTML;
  navigator.vibrate?.(8);
  b.classList.add('busy');
  swapLabel(b, busy);
  tb && swapIn(t, tb);
  setTimeout(() => {
    b.classList.remove('busy');
    swapLabel(b, done);
    navigator.vibrate?.([10, 60, 10]);
    swapIn(t, td || t0);
    b.dataset.ps && swapIn(sub, b.dataset.ps);
    card.classList.add('ok');
    if (b.dataset.then === 'hc-on') {
      setTimeout(() => {
        localStorage.setItem('kurl-hc', 'on');
        main.innerHTML = SCREENS.hc();
      }, 900);
      return;
    }
    setTimeout(() => {
      swapLabel(b, idle);
      setTimeout(() => {
        delete b.dataset.lock;
        b.removeAttribute('aria-disabled');
      }, 320);
    }, 1500);
  }, 1400);
});
// ---- watch data banner ----

const SPINNER =
  '<svg class="arc" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="24 14"/></svg>';
// a round watch with a rotating bezel (Galaxy Watch Classic): bezel dots spin while syncing, the hands give way to a tick when data is back
const WATCH_ICON = `<svg class="wsvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M8.7 5.7 9.3 2.7h5.4l.6 3M8.7 18.3l.6 3h5.4l.6-3"/><circle cx="12" cy="12" r="7"/><circle class="bz" cx="12" cy="12" r="5.4" stroke-width="1.2" stroke-dasharray=".01 2.827"/>
    <path class="hds" d="M12 12V9.6M12 12l1.8 1"/><path class="ck" d="m9.6 12.1 1.7 1.7 3.1-3.3" pathLength="1"/><path d="M19.4 10.3v1M19.4 12.7v1"/></svg>`;
// states: behind (a warning, not an error) → syncing → still no data | back (then it dismisses itself)
const WATCH_STATES = {
  warn: { t: "Your watch hasn't synced", s: '<em>2 days</em> behind<i class="sep"></i>last Sat', p: ['Sync', ''] },
  busy: { t: "Your watch hasn't synced", s: 'Checking Health Connect…', p: ['Syncing', 'busy'] },
  fail: { t: 'Still no new data', s: 'Check Samsung Health', p: ['Open', 'ext'] },
  ok: { t: 'Watch data is back', s: '<em>Synced</em><i class="sep"></i>steps, sleep, 1 run', p: ['Sync', ''] },
};
let nextOK = false;
const watchCard = () => {
  const c = WATCH_STATES.warn;
  return `<article class="bx bn gs sy wd2" data-ws="warn"><div class="hd"><i class="lead">${WATCH_ICON}</i>
    <div class="m"><b class="t">${c.t}</b><p class="s">${c.s}</p></div>
    <button class="pill rt" data-wsync><span class="ico">${ICONS['arrow-clockwise'].replace('<svg', '<svg class="a1"')}${ICONS['arrow-up-right'].replace('<svg', '<svg class="a2"')}${SPINNER}</span><span class="lb">${c.p[0]}</span></button></div></article>`;
};
const swapIn = (el, html) => {
  if (el.innerHTML === html) return;
  if (REDUCED_MOTION.matches) {
    el.innerHTML = html;
    return;
  }
  el.animate(
    [
      { opacity: 1, translate: '0 0' },
      { opacity: 0, translate: '0 -4px' },
    ],
    { duration: 120, easing: 'ease-in' },
  ).onfinish = () => {
    el.innerHTML = html;
    el.animate(
      [
        { opacity: 0, translate: '0 5px', filter: 'blur(2px)' },
        { opacity: 1, translate: '0 0', filter: 'blur(0)' },
      ],
      { duration: 240, easing: 'ease-out' },
    );
  };
};
document.addEventListener('click', (e) => {
  const x = e.target.closest('[data-close]');
  if (x) {
    navigator.vibrate?.(4);
    dismissOut(x.closest('.bx'));
  }
});

function setWS(card, st) {
  const c = WATCH_STATES[st];
  card.dataset.ws = st;
  card.classList.toggle('ok', st === 'ok');
  card.classList.toggle('spin', st === 'busy');
  swapIn(card.querySelector('.t'), c.t);
  swapIn(card.querySelector('.s'), c.s);
  setPill(card.querySelector('.rt'), c.p[0], c.p[1]);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-wsync]');
  if (!b) return;
  const card = b.closest('.wd2');
  if (['busy', 'ok'].includes(card.dataset.ws)) return;
  navigator.vibrate?.(8);
  setWS(card, 'busy');
  setTimeout(() => {
    if (!nextOK) {
      nextOK = true;
      setWS(card, 'fail');
      navigator.vibrate?.(15);
      if (!REDUCED_MOTION.matches) {
        card.classList.remove('nudge');
        void card.offsetWidth;
        card.classList.add('nudge');
      }
      return;
    }
    setWS(card, 'ok');
    navigator.vibrate?.([10, 60, 10]);
    setTimeout(() => dismissOut(card), 1800);
  }, 1500);
});
// ---- new best: a celebration, quiet. Missed's surface + answers, membership's number top-right ----
// reward coin: half 2D, half 3D, a bit cartoony. Red coin with a darker edge underneath (its thickness), a flat rim,
// a cel-shaded face (light top half), one hard highlight, and a flat white trophy stamped in the middle (40 grid)
const COIN_ICON = `<svg class="coin" viewBox="0 0 48 48" aria-hidden="true"><defs>
    <linearGradient id="cnR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a70"/><stop offset=".5" stop-color="#ec3024"/><stop offset="1" stop-color="#b8170d"/></linearGradient>
    <linearGradient id="cnF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9251a"/><stop offset="1" stop-color="#ff5348"/></linearGradient>
    <clipPath id="cnH"><rect x="24" y="0" width="24" height="48"/></clipPath></defs>
    <ellipse cx="24" cy="45" rx="13.5" ry="2" fill="#000" opacity=".25"/>
    <circle cx="24" cy="26" r="18.5" fill="#8c0f07"/>
    <path d="M6.2 26a17.8 17.8 0 0 0 35.6 0" fill="none" stroke="#6e0a04" stroke-width="2.4" stroke-dasharray="1.1 2.1" opacity=".35"/>
    <circle cx="24" cy="22.5" r="18.5" fill="url(#cnR)"/>
    <circle cx="24" cy="22.5" r="14" fill="url(#cnF)"/>
    <path d="M10.4 22.5a13.6 13.6 0 0 1 27.2 0" fill="none" stroke="#9e140a" stroke-width="1.6" opacity=".55"/>
    <path d="M10.4 22.5a13.6 13.6 0 0 0 27.2 0" fill="none" stroke="#ff8a80" stroke-width="1" opacity=".7"/>
    <path d="M9.6 15.4a16.4 16.4 0 0 1 8.2-7.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
    <g fill="#7c0c05" opacity=".5" transform="translate(.8 2.5)"><path d="M18.2 14h11.6v3.8a5.8 5.8 0 0 1-11.6 0z"/><path d="M22.7 23.4h2.6l.5 2.6h-3.6z"/><rect x="19.6" y="26" width="8.8" height="2.4" rx=".9"/>
      <path d="M18.3 15.2h-1.7a2.3 2.3 0 0 0 0 4.6h2.4M29.7 15.2h1.7a2.3 2.3 0 0 1 0 4.6h-2.4" fill="none" stroke="#7c0c05" stroke-width="1.4" stroke-linecap="round"/></g>
    <g fill="#fff" transform="translate(0 1.3)"><path d="M18.2 14h11.6v3.8a5.8 5.8 0 0 1-11.6 0z"/><path d="M22.7 23.4h2.6l.5 2.6h-3.6z"/><rect x="19.6" y="26" width="8.8" height="2.4" rx=".9"/>
      <path d="M18.3 15.2h-1.7a2.3 2.3 0 0 0 0 4.6h2.4M29.7 15.2h1.7a2.3 2.3 0 0 1 0 4.6h-2.4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></g>
    <g fill="#ffd6d2" clip-path="url(#cnH)" transform="translate(0 1.3)"><path d="M18.2 14h11.6v3.8a5.8 5.8 0 0 1-11.6 0z"/><path d="M22.7 23.4h2.6l.5 2.6h-3.6z"/><rect x="19.6" y="26" width="8.8" height="2.4" rx=".9"/></g>
    <path d="M36.5 7.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" fill="#fff"/></svg>`;
const CHART_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><path d="M5 15l4.5-4.5 3.5 3L19 7.5"/><path d="M14.5 7.5H19V12"/></svg>';
// key exercises only. Each shows its record the way that exercise is measured:
// goal = a bar toward the goal (old part chalk, the gain red) · reps = one pill per rep (the new ones red) · hist = top set, last 6 weeks (today red)
// key exercises only. Medium banner = membership's layout: header with the new number top-right, one bar, two answers.
// bar = the small tiles' language: a Steps meter toward the goal, or rep segments (double progression: fill the range, then the weight goes up)
const BEST = {
  run: {
    t: 'Longest non-stop run',
    s: '<b>3.4 km</b> more to 5K',
    w: 1.2,
    v: 1.6,
    u: 'km',
    a: 'See run',
    bar: ['meter', 1.6 / 5],
  },
  pushups: {
    t: 'Most push-ups in a row',
    s: '<b>8</b> more to 30',
    w: 18,
    v: 22,
    u: 'reps',
    a: 'See history',
    bar: ['meter', 22 / 30],
  },
  plank: {
    t: 'Longest plank',
    s: '<b>0:45</b> more to 2:00',
    w: 55,
    v: 75,
    u: 'hold',
    fmt: 'ms',
    a: 'See history',
    bar: ['meter', 75 / 120],
  },
  bench: {
    t: 'Heaviest bench press',
    s: '<b>4 more reps</b>, then 52.5 kg',
    w: 47.5,
    v: 50,
    u: 'kg',
    a: 'See history',
    bar: ['segs', 12, 8],
  },
  pulldown: {
    t: 'Heaviest lat pulldown',
    s: '<b>2 more reps</b>, then 50 kg',
    w: 45,
    v: 47.5,
    u: 'kg',
    a: 'See history',
    bar: ['segs', 12, 10],
  },
};
const fmtV = (v, b) => (b.fmt === 'ms' ? `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}` : String(v));
// goal: one meter, two joined pills (old best chalk | the gain red, meeting at 4 px) on a recessed track, a flag at the goal end
// hist: chubby step pills like the tiles' day pills, kg inside each, today red
const bestBar = (b) => {
  const [k, x, y] = b.bar;
  return k === 'meter'
    ? `<i class="bmeter"><b style="width:${x * 100}%"></b></i>`
    : `<i class="bsegs" style="--n:${x}">${Array.from({ length: x }, (_, i) => `<b class="${i < y ? 'on' : ''}" style="--k:${i}"></b>`).join('')}</i>`;
};
// confetti: thrown up and out of the number, then it falls with gravity and fades on the way down: [x, y, rotate, opacity, kind]
const BEST_CONFETTI = [
  [-150, -8, 20, 0.5, ''],
  [-120, 22, -35, 0.5, 'r'],
  [-96, -14, 60, 0.55, 'd'],
  [-70, 30, -15, 0.45, ''],
  [-44, -18, 40, 0.6, 'r'],
  [-22, 40, -60, 0.4, 'd'],
  [16, -16, 25, 0.5, ''],
  [26, 30, -30, 0.55, 'r'],
  [-182, 30, 70, 0.35, 'd'],
  [-206, -4, -20, 0.3, ''],
  [6, 56, 15, 0.35, ''],
  [-132, 58, -50, 0.3, 'r'],
  [-60, 62, 35, 0.3, 'd'],
];
const bestHTML = (k = 'pulldown') => {
  const b = BEST[k];
  return `<article class="bx bn gs ms bs" data-best="${k}"><div class="cf" aria-hidden="true">${BEST_CONFETTI.map(([x, y, r, o, c], i) => `<i class="${c}" style="--x:${x}px;--y:${y}px;--r:${r}deg;--o:${o};--dl:${(0.05 + i * 0.025).toFixed(3)}s"></i>`).join('')}</div><div class="hd"><i class="lead coin">${COIN_ICON}</i>
    <div class="m"><b class="t">${b.t}</b><p class="s">${b.s}</p></div><p class="mnum"><b data-from="${b.w}" data-to="${b.v}" data-fmt="${b.fmt || ''}">${fmtV(b.v, b)}</b><span>${b.u}</span></p></div>
    ${bestBar(b)}
    <footer class="mft2"><button class="pill sec" data-skip>Nice</button><button class="pill pri" data-do><span class="ico">${b.a === 'See run' ? ICONS['person-simple-run-fill'] : CHART_ICON}</span>${b.a}</button></footer></article>`;
};
// the number counts up from the old best to the new one when the banner arrives
// odometer: every digit rolls on its own reel from the old digit to the new one (always forward, wrapping 9 → 0),
// staggered left to right, the last digit takes one extra lap, each lands on a spring
const countUp = (el) => {
  el.dataset.done = 1;
  if (REDUCED_MOTION.matches) return;
  const ms = el.dataset.fmt === 'ms',
    dp = !ms && el.dataset.to.includes('.') ? 1 : 0,
    f = (v) => (ms ? fmtV(Math.round(v), { fmt: 'ms' }) : (+v).toFixed(dp)),
    to = f(el.dataset.to),
    from = f(el.dataset.from).padStart(to.length, ' ');
  const last = [...to].map((c) => /\d/.test(c)).lastIndexOf(true);
  el.innerHTML = [...to]
    .map((c, i) => {
      if (!/\d/.test(c)) return `<span class="sep">${c}</span>`;
      const a = /\d/.test(from[i]) ? +from[i] : 0,
        z = +c,
        steps = ((z - a + 10) % 10) + (i === last ? 10 : 0),
        seq = Array.from({ length: steps + 1 }, (_, k) => (a + k) % 10);
      return `<span class="dg"><span class="reel" style="--n:${steps};--i:${i}">${seq.map((d) => `<i>${d}</i>`).join('')}</span></span>`;
    })
    .join('');
};
new MutationObserver(() => document.querySelectorAll('.bs [data-to]:not([data-done])').forEach(countUp)).observe(document.body, {
  childList: true,
  subtree: true,
});

// ---- plan ready: Claude's draft for next week. Graphite; what changes, then missed's two answers ----
// the draft's changes, shared with the week 3 review (plan.js): [name, why, from, to, unit, short name]
const WEEK4_CHANGES = [
  ['Lat pulldown', 'Mon. You already did 47.5 on Thursday', 45, 47.5, 'kg', 'Pulldown'],
  ['DB Romanian deadlift', 'Tue. You hit 12 reps on all three sets', 22.5, 27.5, 'kg', 'Deadlift'],
  ['Wednesday core', 'Bird dog and cat–cow are out', 5, 3, 'moves', 'Wed core'],
];
const planHTML =
  () => `<article class="bx bn gs ms pr"><div class="ph"><b class="t">Week 4 plan</b><p class="s">${WEEK4_CHANGES.length} changes</p></div>
    <ul class="pch">${WEEK4_CHANGES.map(([, , f, t, u, n]) => `<li><span>${n}</span><b>${t}<u>${u}</u></b><small>was ${f}</small></li>`).join('')}</ul>
    <footer class="mft2"><button class="pill sec" data-skip>Keep this week</button><button class="pill pri" data-do>Review</button></footer></article>`;

// ---- session auto-ended: missed's sibling. What saved, whether anything's missing, two answers ----
// stopwatch with its hand stopped at 12 (24 grid, Phosphor-weight line)
const STOPWATCH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M10 2.5h4M12 2.5V6M18.2 6.8l1.3-1.3"/><path d="M12 13.5V9.5"/><circle cx="12" cy="13.5" r="1" fill="currentColor" stroke="none"/></svg>';
const autoHTML = () => `<article class="bx bn gs ms ae"><div class="hd"><i class="lead">${STOPWATCH_ICON}</i>
    <div class="m"><b class="t">Upper A ended as you left</b><p class="s">Saved at ${formatTime('19:42')} · 16 of 18 sets logged</p></div></div>
    <footer class="mft2"><button class="pill sec" data-skip>Looks right</button><button class="pill pri" data-do><span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 6h9M11 12h9M11 18h9M3.5 6l1.5 1.5L8 4.5M3.5 12l1.5 1.5L8 10.5M3.5 18l1.5 1.5L8 16.5"/></svg></span>Check sets</button></footer></article>`;

// ---- missed workout: a decision, not an alarm. Graphite, two equal-weight answers. The day: Wed morning, Lower A (Tue) skipped ----
// calendar page with an arrow carrying the day forward (24 grid, Phosphor-weight line)
const CARRY_OVER_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11V6.5A1.5 1.5 0 0 0 18.5 5h-13A1.5 1.5 0 0 0 4 6.5v12A1.5 1.5 0 0 0 5.5 20H11"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/><path d="M14 18.5h6.5M18 16l2.5 2.5L18 21"/></svg>';
const missHTML = () => `<article class="bx bn gs ms"><div class="hd"><i class="lead">${CARRY_OVER_ICON}</i>
    <div class="m"><b class="t">Lower A is still waiting</b><p class="s">Missed yesterday · 5 exercises · 50 min</p></div></div>
    <footer class="mft2"><button class="pill sec" data-skip>Skip it</button><button class="pill pri" data-do><span class="ico">${ICONS.barbell}</span>Do it today</button></footer></article>`;

document.addEventListener('click', (e) => {
  const b = e.target.closest(':is(.ms, .pr) [data-do], :is(.ms, .pr) [data-skip]');
  if (b) {
    navigator.vibrate?.(6);
    dismissOut(b.closest('.bx'));
  }
});
// ---- membership banner: the big red one. Header, the countdown as a number, a pill bar, Renew + what the membership was worth ----
// header: when + what renewing costs, how soon top-right · the bar · Renew + × under it
const memHTML = () => `<article class="bx bn rs mb"><div class="hd"><i class="lead bare">${ICONS['ticket-fill']}</i>
    <div class="m"><b class="t">Membership ends Fri 1 Jan</b><p class="s">Renew 3 months for ₹4,500</p></div><p class="mnum"><b>5</b><span>days<br>left</span></p></div>
    <div class="meter"><i style="width:94.4%"></i></div>
    <footer class="mft"><button class="pill rt" data-renew><span class="ico">${ICONS['arrow-clockwise']}</span><span class="lb">Renew</span></button><button class="mx" data-close aria-label="Dismiss">${ICONS.plus}</button></footer></article>`;
