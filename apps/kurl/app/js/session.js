// ================= session: overview → workout → rest → summary =================
// Upper A, training week 4 (3 sets from week 3). Prefill = Claude's plan: weight from the plan, reps from last time (double progression).
// [key, name, muscles, sets, rep min, rep max, kg, rest s, kg step, last time's reps per set at that kg]
const EXERCISES = [
  ['bench', 'Barbell bench press', 'Chest · triceps', 3, 8, 12, 45, 120, 2.5, [11, 10, 9]],
  ['pulldown', 'Lat pulldown', 'Back · biceps', 3, 8, 12, 45, 90, 2.5, [12, 12, 11]],
  ['ohp', 'Seated DB shoulder press', 'Shoulders', 3, 8, 12, 14, 90, 2, [9, 8, 8]],
  ['row', 'Seated cable row', 'Back', 3, 10, 12, 40, 90, 2.5, [12, 11, 10]],
  ['raise', 'Cable lateral raise', 'Side delts', 3, 12, 15, 5, 90, 1.25, [15, 14, 13]],
  ['push', 'Rope triceps pushdown', 'Triceps', 3, 10, 15, 20, 90, 2.5, [12, 12, 11]],
  ['plank', 'Plank', 'Core', 3, 30, 45, 0, 60, 0, [40, 35, 30], 's'],
];
// kg can be one number or one per set; 0 = bodyweight. 11th item 's' = timed (the rep range is seconds)
const kgs = (x) => (Array.isArray(x[6]) ? x[6] : Array(x[3]).fill(x[6]));
const isTime = (x) => x[10] === 's';
const rng = (x) => (x[4] === x[5] ? x[4] : `${x[4]}–${x[5]}`);

const clk = (t) => mmss(t).replaceAll(':', '<i>:</i>'); // clock digits with a quieter colon
const setTxt = (s, x) => (isTime(x) ? `${s.reps} s` : s.kg ? `${kgText(s.kg)} kg × ${s.reps}` : `${s.reps} reps`);
const work = (s, x) => (isTime(x) || !s.kg ? s.reps : s.kg * s.reps); // what "more" means: kg × reps, or reps / seconds
const PLANNED_MINUTES = 55;

// exercise icons: the movement's direction (placeholder until real media)
const EXERCISE_ICONS = {
  bench: 'barbell-fill',
  pulldown: 'arrow-fat-lines-down-fill',
  ohp: 'arrow-fat-lines-up-fill',
  row: 'arrows-in-line-horizontal-fill',
  raise: 'arrows-out-line-horizontal-fill',
  push: 'arrow-fat-down-fill',
  plank: 'timer-fill',
};
let previousRoute = '',
  currentRoute = ''; // last two routes, for the Today ↔ Overview transition
let RUNNING = null; // the running session: { t0, end, cur, rest, quit, mood, items: [{ k, skip, sets: [{ kg, reps, done }] }] }
const kgText = (n) => String(+n.toFixed(2));
const mmss = (s) => {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    x = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
};
const itemDone = (it) => it.sets.every((s) => s.done);
const act = (it) => it.sets.findIndex((s) => !s.done); // the set you're on; -1 = all done
const left = () => RUNNING.items.filter((it) => !it.skip && !itemDone(it));
const counts = () =>
  RUNNING.items.reduce(([d, p], it, i) => [d + it.sets.filter((s) => s.done).length, p + EXERCISES[i][3]], [0, 0]);
const elapsed = () => ((RUNNING.end || Date.now()) - RUNNING.t0) / 1000;
// Quit until the session is near its planned length (85%) or everything is done; then Finish. Both open the same confirm.
const isFin = () => !left().length || elapsed() >= PLANNED_MINUTES * 60 * 0.85;
const nextIdx = () => {
  const n = RUNNING.items.length;
  for (let k = 1; k <= n; k++) {
    const i = (RUNNING.cur + k) % n,
      it = RUNNING.items[i];
    if (!it.skip && !itemDone(it)) return i;
  }
  return -1;
};
// sample states, so every screen opens on its own by link
function seed(kind) {
  const s = {
    t0: 0,
    cur: 0,
    rest: null,
    items: EXERCISES.map((x) => ({
      k: x[0],
      skip: false,
      sets: Array.from({ length: x[3] }, (_, i) => ({ kg: kgs(x)[i], reps: x[9][i] ?? x[9].at(-1), done: false })),
    })),
  };
  const done = (i, n = 99, reps) =>
    s.items[i].sets.forEach((x, j) => {
      if (j < n) {
        x.done = true;
        if (reps) x.reps = reps[j];
      }
    });
  let min = 0;
  if (kind === 'mid' || kind === 'quit') {
    done(0);
    done(1, 1);
    s.cur = 1;
    min = 16.4;
  }
  if (kind === 'late') {
    [0, 1, 2, 3, 4, 5].forEach((i) => done(i));
    done(6, 2);
    s.cur = 6;
    min = 51.5;
  }
  if (kind === 'goal') {
    s.items[0].sets.forEach((x) => (x.kg = 47.5));
    done(0, 99, [10, 9, 8]);
    [1, 2, 4, 5, 6].forEach((i) => done(i));
    done(3, 99, [12, 12, 12]);
    s.cur = 6;
    min = 54;
  }
  if (kind === 'ok') {
    [0, 1, 2, 3, 5].forEach((i) => done(i));
    s.items[4].skip = true;
    done(6, 2);
    s.cur = 6;
    min = 47;
  }
  s.t0 = Date.now() - min * 60000;
  return s;
}

