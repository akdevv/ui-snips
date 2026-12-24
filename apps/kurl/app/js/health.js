// Health Connect: status card with the one action (connect / disconnect), then what comes in today.
const healthOn = () => localStorage.getItem('kurl-hc') !== 'off';

// Health Connect gathers from many apps; Kurl reads the merged result. [icon, app, what it shares, last time (null = installed but not sharing)]
const HEALTH_APPS = [
  ['watch-fill', 'Samsung Health', 'Steps, sleep, runs, weight', '2m ago'],
  ['device-mobile', 'Google Fit', 'Steps, activity', '1h ago'],
  ['person-simple-run-fill', 'Strava', 'Runs', null],
];
const HEART_RATE = { on: false };
SCREENS.hc = () => {
  const on = healthOn(),
    v = (ic, n, sub, val, u = '') =>
      `<li><i class="ix">${ICONS[ic]}</i><span><span class="nm">${n}</span><span class="tg">${sub}</span></span><span class="wt">${val}${u ? `<u>${u}</u>` : ''}</span></li>`;
  return `<div class="page sp2">${pageHeader('Health Connect')}
    <article class="bx bn gs bad sy sync1 bg3 bksy ${on ? 'ok' : 'hcoff'}"><div class="hd"><i class="lead">${ICONS['heartbeat']}</i>
      <div class="m"><b class="t">${on ? 'Connected' : 'Not connected'}</b><p class="s">${on ? `${HEALTH_APPS.filter((a) => a[3]).length} apps<i class="sep"></i><span>2m ago</span>` : 'Steps, sleep and runs from your apps'}</p></div>
      ${
        on
          ? `<button class="pill rt" data-prun="Importing|Imported|Import" data-pt="Importing…|Connected" data-ps="2 apps<i class='sep'></i><span>just now</span>"><span class="ico">${ICONS['arrow-circle-down-bold']}<svg class="arc" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="24 14"/></svg></span><span class="lb">Import</span></button>`
          : `<button class="pill rt" data-prun="Connecting|Connected|Connect" data-pt="Connecting…|Connected" data-ps="2 apps<i class='sep'></i><span>just now</span>" data-then="hc-on"><span class="ico">${ICONS['plugs-connected-bold']}<svg class="arc" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="24 14"/></svg></span><span class="lb">Connect</span></button>`
      }</div></article>
    ${
      on
        ? `<h3>Apps<small>${HEALTH_APPS.filter((a) => a[3]).length} sharing</small></h3><ol class="xl hcl">${HEALTH_APPS.map(
            ([ic, n, types, t]) =>
              t
                ? v(ic, n, types, t)
                : `<li class="off"><i class="ix">${ICONS[ic]}</i><span><span class="nm">${n}</span><span class="tg">${types} · not shared</span></span><button class="pp s" data-allow="${n}">Allow</button></li>`,
          ).join('')}
        <li class="mng" role="button" tabindex="0"><i class="ix">${ICONS['sliders-horizontal']}</i><span><span class="nm">Manage in Health Connect</span><span class="tg">Add apps, set which one wins</span></span>${ICONS['arrow-up-right']}</li></ol>
      <h3>Today</h3><ol class="xl hcl hct">${
        v('footprints-fill', 'Steps', 'Samsung Health', DATA.steps.toLocaleString('en-IN')) +
        v('moon-fill', 'Sleep', 'Samsung Health', '6h 48m') +
        v('person-simple-run-fill', 'Runs', 'Samsung Health · Strava', '3', 'this week') +
        v('scales-fill', 'Weight', 'Samsung Health', WEIGHT.now.toFixed(1), 'kg') +
        v('fire-fill', 'Active calories', 'Google Fit', '612', 'kcal')
      }
        ${HEART_RATE.on ? v('heart-fill', 'Resting heart rate', 'Samsung Health', '61', 'bpm') : `<li class="off"><i class="ix">${ICONS['heart-fill']}</i><span><span class="nm">Resting heart rate</span><span class="tg">Not allowed</span></span><button class="pp s" data-allow="rate">Allow</button></li>`}</ol>
      <button class="dcx" data-hc="off">${ICONS['link-break-bold']}Disconnect</button>`
        : `<h3 class="q">What Kurl reads</h3><p class="chips">${['Steps', 'Sleep', 'Runs', 'Weight', 'Body fat', 'Calories', 'Heart rate'].map((x) => `<span>${x}</span>`).join('')}</p>
        <p class="foot">Read only. You pick what to share, and can stop any time.</p>`
    }</div>`;
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hc]');
  if (!b) return;
  localStorage.setItem('kurl-hc', b.dataset.hc);
  navigator.vibrate?.(10);
  main.innerHTML = SCREENS.hc();
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-allow]');
  if (!b) return;
  const a = HEALTH_APPS.find((x) => x[1] === b.dataset.allow);
  if (a) a[3] = 'just now';
  else HEART_RATE.on = true;
  navigator.vibrate?.(10);
  const y = main.scrollTop;
  main.innerHTML = SCREENS.hc();
  main.scrollTop = y;
});

SCREENS.backup = () => `<div class="page sp2">${pageHeader('Backup & sync')}
    <article class="bx bn gs bad sy sync1 bg3 ok bksy"><div class="hd"><i class="lead">${ICONS['cloud-check']}</i>
      <div class="m"><b class="t">All synced</b><p class="s"><em>12</em>changes sent<i class="sep"></i><span class="bkt">2m ago</span></p></div>
      <button class="pill rt" data-prun="Syncing|Synced|Sync now" data-pt="Syncing…|All synced" data-ps="<em>3</em>changes sent<i class='sep'></i><span class='bkt'>just now</span>"><span class="ico">${ICONS['arrow-circle-up-bold']}<svg class="arc" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="24 14"/></svg></span><span class="lb">Sync now</span></button></div></article>
    <h3>Backup file</h3>
    <div class="ftiles ft3"><button class="ft2" data-bk="Saved · just now"><span class="ftop"><i class="si">${ICONS['export']}</i></span><b>Export</b><small>All your data in one file, to Drive or chat</small><em>Last · 2 Dec</em></button>
      <button class="ft2" data-bk="Merged · just now"><span class="ftop"><i class="si">${ICONS['download-simple']}</i></span><b>Import</b><small>Merge a backup in. Safe to run twice</small><em>Never yet</em></button></div>
    <h3>Where your data lives</h3>
    <ol class="xl"><li><i class="ix">${ICONS['device-mobile']}</i><span><span class="nm">This phone</span><span class="tg">Works offline</span></span><span class="wt q">Live</span></li>
      <li><i class="ix">${ICONS['desktop-tower-fill']}</i><span><span class="nm">Server</span><span class="tg">Mac, over Tailscale</span></span><span class="wt q">2 min ago</span></li>
      <li><i class="ix">${ICONS['cloud-check']}</i><span><span class="nm">Nightly copy</span><span class="tg">iCloud Drive · keeps 30 days</span></span><span class="wt q">3:00 am</span></li></ol></div>`;

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-bk]');
  if (b) {
    navigator.vibrate?.(10);
    b.querySelector('em').textContent = b.dataset.bk;
  }
});
