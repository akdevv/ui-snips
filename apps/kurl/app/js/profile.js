// goals: where it's measured, current / target for the bar, shown value
const GOALS = {
  'Eat clean': ['No junk food habit', 5 / 7, '5 / 7 days'],
  'Lose belly fat': ['Weight · goal 76 kg', 0.28, '81.1 kg'],
  'Run 5K non-stop': ['5K run plan · week 3 of 8', 0.32, '1.6 / 5 km'],
  'Sleep and wake on time': ['Bed by 11 pm, up by 6:30', 2 / 7, '2 / 7 nights'],
};
// Profile: the Today / Settings grammar. Avatar · "About you" = one connected group (name on top, Age | Height | Weight cells with
// Barlow numbers) · gym days = M3 connected group · goals = connected rows (icon tile, name, source, meter with sheen, value, round ×) +
// Add goal row · notes = one quiet card. Saves as you go. Generic words: "coach", never the provider.
let AVATAR = 'img/avatar.svg'; // a new picture lasts until reload
document.addEventListener('change', (e) => {
  const f = e.target.matches('[data-pic]') && e.target.files[0];
  if (f) {
    AVATAR = URL.createObjectURL(f);
    document.querySelector('.pav img').src = AVATAR;
  }
});
SCREENS.profile = () => {
  const gd = localStorage.getItem('kurl-gdays') || '5';
  const cell = (l, v, u, mode = 'numeric') =>
    `<label class="pc"><small>${l}</small><span><input inputmode="${mode}" value="${v}" size="1"><u>${u}</u></span></label>`;
  return `<div class="page sp2 pfp">${pageHeader('Profile')}
    <div class="pfh"><span class="pav"><img src="${AVATAR}" alt=""><label class="pae">${ICONS['pencil-simple']}<input type="file" accept="image/*" class="sr-only" data-pic aria-label="Change picture"></label></span></div>
    <h3 class="rh"><span>About you</span></h3>
    <div class="pfa2"><label class="pn"><small>Name</small><input value="Ashish Kumar" aria-label="Name"></label>
      <div class="pcs">${cell('Age', 29, 'yrs')}${cell('Height', 178, 'cm')}${cell('Weight', '81.1', 'kg', 'decimal')}</div></div>
    <h3 class="rh"><span>Gym days a week</span><small>Your plan follows this</small></h3>
    <div class="pfd">${buttonGroup('gdays', [['3'], ['4'], ['5'], ['6']], gd)}</div>
    <h3 class="rh"><span>Goals</span><span class="ch">${PROFILE.goals.length} / 6</span></h3>
    <ol class="pfg">${PROFILE.goals
      .map(([g, ic]) => {
        const [src, p, val] = GOALS[g] || ['', 0, ''];
        return `<li><i class="gi">${ICONS[ic]}</i><span class="gm"><b>${g}</b><small>${src}</small></span><button class="gx" data-rmg aria-label="Remove ${g}">${ICONS['x-bold']}</button>
        <span class="gp"><i class="gb"><b style="width:${Math.max(4, Math.round(p * 100))}%"></b></i><em>${val}</em></span></li>`;
      })
      .join('')}
</ol>
    ${PROFILE.goals.length < 6 ? `<button class="pga" data-addg><i>${ICONS['plus-bold']}</i><b>Add goal</b><small>${6 - PROFILE.goals.length} more</small></button>` : ''}
    <h3 class="rh"><span>Notes for your coach</span></h3>
    <label class="pfn"><textarea rows="2" aria-label="Notes for your coach" placeholder="Injuries, likes, limits">Knee feels tight on deep squats. Treadmill on weekdays, outdoors on Saturday.</textarea></label>
    <p class="pfs" aria-live="polite"></p></div>`;
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('.pfp [data-rmg]'),
    d = e.target.closest('.pfd button');
  if (!b && !d) return;
  if (b) {
    const li = b.closest('li'),
      i = [...li.parentNode.children].indexOf(li);
    PROFILE.goals.splice(i, 1);
    navigator.vibrate?.(8);
    li.animate(
      [
        { height: li.offsetHeight + 'px', opacity: 1 },
        { height: '0px', opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: '-3px' },
      ],
      { duration: 280, easing: 'cubic-bezier(.2,0,0,1)', fill: 'forwards' },
    ).onfinish = () => {
      li.remove();
      document.querySelector('.pfp .rh .ch').textContent = PROFILE.goals.length + ' / 6';
    };
  }
  document.querySelector('.pfs').textContent = 'Saved';
});
let profileTimer;
document.addEventListener('input', (e) => {
  if (!e.target.closest('.pfp')) return;
  const p = document.querySelector('.pfs');
  p.textContent = 'Saving…';
  clearTimeout(profileTimer);
  profileTimer = setTimeout(() => (p.textContent = 'Saved'), 600);
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (!t.matches('[data-radius]')) return;
  const v = +t.value;
  t.parentNode.style.setProperty('--p', `${((v - 50) / 250) * 100}%`);
  document.querySelector('[data-rv]').innerHTML = `${v}<u>m</u>`;
  const c2 = document.querySelector('[data-rv2]');
  if (c2) c2.textContent = `${v} m`;
  document.querySelector('.map .fz')?.setAttribute('r', fenceR(v));
  if (v % 50 === 0) navigator.vibrate?.(4);
  localStorage.setItem('kurl-radius', v);
});
document.addEventListener('click', (e) => {
  const t = e.target.closest(
    ':is(.spg, #dockhost) :is([data-save], [data-logw]), [data-addg], [data-arch], button[data-rest], [data-addh], [data-sync], [data-renew], [data-here]',
  );
  if (!t) return;
  const ds = t.dataset;
  navigator.vibrate?.(8);
  if ('save' in ds) {
    t.innerHTML = `${ICONS.check}Saved`;
    setTimeout(() => (location.hash = 'settings'), 500);
  } else if ('here' in ds) {
    t.classList.add('ok');
    t.innerHTML = ICONS.check;
    setTimeout(() => {
      t.classList.remove('ok');
      t.innerHTML = ICONS['gps-fix-fill'];
    }, 1400);
  } else if ('arch' in ds || 'rest' in ds) {
    const k = ds.arch || ds.rest;
    DATA.habits = 'arch' in ds ? DATA.habits.filter(([x]) => x !== k) : [...DATA.habits, DATA.habitPool.find(([x]) => x === k)];
    main.innerHTML = SCREENS.habits();
    return;
  } else if ('sync' in ds) {
    t.innerHTML = `${ICONS['arrows-clockwise']}Syncing…`;
    setTimeout(() => (t.innerHTML = `${ICONS.check}Up to date`), 1100);
  } else if ('renew' in ds) {
    openSheet('Renew', renewHTML(), (ev, close) => {
      const rn = ev.target.closest('.vaul-body, .sheet')?.querySelector('.rn');
      const pb = ev.target.closest('[data-pref="rplan"]');
      if (pb && rn) {
        const mo = pb.dataset.v.split(' ')[0];
        rn.querySelector('[data-rn="amt"]').value = PRICES[mo].toLocaleString('en-IN');
        setTimeout(() => renewSum(rn));
      }
      const ch = ev.target.closest('[data-rn-chg]');
      if (ch) {
        const d = ch.closest('.dts, .rcpt'),
          on = !d.classList.contains('open');
        d.classList.toggle('open', on);
        ch.innerHTML = ch.classList.contains('ico')
          ? ICONS[on ? 'check' : 'pencil-simple']
          : on
            ? `${ICONS.check}Done`
            : `${ICONS['pencil-simple']}Change`;
        navigator.vibrate?.(5);
      }
      if (ev.target.closest('[data-ok]')) {
        navigator.vibrate?.(10);
        close();
      }
    });
    setTimeout(() => document.querySelectorAll('.rn').forEach(renewSum), 60);
  } else if ('logw' in ds) {
    const prev = DATA.weights
      .slice(0, -1)
      .filter((v) => v != null)
      .at(-1);
    openSheet(
      'Log weight',
      `<div class="lw"><label class="lwt">${ICONS['calendar-blank-fill']}<span data-lwt>Today, 7:42 am</span>${ICONS['caret-down']}<input type="datetime-local" value="2026-12-28T07:42" max="2026-12-28T23:59" aria-label="When"></label>
        <div class="lwn"><button class="lk" data-d="-1" aria-label="0.1 kg less">${ICONS.minus}</button>
          <p class="lwv"><span class="rl" data-lw="${WEIGHT.now.toFixed(1)}"></span><u>kg</u></p>
          <button class="lk" data-d="1" aria-label="0.1 kg more">${ICONS.plus}</button></div>
        <p class="lwd" data-lwd></p>
        <button class="cta sv" data-ok>Save weight</button></div>`,
      (ev, close) => {
        const root = ev.target.closest('.vaul-body, .sheet')?.querySelector('.lw'),
          k = ev.target.closest('.lw .lk');
        if (k && root) {
          const el = root.querySelector('[data-lw]'),
            v = Math.max(30, +el.dataset.lw + 0.1 * +k.dataset.d);
          el.dataset.lw = v.toFixed(1);
          roll(el, v.toFixed(1), k.dataset.d > 0);
          navigator.vibrate?.(5);
          lwDelta(root, prev);
        }
        if (ev.target.closest('[data-ok]')) {
          navigator.vibrate?.(10);
          close();
        }
      },
    );
    setTimeout(
      () =>
        document.querySelectorAll('.lw').forEach((r) => {
          const el = r.querySelector('[data-lw]');
          if (!el.dataset.v) roll(el, el.dataset.lw);
          lwDelta(r, prev);
        }),
      60,
    );
  } else if ('addg' in ds) openGoalSheet();
  else {
    const hab = 'addh' in ds,
      sug = hab
        ? [
            ...DATA.habitPool.filter((h) => !DATA.habits.includes(h)).map(([, n]) => n),
            'Morning sunlight',
            '10k steps',
            'No sugar',
          ].slice(0, 6)
        : ['Do 10 pull-ups', 'Run 5K non-stop', 'Sleep 7 hours'];
    openSheet(
      'Add',
      `<div class="hes2 had"><label class="hnm"><input placeholder="${hab ? 'Name a daily habit' : 'Name a goal'}" data-hn aria-label="Name"></label>
        <p class="hsl">${hab ? `A daily yes or no · ${8 - DATA.habits.length} spots left on Today` : 'In your words; Claude reads it'}</p>
        <div class="hsug">${sug.map((t) => `<button type="button" data-sug>${t}</button>`).join('')}</div>
        <button class="cta sv" data-ok>${hab ? 'Add habit' : 'Add goal'}</button></div>`,
      (ev, close) => {
        const sg = ev.target.closest('[data-sug]');
        if (sg) {
          const i = sg.closest('.had').querySelector('[data-hn]');
          i.value = sg.textContent;
          sg.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === sg));
          navigator.vibrate?.(5);
        }
        if (ev.target.closest('[data-ok]')) close();
      },
    );
  }
});