// ---- overview: what today holds; Start checks the gym fence ----
// the run after the lifts: a small-tile style card (title, big number, caption, watermark)
const CARDIO_CARD = `<div class="tile kit l runt"><i class="wm">${ICONS['person-simple-run-fill']}</i><header>Cardio finisher<span class="cnt">Running Coach · W3</span></header>
    <div class="val">20<u>min easy run</u></div>
    <p class="meta"><span>Treadmill</span><span class="z"><i></i>Zone 2</span><span>Conversational pace</span></p>
    <p class="sync">${ICONS['watch-fill']}Logs itself from your watch</p></div>`;
const weightShort = (x) => {
  const k = kgs(x);
  return !k[0]
    ? `<span class="wt bw">${x[8] ? 'Set weight' : 'Bodyweight'}</span>`
    : `<span class="wt">${k.every((v) => v === k[0]) ? kgText(k[0]) : `${kgText(Math.min(...k))}–${kgText(Math.max(...k))}`}<u>kg</u></span>`;
};
const overviewHTML = () => `<div class="ov">
    <section class="slab ${AT_GYM ? 'go' : ''}">
      <div class="top rise"><a class="back" href="#today" aria-label="Back to Today">${ICONS['arrow-left']}</a><span>Mon 28 Dec</span><span class="wk">Week 4</span></div>
      <h1 class="rise" style="--d:1">Upper A</h1>
      <div class="rise" style="--d:2">${TODAY_FACTS}</div>
    </section>
    <ol class="xl rise" style="--d:3">${EXERCISES.map(
      (x, i) => `<li style="--i:${i}"><i class="ix">${ICONS[EXERCISE_ICONS[x[0]]]}</i>
      <span><span class="nm">${x[1]}</span><span class="tg"><b>${x[3]}</b> sets × <b>${rng(x)}</b> ${isTime(x) ? 'sec' : 'reps'}</span></span>${weightShort(x)}</li>`,
    ).join('')}</ol>
    <div class="rise runwrap" style="--d:4">${CARDIO_CARD}</div>
    <div class="dock">${AT_GYM ? '' : `<p class="why">${ICONS['lock-simple-fill']}<span><b>1.2 km from Iron Gym</b> · Start unlocks there</span></p>`}
      <button class="cta ${AT_GYM ? '' : 'off'}" data-start aria-disabled="${!AT_GYM}">${AT_GYM ? ICONS.play : ICONS['lock-simple-fill']}Start workout</button></div>
  </div>`;

// ---- workout: one exercise at a time ----
const valHTML = (s, x) =>
  isTime(x) ? `${s.reps}<u>sec</u>` : s.kg ? `${kgText(s.kg)}<u>kg</u>× ${s.reps}` : `${s.reps}<u>reps</u>`;
const stepper = (f, v, u, label) =>
  `<div class="stp" data-f="${f}"><button class="k m" data-d="-1" aria-label="Less ${label.toLowerCase()}">${ICONS.minus}</button><b><span class="roll ${String(f === 'kg' ? kgText(v) : v).length > 3 ? 'long' : ''}"><span>${f === 'kg' ? kgText(v) : v}</span></span><u>${u}</u></b><button class="k p" data-d="1" aria-label="More ${label.toLowerCase()}">${ICONS.plus}</button></div>`;
