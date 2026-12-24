// Plan tab + its pages: the week · weekly review · exercise library · exercise detail.
// Built from the shared pieces (slab, facts, tiles, connected rows, chips, docks, sheets). Loaded after progress.js.
(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const MV = {
    bar: EXERCISE_ICONS.bench,
    down: EXERCISE_ICONS.pulldown,
    up: EXERCISE_ICONS.ohp,
    in: EXERCISE_ICONS.row,
    out: EXERCISE_ICONS.raise,
    push: EXERCISE_ICONS.push,
    time: EXERCISE_ICONS.plank,
  };
  // id: [name, muscle, equipment, movement icon, kg step, how to]
  const EX = {
    bench: [
      'Barbell bench press',
      'Chest',
      'Barbell',
      'bar',
      2.5,
      [
        'Shoulder blades back and down, feet flat.',
        'Lower to mid-chest, elbows about 45° from your sides.',
        'Press up and slightly back, over the shoulders.',
      ],
    ],
    incline: [
      'Incline DB press',
      'Chest',
      'Dumbbells',
      'up',
      2,
      [
        'Set the bench to about 30°.',
        'Lower until the dumbbells are level with your chest.',
        'Press up without letting them knock together.',
      ],
    ],
    chestpress: [
      'Machine chest press',
      'Chest',
      'Machine',
      'out',
      5,
      [
        'Set the seat so the handles line up with mid-chest.',
        'Keep your back on the pad and press.',
        'Come back slowly, just short of the stack touching.',
      ],
    ],
    fly: [
      'Cable fly',
      'Chest',
      'Cable',
      'in',
      1.25,
      [
        'Step forward with a soft bend in the elbows.',
        'Bring your hands together in a wide arc.',
        'Open until you feel a stretch, no further.',
      ],
    ],
    pulldown: [
      'Lat pulldown',
      'Back',
      'Cable',
      'down',
      2.5,
      [
        'Grip just wider than your shoulders, thighs locked under the pad.',
        'Pull your elbows down to your ribs, bar to upper chest.',
        'Let the bar rise all the way under control.',
      ],
    ],
    row: [
      'Seated cable row',
      'Back',
      'Cable',
      'in',
      2.5,
      [
        'Sit tall with a slight bend in the knees.',
        'Pull to your belly button and squeeze your shoulder blades.',
        'Reach forward without rounding your lower back.',
      ],
    ],
    pullup: [
      'Assisted pull-up',
      'Back',
      'Machine',
      'down',
      5,
      ['Pick a neutral grip, knees on the pad.', 'Pull until your chin clears your hands.', 'Lower to straight arms each rep.'],
    ],
    dbrow: [
      'One-arm DB row',
      'Back',
      'Dumbbells',
      'in',
      2,
      [
        'One hand and knee on the bench, back flat.',
        'Pull the dumbbell to your hip, not your chest.',
        'Lower until your arm is straight.',
      ],
    ],
    ohp: [
      'Seated DB shoulder press',
      'Shoulders',
      'Dumbbells',
      'up',
      2,
      [
        'Back on the pad, dumbbells at ear height.',
        'Press up until your arms are nearly straight.',
        'Keep your ribs down, no arching.',
      ],
    ],
    raise: [
      'Cable lateral raise',
      'Shoulders',
      'Cable',
      'out',
      1.25,
      [
        'Stand side-on with the cable at its lowest.',
        'Raise out to shoulder height, elbow leading.',
        'Lower slowly, about two seconds.',
      ],
    ],
    facepull: [
      'Face pull',
      'Shoulders',
      'Cable',
      'in',
      2.5,
      [
        'Rope at face height, thumbs pointing back.',
        'Pull toward your forehead and spread the rope.',
        'Hold for a beat, then return.',
      ],
    ],
    push: [
      'Rope triceps pushdown',
      'Arms',
      'Cable',
      'push',
      2.5,
      ['Pin your elbows to your sides.', 'Push down and open the rope at the bottom.', 'Stop at chest height on the way up.'],
    ],
    curl: [
      'DB curl',
      'Arms',
      'Dumbbells',
      'up',
      1,
      ['Stand tall, palms facing forward.', 'Curl without moving your elbows.', 'Lower all the way, no swinging.'],
    ],
    hammer: [
      'Hammer curl',
      'Arms',
      'Dumbbells',
      'up',
      1,
      ['Palms face each other the whole time.', 'Curl to shoulder height.', 'Lower with control.'],
    ],
    squat: [
      'Goblet squat',
      'Legs',
      'Dumbbells',
      'down',
      2,
      ['Hold one dumbbell against your chest.', 'Sit between your heels, chest up.', 'Drive up through your whole foot.'],
    ],
    rdl: [
      'DB Romanian deadlift',
      'Legs',
      'Dumbbells',
      'down',
      2.5,
      [
        'Soft knees, dumbbells close to your legs.',
        'Push your hips back until your hamstrings pull tight.',
        'Stand up by squeezing your glutes.',
      ],
    ],
    legcurl: [
      'Lying leg curl',
      'Legs',
      'Machine',
      'in',
      5,
      ['Pad just above your heels, hips down.', 'Curl your heels toward you.', 'Take two seconds to lower.'],
    ],
    calf: [
      'Standing calf raise',
      'Legs',
      'Machine',
      'up',
      5,
      ['Balls of your feet on the edge.', 'Rise as high as you can and pause.', 'Drop your heels for a full stretch.'],
    ],
    legpress: [
      'Leg press',
      'Legs',
      'Machine',
      'up',
      5,
      ['Feet shoulder-width, mid-plate.', 'Lower until your knees reach about 90°.', 'Press without locking your knees.'],
    ],
    hipthrust: [
      'Barbell hip thrust',
      'Legs',
      'Barbell',
      'bar',
      5,
      [
        'Upper back on the bench, pad on the bar.',
        'Drive your hips up until your body is flat.',
        'Chin tucked, squeeze at the top.',
      ],
    ],
    lunge: [
      'Walking lunge',
      'Legs',
      'Dumbbells',
      'down',
      2,
      [
        'Take a long step, torso upright.',
        'Lower until the back knee nearly touches.',
        'Push through the front heel into the next step.',
      ],
    ],
    legext: [
      'Leg extension',
      'Legs',
      'Machine',
      'up',
      5,
      ['Line your knees up with the hinge.', 'Straighten and hold for a beat.', 'Lower slowly.'],
    ],
    plank: [
      'Plank',
      'Core',
      'Bodyweight',
      'time',
      0,
      ['Elbows under your shoulders.', 'Squeeze your glutes and brace.', 'Stop when your hips start to sag.'],
    ],
    deadbug: [
      'Dead bug',
      'Core',
      'Bodyweight',
      'out',
      0,
      ['On your back, arms and knees up.', 'Lower the opposite arm and leg.', 'Keep your lower back on the floor.'],
    ],
    sideplank: [
      'Side plank',
      'Core',
      'Bodyweight',
      'time',
      0,
      ['Elbow under your shoulder, feet stacked.', 'Lift your hips into a straight line.', 'Hold, then switch sides.'],
    ],
    birddog: [
      'Bird dog',
      'Core',
      'Bodyweight',
      'out',
      0,
      ['On hands and knees, back flat.', 'Reach the opposite arm and leg.', 'Pause, then switch without twisting.'],
    ],
    kneeraise: [
      'Hanging knee raise',
      'Core',
      'Bodyweight',
      'up',
      0,
      ['Hang with your shoulders pulled down.', 'Bring your knees to your chest.', 'Lower without swinging.'],
    ],
    hipflexor: [
      'Hip flexor stretch',
      'Mobility',
      'Bodyweight',
      'time',
      0,
      ['Half kneel, back knee on a mat.', 'Tuck your hips and shift forward.', 'Breathe, then switch sides.'],
    ],
    catcow: [
      'Cat–cow',
      'Mobility',
      'Bodyweight',
      'up',
      0,
      ['On hands and knees.', 'Round your back, then let it sink.', 'Move with your breath.'],
    ],
  };
  Object.keys(EX).forEach((k) => (EXERCISE_ICONS[k] ??= MV[EX[k][3]]));
  const MUS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Mobility'];
  const HIST = { bench: 'bench', pulldown: 'pulldown', squat: 'squat', rdl: 'rdl', legpress: 'legpress', ohp: 'shoulder' }; // exercises with a history page

  // ---------- this week. Items use the session's row format (SX), and Monday IS SX, so an edit here is what the workout loads ----------
  const it = (id, sets, min, max, kg = 0, rest = 90, last = [], unit) => [
    id,
    EX[id][0],
    EX[id][1],
    sets,
    min,
    max,
    kg,
    rest,
    EX[id][4],
    last.length ? last : [min],
    unit,
  ];
  const DAYS = [
    { d: 'Mon', n: 28, t: 'Upper A', k: ['gym', 'run'], x: EXERCISES, run: ['Easy run', '20 min · treadmill'] },
    {
      d: 'Tue',
      n: 29,
      t: 'Lower A',
      k: ['gym'],
      x: [
        it('squat', 3, 8, 12, 24, 120, [10, 10, 9]),
        it('rdl', 3, 8, 12, 22.5, 120, [12, 12, 12]),
        it('legcurl', 3, 10, 15, 30),
        it('calf', 3, 12, 15, 45),
        it('plank', 3, 30, 45, 0, 60, [40, 35, 30], 's'),
      ],
    },
    {
      d: 'Wed',
      n: 30,
      t: 'Run + core',
      k: ['run'],
      run: ['Running Coach', '3 × 5 min · treadmill'],
      x: [
        it('deadbug', 2, 8, 8, 0, 60),
        it('sideplank', 2, 20, 30, 0, 60, [], 's'),
        it('birddog', 2, 8, 8, 0, 60),
        it('hipflexor', 2, 30, 30, 0, 60, [], 's'),
        it('catcow', 1, 10, 10, 0, 60),
      ],
    },
    {
      d: 'Thu',
      n: 31,
      t: 'Upper B',
      k: ['gym'],
      x: [
        it('incline', 3, 8, 12, 16, 120),
        it('pulldown', 3, 8, 12, 47.5, 90, [10, 9, 9]),
        it('dbrow', 3, 10, 12, 18),
        it('chestpress', 3, 10, 12, 35),
        it('facepull', 3, 12, 15, 15),
        it('curl', 3, 10, 12, 10),
      ],
    },
    {
      d: 'Fri',
      n: 1,
      t: 'Lower B',
      k: ['gym'],
      x: [
        it('legpress', 3, 10, 15, 100, 120, [12, 11, 10]),
        it('hipthrust', 3, 8, 12, 40),
        it('lunge', 3, 10, 10, 10),
        it('legext', 3, 12, 15, 30),
        it('kneeraise', 3, 10, 15, 0, 60),
      ],
    },
    { d: 'Sat', n: 2, t: 'Long run', k: ['run'], x: [], sub: '35 min easy · outdoors' },
    { d: 'Sun', n: 3, t: 'Rest', k: [], x: [], sub: 'Your next review lands in the evening' },
  ];

  // decision on the new plan + edits. ponytail: kept for the browser session only; the app stores plans in SQLite
  const KEY = 'kurl-plan',
    st = JSON.parse(sessionStorage.getItem(KEY) || '{}'); // { dec: accept | keep, base, week }
  const snap = () => JSON.parse(JSON.stringify(DAYS.map((d) => d.x)));
  const load = (w) => w.forEach((x, i) => DAYS[i].x.splice(0, Infinity, ...x)); // in place: SX keeps its identity
  const save = () => {
    st.week = snap();
    sessionStorage.setItem(KEY, JSON.stringify(st));
    st.dec ? dismissed.add('plan') : dismissed.delete('plan');
  };
  if (st.week) load(st.week);
  if (st.dec) dismissed.add('plan');
  function decide(v) {
    if (st.dec) return;
    st.dec = v;
    if (v === 'accept') {
      st.base = snap();
      DAYS[0].x.forEach((x) => {
        if (x[0] === 'pulldown') {
          x[6] = 47.5;
          x[9] = [10, 9, 9];
        }
      });
      DAYS[1].x.forEach((x) => {
        if (x[0] === 'rdl') {
          x[6] = 27.5;
          x[9] = [8];
        }
      });
      DAYS[2].x.splice(0, Infinity, ...DAYS[2].x.filter((x) => !['birddog', 'catcow'].includes(x[0])));
    }
    save();
  }
  const undo = () => {
    if (st.base) load(st.base);
    delete st.base;
    delete st.dec;
    save();
  };

  // ---------- plan ----------
  const plan1 = (x) => x[3] + (x[3] === 1 ? ' set × ' : ' sets × ') + rng(x) + (isTime(x) ? ' sec' : ' reps');
  const KI = { gym: 'barbell-fill', run: 'person-simple-run-fill' };
  const fact = (ic, b, em) => '<span><i>' + ICONS[ic] + '</i><span class="t"><b>' + b + '</b><em>' + em + '</em></span></span>';
  let OPEN = -1,
    HIT = '';
  const dayRow = (d, i) => {
    const has = d.x.length > 0,
      open = OPEN === i;
    const sub = d.sub || d.x.length + ' exercises · ' + DATA.weekMin[i] + ' min';
    return (
      '<li class="pd ' +
      (i === 0 ? 'now ' : '') +
      (open ? 'open ' : '') +
      (d.k.length ? '' : 'off') +
      '"><button class="pdh" ' +
      (has ? 'data-pd="' + i + '" aria-expanded="' + open + '"' : 'disabled') +
      '><span class="pdn"><small>' +
      d.d +
      '</small><b>' +
      d.n +
      '</b></span><span><span class="nm">' +
      d.t +
      '</span><span class="tg">' +
      sub +
      '</span></span><span class="pdk">' +
      d.k.map((k) => ICONS[KI[k]]).join('') +
      '</span><i class="car">' +
      (has ? ICONS['caret-right'] : '') +
      '</i></button>' +
      (has
        ? '<div class="pdb"><div>' +
          d.x
            .map(
              (x, j) =>
                '<button class="pdx ' +
                (HIT === i + ':' + j ? 'hit' : '') +
                '" data-px="' +
                i +
                ':' +
                j +
                '"><i>' +
                ICONS[EXERCISE_ICONS[x[0]]] +
                '</i><span><span class="nm">' +
                esc(x[1]) +
                '</span><span class="tg">' +
                plan1(x) +
                '</span></span>' +
                weightShort(x) +
                '</button>',
            )
            .join('') +
          (d.run
            ? '<div class="pdx"><i>' +
              ICONS[KI.run] +
              '</i><span><span class="nm">' +
              d.run[0] +
              '</span><span class="tg">' +
              d.run[1] +
              '</span></span></div>'
            : '') +
          '</div></div>'
        : '') +
      '</li>'
    );
  };
  const total = DATA.weekMin.reduce((a, b) => a + b, 0);
  SCREENS.plan = () => {
    const html =
      '<div class="page mm prg pln"><section class="slab"><div class="top"><span>28 Dec – 3 Jan</span><span class="wk">Week 4</span></div><h1>Plan</h1><div class="facts">' +
      fact('barbell-fill', 4, 'gym') +
      fact('person-simple-run-fill', 3, 'runs') +
      fact('timer-fill', Math.floor(total / 60) + 'h ' + (total % 60) + 'm', 'in all') +
      '</div></section>' +
      (st.dec ? '' : '<div class="pbn">' + planHTML() + '</div>') +
      '<ol class="pwk">' +
      DAYS.map(dayRow).join('') +
      '</ol>' +
      '<div class="tiles ptl" id="run">' +
      tileHTML(['run5k', 'l'], 0, true) +
      '</div>' +
      '<h3 class="rh"><span>Reviews</span><small>every Sunday</small></h3><ol class="rdl hbl2 phb rlog lft">' +
      [3, 2, 1]
        .map(
          (n) =>
            '<li><a href="#review/' +
            n +
            '"><span class="hn"><b>Week ' +
            n +
            '</b><small>' +
            REV[n].range +
            ' · ' +
            REV[n].days.filter((x) => x === 'done').length +
            ' of 6 sessions</small></span>' +
            (n === 3 && !st.dec ? '<span class="ch pr">New</span>' : '') +
            '</a></li>',
        )
        .join('') +
      '</ol>' +
      '<h3 class="rh"><span>Exercises</span></h3><ol class="rdl hbl2 phb"><li><a href="#library"><span class="hn"><b>Exercise library</b><small>' +
      Object.keys(EX).length +
      ' exercises, by muscle</small></span></a></li></ol></div>';
    HIT = '';
    return html;
  };

  // ---------- weekly review ----------
  const G = 'done',
    M = 'miss',
    R = 'rest',
    wk = Math.abs(WEIGHT.wk).toFixed(1);
  const REV = {
    3: {
      range: '21–27 Dec',
      at: 'Sun ' + formatTime('21:04'),
      days: [G, G, M, G, G, G, R],
      cap: 'Missed <b>Run + core</b>',
      say: 'Five of six sessions, and the bench moved again. The one miss was Wednesday, the day with a run and five core moves, so week 4 makes it shorter. Bedtime slid past midnight on Thursday and Friday.',
      chg: WEEK4_CHANGES,
      win: [
        'Bench press went from 42.5 to 45 kg',
        'Longest run yet: 4.2 km, 1.6 km of it non-stop',
        'Weight down ' + wk + ' kg on the 7-day average',
      ],
      slip: ['In bed by 11 on only 2 of 7 nights', 'Sunday stopped at 4,180 steps'],
      goals: [
        ['Eat clean', '5 of 7 days without junk food', 1],
        ['Lose belly fat', '81.1 kg, goal 76', 1],
        ['Run 5K non-stop', '1.6 of 5 km', 1],
        ['Sleep and wake on time', '2 of 7 nights', 0],
      ],
    },
    2: {
      range: '14–20 Dec',
      at: 'Sun ' + formatTime('20:31'),
      days: [G, G, G, G, G, M, R],
      cap: 'Missed <b>Long run</b>',
      say: 'Every weekday session done. Saturday’s long run was the only gap, and the two weekday runs were both faster than week 1. You’re ready for a third set.',
      chg: [
        ['Every lift', 'Two easy weeks done', 2, 3, 'sets'],
        ['Bench press', '10 and 9 reps at 42.5', 42.5, 45, 'kg'],
      ],
      win: ['Bench press went from 40 to 42.5 kg', 'Longest non-stop run: 1.2 km'],
      slip: ['Saturday’s long run didn’t happen'],
    },
    1: {
      range: '7–13 Dec',
      at: 'Sun ' + formatTime('20:12'),
      days: [G, G, G, G, G, G, R],
      cap: 'Nothing missed',
      say: 'Six of six in your first week back, all at light weights with clean form. That was the whole point. Next week only nudges the weights.',
      chg: [
        ['Bench press', '10 and 9 reps at 40', 40, 42.5, 'kg'],
        ['Goblet squat', '12 reps on both sets', 20, 22, 'kg'],
      ],
      win: ['Found a working weight for every lift', '8.5 km across three runs'],
      slip: ['First runs needed walking breaks after 900 m'],
    },
  };
  // the This week tile with last week's result: same pills, done / missed
  const revTile = (r) => {
    const keep = TILES.week,
      n = r.days.filter((x) => x === G).length;
    TILES.week = {
      ...keep,
      n: 'Sessions',
      cnt: () => r.range,
      l: () =>
        '<div><div class="val">' +
        n +
        '<u>/ 6</u></div>' +
        kit.cap(r.cap) +
        '</div>' +
        kit.days(
          r.days.map((s, i) => [
            'MTWTFSS'[i],
            null,
            DATA.weekMin[i],
            s,
            s === R ? '' : DATA.week[i][2] === 'gym' ? ICONS.barbell : ICONS[KI.run],
          ]),
          Math.max(...DATA.weekMin),
        ),
    };
    try {
      return tileHTML(['week', 'l'], 0, true)
        .replace(/^<a /, '<div ')
        .replace(/href="[^"]*"/, '')
        .replace(/<\/a>\s*$/, '</div>');
    } finally {
      TILES.week = keep;
    }
  };
  const txt = (h, cls, ic, a) =>
    '<h3 class="rh"><span>' +
    h +
    '</span></h3><ol class="rdl txt ' +
    cls +
    '">' +
    a.map((t) => '<li><i>' + ICONS[ic] + '</i><span>' + t + '</span></li>').join('') +
    '</ol>';
  SCREENS.review = () => {
    const n = +location.hash.split('/')[1],
      k = REV[n] ? n : 3,
      r = REV[k],
      ask = k === 3 && !st.dec;
    return (
      '<div class="page spg rvw">' +
      pageHeader('Week ' + k + ' review', '', 'plan') +
      revTile(r) +
      '<p class="lede">' +
      r.say +
      '</p>' +
      '<h3 class="rh"><span>Changes for week ' +
      (k + 1) +
      '</span><small>' +
      r.at +
      '</small></h3><ol class="rdl">' +
      r.chg
        .map(
          ([a, why, f, t, u]) =>
            '<li><span class="hn"><b>' +
            a +
            '</b><small>' +
            why +
            '</small></span><span class="fr"><s>' +
            f +
            '</s><em>→</em>' +
            t +
            '<u>' +
            u +
            '</u></span></li>',
        )
        .join('') +
      '</ol>' +
      (k === 3 && st.dec
        ? '<div class="rdec">' +
          ICONS['check-bold'] +
          '<span>' +
          (st.dec === 'accept' ? 'Accepted. Week 4 uses these' : 'Kept last week’s plan') +
          '</span><button data-pundo>Undo</button></div>'
        : '') +
      txt('What worked', 'win', 'check-bold', r.win) +
      txt('Where it slipped', 'slip', 'trend-down', r.slip) +
      (r.goals
        ? '<h3 class="rh"><span>Goals</span><a href="#profile/goals">Adjust</a></h3><ol class="rdl rlog lft">' +
          r.goals
            .map(
              ([a, b, ok]) =>
                '<li><span class="hn"><b>' +
                a +
                '</b><small>' +
                b +
                '</small></span><span class="ch ' +
                (ok ? 'up' : 'dn') +
                '">' +
                (ok ? 'On track' : 'Behind') +
                '</span></li>',
            )
            .join('') +
          '</ol>'
        : '') +
      (ask
        ? '<div class="dock"><div class="pair2"><button class="cta rton" data-pdec="keep">Keep last week’s</button><button class="cta" data-pdec="accept">Accept plan</button></div></div>'
        : '') +
      '</div>'
    );
  };

  // ---------- library ----------
  let MUSC = 'All',
    FIND = '',
    SWAP = null; // SWAP = [day, item] while picking a replacement
  const inPlan = (id) => DAYS.filter((d) => d.x.some((x) => x[0] === id));
  const swapping = () => SWAP && location.hash === '#library/swap';
  const libRow = (id) => {
    const [n, , eq] = EX[id],
      days = inPlan(id)
        .map((d) => d.t)
        .join(', ');
    const body =
      '<i class="ix">' +
      ICONS[EXERCISE_ICONS[id]] +
      '</i><span><span class="nm">' +
      esc(n) +
      '</span><span class="tg">' +
      eq +
      (days ? ' · ' + days : '') +
      '</span></span>';
    return (
      '<li>' +
      (swapping()
        ? '<button class="lr" data-puse="' + id + '">' + body + '<span class="go">Use</span></button>'
        : '<a href="#ex/' + id + '">' + body + '</a>') +
      '</li>'
    );
  };
  const libList = () => {
    const f = FIND.trim().toLowerCase(),
      used = swapping() ? DAYS[SWAP[0]].x.map((x) => x[0]) : [];
    const ids = Object.keys(EX).filter(
      (id) =>
        !used.includes(id) && (MUSC === 'All' || EX[id][1] === MUSC) && EX[id].slice(0, 3).join(' ').toLowerCase().includes(f),
    );
    if (!ids.length)
      return (
        '<div class="lnone"><p>' +
        (f ? 'Nothing matches “' + esc(FIND.trim()) + '”' : 'No other ' + MUSC.toLowerCase() + ' exercises') +
        '</p><button class="rp" data-pclear>Show all</button></div>'
      );
    return MUS.map((m) => {
      const g = ids.filter((id) => EX[id][1] === m);
      return g.length
        ? '<h3 class="rh"><span>' +
            m +
            '</span><small>' +
            g.length +
            '</small></h3><ol class="xl">' +
            g.map(libRow).join('') +
            '</ol>'
        : '';
    }).join('');
  };
  const chips = (all, cur, data) =>
    all.map((m) => '<button data-' + data + '="' + m + '" aria-pressed="' + (m === cur) + '">' + m + '</button>').join('');
  SCREENS.library = () => {
    if (!swapping()) SWAP = null;
    const t = SWAP ? 'Swap ' + esc(DAYS[SWAP[0]].x[SWAP[1]][1]) : 'Exercises';
    return (
      '<div class="page spg lib">' +
      pageHeader(t, '', 'plan').replace(
        '</header>',
        (SWAP ? '' : '<button class="rp" data-pnew>' + ICONS.plus + 'Add</button>') + '</header>',
      ) +
      '<label class="hnm">' +
      ICONS['magnifying-glass'] +
      '<input data-pfind type="search" placeholder="Name or equipment" value="' +
      esc(FIND) +
      '" aria-label="Search exercises" autocomplete="off"></label>' +
      '<div class="lch" role="group" aria-label="Muscle">' +
      chips(['All', ...MUS], MUSC, 'pmus') +
      '</div><div id="liblist">' +
      libList() +
      '</div></div>'
    );
  };
  const relist = () => {
    document.getElementById('liblist').innerHTML = libList();
    document.querySelectorAll('.lib .lch button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pmus === MUSC));
  };
  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-pfind]')) {
      FIND = e.target.value;
      relist();
    }
    const n = e.target.closest('.pnew')?.querySelector('[data-ok]');
    if (n) n.disabled = !e.target.value.trim();
  });
  // your own exercise: a name and a muscle, nothing else
  const newSheet = () =>
    openSheet(
      'Add exercise',
      '<div class="pnew pes"><label class="hnm"><input placeholder="Name your exercise" maxlength="40" aria-label="Name"></label><div class="lch wrap" role="group" aria-label="Muscle">' +
        chips(MUS, 'Chest', 'nm') +
        '</div><button class="cta" data-ok disabled>Add exercise</button></div>',
      (ev, close) => {
        const root = ev.target.closest('.pnew'),
          m = ev.target.closest('[data-nm]');
        if (!root) return;
        if (m) root.querySelectorAll('[data-nm]').forEach((b) => b.setAttribute('aria-pressed', b === m));
        if (ev.target.closest('[data-ok]')) {
          const id = 'own' + Object.keys(EX).length,
            mus = root.querySelector('[aria-pressed="true"]').dataset.nm;
          EX[id] = [root.querySelector('input').value.trim(), mus, 'Your own', 'bar', 2.5, []];
          EXERCISE_ICONS[id] = MV.bar;
          MUSC = mus;
          FIND = '';
          navigator.vibrate?.(10);
          close();
          render();
        }
      },
    );

  // ---------- exercise detail ----------
  SCREENS.ex = () => {
    const q = location.hash.split('/')[1],
      id = EX[q] ? q : 'bench',
      [n, m, eq, , , how] = EX[id],
      days = inPlan(id);
    return (
      '<div class="page spg exd">' +
      pageHeader(esc(n), '', 'library') +
      '<figure class="stage"><i class="shd"></i><i class="fig">' +
      ICONS[EXERCISE_ICONS[id]] +
      '</i><figcaption>' +
      m +
      ' · ' +
      eq +
      '</figcaption></figure>' +
      (how.length
        ? '<h3 class="rh"><span>How to do it</span></h3><ol class="rdl cue">' +
          how.map((h) => '<li>' + h + '</li>').join('') +
          '</ol>'
        : '') +
      '<h3 class="rh"><span>In your plan</span></h3><ol class="rdl">' +
      (days.length
        ? days
            .map((d) => {
              const x = d.x.find((x) => x[0] === id);
              return (
                '<li><a href="#plan" data-pgo="' +
                DAYS.indexOf(d) +
                '"><span class="hn"><b>' +
                d.d +
                ' · ' +
                d.t +
                '</b><small>' +
                plan1(x) +
                '</small></span><span class="kg">' +
                (kgs(x)[0] ? kgText(Math.max(...kgs(x))) + '<u>kg</u>' : '') +
                '</span></a></li>'
              );
            })
            .join('')
        : '<li><a href="#plan"><span class="hn"><b>Not this week</b><small>Open a day in Plan to swap it in</small></span></a></li>') +
      '</ol>' +
      (HIST[id]
        ? '<h3 class="rh"><span>Your history</span></h3><ol class="rdl"><li><a href="#exhist/' +
          HIST[id] +
          '"><span class="hn"><b>Every session</b><small>Top sets and what comes next</small></span></a></li></ol>'
        : '') +
      '</div>'
    );
  };

  // ---------- edit an exercise ----------
  function editSheet(i, j) {
    const x = DAYS[i].x[j],
      T = isTime(x),
      v = { sets: x[3], min: x[4], max: x[5], kg: Math.max(...kgs(x)), rest: x[7] };
    const F = [
      ['sets', 'Sets', 1, 1, 8],
      ['min', T ? 'Shortest hold' : 'Fewest reps', T ? 5 : 1, T ? 5 : 1, T ? 300 : 50],
      ['max', T ? 'Longest hold' : 'Most reps', T ? 5 : 1, T ? 5 : 1, T ? 300 : 50],
      ...(x[8] ? [['kg', 'Weight', x[8], 0, 400]] : []),
      ['rest', 'Rest', 15, 0, 300],
    ];
    const show = (k) =>
      k === 'rest'
        ? mmss(v.rest)
        : k === 'kg'
          ? kgText(v.kg) + '<small>kg</small>'
          : v[k] + (T && k !== 'sets' ? '<small>sec</small>' : '');
    openSheet(
      x[1],
      '<div class="pes"><div class="xsh"><h2>' +
        esc(x[1]) +
        '</h2></div><p class="sh-sub">' +
        DAYS[i].d +
        ' · ' +
        DAYS[i].t +
        '</p><ul>' +
        F.map(
          ([k, l]) =>
            '<li><span>' +
            l +
            '</span><span class="agst"><button data-pk="' +
            k +
            '" data-s="-1" aria-label="' +
            l +
            ', less">' +
            ICONS.minus +
            '</button><b data-pv="' +
            k +
            '" aria-live="polite">' +
            show(k) +
            '</b><button data-pk="' +
            k +
            '" data-s="1" aria-label="' +
            l +
            ', more">' +
            ICONS.plus +
            '</button></span></li>',
        ).join('') +
        '</ul>' +
        '<a href="#ex/' +
        x[0] +
        '" data-phow>How to do it' +
        ICONS['caret-right'] +
        '</a><div class="pair2"><button class="cta rton" data-pswap>Swap</button><button class="cta" data-psave>Save</button></div></div>',
      (ev, close) => {
        const root = ev.target.closest('.pes'),
          b = ev.target.closest('[data-pk]');
        if (!root) return;
        if (b) {
          const [k, , step, lo, hi] = F.find((f) => f[0] === b.dataset.pk);
          v[k] = Math.min(hi, Math.max(lo, +(v[k] + step * b.dataset.s).toFixed(2)));
          if (k === 'min') v.max = Math.max(v.max, v.min);
          if (k === 'max') v.min = Math.min(v.min, v.max); // the range can't cross itself
          F.forEach(([f]) => {
            root.querySelector('[data-pv="' + f + '"]').innerHTML = show(f);
          });
          navigator.vibrate?.(5);
        }
        if (ev.target.closest('[data-phow]')) close();
        if (ev.target.closest('[data-psave]')) {
          const was = Math.max(...kgs(x));
          x[3] = v.sets;
          x[4] = v.min;
          x[5] = v.max;
          x[7] = v.rest;
          if (v.kg !== was || Array.isArray(x[6])) x[6] = v.kg;
          save();
          HIT = i + ':' + j;
          navigator.vibrate?.(10);
          close();
          stay();
        }
        if (ev.target.closest('[data-pswap]')) {
          SWAP = [i, j];
          MUSC = EX[x[0]]?.[1] || 'All';
          FIND = '';
          close();
          location.hash = 'library/swap';
        }
      },
    );
  }
  const stay = () => {
    const y = main.scrollTop;
    render();
    main.scrollTop = y;
  }; // redraw without losing the place

  // ---------- taps ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest(
      '[data-pd], [data-px], [data-pdec], [data-pundo], [data-pmus], [data-pclear], [data-pnew], [data-puse], [data-pgo]',
    );
    if (!t) return;
    const ds = t.dataset;
    navigator.vibrate?.(6);
    if ('pd' in ds) {
      const i = +ds.pd;
      OPEN = OPEN === i ? -1 : i;
      document.querySelectorAll('.pd').forEach((p, k) => {
        p.classList.toggle('open', k === OPEN);
        p.querySelector('[data-pd]')?.setAttribute('aria-expanded', k === OPEN);
      });
    } else if ('px' in ds) editSheet(...ds.px.split(':').map(Number));
    else if ('pdec' in ds) {
      decide(ds.pdec);
      if (ds.pdec === 'accept') OPEN = -1;
      location.hash = 'plan';
    } else if ('pundo' in ds) {
      undo();
      stay();
    } else if ('pmus' in ds) {
      MUSC = ds.pmus;
      relist();
    } else if ('pclear' in ds) {
      MUSC = 'All';
      FIND = '';
      document.querySelector('[data-pfind]').value = '';
      relist();
    } else if ('pnew' in ds) newSheet();
    else if ('pgo' in ds) OPEN = +ds.pgo;
    else if ('puse' in ds && SWAP) {
      const [i, j] = SWAP,
        o = DAYS[i].x[j],
        id = ds.puse,
        T = ['plank', 'sideplank', 'hipflexor'].includes(id),
        sameKind = T === isTime(o);
      // sets, reps and rest carry over. Weight comes from another day this week if the lift is there, else it's left to set (the old lift's kg means nothing here)
      const kg = Math.max(
        0,
        ...DAYS.flatMap((d) => d.x)
          .filter((x) => x[0] === id)
          .flatMap(kgs),
      );
      DAYS[i].x[j] = it(id, o[3], sameKind ? o[4] : T ? 20 : 8, sameKind ? o[5] : T ? 40 : 12, kg, o[7], [], T ? 's' : undefined);
      save();
      HIT = i + ':' + j;
      OPEN = i;
      SWAP = null;
      MUSC = 'All';
      location.hash = 'plan';
    }
  });
  // banners: the main answer goes where it says
  document.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('.bx :is([data-do], [data-skip])');
      if (!b) return;
      const c = b.closest('.bx'),
        yes = 'do' in b.dataset;
      if (c.classList.contains('pr')) {
        if (yes) {
          e.stopImmediatePropagation();
          location.hash = 'review/3';
        } else {
          decide('keep');
          if (!c.classList.contains('moment')) {
            e.stopImmediatePropagation();
            stay();
          }
        }
        return;
      }
      const go =
        yes &&
        (c.dataset.best
          ? c.dataset.best === 'run'
            ? 'run/r7'
            : 'exhist/' + c.dataset.best
          : c.classList.contains('ae')
            ? 'past/2026-12-21'
            : '');
      if (go) {
        e.stopImmediatePropagation();
        dismissed.add(c.dataset.m);
        location.hash = go;
      }
    },
    true,
  );
})();
