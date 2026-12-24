let weightChartHeight = 78; // weight chart height: 78 on Today, taller on the Weight page
SCREENS.weight = () => {
  const rows = DATA.weights
    .map((v, i) => [v, i])
    .filter(([v]) => v != null)
    .reverse();
  return subPage(
    'This morning',
    'Week 4',
    'Weight',
    [
      ['scales-fill', WEIGHT.now.toFixed(1), 'kg'],
      ['trend-down-fill', Math.abs(WEIGHT.wk).toFixed(1), 'kg this week'],
      ['drop-half-bottom-fill', '24.8', '% fat'],
    ],
    `<div class="tiles wpg">${((weightChartHeight = 100), tileHTML(['weight', 'l'], 0, 1))}${((weightChartHeight = 78), '')}</div>
    ${readingsHTML(rows)}`,
    `<button class="rfab" data-logw>${ICONS.plus}Log weight</button>`,
  );
};
// readings grouped by week (Mon start). This week / Last week by name, older weeks as a date range. Each heading: week avg + change vs the week before.
// Rows: day · date · change chip (down = faint green, up = faint amber) · kg. Long logs: 4 weeks shown, then "Show earlier" reveals 4 more at a time.
const chip = (c) =>
  c == null
    ? '<span class="ch"></span>'
    : `<span class="ch ${c < 0 ? 'dn' : c > 0 ? 'up' : 'eq'}">${c === 0 ? '±0.0' : `${c < 0 ? '−' : '+'}${Math.abs(c).toFixed(1)}`}</span>`;
const readingsHTML = (rows) => {
  const wk = (d) => {
      const m = new Date(d);
      m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
      return +m;
    },
    now = wk(TODAY),
    G = new Map();
  rows.forEach(([v, i], k) => {
    const d = dayOf(i),
      w = wk(d);
    if (!G.has(w)) G.set(w, []);
    G.get(w).push([v, d, rows[k + 1]?.[0]]);
  });
  const W = [...G];
  const range = (w) => {
    const a = new Date(w),
      b = new Date(w + 6 * 864e5);
    return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${formatDay(b)}` : `${formatDay(a)} – ${formatDay(b)}`;
  };
  return `<div class="rlog">${W.map(([w, rs], k) => {
    const name = w === now ? 'This week' : w === now - 7 * 864e5 ? 'Last week' : range(w);
    return `<section class="rwk${k >= 4 ? ' hid' : ''}"><h3 class="rh"><span>${name}</span></h3>
        <ol class="rdl">${rs.map(([v, d, p]) => `<li><span class="dt"><b>${+d === +TODAY ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })}</b><small>${formatDay(d)}</small></span>${chip(p == null ? null : +(v - p).toFixed(1))}<span class="kg">${v.toFixed(1)}<u>kg</u></span></li>`).join('')}</ol></section>`;
  }).join('')}
      ${W.length > 4 ? `<button class="rmore" data-rmore>Show earlier<small>${W.length - 4} weeks</small>${ICONS['caret-down'] || ''}</button>` : ''}</div>`;
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rmore]');
  if (!b) return;
  const h = [...b.parentNode.querySelectorAll('.rwk.hid')];
  h.slice(0, 4).forEach((x) => x.classList.remove('hid'));
  const left = h.length - 4;
  if (left > 0) b.querySelector('small').textContent = `${left} weeks`;
  else b.remove();
});