function workoutHTML() {
  const todo = left(),
    fin = isFin(),
    [d, p] = counts();
  const bar = `<header class="wbar"><span class="clock" aria-label="Workout time"><i class="hg" style="animation-delay:-${elapsed() % 60}s"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="gl" d="M6.5 3h11M6.5 21h11M7.5 3v2.6c0 1.5.7 2.9 1.9 3.8L12 12l-2.6 2.6A4.8 4.8 0 0 0 7.5 18.4V21M16.5 3v2.6c0 1.5-.7 2.9-1.9 3.8L12 12l2.6 2.6c1.2.9 1.9 2.3 1.9 3.8V21"/><path class="sd" d="M9.6 7.4h4.8L12 10ZM9.6 16.6h4.8L12 14Z"/></svg></i><b data-clock>${clk(elapsed())}</b></span>
      <span class="prog" aria-label="Exercise ${RUNNING.cur + 1} of ${RUNNING.items.length}">${RUNNING.items.map((x, i) => `<i class="${i === RUNNING.cur && todo.length ? 'now' : x.skip ? 'skip' : itemDone(x) ? 'done' : ''}"></i>`).join('')}</span>
      <button class="endb ${fin ? 'fin' : ''}" data-end>${fin ? ICONS.check + 'Finish' : ICONS.x + 'Quit'}</button></header>`;
  if (!todo.length)
    return `<div class="wo">${bar}<div class="alldone"><i class="big">${ICONS['check-fat-fill']}</i><h1>All done</h1><p>${d} of ${p} sets in ${Math.round(elapsed() / 60)} min</p>
      ${CARDIO_CARD}</div></div>
      <div class="wdock"><button class="round" data-list aria-label="All exercises">${ICONS['list-bullets']}</button><div class="split"><button class="log" style="border-radius:28px" data-end>Finish workout</button></div></div>`;
  const it = RUNNING.items[RUNNING.cur],
    sp = EXERCISES[RUNNING.cur],
    a = act(it),
    T = isTime(sp);
  const one = T || !sp[8]; // timed or bodyweight: one stepper (seconds or reps)
  const val = (s) => valHTML(s, sp);
  const lastTxt = (j) => {
    const r = sp[9][j];
    if (r == null) return '';
    const k = kgs(sp)[j];
    return T ? `${r} s` : k ? `${kgText(k)} × ${r}` : `${r} reps`;
  };
  // open row: the one you tapped (S.open), else the set you're on; -1 = all closed
  const op = RUNNING.open === undefined ? a : RUNNING.open;
  RUNNING.openNow = op;
  const rows = it.sets
    .map((s, j) => {
      const nx = !s.done && j !== a;
      const note = s.done
        ? `Logged <button data-reopen="${j}">Untick</button>`
        : `Set ${j + 1} of ${it.sets.length}${lastTxt(j) ? ` · last time <b>${lastTxt(j)}</b>` : ''}`;
      return `<div class="srow ${s.done ? 'done' : ''} ${j === a ? 'cur' : ''} ${j === op ? 'on' : ''} ${one ? 'one' : ''}" data-j="${j}">
        <div class="sohd" data-tog="${j}" role="button" tabindex="0" aria-expanded="${j === op}"><i class="no">${s.done ? ICONS.check : j + 1}</i><span class="sv">${val(s)}</span>
          <span class="end">${nx && it.sets.length > 1 ? `<button class="rm" data-rmset="${j}" aria-label="Remove set ${j + 1}"><i>${ICONS.x}</i></button>` : ''}<i class="chev">${ICONS['caret-right']}</i></span></div>
        <div class="body"><div class="in"><div class="stps">${one ? '' : stepper('kg', s.kg, 'kg', 'Weight')}${stepper('reps', s.reps, T ? 'sec' : 'reps', T ? 'Time' : 'Reps')}</div><p class="lastl">${note}</p></div></div></div>`;
    })
    .join('');
  return `<div class="wo">${bar}
      <figure class="stage"><i class="shd"></i><i class="fig">${ICONS[EXERCISE_ICONS[sp[0]]]}</i><figcaption>${sp[2]}</figcaption></figure>
      <div class="xh"><h1>${sp[1]}</h1>
        <div class="facts"><span><i>${ICONS['barbell-fill']}</i><span class="t"><b>${rng(sp)}</b><em>${T ? 'sec' : 'reps'} a set</em></span></span><span><i>${ICONS['timer-fill']}</i><span class="t"><b>${mmss(sp[7])}</b><em>rest</em></span></span></div></div>
      <div class="sets"><div class="sl">${rows}</div><button class="addset" data-sets="1">${ICONS.plus}Add set</button></div>
    </div>
    <div class="wdock"><button class="round" data-list aria-label="All exercises">${ICONS['list-bullets']}</button>
      <div class="split"><button class="log" data-log>${a < 0 ? `Next exercise` : `<i class="lk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 8.8"/></svg></i><span class="lt">Log set ${a + 1}</span>`}</button><button class="skp" data-skip aria-label="Skip this exercise">${ICONS['skip-forward-fill']}</button></div></div>`;
}
const redraw = () => {
  const y = main.querySelector('.wo')?.scrollTop || 0;
  main.innerHTML = workoutHTML();
  const w = main.querySelector('.wo');
  if (w) w.scrollTop = y;
};
function logSet() {
  RUNNING.open = undefined;
  const it = RUNNING.items[RUNNING.cur],
    a = act(it),
    sp = EXERCISES[RUNNING.cur];
  if (a < 0) {
    const n = nextIdx();
    if (n >= 0) RUNNING.cur = n;
    return redraw();
  }
  it.sets[a].done = true;
  navigator.vibrate?.(15);
  const label = `${sp[1]} · set ${a + 1} of ${it.sets.length} logged`;
  if (itemDone(it)) {
    const n = nextIdx();
    if (n < 0) return redraw();
    RUNNING.cur = n;
  } // exercise filled → the next one comes up by itself
  RUNNING.rest = { end: Date.now() + sp[7] * 1000, total: sp[7], label };
  location.hash = 'session/rest';
}

