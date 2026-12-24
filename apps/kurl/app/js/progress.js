// Progress tab + its pages, built only from pieces that already exist:
// Today's slab + facts row · the Gym page's month calendar · real Today tiles · the Weight / Habits pages' hairline cards + chips · HDR sub-page header · the Log weight sheet.
// Loaded after the main script (uses IC, D, kit, roll, HDR, tileHTML, openSheet, render, DEPTH).
(() => {
  // ---------- data: training since Mon 7 Dec 2026, today Mon 28 Dec ----------
  // plan by weekday (Mon = 0): gym (+ easy run) · gym · run + core · gym · gym · long run · rest
  const PLAN = [
    ['gym', 'Upper A'],
    ['gym', 'Lower A'],
    ['run', 'Run + core'],
    ['gym', 'Upper B'],
    ['gym', 'Lower B'],
    ['run', 'Long run'],
    ['rest', 'Rest'],
  ];
  const START = 7,
    NOW = 28,
    MISSED = [19, 23];
  const dayOf = (d) => {
    const wd = (d - 7 + 70) % 7,
      [k, n] = PLAN[wd];
    const st =
      d < START ? 'out' : d === NOW ? 'now' : k === 'rest' ? 'off' : d > NOW ? 'fut' : MISSED.includes(d) ? 'skip' : 'go';
    return { d, wd, k, n, st };
  };
  const DEC = Array.from({ length: 31 }, (_, i) => dayOf(i + 1));
  const STK = (() => {
    let cur = 0,
      best = 0,
      run = 0;
    for (const x of DEC) {
      if (x.st === 'go') best = Math.max(best, ++run);
      else if (x.st === 'skip') run = 0;
    }
    for (let d = NOW - 1; d >= START; d--) {
      const x = DEC[d - 1];
      if (x.st === 'off') continue;
      if (x.st === 'go') cur++;
      else break;
    }
    return { cur, best };
  })();
  const DONE = DEC.filter((x) => x.st === 'go').length,
    PLANNED = DEC.filter((x) => x.d >= START && x.d < NOW && x.k !== 'rest').length;

  // runs from the watch, newest first: [id, date, title, km, time, pace, avg HR, longest non-stop km, splits]
  const RUNS = [
    ['r7', 'Sat 26 Dec', 'Long run', 4.2, '31:10', '7\'25"', 148, 1.6, ['7\'12"', '7\'20"', '7\'31"', '7\'38"']],
    ['r6', 'Mon 21 Dec', 'Easy run', 2.6, '20:05', '7\'43"', 142, 1.2, ['7\'40"', '7\'46"']],
    ['r5', 'Wed 16 Dec', 'Running Coach', 2.8, '22:40', '8\'06"', 151, 1.2, ['8\'01"', '8\'10"']],
    ['r4', 'Mon 14 Dec', 'Easy run', 2.5, '20:00', '8\'00"', 145, 1.0, ['7\'55"', '8\'05"']],
    ['r3', 'Sat 12 Dec', 'Long run', 3.6, '29:30', '8\'12"', 149, 0.9, ['8\'02"', '8\'10"', '8\'24"']],
    ['r2', 'Wed 9 Dec', 'Running Coach', 2.6, '22:10', '8\'32"', 152, 0.9, ['8\'25"', '8\'39"']],
    ['r1', 'Mon 7 Dec', 'Easy run', 2.3, '20:00', '8\'42"', 147, 0.6, ['8\'38"', '8\'46"']],
  ];
  const RUNKM = RUNS.reduce((a, r) => a + r[3], 0);
  // lifts: sessions oldest → newest: [date, workout, [[kg, reps] per set]]
  const L = (slug, name, rows) => ({ slug, name, rows });
  const LIFTS = [
    L('bench', 'Bench press', [
      [
        'Mon 7 Dec',
        'Upper A',
        [
          [40, 10],
          [40, 9],
        ],
      ],
      [
        'Mon 14 Dec',
        'Upper A',
        [
          [42.5, 10],
          [42.5, 9],
        ],
      ],
      [
        'Mon 21 Dec',
        'Upper A',
        [
          [45, 11],
          [45, 10],
          [45, 9],
        ],
      ],
    ]),
    L('pulldown', 'Lat pulldown', [
      [
        'Mon 7 Dec',
        'Upper A',
        [
          [40, 12],
          [40, 11],
        ],
      ],
      [
        'Mon 14 Dec',
        'Upper A',
        [
          [45, 10],
          [45, 10],
        ],
      ],
      [
        'Mon 21 Dec',
        'Upper A',
        [
          [45, 12],
          [45, 12],
          [45, 11],
        ],
      ],
      [
        'Thu 24 Dec',
        'Upper B',
        [
          [47.5, 10],
          [47.5, 9],
          [47.5, 9],
        ],
      ],
    ]),
    L('squat', 'Goblet squat', [
      [
        'Tue 8 Dec',
        'Lower A',
        [
          [20, 12],
          [20, 12],
        ],
      ],
      [
        'Tue 15 Dec',
        'Lower A',
        [
          [22, 12],
          [22, 11],
        ],
      ],
      [
        'Tue 22 Dec',
        'Lower A',
        [
          [24, 10],
          [24, 10],
          [24, 9],
        ],
      ],
    ]),
    L('rdl', 'DB Romanian deadlift', [
      [
        'Tue 8 Dec',
        'Lower A',
        [
          [20, 12],
          [20, 12],
        ],
      ],
      [
        'Tue 15 Dec',
        'Lower A',
        [
          [22.5, 12],
          [22.5, 11],
        ],
      ],
      [
        'Tue 22 Dec',
        'Lower A',
        [
          [22.5, 12],
          [22.5, 12],
          [22.5, 12],
        ],
      ],
    ]),
    L('legpress', 'Leg press', [
      [
        'Fri 11 Dec',
        'Lower B',
        [
          [80, 15],
          [80, 14],
        ],
      ],
      [
        'Fri 18 Dec',
        'Lower B',
        [
          [90, 12],
          [90, 12],
        ],
      ],
      [
        'Fri 25 Dec',
        'Lower B',
        [
          [100, 12],
          [100, 11],
          [100, 10],
        ],
      ],
    ]),
    L('shoulder', 'Seated DB press', [
      [
        'Mon 7 Dec',
        'Upper A',
        [
          [12, 10],
          [12, 10],
        ],
      ],
      [
        'Mon 14 Dec',
        'Upper A',
        [
          [12, 12],
          [12, 11],
        ],
      ],
      [
        'Mon 21 Dec',
        'Upper A',
        [
          [14, 9],
          [14, 8],
          [14, 8],
        ],
      ],
    ]),
  ];
  const top = (s) => s[2].reduce((a, b) => (b[0] > a[0] || (b[0] === a[0] && b[1] > a[1]) ? b : a));
  const kg = (v) => String(+(+v).toFixed(1));
  const lastTwo = (l) => [top(l.rows.at(-1)), l.rows.length > 1 ? top(l.rows.at(-2)) : null];
  // change vs the session before: kg if the weight moved, else reps, else Same
  const liftChip = (l) => {
    const [a, b] = lastTwo(l);
    if (!b) return '<span class="ch"></span>';
    if (a[0] !== b[0])
      return `<span class="ch ${a[0] > b[0] ? 'up' : 'dn'}">${a[0] > b[0] ? '+' : '−'}${kg(Math.abs(a[0] - b[0]))} kg</span>`;
    if (a[1] !== b[1])
      return `<span class="ch ${a[1] > b[1] ? 'up' : 'dn'}">${a[1] > b[1] ? '+' : '−'}${Math.abs(a[1] - b[1])} rep${Math.abs(a[1] - b[1]) > 1 ? 's' : ''}</span>`;
    return '<span class="ch">Same</span>';
  };
  // a past session (Summary's lower half): [title, day, minutes, [sets done, planned], volume t, [name, what, verdict]]
  const PAST1 = [
    'Upper A',
    'Mon 21 Dec',
    58,
    [17, 18],
    6.2,
    [
      ['Bench press', '3 sets · 45 kg × 9–11', 'best'],
      ['Lat pulldown', '3 sets · 45 kg × 11–12', 'more'],
      ['Seated DB press', '3 sets · 14 kg × 8–9', 'more'],
      ['Seated cable row', '3 sets · 40 kg × 10–12', 'same'],
      ['Cable lateral raise', '3 sets · 5 kg × 12–15', 'same'],
      ['Rope pushdown', '2 sets · 20 kg × 12', 'less'],
    ],
  ];
  const VERD = { best: 'New best', more: 'More', same: 'Same', less: 'Less' };

  // ---------- pieces ----------
  const facts = (items) =>
    `<div class="facts">${items.map(([ic, n, l]) => `<span><i>${ICONS[ic]}</i><span class="t"><b>${n}</b><em>${l}</em></span></span>`).join('')}</div>`;
  const cal =
    () => `<div class="mo"><header><button class="ar" disabled aria-label="Previous month">${ICONS['caret-left']}</button><b>December 2026</b><button class="ar nx" disabled aria-label="Next month">${ICONS['caret-left']}</button></header>
      <div class="cal">${'MTWTFSS'
        .split('')
        .map((d) => `<em>${d}</em>`)
        .join(
          '',
        )}<i></i>${DEC.map((x) => (x.st === 'go' || x.st === 'skip' ? `<a class="${x.st}" href="#past/2026-12-${String(x.d).padStart(2, '0')}">${x.d}</a>` : `<i class="${x.st}">${x.d}</i>`)).join('')}</div>
      <p class="pcl"><span><i class="go"></i>Done</span><span><i class="skip"></i>Missed</span><span><i class="fut"></i>To come</span><b>${DONE} of ${PLANNED} days</b></p></div>`;
  const liftRows = (list) =>
    list
      .map((l) => {
        const [a] = lastTwo(l);
        return `<li><a href="#exhist/${l.slug}"><span class="hn"><b>${l.name}</b><small>${l.rows.at(-1)[0]}</small></span>${liftChip(l)}<span class="kg">${kg(a[0])}<u>kg × ${a[1]}</u></span></a></li>`;
      })
      .join('');
  const runRows = (list) =>
    list
      .map(
        (r) =>
          `<li><a href="#run/${r[0]}"><span class="hn"><b>${r[2]}</b><small>${r[1]} · ${r[5]} /km</small></span><span class="kg">${r[3]}<u>km</u></span></a></li>`,
      )
      .join('');
  const HABN = { junk: '1101111', water: '1111101', bed: '0010001', read: '1010110' };

  SCREENS.progress = () => `<div class="page mm prg">
    <section class="slab">
      <div class="top"><span>December</span><span class="wk">Week 4</span></div>
      <h1>Progress</h1>
      ${facts([
        ['flame-fill', STK.cur, 'day streak'],
        ['trophy-fill', STK.best, 'best'],
        ['barbell-fill', DONE, 'workouts'],
      ])}
    </section>
    <section class="card">${cal()}</section>
    <div class="tiles ptl">${[
      ['weight', 's'],
      ['run5k', 's'],
    ]
      .map((t, i) => tileHTML(t, i, true))
      .join('')}</div>
    <h3 class="rh"><span>Lifts</span><small>top set · vs last time</small></h3>
    <ol class="rdl rlog lft">${liftRows(LIFTS.slice(0, 4))}</ol>
    <button class="rmore" data-pmore="lft">Show all<small>${LIFTS.length - 4} more</small>${ICONS['caret-down']}</button>
    <h3 class="rh"><span>Runs</span><span class="rha"><small>${RUNS.length} · ${kg(RUNKM)} km</small><button class="rp" data-addrun>${ICONS.plus}Add</button></span></h3>
    <ol class="rdl rns">${runRows(RUNS.slice(0, 3))}</ol>
    <button class="rmore" data-pmore="rns">Show all<small>${RUNS.length - 3} more</small>${ICONS['caret-down']}</button>
    <h3 class="rh"><span>Habits</span><small>last 7 days</small></h3>
    <ol class="rdl hbl2 phb">${DATA.habits
      .slice(0, 4)
      .map(([k, n]) => {
        const d7 = HABN[k] || '0000000',
          c = [...d7].filter((x) => x === '1').length;
        return `<li><a href="#habits"><span class="hn"><b>${n}</b><small>${c} of 7 days</small></span><span class="w7">${[...d7].map((x, i) => `<i class="${x === '1' ? 'y' : ''}${i === 6 ? ' t' : ''}"></i>`).join('')}</span></a></li>`;
      })
      .join('')}</ol>
  </div>`;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pmore]');
    if (!b) return;
    navigator.vibrate?.(6);
    const ol = document.querySelector('.prg .' + b.dataset.pmore),
      lft = b.dataset.pmore === 'lft',
      n = ol.children.length;
    ol.insertAdjacentHTML('beforeend', lft ? liftRows(LIFTS.slice(4)) : runRows(RUNS.slice(3)));
    [...ol.children].slice(n).forEach((li, i) =>
      li.animate(
        [
          { opacity: 0, transform: 'translateY(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, delay: i * 30, easing: 'cubic-bezier(.2,0,0,1)', fill: 'backwards' },
      ),
    );
    b.remove();
  });

  // ---------- exercise history: top card (top set, chart, what's next) · each session's sets ----------
  const chart = (pts, H = 92) => {
    const Wd = 300,
      lo = Math.min(...pts),
      hi = Math.max(...pts),
      pad = (hi - lo) * 0.25 || 1,
      x = (i) => 10 + (i * (Wd - 20)) / Math.max(1, pts.length - 1),
      y = (v) => 10 + ((hi + pad - v) / (hi - lo + 2 * pad)) * (H - 20);
    const d = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    return `<div class="xch" style="height:${H}px"><svg viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none"><path class="ar" d="${d} L${x(pts.length - 1)} ${H} L${x(0)} ${H}Z"/><path class="ln" d="${d}"/></svg>
      ${pts.map((v, i) => `<i class="${i === pts.length - 1 ? 'now' : ''}" style="left:${(x(i) / Wd) * 100}%;top:${(y(v) / H) * 100}%"></i>`).join('')}</div>`;
  };
  SCREENS.exhist = () => {
    const l = LIFTS.find((x) => x.slug === location.hash.split('/')[1]) || LIFTS[0],
      [a] = lastTwo(l),
      repMax = 12,
      step = /squat|rdl|legpress/.test(l.slug) ? 5 : 2.5;
    const score = l.rows.map((s) => {
      const t = top(s);
      return t[0] * (1 + t[1] / 30);
    }); // estimated 1-rep max: heavier and more reps both count
    const left = repMax - a[1];
    return `<div class="page sp2 xh">${pageHeader(l.name, '', previousRoute.startsWith('ex/') ? previousRoute : 'progress')}
    <section class="xcard"><header><span><small>Top set</small><b class="kg">${kg(a[0])}<u>kg × ${a[1]}</u></b></span><span class="rlog lft">${liftChip(l)}</span></header>
      ${chart(score)}<p class="xax">${l.rows.map((s) => `<span>${s[0].split(' ').slice(1).join(' ')}</span>`).join('')}</p>
      <footer>${kit.segs(repMax, Math.min(repMax, a[1]))}<p>${left > 0 ? `<b>${left} more rep${left > 1 ? 's' : ''}</b> on the top set, then ${kg(a[0] + step)} kg` : `Top of the range. Next time <b>${kg(a[0] + step)} kg</b>`}</p></footer></section>
    <h3 class="rh"><span>Sessions</span><small>${l.rows.length}</small></h3>
    ${l.rows
      .slice()
      .reverse()
      .map(
        ([d, w, sets]) => `<section class="rdl xs"><header><b>${d}</b><small>${w}</small></header>
      <ol>${sets.map(([k, r], i) => `<li><span>Set ${i + 1}</span><span class="kg">${kg(k)}<u>kg × ${r}</u></span></li>`).join('')}</ol></section>`,
      )
      .join('')}</div>`;
  };

  // ---------- past session ----------
  SCREENS.past = () => {
    const [t, day, min, [sd, sp], vol, ex] = PAST1,
      k = location.hash.split('/')[1] || '';
    const dd2 = /^2026-12-\d\d$/.test(k) ? DEC[+k.slice(-2) - 1] : null,
      miss = dd2?.st === 'skip';
    const title = dd2 ? dd2.n : t,
      when = dd2
        ? new Date(2026, 11, dd2.d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
        : day;
    if (miss)
      return `<div class="page sp2 pss">${pageHeader(title, '', 'progress')}<p class="pdy">${when}</p><section class="rdl pmiss"><p><b>Missed</b><small>Not done, and not moved to another day.</small></p></section></div>`;
    return `<div class="page sp2 pss">${pageHeader(title, '', 'progress')}
    <p class="pdy">${when} · 6:40 pm</p>
    <div class="pvl"><span><small>Time</small><b>${min}<u>min</u></b></span><span><small>Sets</small><b>${sd}<u>of ${sp}</u></b></span><span><small>Volume</small><b>${vol}<u>t</u></b></span></div>
    <h3 class="rh"><span>Exercises</span><small>vs last time</small></h3>
    <ol class="rdl rlog lft">${ex.map(([n, w, v]) => `<li><span class="hn"><b>${n}</b><small>${w}</small></span><span class="ch ${v === 'best' ? 'pr' : v === 'more' ? 'up' : v === 'less' ? 'dn' : ''}">${VERD[v]}</span></li>`).join('')}</ol></div>`;
  };

  // ---------- run detail ----------
  SCREENS.run = () => {
    const r = RUNS.find((x) => x[0] === location.hash.split('/')[1]) || RUNS[0],
      [, day, title, km, time, pace, hr, ns, splits] = r;
    const sec = (s) => {
        const [m, x] = s.replace('"', '').split("'");
        return +m * 60 + +x;
      },
      sv = splits.map(sec),
      lo = Math.min(...sv),
      hi = Math.max(...sv);
    return `<div class="page sp2 rnd">${pageHeader(title, '', 'progress')}
    <section class="xcard"><header><span><small>${day} · 7:10 am</small><b class="kg big">${km}<u>km</u></b></span></header>
      <div class="pvl in"><span><small>Time</small><b>${time}</b></span><span><small>Pace</small><b>${pace}<u>/km</u></b></span><span><small>Heart rate</small><b>${hr}<u>bpm</u></b></span></div></section>
    <h3 class="rh"><span>Longest non-stop</span><small>goal 5 km</small></h3>
    <section class="rdl rns1"><p><b class="kg">${ns}<u>/ 5 km</u></b><small>${ns === 1.6 ? 'Your best so far' : 'Your best is 1.6 km'}</small></p>${kit.meter((ns / 5) * 100)}</section>
    <h3 class="rh"><span>Splits</span><small>per km</small></h3>
    <ol class="rdl spl">${splits.map((s, i) => `<li><span class="sk">${i + 1}</span><i class="spb"><b style="width:${(1 - ((sv[i] - lo) / Math.max(1, hi - lo)) * 0.4) * 100}%"></b></i><span class="kg">${s}</span></li>`).join('')}</ol>
    <p class="src">From Samsung Health</p></div>`;
  };

  // ---------- add run: the Log weight sheet (When pill · big number, − / + · fields · one line · Save) ----------
  const runPace = (r) => {
    const km = +r.querySelector('[data-rk]').dataset.rk,
      [m, s = 0] = r.querySelector('[data-rt]').value.split(':').map(Number),
      p = (m * 60 + s) / km;
    r.querySelector('[data-rpace]').innerHTML =
      isFinite(p) && p > 0 ? `<b>${Math.floor(p / 60)}'${String(Math.round(p % 60)).padStart(2, '0')}"</b> a km` : '';
  };
  const runSheet = () => {
    openSheet(
      'Add run',
      `<div class="lw arn"><label class="lwt">${ICONS['calendar-blank-fill']}<span data-lwt>Today, 7:10 am</span>${ICONS['caret-down']}<input type="datetime-local" value="2026-12-28T07:10" max="2026-12-28T23:59" aria-label="When"></label>
      <div class="lwn"><button class="lk" data-rd="-1" aria-label="0.1 km less">${ICONS.minus}</button><p class="lwv"><span class="rl" data-rk="3.0"></span><u>km</u></p><button class="lk" data-rd="1" aria-label="0.1 km more">${ICONS.plus}</button></div>
      <p class="lwd" data-rpace></p>
      <div class="arf"><label><small>Time</small><input data-rt value="25:00" inputmode="numeric" aria-label="Time"></label><label><small>Longest non-stop</small><span><input data-rn value="1.2" inputmode="decimal" aria-label="Longest non-stop"><u>km</u></span></label></div>
      <button class="cta sv" data-ok>Save run</button></div>`,
      (ev, close) => {
        const root = ev.target.closest('.vaul-body, .sheet')?.querySelector('.arn'),
          k = ev.target.closest('.arn .lk');
        if (k && root) {
          const el = root.querySelector('[data-rk]'),
            v = Math.max(0.1, +el.dataset.rk + 0.1 * +k.dataset.rd);
          el.dataset.rk = v.toFixed(1);
          roll(el, v.toFixed(1), k.dataset.rd > 0);
          navigator.vibrate?.(5);
          runPace(root);
        }
        if (ev.target.closest('[data-ok]')) {
          navigator.vibrate?.(10);
          close();
          if (location.hash === '#addrun') history.replaceState(null, '', '#progress');
        }
      },
    );
    setTimeout(
      () =>
        document.querySelectorAll('.arn').forEach((r) => {
          const el = r.querySelector('[data-rk]');
          if (!el.dataset.v) roll(el, el.dataset.rk);
          runPace(r);
        }),
      60,
    );
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-addrun]')) {
      navigator.vibrate?.(8);
      runSheet();
    }
  });
  document.addEventListener('input', (e) => {
    const r = e.target.closest('.arn');
    if (r && e.target.matches('[data-rt]')) runPace(r);
  });
  SCREENS.addrun = () => {
    setTimeout(runSheet, 350);
    return SCREENS.progress();
  };
})();
