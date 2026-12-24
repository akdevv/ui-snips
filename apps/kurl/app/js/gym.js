// Membership. Months run from the first month with data (the user joined in December) to the month it ends; swipe or ‹ ›.
SCREENS.membership = () => SCREENS.gym(); // old links
const MEMBERSHIP = {
  gym: 'Iron Gym',
  area: 'Sector 18 Market, Noida',
  plan: '3 months',
  start: new Date(2026, 11, 9),
  end: new Date(2027, 2, 9),
  paidOn: new Date(2026, 11, 8),
  paid: 4500,
  by: 'UPI',
};
// payments, newest first (joined in August). The calendar runs from the first one's start.
const PAYMENTS = [
  [MEMBERSHIP.paidOn, MEMBERSHIP.start, MEMBERSHIP.end, '3 months', 'UPI', 4500],
  [new Date(2026, 8, 7), new Date(2026, 8, 8), new Date(2026, 11, 8), '3 months', 'Card', 4200],
  [new Date(2026, 7, 6), new Date(2026, 7, 7), new Date(2026, 8, 7), '1 month', 'Cash', 1600],
];
const PAYMENT_ICONS = { UPI: 'qr-code-fill', Cash: 'money-fill', Card: 'credit-card-fill' };
const TODAY = new Date(2026, 11, 28),
  SKIPPED = ['2026-12-23'];
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const formatDay = (d, o = { day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-GB', o);
// one month: [date, kind]; kind = out (outside the membership) · off (weekend) · go · skip · now · fut
const monthDays = (y, m) =>
  Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
    const d = new Date(y, m, i + 1),
      wd = (d.getDay() + 6) % 7;
    const inn = PAYMENTS.some(([, a, b]) => d >= a && d <= b),
      old = d < MEMBERSHIP.start && (i * 5 + m) % 7 === 0; // ponytail: older months skip on a fixed pattern
    return [
      i + 1,
      !inn ? 'out' : +d === +TODAY ? 'now' : wd > 4 ? 'off' : d > TODAY ? 'fut' : SKIPPED.includes(ymd(d)) || old ? 'skip' : 'go',
    ];
  });