// Add goal sheet: name (+ suggestions that fill everything) · icon · track as (Yes / no · Number · Time) · how often (Daily · Weekly · By a date)
// · a target card that changes with those two · one live summary line · Add goal. Saves into PROFILE.goals + GOALS and re-renders Profile.
const GOAL_ICONS = [
  'check-circle-fill',
  'scales-fill',
  'person-simple-run-fill',
  'moon-fill',
  'barbell-fill',
  'drop-fill',
  'footprints-fill',
  'fork-knife-fill',
  'book-open-fill',
  'flame-fill',
  'heart-fill',
  'timer-fill',
];
const GOAL_IDEAS = [
  ['Drink 3 L water', { ic: 'drop-fill', t: 'num', f: 'day', v: 3, u: 'L', dir: 'up' }],
  ['10 pull-ups', { ic: 'barbell-fill', t: 'num', f: 'date', v: 10, u: 'reps', dir: 'up', by: '2027-03-31' }],
  ['No sugar', { ic: 'fork-knife-fill', t: 'yn', f: 'day', n: 5 }],
  ['Read before bed', { ic: 'book-open-fill', t: 'yn', f: 'week', n: 3 }],
  ['Up by 6:30 am', { ic: 'moon-fill', t: 'time', f: 'day', tm: '06:30', when: 'before', n: 5 }],
];
const newGoal = () => ({
  name: '',
  ic: 'check-circle-fill',
  t: 'yn',
  f: 'day',
  n: 5,
  v: 10,
  u: 'km',
  dir: 'up',
  tm: '23:00',
  when: 'before',
  by: '2027-03-31',
});
const gDate = (d) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const gTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const gSeg = (k, opts, cur, dis = []) =>
  `<div class="cg ags" role="radiogroup">${opts.map(([v, l, ic]) => `<button type="button" data-g="${k}" data-v="${v}" aria-pressed="${v === cur}" ${dis.includes(v) ? 'disabled' : ''}>${ic ? ICONS[ic] : ''}${l}</button>`).join('')}</div>`;