// ---- rest ----
function restHTML() {
  const r = RUNNING.rest,
    it = RUNNING.items[RUNNING.cur],
    a = Math.max(0, act(it)),
    sp = EXERCISES[RUNNING.cur],
    s = it.sets[a],
    t = (r.end - Date.now()) / 1000;
  const lay = (
    cls,
  ) => `<div class="lay ${cls}" ${cls ? 'aria-hidden="true"' : ''}><p class="rl">Rest</p><p class="rs">${r.label}</p><b class="rt" data-rt>${mmss(Math.ceil(t))}</b>
      <div class="rn"><i class="ix">${ICONS[EXERCISE_ICONS[sp[0]]]}</i><span><b>${sp[1]}</b><em>Set ${a + 1} of ${it.sets.length} · ${setTxt(s, sp)}</em></span><small>Up next</small></div>
      <div class="rb"><button data-rb="add" ${cls ? 'tabindex="-1"' : ''}>+15 s</button><button class="pri" data-rb="skip" ${cls ? 'tabindex="-1"' : ''}>Skip rest</button></div></div>`;
  return `<div class="rest" style="--p:${Math.max(0, t / r.total)}">${lay('')}${lay('ink')}</div>`;
}
// rest → workout: play the exit, then route (reduced motion: straight away)
function leaveRest() {
  RUNNING.rest = null;
  const el = document.querySelector('.rest:has([data-rt])');
  if (!el || REDUCED_MOTION.matches) {
    location.hash = 'session/go';
    return;
  }
  el.classList.remove('in');
  el.classList.add('out');
  setTimeout(() => (location.hash = 'session/go'), 200);
}
// roll digits: rebuild when the length changes (or reduced motion), else animate only the characters that changed
function roll(el, txt, up) {
  const prev = el.dataset.v;
  el.dataset.v = txt;
  if (prev == null || prev.length !== txt.length || REDUCED_MOTION.matches) {
    el.innerHTML = [...txt].map((c) => `<span class="d"><i class="n">${c}</i></span>`).join('');
    return;
  }
  const y = up ? -1 : 1,
    ease = 'cubic-bezier(.2, 0, 0, 1)';
  [...txt].forEach((c, i) => {
    if (c === prev[i]) return;
    const d = el.children[i];
    d.innerHTML = `<i class="n">${c}</i><i class="o">${prev[i]}</i>`;
    d.lastChild.animate(
      [
        { translate: '0 0', opacity: 1 },
        { translate: `0 ${y * 0.32}em`, opacity: 0 },
      ],
      { duration: 260, easing: ease, fill: 'forwards' },
    );
    d.firstChild.animate(
      [
        { translate: `0 ${-y * 0.32}em`, opacity: 0 },
        { translate: '0 0', opacity: 1 },
      ],
      { duration: 320, easing: ease },
    );
  });
}
let restRun = 0;
function restLoop(id) {
  const el = document.querySelector('.rest:has([data-rt])');
  if (id !== restRun || !el || !RUNNING?.rest) return;
  const t = (RUNNING.rest.end - Date.now()) / 1000,
    txt = mmss(Math.ceil(t));
  el.style.setProperty('--p', Math.max(0, t / RUNNING.rest.total));
  const rts = el.querySelectorAll('[data-rt]');
  if (rts[0].dataset.v !== txt) {
    const up = Math.ceil(t) > +(rts[0].dataset.s ?? -1) && rts[0].dataset.v != null;
    rts.forEach((b) => {
      roll(b, txt, up);
      b.dataset.s = Math.ceil(t);
    });
    if (t < 3.5 && t > 0) navigator.vibrate?.(10);
  }
  if (t <= 0) {
    navigator.vibrate?.([220, 90, 220]);
    leaveRest();
    return;
  }
  requestAnimationFrame(() => restLoop(id));
}

// ---- sheets: all exercises (pick what's next) · end confirm (Quit or Finish, same flow) ----
function openList() {
  const n = RUNNING.items.filter(itemDone).length;
  openSheet(
    'Exercises',
    `<div class="xsh"><h2>Exercises</h2><span><b>${n}</b> / ${RUNNING.items.length} done</span></div><ol class="xl xs">${RUNNING.items
      .map((it, i) => {
        const st = i === RUNNING.cur && left().length ? 'now' : it.skip ? 'skip' : itemDone(it) ? 'done' : '',
          x = EXERCISES[i];
        return `<li class="${st}" data-pick="${i}" role="button" tabindex="0"><i class="ix">${st === 'done' ? ICONS.check : ICONS[EXERCISE_ICONS[x[0]]]}</i>
        <span><b class="nm">${x[1]}</b><small class="tg"><b>${it.sets.length}</b> sets × <b>${rng(x)}</b> ${isTime(x) ? 'sec' : 'reps'}</small></span>
        <em class="st">${{ now: 'Now', skip: 'Skipped' }[st] || ''}</em></li>`;
      })
      .join('')}</ol>`,
    (e, close) => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      RUNNING.cur = +b.dataset.pick;
      RUNNING.open = undefined;
      RUNNING.items[RUNNING.cur].skip = false;
      navigator.vibrate?.(8);
      close();
      redraw();
    },
  );
}
function openEnd() {
  const fin = isFin(),
    [d, p] = counts(),
    m = Math.round(elapsed() / 60);
  const rest = RUNNING.items.map((it, i) => [it, i]).filter(([it]) => !it.skip && !itemDone(it)),
    xl = rest.length;
  const ml = Math.max(
    1,
    Math.round(rest.reduce((t, [it, i]) => t + it.sets.filter((x) => !x.done).length * (EXERCISES[i][7] + 40), 0) / 60),
  ); // undone sets × (rest + ~40 s work)
  openSheet(
    fin ? 'Finish workout' : 'Quit workout',
    `<h2>${fin ? 'Finish' : 'Quit'} Upper A?</h2>
      <p class="sh-sub es">${fin ? `<b>${m} min</b> · <b>${d} of ${p}</b> sets done` : `<b>${xl} ${xl === 1 ? 'exercise' : 'exercises'}</b> left · about <b>${ml} min</b>`}</p>
      <div class="cf"><button class="${fin ? 'fin' : 'quit'}" data-cf="end">${fin ? 'Finish workout' : 'Quit workout'}</button><button class="keep" data-cf="keep">Keep going</button></div>`,
    (e, close) => {
      const b = e.target.closest('[data-cf]');
      if (!b) return;
      close();
      if (b.dataset.cf === 'end') endSession(!fin);
    },
  );
}
function endSession(quit) {
  const [d, p] = counts();
  RUNNING.end = Date.now();
  RUNNING.rest = null;
  RUNNING.mood = d >= p ? 'goal' : quit || d / p < 0.6 ? 'quit' : 'ok';
  navigator.vibrate?.([20, 30, 40]);
  // the sheet drops, then the workout fades up and out (same quiet step as Overview → Workout), then the summary fades in
  setTimeout(
    () => main.querySelectorAll('.wo, .wdock').forEach((x) => x.classList.add('going')),
    REDUCED_MOTION.matches ? 0 : 180,
  );
  setTimeout(() => (location.hash = 'summary/' + RUNNING.mood), REDUCED_MOTION.matches ? 0 : 400);
}

