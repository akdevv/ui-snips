// which tab owns each screen; everything else belongs to Settings. The nav hides in a session and on its summary.
const TAB = {
  today: 0,
  session: 0,
  summary: 0,
  progress: 1,
  exhist: 1,
  past: 1,
  run: 1,
  addrun: 1,
  plan: 2,
  review: 2,
  library: 2,
  ex: 2,
};

let tab = -1;

const render = () => {
  const full = (location.hash || '#today').slice(1),
    r = full.split('/')[0],
    i = TAB[r] ?? 3;
  if (r !== 'today' && editing) {
    editing = false;
    ebar.classList.add('hide');
  }
  previousRoute = currentRoute;
  currentRoute = full;
  document.querySelector('.sb').classList.remove('on');
  main.innerHTML = (SCREENS[r] || SCREENS.today)();
  {
    const sub = full.split('/')[1];
    if (sub && /^[a-z]+$/.test(sub)) setTimeout(() => main.querySelector('#' + sub)?.scrollIntoView({ block: 'start' }), 50);
  }
  main.scrollTop = 0;
  dockHost.replaceChildren(...main.querySelectorAll(':is(.spg, .mm) > .dock'));
  afterRender(full);
  if (tab !== -1 && i !== tab && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    // the thumb stretches toward where it's going, then settles
    thumb.animate(
      [{ scale: '1 1' }, { scale: `${1 + 0.14 * Math.min(3, Math.abs(i - tab))} .88` }, { scale: '1 1' }],
      SPRINGS.bouncy,
    );
  tab = i;
  nav.style.setProperty('--i', i);
  nav.querySelectorAll('a').forEach((a, k) => a.toggleAttribute('aria-current', k === i));
  nav.classList.toggle('away', r === 'session' || r === 'summary' || !!document.querySelector('main .dock, #dockhost .dock'));
  parent !== window && parent.postMessage({ route: full }, '*'); // keep the workspace list in step
};
nav.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  navigator.vibrate?.(8);
  // tapping the tab you're already on scrolls back to the top (Android convention)
  if (a.hasAttribute('aria-current')) {
    e.preventDefault();
    main.scrollTo({ top: 0, behavior: 'smooth' });
  }
});
// scroll down hides the nav, scroll up brings it back
let lastY = 0;
main.addEventListener(
  'scroll',
  () => {
    const y = main.scrollTop,
      r = (location.hash || '#today').slice(1).split('/')[0];
    if (!editing && r !== 'session' && r !== 'summary' && !document.querySelector('#dockhost .dock') && Math.abs(y - lastY) > 6) {
      nav.classList.toggle('away', y > lastY && y > 80);
      lastY = y;
    }
  },
  { passive: true },
);
// docks render outside main: main always carries a transform (sheet scale), which would make position:fixed scroll with the page
const dockHost = document.createElement('div');
dockHost.id = 'dockhost';
document.body.appendChild(dockHost);
// settings family moves sideways (Android shared axis X): deeper = in from the right, back = in from the left
const DEPTH = {
  settings: 1,
  ai: 2,
  gym: 2,
  membership: 2,
  profile: 2,
  weight: 2,
  habits: 2,
  hc: 2,
  backup: 2,
  location: 3,
  progress: 1,
  exhist: 2,
  past: 2,
  run: 2,
  plan: 1,
  review: 2,
  library: 2,
  ex: 3,
};
const navGo = () => {
  const r = (location.hash || '#today').slice(1).split('/')[0],
    a = DEPTH[(currentRoute || '').split('/')[0]],
    b = DEPTH[r];
  if (!a || !b || a === b || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return render();
  document.documentElement.dataset.dir = b > a ? 'fwd' : 'back';
  return document.startViewTransition(render);
};
// Back goes where you came from (Today → Weight → back = Today, at the same scroll), and to the page's parent only when opened by a direct link
const ROOTS = ['today', 'progress', 'plan', 'settings'],
  savedScroll = {};
let backStack = [(location.hash || '#today').slice(1)];
addEventListener('hashchange', () => {
  const to = (location.hash || '#today').slice(1),
    back = to === backStack.at(-2);
  savedScroll[currentRoute] = main.scrollTop;
  if (back) backStack.pop();
  else if (ROOTS.includes(to)) backStack = [to];
  else if (to !== backStack.at(-1)) backStack.push(to);
  document.querySelectorAll('.dlg, .ddm').forEach((x) => x.remove()); // nothing stays open over the next screen
  if (document.querySelector('.vaul-content'))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  const t = navGo();
  if (back && savedScroll[to]) {
    const put = () => {
      main.scrollTop = lastY = savedScroll[to];
    };
    t ? t.updateCallbackDone.then(put) : put();
  }
});
document.addEventListener('click', (e) => {
  if (e.target.closest('.sph a.ib') && backStack.length > 1) {
    e.preventDefault();
    location.hash = backStack.at(-2);
  }
});
// the showcase page around the phone switches the theme and follows it
addEventListener('message', (e) => {
  const m = e.source === parent && e.data?.setMode;
  if (['Dark', 'Light'].includes(m)) {
    localStorage.setItem('kurl-mode', m);
    applyMode(m);
  }
});
const tellMode = () => parent !== window && parent.postMessage({ mode: document.documentElement.dataset.mode }, '*');
new MutationObserver(tellMode).observe(document.documentElement, { attributeFilter: ['data-mode'] });
tellMode();
render();
