// ================= tiles =================

// sample data (Health Connect + app) for Mon 28 Dec, morning
const DATA = {
  // last 7 days, today (Mon) still counting. Gym days ~8–10k, run days more, Sunday rest low.
  steps: 6842,
  stepsGoal: 8000,
  stepsWeek: [9120, 11840, 7460, 8310, 14260, 4180, 6842],
  stepsDays: 'TWTFSSM',
  // the 7 nights ending this morning: [day, bed, wake]. Target: bed 23:00, up 06:30. Weekend drifts late.
  nights: [
    ['T', '23:05', '06:30'],
    ['W', '22:50', '06:20'],
    ['T', '23:55', '06:40'],
    ['F', '00:25', '07:15'],
    ['S', '00:50', '07:45'],
    ['S', '23:20', '06:50'],
    ['M', '23:40', '06:28'],
  ],
  bedTarget: '23:00',
  wakeTarget: '06:30',
  // 30 mornings of scale readings (null = didn't weigh). Daily noise ±0.4 kg, trend ≈ −0.45 kg/week.
  weights: [
    82.9,
    83.1,
    82.7,
    null,
    82.8,
    82.5,
    82.6,
    82.9,
    82.4,
    82.3,
    null,
    82.2,
    82.4,
    81.9,
    82.0,
    82.1,
    81.8,
    null,
    81.7,
    81.9,
    81.6,
    81.5,
    81.8,
    81.4,
    81.3,
    null,
    81.5,
    81.2,
    81.3,
    81.1,
  ],
  week: [
    ['M', 'Upper A', 'gym'],
    ['T', 'Lower A', 'gym'],
    ['W', 'Run', 'run'],
    ['T', 'Upper B', 'gym'],
    ['F', 'Lower B', 'gym'],
    ['S', 'Long run', 'run'],
    ['S', 'Rest', 'rest'],
  ],
  lastWeek: '5/5 gym · 2/3 runs',
  // user's habits in their order; cap 8 (Habits screen stops offering Add at 8). ?habits=N shows the first N to test (0 = none)
  habitPool: [
    ['junk', 'No junk food'],
    ['water', 'Water 3 L'],
    ['bed', `Bed by ${formatTime('23:00', 1)}`],
    ['read', 'Read 20 min'],
    ['stretch', 'Stretch 10 min'],
    ['walk', 'Walk after dinner'],
    ['phone', 'No phone in bed'],
    ['protein', 'Protein each meal'],
  ],
  // Running Coach: longest stretch run without walking, best per week
  best5k: 1.6,
  runs: [0.9, 1.2, 1.6], // longest non-stop run, best per plan week
  // running plans the user has started (5K in week 3); the others show "not started"
  runEnrolled: { run5k: 3 },
  // the 5K plan around today (Mon 28 Dec): 2 days back, today, 4 ahead. [day, target, state]; state = done / miss / now / next / rest
  runDays: [
    ['S', '25m', 'done'],
    ['S', '', 'rest'],
    ['M', '20m', 'now'],
    ['T', '', 'rest'],
    ['W', '3×5m', 'next'],
    ['T', '', 'rest'],
    ['F', '', 'rest'],
  ],
  memLeft: 71,
  memUntil: '9 Mar',
  memPaid: 4500,
  visits: 12,
  // this month's calendar: December 2026 starts on a Tuesday (offset 1, Mon-first), 31 days. Membership started 9 Dec, today 28 Dec.
  // Gym days = Mon–Fri (Wed is the treadmill run at the gym); weekends aren't gym days. Skipped: Wed 23 Dec.
  month: 'December',
  monthOff: 1,
  monthDays: 31,
  memStart: 9,
  today: 28,
  memSkipped: [23],
  // planned minutes per day this week (gym ≈ 55, + run on Mon), kind for the pill style
  weekMin: [75, 55, 40, 55, 55, 40, 0],
};
const hmTxt = (h) => `${Math.floor(h)}<u>h</u> ${String(Math.round((h % 1) * 60)).padStart(2, '0')}<u>m</u>`;
const dur = ([, b, w]) => hm(w) - hm(b); // hours asleep (both measured from 22:00)
const late = (b) => hm(b) > hm('23:15');
// weight: 7-day average of the readings that exist
const avgAt = (i) => {
  const a = DATA.weights.slice(Math.max(0, i - 6), i + 1).filter((v) => v != null);
  return a.reduce((x, y) => x + y, 0) / a.length;
};
const WEIGHT = { now: DATA.weights.at(-1), avg: avgAt(29), wk: avgAt(29) - avgAt(22) };
const formatNumber = (n) => n.toLocaleString('en-IN');
const hm = (t) => {
  const [h, m] = t.split(':').map(Number);
  return ((h + 24 - 22) % 24) + m / 60;
}; // hours since 22:00
DATA.habits = DATA.habitPool.slice(0, 4);
const TICKED = JSON.parse(localStorage.getItem('kurl-habits') || '{"water":true}');