// ---- summary ----
// confetti: two cannons in the lower corners fire up and inward; each piece arcs, then flutters down (ribbons, squares, dots)
const confetti = () => {
  const R = (a, b) => a + Math.random() * (b - a);
  const piece = (side) => {
    const k = Math.random(),
      shape = k < 0.55 ? 'rb' : k < 0.8 ? 'sq' : 'dt',
      col = ['g', 'g', 'w', 'l'][Math.floor(Math.random() * 4)];
    return `<i class="${side} ${Math.random() < 0.45 ? 'fr' : ''}" style="--x:${Math.round(R(40, 250) * (side === 'L' ? 1 : -1))}px;--y:${Math.round(R(-250, -400))}px;--dl:${R(0, 0.22).toFixed(2)}s;--fd:${R(0.5, 1.1).toFixed(2)}s;--r:${Math.round(R(0, 360))}deg"><b class="${shape} ${col}"></b></i>`;
  };
  return `<div class="conf" aria-hidden="true">${Array.from({ length: 34 }, () => piece('L')).join('')}${Array.from({ length: 34 }, () => piece('R')).join('')}</div>`;
};
// cut short, the opposite of confetti: a cold drizzle falls from the top once the plate is down (downward only, thin, red-grey)
const rain = () =>
  `<div class="rain" aria-hidden="true">${Array.from({ length: 44 }, () => `<i class="${Math.random() < 0.4 ? 'fr' : ''}" style="left:${(Math.random() * 100).toFixed(1)}%;--len:${Math.round(14 + Math.random() * 22)}px;--dur:${(0.75 + Math.random() * 0.5).toFixed(2)}s;--dl:${(3 + Math.random() * 1.6).toFixed(2)}s"></i>`).join('')}</div>`;
// cut short: the plate tips over backwards about its foot. Angle over time: gravity (t²) down to 74°, one bounce, rest at 66°.
// Each frame the face is the real plate (CSS perspective + rotateX) and the rim band is projected with the same maths.
function plateFall(pl, startMs) {
  const body = pl.querySelector('.body'),
    edge = pl.querySelector('.edge'),
    shadow = pl.querySelector('.shadow'),
    d = pl.offsetWidth,
    ox = d / 2,
    oy = d + 9,
    P = 600,
    T = 22,
    R = d / 2;
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'band');
  svg.setAttribute('width', d);
  svg.setAttribute('height', d + 9);
  // floor shadow (the bottom face projected, blurred) · the rim band (dark iron, lit at the shoulders) · a shade that darkens it toward the floor · a fine highlight on its top edge
  svg.innerHTML = `<defs>
        <linearGradient id="bandg" x1="0" x2="1"><stop offset="0" stop-color="#040404"/><stop offset=".16" stop-color="#1a1a1a"/><stop offset=".34" stop-color="#383838"/><stop offset=".5" stop-color="#1c1c1c"/><stop offset=".74" stop-color="#2a2a2a"/><stop offset="1" stop-color="#030303"/></linearGradient>
        <linearGradient id="bandv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
        <filter id="bandblur" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
        <filter id="bandgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1 .35" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.35"/></filter>
        <clipPath id="bandclip"><path class="bc"/></clipPath></defs>
      <path class="fs" fill="#000" filter="url(#bandblur)"/><path class="bd" fill="url(#bandg)"/>
      <g clip-path="url(#bandclip)"><rect width="${d}" height="${d + 40}" filter="url(#bandgrain)" opacity=".2"/><g class="gr" fill="none" stroke-linecap="round"></g></g>
      <path class="bv" fill="url(#bandv)"/><path class="hl" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1"/><path class="ho" fill="#050505"/>`;
  pl.insertBefore(svg, body);
  const [fs, bd, bv, hl, ho, bc, gr] = ['.fs', '.bd', '.bv', '.hl', '.ho', '.bc', '.gr'].map((q) => svg.querySelector(q));
  const proj = (x, y, z, a) => {
    const xr = x - ox,
      yr = y - oy,
      c = Math.cos(a),
      s = Math.sin(a),
      y1 = yr * c - z * s,
      z1 = yr * s + z * c,
      f = P / (P - z1);
    return [ox + xr * f, oy + y1 * f];
  };
  const pts = (a, z, from, to, n = 48) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = from + ((to - from) * i) / n;
      return proj(R + R * Math.cos(t), R + R * Math.sin(t), z, a);
    });
  const line = (ps) => ps.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const deg = Math.PI / 180,
    ang = (t) => {
      // t: ms since the fall began. gravity (t²) to 66°, one damped bounce, rest at 58°
      if (t < 600) {
        const u = t / 600;
        return 66 * u * u;
      }
      const u = (t - 600) / 600;
      if (u >= 1) return 58;
      return 58 + 8 * Math.cos(u * Math.PI * 2.2) * Math.exp(-u * 4.2);
    };
  const set = (A) => {
    const a = A * deg,
      k = Math.min(1, A / 60);
    body.style.transform = `perspective(${P}px) rotateX(${A.toFixed(2)}deg)`;
    edge.style.opacity = Math.max(0, 1 - A / 25);
    shadow.style.opacity = Math.max(0, 1 - A / 40);
    const top = pts(a, 0, 0, Math.PI),
      bot = pts(a, -T, Math.PI, 0),
      band = 'M' + line(top) + 'L' + line(bot) + 'Z';
    bd.setAttribute('d', band);
    bv.setAttribute('d', band);
    bc.setAttribute('d', band);
    hl.setAttribute('d', 'M' + line(top));
    // rubber texture on the rim: fine grain (noise, clipped to the band) + moulded rings running round it, each a dark groove with a lit lip under it
    gr.innerHTML = [0.42, 0.7]
      .map((f) => {
        const g = 'M' + line(pts(a, -T * f, 0.25, Math.PI - 0.25, 40));
        return `<path d="${g}" stroke="#000" stroke-opacity=".28" stroke-width=".8"/><path d="${g}" transform="translate(0 .8)" stroke="#fff" stroke-opacity=".05" stroke-width=".6"/>`;
      })
      .join('');
    const sh = pts(a, -T, 0, 2 * Math.PI, 64).map(([x, y]) => [ox + (x - ox) * 1.06, y + 6]);
    fs.setAttribute('d', 'M' + line(sh) + 'Z');
    fs.setAttribute('opacity', (0.75 * k).toFixed(2));
    // through the hole: the floor under the plate, in its shadow (the hole's circle projected at the bottom face), so the hole has depth
    const hr = d * 0.103,
      hole = Array.from({ length: 33 }, (_, i) => {
        const t = (2 * Math.PI * i) / 32;
        return proj(R + hr * 2 * Math.cos(t), R + hr * 2 * Math.sin(t), -T, a);
      });
    ho.setAttribute('d', 'M' + line(hole) + 'Z');
    ho.setAttribute('opacity', k.toFixed(2));
  };
  if (REDUCED_MOTION.matches) return set(58);
  const t0 = performance.now() + startMs,
    tick = (now) => {
      if (!pl.isConnected) return;
      const t = now - t0;
      if (t >= 0) set(ang(t));
      if (t < 1300) requestAnimationFrame(tick);
    };
  requestAnimationFrame(tick);
}
// cut short: a puff of dust where the plate hits the floor
const dust = () =>
  `<div class="dust" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => {
    const sd = i % 2 ? 1 : -1;
    return `<i style="--x:${Math.round(sd * (30 + Math.random() * 90))}px;--y:${Math.round(-6 - Math.random() * 22)}px;--s:${(0.6 + Math.random() * 0.9).toFixed(2)};--dl:${(Math.random() * 0.08).toFixed(2)}s"></i>`;
  }).join('')}</div>`;