const monthHTML = (y, m, first, last) => {
  const days = monthDays(y, m),
    off = (new Date(y, m, 1).getDay() + 6) % 7;
  return `<div class="mo"><header><button class="ar" data-mo="-1" ${first ? 'disabled' : ''} aria-label="Previous month">${ICONS['caret-left']}</button>
      <b>${new Date(y, m).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b>
      <button class="ar nx" data-mo="1" ${last ? 'disabled' : ''} aria-label="Next month">${ICONS['caret-left']}</button></header>
      <div class="cal">${'MTWTFSS'
        .split('')
        .map((d) => `<em>${d}</em>`)
        .join('')}${'<i></i>'.repeat(off)}${days.map(([n, k]) => `<i class="${k}">${n}</i>`).join('')}</div></div>`;
};
SCREENS.gym = () => {
  const go = memCount('go'),
    used = (TODAY - MEMBERSHIP.start) / 864e5 + 1,
    total = (MEMBERSHIP.end - MEMBERSHIP.start) / 864e5,
    left = Math.round(total - used + 1);
  const first = PAYMENTS.at(-1)[1],
    months = [];
  for (let d = new Date(first.getFullYear(), first.getMonth()); d <= MEMBERSHIP.end; d.setMonth(d.getMonth() + 1))
    months.push([d.getFullYear(), d.getMonth()]);
  const rad = +(localStorage.getItem('kurl-radius') || 100);
  const fy = (d) => formatDay(d, { day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="page mm gl">${pageHeader('Gym')}
    <section class="mcard">
      <header><i class="gi">${ICONS['barbell-fill']}</i><span><b>${MEMBERSHIP.gym}</b><small>${MEMBERSHIP.plan} plan · Noida</small></span><p class="n">${left}<u>days left</u></p></header>
      <i class="bar" role="progressbar" aria-label="Day ${Math.round(used)} of ${total}" aria-valuenow="${Math.round(used)}" aria-valuemax="${total}"><b style="width:${(used / total) * 100}%"></b></i>
      <div class="val"><span><small>From</small><b>${formatDay(MEMBERSHIP.start)}</b></span><span><small>Valid till</small><b>${formatDay(MEMBERSHIP.end, { weekday: 'short', day: 'numeric', month: 'short' })}</b></span><span><small>Per gym day</small><b>₹${Math.round(MEMBERSHIP.paid / go)}</b></span></div></section>
    <section class="card"><div class="mtrack">${months.map(([y, m], k) => monthHTML(y, m, k === 0, k === months.length - 1)).join('')}</div></section>
    <h3>Location</h3>
    <a class="loc" href="#location"><span class="map">${mapSVG(rad)}<i class="pin">${ICONS['map-pin-fill']}</i></span>
      <span class="lr"><span><span class="nm">2nd floor, ${MEMBERSHIP.area}</span><span class="tg">Start workout unlocks within ${rad} m</span></span><i>${ICONS['caret-right']}</i></span></a>
    <h3>Payments</h3>
    <ol class="plist">${PAYMENTS.map(([pd, a, b, plan, by, amt]) => `<li><i class="pi" title="${by}">${ICONS[PAYMENT_ICONS[by]]}</i><span><b>${plan} · ${by}</b><small>${formatDay(a)} – ${fy(b)}</small></span><span class="pr"><em>₹${amt.toLocaleString('en-IN')}</em><small>${formatDay(pd)}</small></span></li>`).join('')}</ol>
    <div class="dock rv-c"><button class="rfab" data-renew>${ICONS['calendar-plus-bold']}Renew</button></div></div>`;
};
const fitMonth = (t) => {
  const k = Math.round(t.scrollLeft / t.clientWidth),
    pane = t.children[k];
  if (pane) t.style.height = pane.offsetHeight + 'px';
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-mo]');
  if (!b) return;
  const t = b.closest('.mtrack');
  navigator.vibrate?.(5);
  t.scrollBy({
    left: +b.dataset.mo * t.clientWidth,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
});

// Renew sheet: plan length sets the price (last paid for it) and the end date; start = the day after the current one ends.
const PRICES = { 1: 1800, 3: 4500, 6: 8000, 12: 14000 };
// gym (prefilled) · plan · amount (₹ prefix, big) · one date (start = paid on, usually) with a small Change that opens both · paid by · what it covers · Save
const rnBits = () => {
  const st = new Date(+MEMBERSHIP.end + 864e5),
    dl = formatDay(st, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '');
  return {
    st,
    dl,
    plan: buttonGroup('rplan', [['1 month'], ['3 months'], ['6 months'], ['12 months']], '3 months'),
    by: buttonGroup(
      'rby',
      [
        ['UPI', 'qr-code-fill'],
        ['Cash', 'money-fill'],
        ['Card', 'credit-card-fill'],
      ],
      'UPI',
    ),
    dates: `<div class="xpb"><div><div class="fg two"><label><small>Starts</small><input type="date" data-rn="start" value="${ymd(st)}"></label><label><small>Paid on</small><input type="date" data-rn="paid" value="${ymd(st)}"></label></div></div></div>`,
    chg: `<button type="button" class="chg" data-rn-chg>${ICONS['pencil-simple']}Change</button>`,
    cov: `<p class="cov" data-rn="sum"></p>`,
    save: `<button class="cta sv" data-ok>Save renewal</button>`,
  };
};
// the amount is the hero; the plan as chips under it; the rest as quiet rows
const renewHTML = () => {
  const b = rnBits();
  return `<div class="rn rnc">
      <label class="hamt"><i>₹</i><input inputmode="numeric" data-rn="amt" value="4,500" aria-label="Amount in rupees"></label>
      <p class="hlast">Last time ₹4,500 for 3 months</p>
      <div class="pchips">${b.plan}</div>
      <ol class="qr">
        <li class="qg"><span><small>Gym</small><input data-rn="gym" value="${MEMBERSHIP.gym}"></span><button type="button" class="ico" data-rn-edit aria-label="Edit gym name">${ICONS['pencil-simple']}</button></li>
        <li class="dts"><div class="dr"><span><small>Starts and paid on</small><b data-rn="dl">${b.dl}</b></span>${b.chg}</div>${b.dates}</li>
        <li><small>Paid by</small>${b.by}</li></ol>${b.cov}${b.save}</div>`;
};
const renewSum = (root) => {
  const mo = +(root.querySelector('[data-pref="rplan"][aria-pressed="true"]')?.dataset.v || '3').split(' ')[0];
  const st = new Date(root.querySelector('[data-rn="start"]').value),
    en = new Date(st);
  en.setMonth(en.getMonth() + mo);
  en.setDate(en.getDate() - 1);
  if (!root.querySelector('.dts.open, .rcpt.open')) {
    root.querySelector('[data-rn="paid"]').value = root.querySelector('[data-rn="start"]').value;
  }
  root.querySelector('[data-rn="dl"]').textContent = formatDay(st, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).replace(',', '');
  root.querySelector('[data-rn="sum"]').innerHTML =
    `${ICONS['calendar-check-fill']}<span>Valid <b>${formatDay(st)}</b> to <b>${formatDay(en, { day: 'numeric', month: 'short', year: 'numeric' })}</b></span>`;
};
const lwDelta = (root, prev) => {
  const v = +root.querySelector('[data-lw]').dataset.lw,
    c = +(v - prev).toFixed(1);
  root.querySelector('[data-lwd]').innerHTML =
    c === 0
      ? 'Same as last time'
      : `<i class="${c < 0 ? 'dn' : 'up'}">${c < 0 ? '↓' : '↑'}</i><b>${Math.abs(c).toFixed(1)} kg</b> ${c < 0 ? 'less' : 'more'} than last time`;
};
// When: the pill wraps a native date-time picker; tap opens it, the label follows
document.addEventListener('click', (e) => {
  const h = e.target.closest('[data-hacc]');
  if (!h) return;
  const on = h.getAttribute('aria-expanded') !== 'true';
  h.setAttribute('aria-expanded', on);
  h.parentNode.classList.toggle('open', on);
  navigator.vibrate?.(5);
});
document.addEventListener('click', (e) => {
  const l = e.target.closest('.lwt');
  if (!l) return;
  const i = l.querySelector('input');
  try {
    e.preventDefault();
    i.showPicker();
  } catch {
    i.focus();
  }
});
document.addEventListener('change', (e) => {
  if (!e.target.closest('.lwt')) return;
  const d = new Date(e.target.value);
  if (isNaN(d)) return;
  const day = +new Date(d).setHours(0, 0, 0, 0),
    t0 = +new Date(TODAY).setHours(0, 0, 0, 0),
    name =
      day === t0
        ? 'Today'
        : day === t0 - 864e5
          ? 'Yesterday'
          : formatDay(d, { weekday: 'short', day: 'numeric', month: 'short' });
  e.target.parentNode.querySelector('[data-lwt]').textContent =
    `${name}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()}`;
});
document.addEventListener('input', (e) => {
  const rn = e.target.closest('.rn');
  if (rn) renewSum(rn);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rn-edit]');
  if (!b) return;
  const i = b.parentNode.querySelector('input');
  i.focus();
  i.setSelectionRange(i.value.length, i.value.length);
  navigator.vibrate?.(5);
});
// Gym location: one active gym, its name comes from the membership. A drawn map (fence circle follows the slider) and the fence size.
const fenceR = (v) => 26 + ((v - 50) / 250) * 86; // 50 m → 26 px … 300 m → 112 px on the drawn map
const mapSVG = (rad) => `<svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g class="blk">${[
          [14, 14, 92, 58],
          [118, 14, 70, 58],
          [232, 14, 116, 40],
          [232, 66, 54, 40],
          [298, 66, 50, 40],
          [14, 124, 60, 52],
          [86, 124, 102, 40],
          [86, 176, 46, 52],
          [144, 176, 44, 52],
          [232, 150, 116, 78],
          [14, 188, 60, 40],
        ]
          .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`)
          .join('')}</g>
        <rect class="park" x="232" y="118" width="116" height="22" rx="6"/>
        <g class="rd"><path d="M0 100H360M210 0V240M0 168H70"/></g><g class="rd2"><path d="M80 0V100M200 112H232"/></g>
        <circle class="fz" cx="200" cy="112" r="${fenceR(rad)}"/>${AT_GYM ? '' : '<circle class="me" cx="52" cy="226" r="6"/>'}
      </svg>`;
SCREENS.location = () => {
  const rad = +(localStorage.getItem('kurl-radius') || 100),
    p = ((rad - 50) / 250) * 100;
  return `<div class="page gl">${pageHeader('Location', '', 'gym')}
    <section class="map">${mapSVG(rad)}<i class="pin">${ICONS['map-pin-fill']}</i>
      <button class="here" data-here aria-label="Move the pin to where I am" title="Move the pin to where I am">${ICONS['gps-fix-fill']}</button></section>
    <p class="addr"><b>${MEMBERSHIP.gym}</b> · 2nd floor, ${MEMBERSHIP.area}</p>
    <section class="fence"><header><b>Start fence</b><p data-rv>${rad}<u>m</u></p></header>
      <div class="sl" style="--p:${p}%"><i class="tr"></i><i class="th"></i><input type="range" min="50" max="300" step="10" value="${rad}" data-radius aria-label="Fence size, metres"></div>
      <p class="fcap">Start workout unlocks within <b data-rv2>${rad} m</b> of the pin.</p></section></div>`;
};