// watermarks: Phosphor fill silhouettes; only Steps, Sleep and 5K, only when small; each placed for its own tile

// ---- tile kit: the shared pieces every reworked tile is built from (styles: .tile.kit in the CSS) ----
const kit = {
  meter: (pc) => `<i class="meter"><b style="width:${Math.min(100, pc)}%"></b></i>`,
  cap: (html) => `<p class="cap">${html}</p>`,
  // 7 columns of [label, top, height] (px on a track H tall), dashed lines [y, label]; the last column is today (red)
  // optional 4th item per column = extra class (e.g. run); h == null = not happened yet (empty track); `on` = today's index (default last)
  week: (cols, lines, H, on = cols.length - 1) =>
    `<div class="wk" style="--h:${H}px;--n:${cols.length}">${lines.map(([y, l, c = '']) => `<i class="tl ${c}" style="top:${y}px"><em>${l}</em></i>`).join('')}${cols
      .map(
        ([d, t, h, c = ''], i) =>
          `<span class="${i === on ? 'on' : ''} ${h == null ? 'fut' : ''} ${c}"><b class="trk">${h == null ? '' : `<i style="top:${t}px;height:${h}px"></i>`}</b>${d}</span>`,
      )
      .join('')}</div>`,
  // day pills: rows of [day, label on top, minutes, state]; height = minutes vs `full` on a 54 px track (min 30); rest = short hatched pill
  // state: done (solid) · now (red) · next (outline) · miss (red outline) · rest
  // optional 5th item = an icon inside the pill; label null = no label row (the icon says it)
  days: (rows, full) =>
    `<div class="rdays">${rows.map(([d, t, m, st, ic = '']) => `<span class="${st}"><b class="trk">${t == null ? '' : `<small>${st === 'rest' ? 'Rest' : t}</small>`}<i style="height:${st === 'rest' ? 27 : Math.max(30, Math.min(54, (m / full) * 54))}px">${ic}</i></b><em>${d}</em></span>`).join('')}</div>`,
  // n pill segments, the first `done` filled (same height as the meter)
  segs: (n, done) =>
    `<i class="ksegs" style="--n:${n}">${Array.from({ length: n }, (_, i) => `<b class="${i < done ? 'on' : ''}"></b>`).join('')}</i>`,
};
// This week: sessions done of the planned days, and what's next
const weekNow = () => {
  const days = DATA.week.filter(([, , k]) => k !== 'rest').length;
  return `<div class="val">0<u>/ ${days} days</u></div>${kit.cap(`Tomorrow <b>${DATA.week[1][1]}</b>`)}`;
};
// Habits: ticked today, and how many are left
const habitsDone = () => DATA.habits.filter(([k]) => TICKED[k]).length;

// Material-style connected group: a corner is big (outer) only where the pill has no neighbour on either side of it, small (inner) elsewhere
const habitList = (all, cls, rows) => {
  const n = all.length,
    cols = cls === 'big' || n <= 3 ? 1 : 2,
    has = (r, c) => r >= 0 && c >= 0 && c < cols && r * cols + c < n;
  const corners = (i) => {
    const r = Math.floor(i / cols),
      c = i % cols,
      o = (a, b) => (!has(...a) && !has(...b) ? 'var(--ro)' : 'var(--ri)');
    return [o([r - 1, c], [r, c - 1]), o([r - 1, c], [r, c + 1]), o([r + 1, c], [r, c + 1]), o([r + 1, c], [r, c - 1])]
      .map((v, j) => `--r${j + 1}:${v}`)
      .join(';');
  };
  return `<div class="hlist ${cls} r${rows}" style="--rows:${rows}">${all.map(([k, t], i) => `<button class="hrow ${TICKED[k] ? 'on' : ''}" data-h="${k}" aria-pressed="${!!TICKED[k]}" style="${corners(i)}"><i>${ICONS.check}</i><span>${t}</span></button>`).join('')}</div>`;
};
const habitsEmpty = () =>
  `<div class="hnone"><b>No habits yet</b>${kit.cap('Up to 8 daily ticks')}</div><span class="start">Add habits</span>`;
