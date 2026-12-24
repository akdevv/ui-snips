// ---- settings: Today's grammar (slab, facts, tiles) + Material controls ----

const PROFILE = {
  name: 'Ashish',
  since: '7 Dec',
  goals: [
    ['Eat clean', 'check-circle-fill'],
    ['Lose belly fat', 'scales-fill'],
    ['Run 5K non-stop', 'person-simple-run-fill'],
    ['Sleep and wake on time', 'moon-fill'],
  ],
};
const MODES = [
  ['System', 'circle-half-fill'],
  ['Dark', 'moon-fill'],
  ['Light', 'sun-fill'],
];

// appearance: System follows the phone, or force dark / light.
const applyMode = (m) => {
  document.documentElement.dataset.mode =
    m === 'System' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : m.toLowerCase();
};
if (!new URLSearchParams(location.search).get('mode') && localStorage.getItem('kurl-mode'))
  applyMode(localStorage.getItem('kurl-mode'));
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-pref]');
  if (!b) return;
  const k = b.dataset.pref,
    v = b.dataset.v;
  localStorage.setItem('kurl-' + k, v);
  if (k === 'mode') applyMode(v);
  navigator.vibrate?.(6);
  b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
});
// rows: [route, icon, title, summary]

const SETTINGS_ROWS = {
  gymm: ['gym', 'barbell-fill', 'Gym', `Iron Gym · ${DATA.memLeft} days left`, ''],
  mem: [
    'membership',
    'identification-card-fill',
    'Membership',
    `${DATA.memLeft} days left · ends ${DATA.memUntil}`,
    `${DATA.memLeft} days`,
  ],
  gym: ['gym', 'map-pin-fill', 'Gym location', 'Iron Gym · 100 m start fence', '100 m'],
  wt: ['weight', 'scales-fill', 'Weight', '81.1 kg · 30 weigh-ins', '81.1 kg'],
  hab: ['habits', 'check-circle-fill', 'Habits', `${DATA.habits.length} of 8 · ticked on Today`, `${DATA.habits.length} / 8`],
  ai: ['ai', 'sparkle-fill', 'AI coach', 'Claude subscription · next review Sun', ''],
  hc: ['hc', 'heartbeat-fill', 'Health Connect', 'Steps, sleep, runs · 2 min ago', 'On'],
  bk: ['backup', 'cloud-check-fill', 'Backup & sync', 'Synced · 12 changes sent', 'Synced'],
  prof: ['profile', 'user-fill', 'Profile & goals', '4 goals · your coach reads them', ''],
};
const buttonGroup = (k, opts, cur) =>
  `<div class="cg" role="group">${opts.map(([v, ic]) => `<button data-pref="${k}" data-v="${v}" aria-pressed="${v === cur}">${ic ? ICONS[ic] : ''}${v}</button>`).join('')}</div>`;