SCREENS.summary = () => {
  const mood = location.hash.split('/')[1] || 'ok';
  if (!(RUNNING && RUNNING.end && RUNNING.mood === mood)) {
    RUNNING = seed(mood);
    RUNNING.end = Date.now();
    RUNNING.mood = mood;
  }
  const [d, p] = counts(),
    m = Math.round(elapsed() / 60),
    pct = Math.min(100, Math.round((d / p) * 100));
  const vol = (sets) => sets.reduce((a, s) => a + (s.done ? s.kg * s.reps : 0), 0);
  const total = RUNNING.items.reduce((a, it) => a + vol(it.sets), 0),
    lastTotal = EXERCISES.reduce((a, x) => a + x[9].reduce((q, r, j) => q + kgs(x)[j] * r, 0), 0);
  const rows = RUNNING.items.map((it, i) => {
    const x = EXERCISES[i],
      ds = it.sets.filter((s) => s.done);
    if (!ds.length) return { i, off: true, txt: it.skip ? 'Skipped' : 'Not done' };
    const v = ds.reduce((q, s) => q + work(s, x), 0),
      lv = x[9].reduce((q, r, j) => q + work({ kg: kgs(x)[j], reps: r }, x), 0),
      top = Math.max(...ds.map((s) => s.kg)),
      lk = Math.max(...kgs(x));
    const pr = top > lk || ds.some((s) => s.kg >= lk && s.reps > Math.max(...x[9]));
    const same = ds.every((s) => s.kg === ds[0].kg);
    return {
      i,
      pr,
      dir: v > lv ? 'up' : v < lv ? 'down' : 'same',
      txt: isTime(x)
        ? `${ds.map((s) => s.reps).join(' · ')} s`
        : !ds[0].kg
          ? `${ds.map((s) => s.reps).join(' · ')} reps`
          : same
            ? `${kgText(ds[0].kg)} kg × ${ds.map((s) => s.reps).join(' · ')}`
            : ds.map((s) => `${kgText(s.kg)}×${s.reps}`).join(' · '),
    };
  });
  const prs = rows.filter((r) => r.pr);
  const top = { goal: d > p ? 'Past the plan' : 'Every set done', ok: 'Solid session', quit: 'Cut short' }[mood];
  // the line under the headline says what the numbers below don't: what it means / what's next (stats already show sets, time, kg)
  const line = {
    goal: prs.length ? `New best on ${EXERCISES[prs[0].i][1].toLowerCase()}` : 'Weights go up next Upper A',
    ok: `${p - d} ${p - d === 1 ? 'set' : 'sets'} short of the full plan`,
    quit: 'Your sets are saved. Lower A is tomorrow.',
  }[mood];

  const vs = (r) =>
    r.off
      ? `<em class="vs">${r.txt}</em>`
      : r.pr
        ? `<em class="vs pr">${ICONS['trophy-fill']}New best</em>`
        : `<em class="vs ${r.dir}">${{ up: 'More', down: 'Less', same: 'Same' }[r.dir]}</em>`;
  return `<div class="res r-${mood}">
      <section class="slab res-top r-${mood}"><div class="aur" aria-hidden="true"></div>
        <div class="rplate">${plateHTML(`${pct}%`, 'of the plan', `rp ${mood === 'quit' ? 'off' : ''}`, `aria-hidden="true"`)}${mood === 'quit' ? dust() : ''}</div>
        <h1>${top}</h1><p class="rsub">${line}</p>
        ${mood === 'goal' ? confetti() : mood === 'quit' ? rain() : ''}
      </section>
      <div class="rsf rise" style="--d:4">
        <span><b><i>${ICONS.timer}</i><em class="v">${m}<u>min</u></em></b></span>
        <span><b><i>${ICONS['barbell-fill']}</i><em class="v">${d}<u>/ ${p}</u></em></b></span>
        <span><b><i>${ICONS['scales-fill']}</i><em class="v">${formatNumber(Math.round(total))}<u>kg</u></em></b></span></div>
      <ol class="rex rise" style="--d:5">${rows.map((r) => `<li class="${r.off ? 'off' : ''}"><i class="ix">${ICONS[EXERCISE_ICONS[EXERCISES[r.i][0]]]}</i><span><b>${EXERCISES[r.i][1]}</b><small>${r.off ? 'Not logged' : r.txt}</small></span>${vs(r)}</li>`).join('')}</ol>
      <div class="dock"><button class="cta" data-done>Done</button></div>
    </div>`;
};

