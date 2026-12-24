// the bumper plate: Today's start control, and the result badge on the summary (top/bottom = text embossed on the arcs)
const plateHTML = (top, bottom, cls = '', attrs = '') => `<div class="plate ${cls}" ${attrs}>
        <i class="shadow"></i>
        <div class="body"><i class="edge"></i><div class="disc"><i class="face"></i><i class="hub"></i>
          <svg class="lbl" viewBox="0 0 248 248" aria-hidden="true">
            <circle class="groove" cx="124" cy="124" r="114.5"/><circle class="fill" cx="124" cy="124" r="114.5" pathLength="100" transform="rotate(-90 124 124)"/>
            <path id="arcT" d="M57 124a67 67 0 0 1 134 0" fill="none"/><path id="arcB" d="M38 124a86 86 0 0 0 172 0" fill="none"/>
            <text class="big"><textPath href="#arcT" startOffset="50%" text-anchor="middle">${top}</textPath></text>
            <text class="small"><textPath href="#arcB" startOffset="50%" text-anchor="middle">${bottom}</textPath></text>
          </svg>
        </div></div>
      </div>`;
const TODAY_FACTS = `<div class="facts"><span><i><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M200 64v128a16 16 0 0 1-16 16h-16a16 16 0 0 1-16-16v-56h-48v56a16 16 0 0 1-16 16H72a16 16 0 0 1-16-16V64a16 16 0 0 1 16-16h16a16 16 0 0 1 16 16v56h48V64a16 16 0 0 1 16-16h16a16 16 0 0 1 16 16M36 72h-4a16 16 0 0 0-16 16v32H8.27A8.18 8.18 0 0 0 0 127.47A8 8 0 0 0 8 136h8v32a16 16 0 0 0 16 16h4a4 4 0 0 0 4-4V76a4 4 0 0 0-4-4m220 55.47a8.18 8.18 0 0 0-8.25-7.47H240V88a16 16 0 0 0-16-16h-4a4 4 0 0 0-4 4v104a4 4 0 0 0 4 4h4a16 16 0 0 0 16-16v-32h8a8 8 0 0 0 8-8.53"/></svg></i><span class="t"><b>7</b><em>exercises</em></span></span><span><i><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M128 40a96 96 0 1 0 96 96a96.11 96.11 0 0 0-96-96m45.66 61.66l-40 40a8 8 0 0 1-11.32-11.32l40-40a8 8 0 0 1 11.32 11.32M96 16a8 8 0 0 1 8-8h48a8 8 0 0 1 0 16h-48a8 8 0 0 1-8-8"/></svg></i><span class="t"><b>55</b><em>min</em></span></span><span><i><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M120 56a32 32 0 1 1 32 32a32 32 0 0 1-32-32m103.28 74.08a8 8 0 0 0-10.6-4c-.25.12-26.71 10.72-72.18-20.19c-52.29-35.54-88-7.77-89.51-6.57a8 8 0 1 0 10 12.48c.26-.21 25.12-19.5 64.07 3.27c-4.25 13.35-12.76 31.82-25.25 47c-18.56 22.48-41.11 32.56-67 30A8 8 0 0 0 31.2 208a92 92 0 0 0 9.34.47c27.38 0 52-12.38 71.63-36.18c.57-.69 1.14-1.4 1.69-2.1C133.31 175.29 168 190.3 168 232a8 8 0 0 0 16 0c0-24.65-10.08-45.35-29.15-59.86a104.3 104.3 0 0 0-31.31-15.81A169.3 169.3 0 0 0 139 124c26.14 16.09 46.84 20 60.69 20c12.18 0 19.06-3 19.67-3.28a8 8 0 0 0 3.92-10.64"/></svg></i><span class="t"><b>+20</b><em>min run</em></span></span></div>`;
SCREENS.today = () => `<div class="page">
    <section class="slab ${AT_GYM ? 'go' : ''}">
      <div class="top rise"><span>Mon 28 Dec</span><span class="wk">Week 4</span></div>
      <h1 class="rise" style="--d:1">Upper A</h1>
      <div class="rise" style="--d:2">${TODAY_FACTS}</div>
      ${AT_GYM ? '' : `<p class="lock rise" style="--d:3"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M208 80h-32V56a48 48 0 0 0-96 0v24H48a16 16 0 0 0-16 16v112a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16V96a16 16 0 0 0-16-16M96 56a32 32 0 0 1 64 0v24H96Z"/></svg><span><b>1.2 km away</b> · you can start at the gym</span></p>`}
    </section>
    <div class="start">
      ${plateHTML('Start', 'Press &amp; hold', '', `role="button" tabindex="0" aria-label="Press and hold to open Upper A"`)}
    </div>
    ${momentsHTML()}
    <div id="tilewrap">${tilesHTML(true)}</div>
  </div>`;

// hold to start: the rim groove fills over 0.85 s while the disc sinks; let go early and both spring back. Away: shake.
document.addEventListener('pointerdown', (e) => {
  const p = e.target.closest('.plate');
  p && press(p);
});
document.addEventListener('keydown', (e) => {
  const p = e.target.closest?.('.plate');
  if (p && (e.key === ' ' || e.key === 'Enter') && !e.repeat) {
    e.preventDefault();
    press(p);
  }
});
const release = () =>
  document.querySelectorAll('.plate.holding').forEach((p) => {
    p.classList.remove('holding');
    p._timers?.forEach(clearTimeout);
  });
['pointerup', 'pointercancel', 'keyup'].forEach((t) => document.addEventListener(t, release));
document.addEventListener('pointerleave', (e) => e.target.classList?.contains('plate') && release(), true);
function press(p) {
  if (p.classList.contains('go') || p.classList.contains('res')) return;
  if (p.classList.contains('off')) {
    p.classList.remove('shake');
    void p.offsetWidth;
    p.classList.add('shake');
    navigator.vibrate?.([12, 40, 12]);
    return;
  }
  p.classList.add('holding');
  navigator.vibrate?.(8);
  const t = [210, 420, 630].map((ms) => setTimeout(() => navigator.vibrate?.(5), ms)); // a small tick each quarter
  t.push(
    setTimeout(() => {
      if (!p.classList.contains('holding')) return;
      p.classList.replace('holding', 'go');
      navigator.vibrate?.([20, 30, 40]);
      document.querySelector('.page')?.classList.add('leaving');
      nav.classList.add('away'); // Today's tiles sink while the plate rolls off
      setTimeout(() => (location.hash = 'session'), 820);
    }, 880),
  );
  p._timers = t;
}
// more Phosphor icons for the session screens (bold = regular weight, fill = filled)
