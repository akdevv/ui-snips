// The film: seven scenes on a 120 BPM grid (one beat = 0.5 s). Every phone and card is the real app in an iframe.
// Each scene has html, frames to warm up, cues (things that happen once) and draw(t), with t in seconds from the scene's start.
const W = 1920,
  H = 1080,
  $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---- motion ----
// spring from 0 to 1: d = how long it feels (s), b = bounce (0 = none)
const spring = (t, d = 0.6, b = 0) => {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / d,
    z = 1 - b;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
// a value that springs to a new target at each time: track(t, start, [time, target, duration, bounce], ...)
const track = (t, from, ...moves) => {
  let v = from,
    last = from;
  for (const [at, to, d, b] of moves) {
    v += (to - last) * spring(t - at, d, b);
    last = to;
  }
  return v;
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---- pieces ----
const APP = '../app/index.html',
  phone = (id, route, q = '') =>
    `<div class="phone" id="${id}"><div class="glass"><iframe src="${APP}${q}#${route}"></iframe><i class="dot"></i></div></div>`,
  card = (id, route, sel) => `<div class="card" id="${id}" data-sel="${sel}"><iframe src="${APP}#${route}"></iframe></div>`,
  head = (top, ...lines) => `<h1 class="head" style="top:${top}px">${lines.map((l) => `<span><i>${l}</i></span>`).join('')}</h1>`,
  doc = (id) => $(`#${id} iframe`).contentDocument;

// put the point (fx, fy) of a phone at (x, y) in the frame, at scale s
const place = (id, { x, y, fx = 219, fy = 470, s = 1, rz = 0, rx = 0, ry = 0 }) => {
  $('#' + id).style.transform =
    `translate(${x}px, ${y}px) perspective(2600px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s}) translate(${-fx}px, ${-fy}px)`;
};
const headline = (t, at, gap = 0.09) =>
  $$('.head i').forEach((l, i) => (l.style.transform = `translateY(${110 * (1 - spring(t - at - i * gap, 0.55, 0.12))}%)`));

// a finger on a phone: taps are [time, selector, hold seconds]
const centre = (id, sel) => {
  const r = $(sel, doc(id)).getBoundingClientRect();
  return [r.x + r.width / 2, r.y + r.height / 2];
};
const touches = {};
const down =
  (id, sel, hold = 0.12) =>
  (t) => {
    const el = $(sel, doc(id)),
      [x, y] = centre(id, sel),
      w = $(`#${id} iframe`).contentWindow,
      ev = (n) =>
        el.dispatchEvent(
          new w.PointerEvent(n, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: x, clientY: y }),
        );
    touches[id] = { x, y, at: t, hold };
    ev('pointerdown');
    cue(t + hold, () => {
      ev('pointerup');
      el.isConnected && el.click();
    });
  };
const drawTouch = (t) => {
  for (const id in touches) {
    const { x, y, at, hold } = touches[id],
      off = t - at - hold,
      d = $(`#${id} .dot`);
    d.style.opacity = off < 0 ? 1 : clamp(1 - off / 0.22);
    d.style.transform = `translate(${x + 9}px, ${y + 9}px) scale(${off < 0 ? 1.35 - 0.45 * spring(t - at, 0.18) : 0.9 + clamp(off / 0.22) * 0.5})`;
  }
};
let cues = [];
const cue = (at, fn) => cues.push({ at, fn });

const LOGO = [
  ['M0 0h104v300h-104z', 0],
  ['M118 157H182A79 79 0 0 1 261 236V300H197A79 79 0 0 1 118 221Z', 0],
  ['M118 143V79A79 79 0 0 1 197 0H261V64A79 79 0 0 1 182 143Z', 0, 1],
  ['M0 0H104V150a27 27 0 0 0 54 0V0H262V169a131 131 0 0 1 -262 0Z', 290],
  ['M0 0h104v300h-104z', 580],
  ['M118 164H179A75 75 0 0 1 254 239V300H193A75 75 0 0 1 118 225Z', 580],
  ['M118 0H187a75 75 0 0 1 0 150H118ZM166 48a27 27 0 1 0 .1 0Z', 580],
  ['M0 196H210V300H104A104 104 0 0 1 0 196Z', 870],
  ['M0 0h104v182h-104z', 870],
];
const LAND = [0, 0.125, 1.5, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875]; // when each logo block lands; the red leaf is last

const WALL = [
  ['library', 'today', 'exhist/bench'],
  ['progress', 'session/go', 'habits'],
  ['weight', 'plan', 'session/rest'],
  ['today', 'review/3', 'summary/goal'],
  ['run', 'progress', 'library'],
];
const wall = (id, q) =>
  `<div class="fill" id="${id}" style="background:${q ? '#dcdcdc' : '#0c0c0c'}"><div class="wall">${WALL.flatMap((col, c) => col.map((r, i) => phone(`${id}${c}${i}`, r, q))).join('')}</div></div>`;

// ---- scenes ----
const SCENES = [
  {
    name: 'start',
    len: 4,
    warm: 2.5,
    html: phone('p', 'today') + head(360, 'Your day,', 'ready.'),
    cues: [[2.1, down('p', '.plate', 1.15)]],
    draw(t) {
      place('p', {
        x: track(t, 960, [0.9, 1370, 0.75]),
        y: 540,
        fy: track(t, 325, [0.9, 470, 0.75], [2, 360, 1.2]),
        s: track(t, 8.2, [-0.3, 5.6, 1.5], [0.9, 1.08, 0.75], [2, 1.7, 1.2]),
        rz: track(t, -75, [-0.3, -6, 1.5], [0.9, 0, 0.75]),
      });
      headline(t, 1.15);
    },
  },
  {
    name: 'log',
    len: 6,
    warm: 2.5,
    html:
      phone('p', 'session/go') +
      head(270, 'Log', 'the', 'set.') +
      `<div class="fill rest"><div class="lay"><b></b></div><div class="lay ink"><b></b></div></div>`,
    cues: [
      [0.5, down('p', '.srow.on [data-f=kg] [data-d="1"]')],
      [1, down('p', '.srow.on [data-f=reps] [data-d="-1"]')],
      [1.25, down('p', '.srow.on [data-f=reps] [data-d="-1"]')],
      [2, down('p', '[data-log]')],
    ],
    draw(t) {
      place('p', {
        x: 1290,
        y: 540,
        fx: track(t, 219, [0, 150, 0.6], [0.8, 290, 0.6], [1.5, 219, 0.6], [2.4, 219, 0.5]),
        fy: track(t, 560, [0, 575, 0.6], [1.5, 760, 0.6], [2.35, 470, 0.6]),
        s: track(t, 2.3, [0, 2.7, 0.7], [1.5, 2.3, 0.6], [2.35, 1.08, 0.6]),
      });
      headline(t, 0.05, 0.07);
      // the phone's red screen opens out to the whole frame, then the time drains away
      const open = spring(t - 3, 0.55),
        r = $('.rest');
      r.style.visibility = t >= 3 ? 'visible' : 'hidden';
      if (t < 3) return;
      const g = $('#p iframe').getBoundingClientRect(),
        k = 1 - open;
      r.style.clipPath = `inset(${g.top * k}px ${(W - g.right) * k}px ${(H - g.bottom) * k}px ${g.left * k}px round ${56 * k}px)`;
      const p = clamp((t - 3) / 2.5),
        left = Math.max(0, 1 - (0.015 * p + 0.985 * p ** 2.6)),
        s = Math.ceil(left * 90 - 0.001),
        txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      $$('b', r).forEach((b) => {
        b.textContent = txt;
        b.style.transform = `translate(calc(-50% + ${(g.left + g.width / 2 - W / 2) * k}px), -50%) scale(${1 - 0.77 * k})`;
      });
      $('.ink', r).style.clipPath = `inset(${(1 - left) * 100}% 0 0 0)`;
      if (t > 5.5) $('.lay b', r).style.transform += ` scale(${1 + 0.06 * Math.exp(-(t - 5.5) * 9)})`;
    },
  },
  {
    name: 'progress',
    len: 3,
    warm: 2.5,
    html:
      head(300, 'Watch', 'it add', 'up.') +
      card('c1', 'progress', '.prg .card') +
      card('c2', 'exhist/bench', '.xcard') +
      card('c3', 'weight', '.rise > :first-child') +
      card('c4', 'run', '.xcard'),
    draw(t) {
      const at = { c1: [780, 110, 0], c3: [780, 640, 0.5], c2: [1360, 40, 0.25], c4: [1360, 545, 0.75] };
      for (const id in at) {
        const [x, y, d] = at[id],
          k = spring(t - d, 0.6, 0.14);
        $('#' + id).style.transform =
          `translate(${x}px, ${y - 22 * t + 40 + (1 - k) * 900}px) scale(1.47) rotate(${(1 - k) * 5}deg)`;
      }
      headline(t, 0, 0.08);
      const line = clamp((t - 0.6) / 0.9),
        e = 1 - (1 - line) ** 3;
      const p = $('.xcard .ln', doc('c2'));
      p.style.clipPath = `inset(-20px ${(1 - e) * 100}% -20px -20px)`;
    },
  },
  {
    name: 'plan',
    len: 4,
    warm: 2.5,
    html: phone('p', 'plan') + head(360, 'Next week,', 'planned.'),
    cues: [
      [1, down('p', '.pbn article button:last-of-type')],
      [3, down('p', '[data-pdec=accept]')],
    ],
    draw(t) {
      place('p', {
        x: 1450,
        y: 540,
        fy: track(t, 330, [0, 350, 0.8], [1.35, 440, 0.7], [2.45, 470, 0.6]),
        s: track(t, 1.55, [0, 1.75, 0.8], [2.45, 1.06, 0.6]) + 0.012 * t,
      });
      headline(t, 0.05);
    },
  },
  {
    name: 'themes',
    len: 3,
    warm: 4.4,
    html: wall('d', '') + wall('l', '?mode=light'),
    draw(t) {
      for (const id of ['d', 'l']) {
        $(`#${id} .wall`).style.transform =
          `perspective(2600px) rotateX(${track(t, 26, [0, 20, 3])}deg) rotateZ(-14deg) scale(${track(t, 1.25, [0, 0.86, 1.6])})`;
        WALL.forEach((col, c) =>
          col.forEach((_, i) => {
            const drift = (c % 2 ? 1 : -1) * (170 - 120 * t);
            $(`#${id}${c}${i}`).style.transform = `translate(${(c - 2) * 490 - 219}px, ${(i - 1) * 990 - 470 + drift}px)`;
          }),
        );
      }
      // light arrives as a straight edge sweeping across on the beat
      const x = -30 + 160 * spring(t - 1.35, 0.75);
      $('#l').style.clipPath = `polygon(-40% 0, ${x}% 0, ${x - 22}% 100%, -40% 100%)`;
    },
  },
  {
    name: 'done',
    len: 4,
    warm: 1,
    html: phone('p', 'session') + head(360, 'Done for', 'today.'),
    cues: [[0, () => ($('#p iframe').contentWindow.location.hash = 'summary/goal')]],
    draw(t) {
      place('p', {
        x: track(t, 960, [1.5, 1390, 0.7]),
        y: 540,
        fy: track(t, 250, [1.5, 470, 0.7]),
        s: track(t, 2.5, [0, 2.75, 1.6], [1.5, 1.04, 0.7]) + 0.015 * t,
      });
      headline(t, 1.65);
    },
  },
  {
    name: 'logo',
    len: 4,
    warm: 0,
    html: `<svg class="logo" viewBox="0 0 1080 300">${LOGO.map(([d, x, red]) => `<g><path transform="translate(${x})" fill="${red ? '#ff3b30' : '#fafafa'}" fill-rule="evenodd" d="${d}"/></g>`).join('')}</svg><p class="tag"><i>Gym tracker for Android</i></p>`,
    draw(t) {
      $$('.logo g').forEach((g, i) => {
        const k = spring(t + 0.1 - LAND[i], 0.42, 0.22);
        if (LOGO[i][2])
          g.style.cssText = `transform-origin:118px 143px; transform: scale(${Math.max(0, k)}) rotate(${(1 - k) * -90}deg)`;
        else g.style.transform = `translateY(${(1 - k) * -760}px)`;
      });
      $('.logo').style.transform = `scale(${1 + 0.008 * t})`;
      $('.tag i').style.transform = `translateY(${110 * (1 - spring(t - 1.9, 0.6))}%)`;
    },
  },
];

// ---- run one scene, one frame at a time (called by render.mjs) ----
let scene,
  T = 0;
window.film = {
  scenes: SCENES.map((s) => [s.name, s.len]),
  load(i) {
    scene = SCENES[i];
    $('#film').innerHTML = scene.html;
  },
  start() {
    const frames = $$('iframe').map((f) => f.contentWindow);
    for (let n = 0; n < scene.warm * 60; n++) frames.forEach((w) => w.tick(1000 / 60));
    $$('.card').forEach((c) => {
      const f = $('iframe', c),
        el = $(c.dataset.sel, f.contentDocument),
        r = el.getBoundingClientRect();
      c.style.cssText = `width:${r.width}px;height:${r.height}px;border-radius:28px`;
      f.style.cssText = `left:${-r.x}px;top:${-r.y}px`;
    });
    (scene.cues || []).forEach(([at, fn]) => cue(at, fn));
    this.frame(0);
  },
  frame(dt = 1 / 60) {
    T += dt;
    for (let hit; (hit = cues.findIndex((c) => c.at <= T + 1e-6)) >= 0;) cues.splice(hit, 1)[0].fn(T);
    if (dt) $$('iframe').forEach((f) => f.contentWindow.tick(dt * 1000));
    scene.draw(T);
    drawTouch(T);
  },
};