SCREENS.session = () => {
  const sub = location.hash.split('/')[1] || '';
  if (!sub) return overviewHTML();
  if (sub === 'quit')
    RUNNING = seed('mid'); // workspace entries: open the confirm on a seeded session
  else if (sub === 'finish') RUNNING = seed('late');
  else if (!RUNNING || RUNNING.end) RUNNING = seed('mid');
  if (sub === 'rest') {
    if (!RUNNING.rest) {
      const sp = EXERCISES[RUNNING.cur],
        it = RUNNING.items[RUNNING.cur];
      RUNNING.rest = {
        end: Date.now() + sp[7] * 1000,
        total: sp[7],
        label: `${sp[1]} · set ${Math.max(1, act(it))} of ${it.sets.length} logged`,
      };
    }
    return restHTML();
  }
  return workoutHTML();
};
// runs after every render: start the rest countdown, open the confirm for the workspace entries
function afterRender(full) {
  const t = main.querySelector('.mtrack');
  if (t) {
    const k = [...t.children].findIndex((x) => x.querySelector('.now'));
    t.scrollLeft = Math.max(0, k) * t.clientWidth;
    fitMonth(t);
    t.addEventListener(
      'scroll',
      () => {
        clearTimeout(t._f);
        t._f = setTimeout(() => fitMonth(t), 90);
      },
      { passive: true },
    );
  }
  if (full === 'session' && previousRoute === 'today') main.querySelector('.ov')?.classList.add('from-today');
  if (full === 'today' && previousRoute === 'session') main.querySelector('.page')?.classList.add('from-ov');
  if (full === 'session/go' && previousRoute === 'session') {
    main.querySelector('.wo')?.classList.add('from-ov');
  }
  if (full === 'session/go' && previousRoute === 'session/rest') main.querySelector('.wo')?.classList.add('from-rest');
  if (full === 'summary/quit') {
    const pl = main.querySelector('.r-quit .rplate .plate');
    if (pl) plateFall(pl, 2350);
  }
  if (full.startsWith('summary') && previousRoute.startsWith('session')) main.querySelector('.res')?.classList.add('from-wo');
  if (full === 'session/rest') {
    const id = ++restRun;
    requestAnimationFrame(() => restLoop(id));
    if (previousRoute === 'session/go') main.querySelector('.rest')?.classList.add('in');
  }
  if (full === 'session/quit' || full === 'session/finish') setTimeout(openEnd, 450);
}
// the session clock: ticks every second, and flips Quit → Finish once the session is long enough
setInterval(() => {
  if (!RUNNING || RUNNING.end) return;
  const c = document.querySelector('[data-clock]');
  if (!c) return;
  c.innerHTML = clk(elapsed());
  const b = document.querySelector('.endb'),
    fin = isFin();
  if (b && b.classList.contains('fin') !== fin) {
    b.classList.toggle('fin', fin);
    b.innerHTML = fin ? ICONS.check + 'Finish' : ICONS.x + 'Quit';
  }
}, 1000);