// Membership: days left and when it ends
const memNow = () => `<div class="val">${DATA.memLeft}<u>days left</u></div>${kit.cap(`Ends <b>${DATA.memUntil}</b>`)}`;
// this month, day by day: [date, kind]; kind = before the membership, weekend, went, skipped, today, still to come
const memCal = () =>
  Array.from({ length: DATA.monthDays }, (_, i) => {
    const n = i + 1,
      wd = (i + DATA.monthOff) % 7;
    return [
      n,
      n < DATA.memStart
        ? 'pre'
        : n === DATA.today
          ? 'now'
          : wd > 4
            ? 'off'
            : n > DATA.today
              ? 'fut'
              : DATA.memSkipped.includes(n)
                ? 'skip'
                : 'go',
    ];
  });
const memCount = (k) => memCal().filter(([, x]) => x === k).length;
// running goal: longest non-stop run vs the goal distance
const runNow = (km) => `<div class="val">${DATA.best5k}<u>/ ${km} km</u></div>`;
// Weight this morning: number and the week's change (from the 7-day average, not one noisy reading)
const weightNow = () =>
  `<div class="val">${WEIGHT.now}<u>kg</u></div>${kit.cap(`${WEIGHT.wk < 0 ? '↓' : '↑'} <b>${Math.abs(WEIGHT.wk).toFixed(1)} kg</b> this week`)}`;
// Steps today: number, (small only) meter, "to go"
const stepsNow = (bar) =>
  `<div class="val">${formatNumber(DATA.steps)}</div>${bar ? kit.meter((DATA.steps / DATA.stepsGoal) * 100) : ''}${kit.cap(`<b>${formatNumber(Math.max(0, DATA.stepsGoal - DATA.steps))}</b> to go`)}`;
// Sleep last night: number, bedtime and how late
const sleepNow = () => {
  const n = DATA.nights.at(-1),
    lateM = Math.round((hm(n[1]) - hm(DATA.bedTarget)) * 60);
  return `<div class="val">${hmTxt(dur(n))}</div>${kit.cap(`Bed <b>${formatTime(n[1])}</b>${lateM > 0 ? ` · <span class="late">${lateM}m late</span>` : ''}`)}`;
};
// ponytail: play icon kept for the plan page's Start

// running goals: optional preset tiles (none on Today by default), all from one template; key, name, km
// running goals: optional preset tiles (none on Today by default), all from one template: key, name, km, plan weeks, runs a week
const RUN_GOALS = [
  ['run5k', '5K run', 5, 8, 3],
  ['run10k', '10K run', 10, 10, 3],
  ['runhalf', 'Half marathon', 21.1, 12, 4],
  ['runfull', 'Marathon', 42.2, 16, 4],
];
RUN_GOALS.forEach(([k]) => (WATERMARKS[k] = WATERMARKS.run5k)); // every running goal shares the shoe
// not started yet: what the plan is + a Start button (the tile opens the running plan page, where the user enrols)
const runIdle = (weeks, per) =>
  `<div class="val">${weeks}<u>weeks</u></div>${kit.cap(`<b>${per}</b> runs a week`)}<span class="start">Start plan</span>`;