const modeNow = () => localStorage.getItem('kurl-mode') || 'System';
const pixRow = (k) => {
  const [go, ic, t, sub] = SETTINGS_ROWS[k];
  return `<a class="row ton" href="#${go}"><i class="ci">${ICONS[ic]}</i><span><b>${t}</b><small>${sub}</small></span><span></span></a>`;
};
const UNITS = [
  ['kg · km', 'Kilograms and kilometres'],
  ['lb · mi', 'Pounds and miles'],
];
const MODE_SUB = { System: 'Follows your phone', Dark: 'Always dark', Light: 'Always light' };
// a row that opens in place: caret turns from → to ↓, the options (connected group) slide open under it
const expandRow = (
  k,
  ic,
  t,
  sub,
  opts,
  cur,
) => `<div class="xp ton"><button class="row" data-xp aria-expanded="false"><i class="ci">${ICONS[ic]}</i><span><b>${t}</b><small data-xp-sub="${k}">${sub}</small></span><i class="car">${ICONS['caret-right']}</i></button>
    <div class="xpb"><div><ol class="xr rsheet" role="radiogroup">${opts.map(([v, oi, d]) => `<li class="${v === cur ? 'on' : ''}" data-xk="${k}" data-v="${v}" role="radio" aria-checked="${v === cur}" tabindex="0"><i class="ix">${ICONS[oi]}</i><span><b>${v}</b><small>${d}</small></span><i class="rd"></i></li>`).join('')}</ol></div></div></div>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-xp]');
  if (b) {
    const x = b.parentNode,
      on = !x.classList.contains('open');
    x.classList.toggle('open', on);
    b.setAttribute('aria-expanded', on);
    navigator.vibrate?.(5);
    return;
  }
  const p = e.target.closest('.xp [data-xk]');
  if (!p) return;
  const k = p.dataset.xk,
    v = p.dataset.v;
  localStorage.setItem('kurl-' + k, v);
  if (k === 'mode') applyMode(v);
  navigator.vibrate?.(6);
  p.parentNode.querySelectorAll('li').forEach((x) => {
    x.classList.toggle('on', x === p);
    x.setAttribute('aria-checked', x === p);
  });
  const sub = document.querySelector(`[data-xp-sub="${k}"]`);
  if (sub) sub.textContent = k === 'mode' ? `${v} · ${MODE_SUB[v].toLowerCase()}` : v;
});
SCREENS.settings = () => {
  const C = 2 * Math.PI * 59;
  const sec = (h, rows, extra = '') => `<h3>${h}${extra}</h3><div class="grp">${rows}</div>`;
  return `<div class="page sx sa sh"><div class="bhero">
        <div class="bring"><svg viewBox="0 0 124 124"><circle cx="62" cy="62" r="59" stroke="color-mix(in srgb, var(--text) 12%, transparent)"/><circle cx="62" cy="62" r="59" stroke="var(--text)" stroke-dasharray="${(C * 3) / 8} ${C}"/></svg><img src="img/avatar.svg" alt=""></div>
        <h2 class="bname">${PROFILE.name} Kumar</h2><p><b>29</b> · <b>178</b> cm · Iron Gym since Aug</p>
        <div class="bacts"><a class="bedit ton" href="#profile">${ICONS['pencil-simple']}Edit profile</a><a class="bedit ton" href="#profile/goals">${ICONS.target}${PROFILE.goals.length} goals</a></div></div>
      ${sec('Your training', ['gymm', 'wt', 'hab'].map(pixRow).join(''))}
      ${sec(
        'App & data',
        `${['ai', 'hc', 'bk'].map(pixRow).join('')}${expandRow(
          'mode',
          'circle-half-fill',
          'Appearance',
          `${modeNow()} · ${MODE_SUB[modeNow()].toLowerCase()}`,
          MODES.map(([v, ic]) => [v, ic, MODE_SUB[v]]),
          modeNow(),
        )}
        ${expandRow(
          'units',
          'ruler-fill',
          'Units',
          localStorage.getItem('kurl-units') || 'kg · km',
          UNITS.map(([v, d]) => [v, 'ruler-fill', d]),
          localStorage.getItem('kurl-units') || 'kg · km',
        )}`,
      )}
      <p class="ft">Kurl · demo data</p></div>`;
};
// ================= settings sub-pages: Overview's grammar =================

// provider marks (Simple Icons, CC0), one colour: currentColor

// page = slab (back · context · pill, title, facts) + body + the one action in the dock
// shared sub-page header (M3 large top app bar, our type): back key · caps title · one quiet line.
// Scrolled past the title, a compact frosted bar takes over (back + small title).
// shared sub-page header: back key + title (body font, sentence case). Sticks to the top; frosts once the page scrolls under it.
const pageHeader = (title, sub = '', back = 'settings') =>
  `<header class="sph"><a class="ib" href="#${back}" aria-label="Back">${ICONS['arrow-left-bold']}</a><h1>${title}</h1></header>`;
const subPage = (
  ctx,
  pill,
  title,
  facts,
  body,
  act = '',
) => `<div class="page spg">${pageHeader(title, facts.map(([, b, em]) => `${b} ${em}`).join(' · '))}
    <div class="rise" style="--d:1">${body}</div>${act ? `<div class="dock">${act}</div>` : ''}</div>`;
document.addEventListener(
  'scroll',
  (e) => {
    const m = e.target;
    if (m.id === 'screen') {
      const h = m.querySelector('.sph');
      h?.classList.toggle('on', m.scrollTop > 4);
      document.querySelector('.sb').classList.toggle('on', !h && m.scrollTop > 40);
    }
  },
  { capture: true, passive: true },
);

const dayOf = (i) => new Date(2026, 11, 28 - (29 - i));