const gStep = (k, v, unit, max) =>
  `<div class="agst"><button type="button" data-gs="${k}" data-d="-1" aria-label="Less" ${v <= 1 ? 'disabled' : ''}>${ICONS.minus}</button><b><span class="rl" data-gv="${k}">${v}</span><small>${unit}</small></b><button type="button" data-gs="${k}" data-d="1" aria-label="More" ${v >= max ? 'disabled' : ''}>${ICONS.plus}</button></div>`;
// target card: one hero value with − / + keys either side (standard digit roll), a caption, then quiet hairline rows for the rest
const gStepOf = (u) => ({ kg: 0.5, L: 0.5, km: 0.5, steps: 500 })[u] || 1;
const gNum = (v) => String(+(+v).toFixed(1));
const gHero = (g) => {
  if (g.t === 'yn' && g.f === 'date')
    return {
      k: 'by',
      txt: new Date(g.by + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      unit: '',
      cap: `Done once · by ${new Date(g.by + 'T00:00').getFullYear()}`,
      inp: `<input type="date" data-gi="by" value="${g.by}" aria-label="Date">`,
    };
  if (g.t === 'yn') return { k: 'n', txt: String(g.n), unit: '', cap: g.f === 'week' ? 'times a week' : 'days a week' };
  if (g.t === 'num')
    return {
      k: 'v',
      txt: gNum(g.v),
      unit: g.u,
      cap: g.f === 'week' ? 'a week' : g.f === 'day' ? 'a day' : 'target',
      inp: `<input inputmode="decimal" data-gi="v" value="${gNum(g.v)}" aria-label="Target">`,
    };
  const [hm, ap] = gTime(g.tm).split(' ');
  return {
    k: 'tm',
    txt: hm,
    unit: ap,
    cap: g.when === 'before' ? 'or earlier' : 'or later',
    inp: `<input type="time" data-gi="tm" value="${g.tm}" aria-label="Time">`,
  };
};
const gTarget = (g) => {
  const h = gHero(g);
  const row = (l, c) => `<li><span>${l}</span>${c}</li>`,
    mini = (k, o, cur) => gSeg(k, o, cur).replace('class="cg ags"', 'class="cg ags mini"');
  const rows =
    g.t === 'num'
      ? [
          row(
            'Aim',
            mini(
              'dir',
              [
                ['up', 'Go up', 'trend-up'],
                ['down', 'Go down', 'trend-down'],
              ],
              g.dir,
            ),
          ),
          g.f === 'date'
            ? row(
                'Reach it by',
                `<label class="agd"><b>${gDate(g.by)}</b><input type="date" data-gi="by" value="${g.by}" aria-label="Reach it by">${ICONS['caret-down']}</label>`,
              )
            : '',
        ]
      : g.t === 'time'
        ? [
            row(
              'Time is',
              mini(
                'when',
                [
                  ['before', 'Before'],
                  ['after', 'After'],
                ],
                g.when,
              ),
            ),
            row('Days', gStep('n', g.n, 'of 7', 7)),
          ]
        : [];
  return `<div class="agv"><button type="button" class="lk" data-gh="-1" aria-label="Less">${ICONS.minus}</button>
      <label class="agvv ${h.inp ? 'ed' : ''}"><span class="rl" data-ghv></span>${h.unit ? `<u>${h.unit}</u>` : ''}${h.inp || ''}</label>
      <button type="button" class="lk" data-gh="1" aria-label="More">${ICONS.plus}</button></div>
      <p class="agcap">${h.cap}</p>
      ${g.t === 'num' ? `<div class="agch">${['kg', 'km', 'reps', 'steps', 'min', 'L'].map((u) => `<button type="button" data-gu="${u}" class="${u === g.u ? 'on' : ''}">${u}</button>`).join('')}</div>` : ''}
      ${rows.filter(Boolean).length ? `<ol class="agrows">${rows.join('')}</ol>` : ''}`;
};
const gBump = (g, d) => {
  const h = gHero(g);
  if (h.k === 'n') g.n = Math.min(7, Math.max(1, g.n + d));
  else if (h.k === 'v') g.v = gNum(Math.max(0, +g.v + d * gStepOf(g.u)));
  else if (h.k === 'tm') {
    const [a, b] = g.tm.split(':').map(Number),
      m = (((a * 60 + b + d * 15) % 1440) + 1440) % 1440;
    g.tm = `${String((m / 60) | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  } else {
    const t = new Date(g.by + 'T00:00');
    t.setDate(t.getDate() + d * 7);
    if (t > new Date(2026, 11, 28)) g.by = t.toLocaleDateString('en-CA');
  }
};
const gHeroSync = (r, g, up) => {
  const h = gHero(g),
    el = r.querySelector('[data-ghv]');
  roll(el, h.txt, up);
  const u = r.querySelector('.agvv u');
  if (u) u.textContent = h.unit;
  r.querySelector('.agcap').textContent = h.cap;
  const inp = r.querySelector('.agvv input');
  if (inp && document.activeElement !== inp) inp.value = h.k === 'v' ? gNum(g.v) : g[h.k];
  r.querySelectorAll('[data-gh]').forEach(
    (b) => (b.disabled = h.k === 'n' && ((b.dataset.gh < 0 && g.n <= 1) || (b.dataset.gh > 0 && g.n >= 7))),
  );
  r.querySelector('[data-gsum]').textContent = gSum(g);
};
const gSum = (g) => {
  const f = { day: 'Every day', week: 'Every week', date: `By ${gDate(g.by)}` }[g.f];
  if (g.t === 'yn')
    return g.f === 'date' ? `Done once, by ${gDate(g.by)}` : g.f === 'week' ? `${g.n} times a week` : `Yes on ${g.n} of 7 days`;
  if (g.t === 'num')
    return `${g.dir === 'down' ? 'Down to' : 'Up to'} ${g.v} ${g.u}${g.f === 'date' ? `, by ${gDate(g.by)}` : g.f === 'week' ? ' a week' : ' a day'}`;
  return `${g.when === 'before' ? 'Before' : 'After'} ${gTime(g.tm)} on ${g.n} of 7 days`;
};
const goalHTML = (g) => `<div class="agl">
    <label class="hnm agn"><i class="agi">${ICONS[g.ic]}</i><input placeholder="Name a goal" data-gi="name" value="${g.name}" aria-label="Goal name"></label>
    <div class="hsug">${GOAL_IDEAS.map(([t]) => `<button type="button" data-gsug="${t}" class="${t === g.name ? 'on' : ''}">${t}</button>`).join('')}</div>
    <p class="agl-h">Icon</p><div class="agic">${GOAL_ICONS.map((ic) => `<button type="button" data-gic="${ic}" aria-pressed="${ic === g.ic}" aria-label="${ic.replace('-fill', '')}">${ICONS[ic]}</button>`).join('')}</div>
    <p class="agl-h">Track it as</p>${gSeg(
      't',
      [
        ['yn', 'Yes / no', 'check-square'],
        ['num', 'Number', 'hash'],
        ['time', 'Time', 'clock'],
      ],
      g.t,
    )}
    <p class="agl-h">How often</p>${gSeg(
      'f',
      [
        ['day', 'Daily'],
        ['week', 'Weekly'],
        ['date', 'By a date'],
      ],
      g.f,
      g.t === 'time' ? ['date'] : [],
    )}
    <p class="agl-h">Target</p><div class="agt" data-gt>${gTarget(g)}</div>
    <p class="ags2">${ICONS.target}<span data-gsum>${gSum(g)}</span></p>
    <button class="cta sv" data-ok ${g.name.trim() ? '' : 'disabled'}>Add goal</button></div>`;
let currentGoal;
const openGoalSheet = () => {
  const g = (currentGoal = newGoal());
  const root = () => [...document.querySelectorAll('.agl')].at(-1);
  // ponytail: field-sizing: content sizes the inputs
  const redraw = (r, whole) => {
    if (whole) {
      const y = r.closest('.vaul-body, .panel, .sheet')?.scrollTop;
      r.outerHTML = goalHTML(g);
      r = root();
    } else {
      r.querySelector('[data-gt]').innerHTML = gTarget(g);
      r.querySelector('[data-gsum]').textContent = gSum(g);
      r.querySelector('[data-ok]').disabled = !g.name.trim();
    }
    r.querySelectorAll('[data-gv]').forEach((el) => roll(el, String(g[el.dataset.gv])));
    gHeroSync(r, g);
  };
  openSheet('Add goal', goalHTML(g), (ev, close) => {
    const r = ev.target.closest('.agl');
    if (!r) return;
    const t = ev.target;
    let gh;
    const seg = t.closest('[data-g]'),
      ic = t.closest('[data-gic]'),
      sg = t.closest('[data-gsug]'),
      st = t.closest('[data-gs]'),
      gu = t.closest('[data-gu]');
    if (seg && !seg.disabled) {
      g[seg.dataset.g] = seg.dataset.v;
      if (g.t === 'time' && g.f === 'date') g.f = 'day';
      navigator.vibrate?.(5);
      seg.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === seg));
      if (seg.dataset.g === 't')
        r.querySelectorAll('[data-g="f"]').forEach((b) => {
          b.disabled = g.t === 'time' && b.dataset.v === 'date';
          b.setAttribute('aria-pressed', b.dataset.v === g.f);
        });
      const box = r.querySelector('[data-gt]');
      if (seg.dataset.g !== 'dir') {
        redraw(r);
        box.animate(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 240, easing: 'cubic-bezier(.2,0,0,1)' },
        );
      } else r.querySelector('[data-gsum]').textContent = gSum(g);
    } else if (ic) {
      g.ic = ic.dataset.gic;
      navigator.vibrate?.(5);
      r.querySelectorAll('[data-gic]').forEach((b) => b.setAttribute('aria-pressed', b === ic));
      const lead = r.querySelector('.agi');
      lead.innerHTML = ICONS[g.ic];
      lead.animate([{ scale: 0.6 }, { scale: 1.08 }, { scale: 1 }], { duration: 320, easing: 'cubic-bezier(.2,0,0,1)' });
    } else if (sg) {
      Object.assign(g, newGoal(), GOAL_IDEAS.find(([n]) => n === sg.dataset.gsug)[1], { name: sg.dataset.gsug });
      navigator.vibrate?.(5);
      redraw(r, true);
    } else if (st && !st.disabled) {
      const k = st.dataset.gs,
        nv = Math.min(7, Math.max(1, g[k] + +st.dataset.d));
      if (nv === g[k]) return;
      g[k] = nv;
      navigator.vibrate?.(5);
      roll(r.querySelector(`[data-gv="${k}"]`), String(nv), st.dataset.d > 0);
      st.parentNode
        .querySelectorAll('[data-gs]')
        .forEach((b) => (b.disabled = (b.dataset.d < 0 && nv <= 1) || (b.dataset.d > 0 && nv >= 7)));
      gHeroSync(r, g);
    } else if ((gh = t.closest('[data-gh]'))) {
      if (gh.disabled) return;
      gBump(g, +gh.dataset.gh);
      navigator.vibrate?.(5);
      gHeroSync(r, g, gh.dataset.gh > 0);
    } else if (gu) {
      g.u = gu.dataset.gu;
      r.querySelectorAll('[data-gu]').forEach((b) => b.classList.toggle('on', b === gu));
      gHeroSync(r, g);
      navigator.vibrate?.(5);
    } else if (t.closest('.agd, .agvv')) {
      const inp = t.closest('.agd, .agvv').querySelector('input');
      if (inp && inp.type !== 'text' && inp.inputMode !== 'decimal') {
        try {
          inp.showPicker();
        } catch {}
      }
    } else if (t.closest('[data-ok]') && g.name.trim()) {
      navigator.vibrate?.(10);
      const n = g.name.trim();
      PROFILE.goals.push([n, g.ic]);
      GOALS[n] = [
        {
          yn: g.f === 'week' ? 'Times a week' : 'Yes or no',
          num: `Target ${g.v} ${g.u}`,
          time: `${g.when === 'before' ? 'Before' : 'After'} ${gTime(g.tm)}`,
        }[g.t],
        0,
        gSum(g).replace(/^Yes on |^Up to |^Down to /, ''),
      ];
      close();
      setTimeout(() => {
        if (location.hash.startsWith('#profile')) main.innerHTML = SCREENS.profile();
      }, 320);
    }
  });
  setTimeout(() => {
    const r = root();
    if (r) {
      r.querySelectorAll('[data-gv]').forEach((el) => roll(el, String(g[el.dataset.gv])));
      gHeroSync(r, g);
    }
  }, 60);
};
// typing: name, target, unit, time, date → state, summary, Add enabled; date/time rows show the picked value
const gIn = (e) => {
  const i = e.target,
    r = i.closest('.agl'),
    k = i.dataset.gi,
    g = currentGoal;
  if (!r || !k || !g) return;
  g[k] = k === 'v' ? i.value.replace(/[^\d.]/g, '') || '0' : i.value;
  if (k === 'tm' && !i.value) g.tm = '23:00';
  if (k === 'by' && !i.value) g.by = '2027-03-31';
  if (k === 'by' && i.closest('.agd')) i.previousElementSibling.textContent = gDate(g.by);
  if (k !== 'name') gHeroSync(r, g);
  if (k === 'name') r.querySelectorAll('[data-gsug]').forEach((b) => b.classList.toggle('on', b.dataset.gsug === i.value));
  r.querySelector('[data-gsum]').textContent = gSum(g);
  r.querySelector('[data-ok]').disabled = !g.name.trim();
};
document.addEventListener('input', gIn);