const runGoal = ([k, name, km, weeks, per]) => [
  k,
  {
    n: name,
    d: `Longest run without walking, toward ${km} km`,
    ic: 'person-simple-run-fill',
    size: 's',
    go: 'plan/run',
    kit: true,
    goal: 'run',
    cnt: (z) => (z === 's' ? '' : DATA.runEnrolled[k] ? `Week ${DATA.runEnrolled[k]} of ${weeks}` : 'Not started'), // small: the Start button says it
    s: () =>
      DATA.runEnrolled[k]
        ? `${runNow(km)}${kit.meter((DATA.best5k / km) * 100)}${kit.cap(`Today <b>${(DATA.runDays.find((d) => d[2] === 'now')?.[1] || 'rest').replace(/m$/, ' min')}</b>`)}`
        : runIdle(weeks, per),
    // started: the days around today, each with its run target and how it went (done ✓, missed, today, to come, rest)
    // not started: the plan in two lines + Start, and a preview of week 1 (all runs still to come)
    l: () => {
      const days = DATA.runEnrolled[k]
        ? DATA.runDays
        : [
            ['M', '20m', 'next'],
            ['T', '', 'rest'],
            ['W', '20m', 'next'],
            ['T', '', 'rest'],
            ['F', '', 'rest'],
            ['S', '25m', 'next'],
            ['S', '', 'rest'],
          ];
      return `<div>${DATA.runEnrolled[k] ? `${runNow(km)}${kit.cap(`<b>+${(DATA.best5k - DATA.runs.at(-2)).toFixed(1)} km</b> this week`)}` : runIdle(weeks, per)}</div>
        ${kit.days(
          days.map(([d, t, st]) => [
            d,
            t,
            t.includes('×')
              ? t
                  .split(/[×m]/)
                  .slice(0, 2)
                  .reduce((a, b) => a * b)
              : parseInt(t) || 0,
            st,
          ]),
          25,
        )}`;
    },
  },
];
const TILES = {
  week: {
    n: 'This week',
    d: 'Your plan, day by day',
    ic: 'calendar-check-fill',
    size: 'l',
    go: 'plan',
    kit: true,
    s: () => `${weekNow()}`,
    // the same day pills as the running tiles: short workout name on top, height = planned minutes, today red, to come outlined, rest hatched
    // no names above the pills: a barbell or runner inside says what kind of day it is (names live in the caption and on the plate)
    l: () =>
      `<div>${weekNow()}</div>${kit.days(
        DATA.week.map(([l, , k], i) => [
          l,
          null,
          DATA.weekMin[i],
          k === 'rest' ? 'rest' : i === 0 ? 'now' : 'next',
          k === 'gym' ? ICONS.barbell : k === 'run' ? ICONS['person-simple-run-fill'] : '',
        ]),
        Math.max(...DATA.weekMin),
      )}`,
  },
  steps: {
    n: 'Steps',
    d: 'Today vs your goal',
    ic: 'footprints-fill',
    size: 's',
    tone: 'red',
    go: 'progress',
    kit: true,
    s: () => stepsNow(true),
    l: () => {
      const mx = Math.max(...DATA.stepsWeek),
        H = 64; // bars grow up from the bottom; dashed line = the 8k goal
      return `<div>${stepsNow(false)}</div>${kit.week(
        DATA.stepsWeek.map((v, i) => {
          const h = Math.max(6, (v / mx) * H);
          return [DATA.stepsDays[i], H - h, h, v >= DATA.stepsGoal ? 'hit' : ''];
        }),
        [[H - (DATA.stepsGoal / mx) * H, `${DATA.stepsGoal / 1000}k`]],
        H,
      )}`;
    },
  },
  sleep: {
    n: 'Sleep',
    d: 'Last night and bedtime',
    ic: 'moon-fill',
    size: 's',
    go: 'progress',
    kit: true,
    s: () => sleepNow(),
    l: () => {
      const H = 70,
        Y = (t) => (hm(t) / 10) * H; // 22:00 at the top, 08:00 at the bottom; a pill runs bedtime → wake
      return `<div>${sleepNow()}</div>${kit.week(
        DATA.nights.map((x) => [x[0], Y(x[1]), (dur(x) / 10) * H, late(x[1]) ? '' : 'hit']),
        [
          [Y(DATA.bedTarget), formatTime(DATA.bedTarget, 1)],
          [Y(DATA.wakeTarget), formatTime(DATA.wakeTarget, 1)],
        ],
        H,
      )}`;
    },
  },
  // size follows the count, the user can't change it: 0–3 habits = small, 4–8 = large
  habits: {
    n: 'Habits',
    d: 'Tick off today',
    ic: 'check-circle-fill',
    size: 'l',
    auto: () => (DATA.habits.length > 3 ? 'l' : 's'),
    go: 'habits',
    kit: true,
    s: () => {
      const all = DATA.habits,
        n = all.length;
      if (!n) return habitsEmpty();
      // ponytail: 4+ never shows small on Today; only the Add-sheet preview gets here, and it shows the first 3
      const list = all.slice(0, 3);
      return habitList(list, list.length === 1 ? 'big' : '', list.length);
    },
    // 4 = 2 rows · 5–6 = 3 rows · 7–8 = 4 rows; never more than 8 shown
    l: () => {
      const all = DATA.habits.slice(0, 8),
        n = all.length;
      return habitList(all, n > 6 ? 'dense' : '', Math.ceil(n / 2));
    },
    cnt: () => (DATA.habits.length ? `${habitsDone()}/${DATA.habits.length}` : ''),
  },
  weight: {
    n: 'Weight',
    d: 'This morning and the trend',
    ic: 'scales-fill',
    size: 's',
    go: 'weight',
    kit: true,
    s: () => weightNow(),
    // this week only: the last 7 mornings as a small line chart (readings joined, days without one skipped, today red);
    // a scale on the left bounds the week: max and min (dotted) and the average (dashed), each at its height
    l: () => {
      const k = DATA.weights.length - 7,
        vals = DATA.weights.slice(k),
        got = vals.filter((v) => v != null),
        avg = got.reduce((a, b) => a + b) / got.length,
        mx = Math.max(...got),
        mn = Math.min(...got),
        lo = mn - 0.06,
        hi = mx + 0.06,
        H = weightChartHeight,
        P = 10,
        Y = (v) => ((hi - v) / (hi - lo)) * (H - P);
      const pts = vals.map((v, i) => (v == null ? null : [((i + 0.5) / 7) * 100, Y(v) + P / 2])).filter(Boolean),
        f = (x) => x.toFixed(2);
      const line = pts
        .map(([x, y], j) => {
          if (!j) return `M${f(x)} ${f(y)}`;
          const a = pts[Math.max(0, j - 2)],
            b = pts[j - 1],
            c = pts[Math.min(pts.length - 1, j + 1)];
          return `C${f(b[0] + (x - a[0]) / 6)} ${f(b[1] + (y - a[1]) / 6)} ${f(x - (c[0] - b[0]) / 6)} ${f(y - (c[1] - b[1]) / 6)} ${f(x)} ${f(y)}`;
        })
        .join('');
      return `<div>${weightNow()}</div><div class="wline">${kit.week(
        vals.map((v, i) => ['TWTFSSM'[i], v == null ? 0 : Y(v), v == null ? 0 : P]),
        [
          [Y(mx) + P / 2, `max ${mx.toFixed(1)}`, 'edge'],
          [Y(avg) + P / 2, `avg ${avg.toFixed(1)}`],
          [Y(mn) + P / 2, `min ${mn.toFixed(1)}`, 'edge'],
        ],
        H,
      )}
          <svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="height:${H}px" aria-hidden="true"><defs><linearGradient id="w-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".12"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
            <path class="area" d="${line}L${f(pts.at(-1)[0])} ${H}L${f(pts[0][0])} ${H}Z"/><path class="ln" d="${line}"/></svg></div>`;
    },
  },
  ...Object.fromEntries(RUN_GOALS.map(runGoal)),
  membership: {
    n: 'Membership',
    d: 'Days you went and what each gym day costs',
    ic: 'ticket-fill',
    size: 's',
    go: 'gym',
    kit: true,
    cnt: (z) => (z === 'l' ? `${DATA.month} · ${DATA.memLeft} days left` : ''),
    s: () => memNow(),
    // left (2 lines): total gym days went over the membership, and the price per day went (paid ÷ days).
    // right: this month as a calendar with dates (went = solid, skipped = red, today = ring; weekends and days before the membership plain)
    l: () => {
      const go = memCount('go'); // ponytail: membership began this month, so this month's count = the total; sum across months once there are more
      return `<div><div class="val">${go}<u>days</u></div>${kit.cap(`<b>₹${Math.round(DATA.memPaid / go)}</b> a day`)}</div>
          <div class="mcal">${'<i></i>'.repeat(DATA.monthOff)}${memCal()
            .map(([n, k]) => `<i class="${k}">${n}</i>`)
            .join('')}</div>`;
    },
  },
};
