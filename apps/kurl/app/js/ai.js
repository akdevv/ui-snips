// AI coach: short. Two ways it runs (radio cards): Claude subscription (status lines + connected Test | Sign out) or API key
// (provider group with logos, key field with show/hide, custom model dropdown, Delete key + connected Test | Save).
const AI_PROVIDERS = {
  Claude: [
    'sk-ant-api03-Xk29fQ7Qx',
    [
      ['Claude Opus 5.5', 'Most capable'],
      ['Claude Sonnet 5.5', 'Balanced · recommended'],
      ['Claude Haiku 5.5', 'Fastest, lowest cost'],
    ],
    1,
  ],
  OpenAI: [
    'sk-proj-4hTz81mWq',
    [
      ['GPT-5', 'Most capable'],
      ['GPT-5 mini', 'Balanced · recommended'],
      ['GPT-5 nano', 'Fastest, lowest cost'],
    ],
    1,
  ],
  Gemini: [
    'AIzaSyB-77kQe0',
    [
      ['Gemini 2.5 Pro', 'Most capable'],
      ['Gemini 2.5 Flash', 'Balanced · recommended'],
      ['Gemini 2.5 Flash-Lite', 'Fastest, lowest cost'],
    ],
    1,
  ],
};
const aiPick = {};
const mask = (k) => (k ? k.slice(0, 7) + '•'.repeat(10) + k.slice(-3) : '');
SCREENS.ai = () => {
  const mode = localStorage.getItem('kurl-ai') || 'sub',
    pv = localStorage.getItem('kurl-aip') || 'Claude';
  const [key, models, def] = AI_PROVIDERS[pv],
    mi = aiPick[pv] ?? def;
  const opt = (
    k,
    ic,
    t,
    sub,
    body,
  ) => `<div class="aio ${mode === k ? 'on' : ''}"><button class="ah" data-aio="${k}" role="radio" aria-checked="${mode === k}"><i class="ix">${ICONS[ic]}</i><span><span class="nm">${t}</span><span class="tg">${sub}</span></span><i class="rd"></i></button>
      <div class="xpb"><div><div class="ab">${body}</div></div></div></div>`;
  return `<div class="page sp2 aip">${pageHeader('AI coach')}
    <p class="lede">Reviews your week every Sunday and plans the next.</p>
    <div class="aig" role="radiogroup">
      ${opt(
        'sub',
        'claude',
        'Claude subscription',
        'No API bill · last review Sun 27 Dec',
        `
        <div class="ais"><span><small>Server</small><b><i></i>Online</b></span><span><small>Account</small><b><i></i>Pro plan</b></span></div>
        <div class="mcb"><button class="p" data-aib="Testing…|Review sent">${ICONS.flask}Test review</button><button data-aib="Signing out…|Signed out">${ICONS['sign-out']}Sign out</button></div>`,
      )}
      ${opt(
        'key',
        'key-fill',
        'API key',
        'Your own key · pay per use',
        `
        <div class="cg prov">${Object.keys(AI_PROVIDERS)
          .map((x) => `<button data-prov="${x}" aria-pressed="${x === pv}">${ICONS[x.toLowerCase()]}${x}</button>`)
          .join('')}</div>
        <div class="akf"><label><small>API key</small><input data-aik value="${mask(key)}" placeholder="Paste your key" spellcheck="false" autocomplete="off"></label><button class="ico" data-eye aria-label="Show key">${ICONS.eye}</button></div>
        <button class="dd" data-dd aria-haspopup="listbox"><span><small>Model</small><b data-ddv>${models[mi][0]}</b></span>${ICONS['caret-up-down']}</button>
        <div class="akr"><button class="del" data-akdel aria-label="Delete key">${ICONS.trash}</button><div class="mcb"><button data-aib="Testing…|Key works">Test</button><button class="p" data-aib="Saving…|Saved">Save key</button></div></div>
        <p class="hnote">The key stays on your server.</p>`,
      )}
    </div>
    <h3>Schedule</h3>
    <ol class="xl"><li class="x"><span><span class="nm">Weekly review</span><span class="tg">Sundays at 8:00 pm</span></span><span class="wt q">Next Sun 3 Jan</span></li></ol></div>`;
};
// provider switch in place (no re-render): pressed state, key, model; key + model fade in
const aiSwap = () => {
  const pv = localStorage.getItem('kurl-aip'),
    [key, models, def] = AI_PROVIDERS[pv];
  document.querySelectorAll('[data-prov]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.prov === pv));
  const k = document.querySelector('[data-aik]'),
    v = document.querySelector('[data-ddv]'),
    eye = document.querySelector('[data-eye]');
  k.value = mask(key);
  v.textContent = models[aiPick[pv] ?? def][0];
  eye.innerHTML = ICONS.eye;
  eye.setAttribute('aria-label', 'Show key');
  document.querySelector('[data-akdel]').disabled = false;
  [k, v].forEach((x) =>
    x.animate(
      [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 220, easing: 'cubic-bezier(.2,0,0,1)' },
    ),
  );
};
// custom dropdown: an M3 menu appended to body (cards clip overflow), placed under its button, flips up if no room
const ddClose = () => {
  const m = document.querySelector('.ddm');
  if (!m) return;
  m.classList.add('out');
  setTimeout(() => m.remove(), 140);
  document.querySelector('.dd[aria-expanded="true"]')?.setAttribute('aria-expanded', 'false');
};
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-aio]'),
    pb = e.target.closest('[data-prov]'),
    dd = e.target.closest('[data-dd]'),
    it = e.target.closest('.ddm [data-mi]');
  const eye = e.target.closest('[data-eye]'),
    del = e.target.closest('[data-akdel]'),
    ab = e.target.closest('[data-aib]');
  if (!e.target.closest('.ddm') && !dd) ddClose();
  if (o) {
    navigator.vibrate?.(6);
    localStorage.setItem('kurl-ai', o.dataset.aio);
    document.querySelectorAll('.aio').forEach((x) => {
      const on = x.contains(o);
      x.classList.toggle('on', on);
      x.querySelector('.ah').setAttribute('aria-checked', on);
    });
  } else if (pb) {
    navigator.vibrate?.(6);
    localStorage.setItem('kurl-aip', pb.dataset.prov);
    aiSwap();
  } else if (dd) {
    if (dd.getAttribute('aria-expanded') === 'true') return ddClose();
    navigator.vibrate?.(6);
    const pv = localStorage.getItem('kurl-aip') || 'Claude',
      [, models, def] = AI_PROVIDERS[pv],
      cur = aiPick[pv] ?? def,
      r = dd.getBoundingClientRect();
    const m = document.createElement('div');
    m.className = 'ddm';
    m.setAttribute('role', 'listbox');
    m.innerHTML = models
      .map(
        ([n, l], i) =>
          `<button data-mi="${i}" role="option" aria-selected="${i === cur}"><span><b>${n}</b><small>${l}</small></span>${i === cur ? ICONS['check-bold'] : ''}</button>`,
      )
      .join('');
    document.body.append(m);
    const h = m.offsetHeight,
      up = r.bottom + 6 + h > innerHeight - 90;
    Object.assign(m.style, {
      left: r.left + 'px',
      width: r.width + 'px',
      top: (up ? r.top - 6 - h : r.bottom + 6) + 'px',
      transformOrigin: up ? 'bottom' : 'top',
    });
    dd.setAttribute('aria-expanded', 'true');
  } else if (it) {
    const pv = localStorage.getItem('kurl-aip') || 'Claude';
    aiPick[pv] = +it.dataset.mi;
    navigator.vibrate?.(6);
    const v = document.querySelector('[data-ddv]');
    v.textContent = AI_PROVIDERS[pv][1][aiPick[pv]][0];
    v.animate(
      [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 200, easing: 'cubic-bezier(.2,0,0,1)' },
    );
    ddClose();
  } else if (eye) {
    const inp = document.querySelector('[data-aik]'),
      pv = localStorage.getItem('kurl-aip') || 'Claude',
      show = eye.getAttribute('aria-label') === 'Show key';
    if (inp.value) inp.value = show ? AI_PROVIDERS[pv][0] : mask(AI_PROVIDERS[pv][0]);
    eye.innerHTML = show ? ICONS['eye-slash'] : ICONS.eye;
    eye.setAttribute('aria-label', show ? 'Hide key' : 'Show key');
  } else if (del) {
    navigator.vibrate?.([8, 40, 8]);
    const inp = document.querySelector('[data-aik]');
    inp.value = '';
    inp.focus();
    del.disabled = true;
  } else if (ab && !ab.dataset.lock) {
    const [busy, done] = ab.dataset.aib.split('|'),
      idle = ab.innerHTML;
    ab.dataset.lock = 1;
    navigator.vibrate?.(6);
    ab.classList.add('busy');
    ab.innerHTML = `<i class="spn"></i>${busy}`;
    setTimeout(() => {
      ab.classList.remove('busy');
      ab.innerHTML = ICONS['check-bold'] + done;
      navigator.vibrate?.([8, 60, 8]);
      setTimeout(() => {
        ab.innerHTML = idle;
        delete ab.dataset.lock;
      }, 1500);
    }, 1100);
  }
});
addEventListener('scroll', ddClose, { passive: true });
addEventListener('hashchange', ddClose);
document.addEventListener('input', (e) => {
  if (e.target.matches('[data-aik]')) {
    const d = document.querySelector('[data-akdel]');
    if (d) d.disabled = !e.target.value;
  }
});
