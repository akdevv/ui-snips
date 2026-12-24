// route, menu name, headline, what it is, what to try
const SCREENS = [
  [
    'today',
    'Today',
    'Your day, ready',
    'Today’s workout, the week so far, and what the coach wants to change.',
    'Press and hold START.',
  ],
  [
    'session',
    'Workout',
    'Seven moves, one list',
    'Sets, reps and weight for every exercise, with the run at the end.',
    'Tap Start workout.',
  ],
  [
    'session/rest',
    'Rest timer',
    'Breathe',
    'A countdown between sets that already shows what comes next.',
    'Add 15 seconds, or skip it.',
  ],
  ['summary/goal', 'Summary', 'Every set done', 'What you lifted, and which lifts beat last time.', 'Scroll through the lifts.'],
  [
    'progress',
    'Progress',
    'Proof it works',
    'Streak, body weight, the road to 5K, and the top set of each lift.',
    'Tap a lift to see its history.',
  ],
  ['plan', 'Plan', 'The week, laid out', 'Four gym days, three runs, and what changed since last week.', 'Tap a day to open it.'],
  [
    'review/3',
    'Weekly review',
    'A coach that explains',
    'How the week went, and the reason behind each change to the next one.',
    'Read the changes for week 4.',
  ],
  [
    'library',
    'Exercises',
    'Every move',
    'The full exercise list, by muscle, with the day each one lands on.',
    'Filter by muscle.',
  ],
  ['habits', 'Habits', 'The other 23 hours', 'Water, sleep, food and reading, ticked off on Today.', 'Tap a habit to edit it.'],
  ['gym', 'Gym', 'Is it worth it?', 'Days left on the membership, and what each visit really costs.', 'Scroll the calendar.'],
  ['settings', 'Settings', 'Yours to tune', 'Profile, goals, theme, units, and the apps Kurl reads from.', 'Switch the theme.'],
];
const app = document.getElementById('app'),
  list = document.getElementById('list'),
  root = document.documentElement,
  cap = document.getElementById('cap');
let shown;
const say = (on) => {
  if (on === shown) return;
  shown = on;
  cap.classList.add('out');
  if (on)
    setTimeout(() => {
      if (shown !== on) return;
      [...cap.children].forEach((el, i) => {
        el.textContent = on[i + 2];
      });
      cap.classList.remove('out');
    }, 180);
};
// the app's own address stays the same apart from the #screen, so jumping never reloads it
const base = 'app/index.html' + location.search,
  open = (r) => {
    app.src = base + '#' + r;
  };
list.innerHTML = SCREENS.map(([r, n]) => `<a href="#${r}">${n}</a>`).join('');
list.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (a) {
    e.preventDefault();
    open(a.hash.slice(1));
  }
});
document.getElementById('mode').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) app.contentWindow.postMessage({ setMode: b.dataset.m }, '*');
});
addEventListener('message', (e) => {
  if (e.source !== app.contentWindow) return;
  const { route: r, mode: m } = e.data || {};
  if (r) {
    history.replaceState(null, '', '#' + r); // a refresh or a copied link opens the same screen
    const on = SCREENS.find((x) => x[0] === r) || SCREENS.find((x) => x[0].split('/')[0] === r.split('/')[0]);
    list.querySelectorAll('a').forEach((a) => {
      const is = a.hash === '#' + on?.[0];
      is ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      if (is) list.scrollTo({ left: a.offsetLeft - 24 });
    });
    say(on);
    app.classList.add('on');
  }
  if (m) {
    root.dataset.mode = m;
    document.querySelectorAll('#mode button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m.toLowerCase() === m));
  }
});
const fit = () =>
  document
    .querySelector('.phone')
    .style.setProperty('--z', Math.min(1.15, document.querySelector('.stage').clientHeight / 941).toFixed(3));
app.addEventListener('load', () => app.classList.add('on')); // never leave the splash up
addEventListener('resize', fit);
fit();
open(location.hash.slice(1) || 'today');