document.addEventListener('keydown', (e) => {
  const t = e.target.closest?.('[data-tog]');
  if (t && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    t.click();
  }
});
// Overview → Today: the list and button drop away, then Today unfolds (the plate rolls back in)
document.addEventListener('click', (e) => {
  const b = e.target.closest('.ov .back');
  if (!b || REDUCED_MOTION.matches) return;
  e.preventDefault();
  b.closest('.ov').classList.add('leaving');
  navigator.vibrate?.(6);
  setTimeout(() => (location.hash = 'today'), 300);
});
document.addEventListener('click', (e) => {
  const t = e.target.closest(
    '[data-start], [data-end], [data-log], [data-skip], [data-list], [data-reopen], [data-rmset], [data-tog], [data-sets], [data-rb], [data-done], .stp button',
  );
  if (!t || t.closest('.vaul-body, .sheet, .bx')) return; // banners have their own data-skip
  const ds = t.dataset,
    it = RUNNING?.items[RUNNING.cur];
  if ('start' in ds) {
    if (!AT_GYM) {
      t.classList.remove('shake');
      void t.offsetWidth;
      t.classList.add('shake');
      navigator.vibrate?.([12, 40, 12]);
      return;
    }
    RUNNING = seed('');
    navigator.vibrate?.([20, 30, 40]);
    const ov = t.closest('.ov');
    if (ov && !REDUCED_MOTION.matches) {
      ov.classList.add('going');
      setTimeout(() => (location.hash = 'session/go'), 200);
    } else location.hash = 'session/go';
  } else if ('end' in ds) openEnd();
  else if ('log' in ds) logSet();
  else if ('skip' in ds) {
    it.skip = true;
    RUNNING.open = undefined;
    navigator.vibrate?.(10);
    const n = nextIdx();
    if (n >= 0) RUNNING.cur = n;
    redraw();
  } else if ('list' in ds) openList();
  else if ('tog' in ds) {
    // open / close a set in place: one open at a time
    const j = +ds.tog,
      row = t.closest('.srow'),
      opening = !row.classList.contains('on');
    document.querySelectorAll('.srow.on').forEach((r) => {
      r.classList.remove('on');
      r.querySelector('.sohd').setAttribute('aria-expanded', 'false');
    });
    if (opening) {
      row.classList.add('on');
      t.setAttribute('aria-expanded', 'true');
    }
    RUNNING.open = opening ? j : -1;
    RUNNING.openNow = RUNNING.open;
    navigator.vibrate?.(6);
  } else if ('rmset' in ds) {
    // the row folds shut and fades (~180 ms), then the list redraws without it
    if (it.sets.length < 2) return;
    navigator.vibrate?.(6);
    const row = t.closest('.srow'),
      go = () => {
        it.sets.splice(+ds.rmset, 1);
        redraw();
      };
    if (REDUCED_MOTION.matches || !row) return go();
    row.style.overflow = 'hidden';
    row
      .animate(
        [
          { height: row.offsetHeight + 'px', opacity: 1 },
          { height: '0px', opacity: 0, marginTop: '-3px' },
        ],
        { duration: 180, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' },
      )
      .finished.then(go);
  } else if ('reopen' in ds) {
    it.sets[+ds.reopen].done = false;
    RUNNING.open = undefined;
    navigator.vibrate?.(8);
    redraw();
  } else if ('sets' in ds) {
    if (+ds.sets > 0) {
      const l = it.sets.at(-1);
      it.sets.push({ kg: l.kg, reps: l.reps, done: false });
    } else {
      const j = it.sets.findLastIndex((s) => !s.done);
      if (j >= 0 && it.sets.length > 1) it.sets.splice(j, 1);
    }
    navigator.vibrate?.(6);
    redraw();
    if (+ds.sets > 0 && !REDUCED_MOTION.matches) {
      const r = main.querySelector('.sl .srow:last-child'); // the new row unfolds and fades in (mirror of remove)
      if (r) {
        const h = r.offsetHeight;
        r.style.overflow = 'hidden';
        r.animate(
          [
            { height: '0px', opacity: 0, marginTop: '-3px' },
            { height: h + 'px', opacity: 1 },
          ],
          { duration: 220, easing: 'cubic-bezier(.2, 0, 0, 1)' },
        ).finished.then(() => (r.style.overflow = ''));
      }
    }
  } else if ('rb' in ds) {
    if (ds.rb === 'add') {
      RUNNING.rest.end += 15000;
      RUNNING.rest.total = Math.max(RUNNING.rest.total, (RUNNING.rest.end - Date.now()) / 1000);
      navigator.vibrate?.(8);
    } else leaveRest();
  } else if ('done' in ds) {
    RUNNING = null;
    location.hash = 'today';
  } else {
    // stepper: weight changes carry to the sets still to come; reps only change this set
    const f = t.closest('.stp').dataset.f,
      a = +t.closest('.srow').dataset.j,
      s = it.sets[a],
      d = +ds.d;
    if (f === 'kg') {
      const v = Math.max(0, +(s.kg + d * EXERCISES[RUNNING.cur][8]).toFixed(2));
      if (s.done) s.kg = v;
      else
        it.sets.forEach((x, j) => {
          if (j >= a && !x.done) x.kg = v;
        });
    } else s.reps = Math.max(0, s.reps + d * (isTime(EXERCISES[RUNNING.cur]) ? 5 : 1));
    navigator.vibrate?.(5);
    // update in place (no redraw), so the key keeps its press animation; weight also updates the sets still to come
    const roll = t.closest('.stp').querySelector('.roll'),
      cur = roll.querySelector('span:not(.old)'),
      txt = f === 'kg' ? kgText(s.kg) : String(s.reps);
    document.querySelectorAll('.srow[data-j]').forEach((r) => {
      const x = it.sets[+r.dataset.j],
        sv = r.querySelector('.sv');
      if (x && sv) sv.innerHTML = valHTML(x, EXERCISES[RUNNING.cur]);
    }); // headers follow live
    if (cur.textContent === txt) {
      roll.animate([{ translate: `${-d * 3}px 0` }, { translate: '0 0' }], { duration: 260, easing: SPRINGS.bouncy.easing });
      return;
    } // at 0: a small nudge, no change
    roll.classList.toggle('long', txt.length > 3);
    roll.querySelectorAll('.old').forEach((x) => x.remove());
    const old = cur;
    old.className = 'old';
    const nw = document.createElement('span');
    nw.textContent = txt;
    roll.prepend(nw);
    if (REDUCED_MOTION.matches) return old.remove();
    // the old number leaves toward the side away from the key, the new one arrives from the key's side: + comes up from below, − drops from above
    old
      .animate(
        [
          { translate: '0 0', opacity: 1, filter: 'blur(0)' },
          { translate: `0 ${-d * 85}%`, opacity: 0, filter: 'blur(2px)' },
        ],
        { duration: 200, easing: 'cubic-bezier(.4, 0, .7, .4)', fill: 'forwards' },
      )
      .finished.then(() => old.remove());
    nw.animate(
      [
        { translate: `0 ${d * 90}%`, opacity: 0, filter: 'blur(2px)' },
        { translate: '0 0', opacity: 1, filter: 'blur(0)' },
      ],
      { duration: SPRINGS.snappy.duration, easing: SPRINGS.snappy.easing },
    );
  }
});
