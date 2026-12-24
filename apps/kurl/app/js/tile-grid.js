const DEFAULT = [
  ['week', 'l'],
  ['steps', 's'],
  ['sleep', 's'],
  ['habits', 'l'],
  ['weight', 's'],
  ['membership', 's'],
];
let layout = JSON.parse(localStorage.getItem('kurl-tiles') || 'null') || DEFAULT.map((x) => [...x]);
let editing = false;
const saveLayout = () => localStorage.setItem('kurl-tiles', JSON.stringify(layout));

// size rule per tile: sizes: ['s'] or ['l'] = one size only; auto: () => 's'|'l' = the app picks (Habits: by count). Either way no resize button.
const fixedSize = (t) => t.auto || (t.sizes && t.sizes.length === 1);
const sizeOf = (t, z) => (t.auto ? t.auto() : t.sizes && t.sizes.length === 1 ? t.sizes[0] : z);
const tileHTML = ([k, z], i, raw) => {
  const t = TILES[k];
  if (!raw) z = sizeOf(t, z);
  return `<a class="tile ${z} ${z === 's' && t.tone ? t.tone : ''} ${t.kit ? 'kit' : ''}" data-k="${k}" href="#${t.go}" style="--d:${i}" draggable="false">
      ${z === 's' && WATERMARKS[k] ? `<i class="wmc"><i class="wm">${WATERMARKS[k]}</i></i>` : ''}<header><span>${t.n}</span>${t.cnt && t.cnt(z) ? `<span class="cnt">${t.cnt(z)}</span>` : ''}</header><div class="tb">${t[z]()}</div>
      <button class="t-x" aria-label="Remove ${t.n}">${ICONS.minus}</button>${fixedSize(t) ? '' : `<button class="t-sz" aria-label="Make ${t.n} ${z === 'l' ? 'small' : 'large'}">${ICONS[z === 'l' ? 'arrows-in-simple' : 'arrows-out-simple']}</button>`}</a>`;
};
const tilesHTML = (
  intro,
) => `<div class="tiles ${intro ? 'intro' : ''} ${editing ? 'edit' : ''}" id="tiles">${layout.map(tileHTML).join('')}</div>
    ${editing ? '' : `<div class="custom"><button data-t="edit">${ICONS['sliders-horizontal']}Customize</button></div>`}`;
const redrawTiles = () => {
  const w = document.getElementById('tilewrap');
  if (w) w.innerHTML = tilesHTML(false);
};

// FLIP: animate tiles from where they were to where they end up after fn() changes the DOM
function flip(fn, skip) {
  const g = document.getElementById('tiles'),
    was = new Map();
  g.querySelectorAll('.tile').forEach((t) => t !== skip && was.set(t, t.getBoundingClientRect()));
  fn();
  was.forEach((a, t) => {
    if (!t.isConnected) return;
    const b = t.getBoundingClientRect(),
      dx = a.left - b.left,
      dy = a.top - b.top;
    if (dx || dy)
      (t.getAnimations().forEach((a) => a.id === 'flip' && a.cancel()),
        t.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { ...SPRINGS.soft, id: 'flip' }));
  });
}
// the grid packs densely (a small tile can fill a hole above it), so the saved order = what you see: sort by position, top-left first
const readLayout = () => {
  const g = document.getElementById('tiles'),
    ts = [...g.querySelectorAll('.tile')].filter((t) => !t.classList.contains('out'));
  ts.sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft).forEach((t) => g.appendChild(t));
  layout = ts.map((t) => [t.dataset.k, t.classList.contains('l') ? 'l' : 's']);
  saveLayout();
};
// edit toolbar lives outside the scrolling page, where the nav sits; the nav steps aside while editing
const ebar = document.createElement('div');
ebar.className = 'ebar hide';
ebar.setAttribute('role', 'toolbar');
ebar.innerHTML = `<button class="add ton" data-t="add" aria-label="Add tile" title="Add tile">${ICONS.plus}</button><div class="grp"><button class="ton" data-t="reset" aria-label="Reset to the default layout">${ICONS['arrow-counter-clockwise']}Reset</button><button class="pri" data-t="done">${ICONS.check}Done</button></div>`;
document.body.appendChild(ebar);
const setEdit = (on) => {
  editing = on;
  navigator.vibrate?.(on ? 15 : 6);
  redrawTiles();
  ebar.classList.toggle('hide', !on);
  document.getElementById('nav').classList.toggle('away', on);
  document.getElementById('moments')?.toggleAttribute('hidden', on);
};

// clicks: habits, tile controls, bar buttons; tiles navigate only outside edit mode
let suppressClick = false;
// ---- spring physics (Apple-style: mass/stiffness/damping, interruptible, velocity carries over) ----
// each element keeps {value, velocity} per channel; one rAF loop integrates all moving springs and writes scale / --m
const PHYS = { press: { k: 700, c: 34 }, release: { k: 260, c: 13 }, liquid: { k: 220, c: 15 } };
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)'),
  moving = new Set();

// Android-style ripple on the session buttons
const RIPPLE_TARGETS =
  '.ebar button, .wdock .round, .split > button, :is(.dock,.wdock) .cta, .stp .k, .addset, .vaul-body .cf button, .rest .rb button';
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest(RIPPLE_TARGETS);
  if (!b || REDUCED_MOTION.matches) return;
  b.classList.add('rpl');
  const r = b.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top;
  const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const i = document.createElement('i');
  i.className = 'rip';
  i.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px`;
  b.appendChild(i);
  requestAnimationFrame(() => i.classList.add('on'));
  const end = () => {
    i.classList.add('out');
    setTimeout(() => i.remove(), 450);
    removeEventListener('pointerup', end);
    removeEventListener('pointercancel', end);
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
});
function springTo(el, targets, p) {
  const S = (el._sp ||= { sx: { x: 1, v: 0 }, sy: { x: 1, v: 0 }, m: { x: el.classList.contains('on') ? 1 : 0, v: 0 } });
  for (const [ch, to] of Object.entries(targets)) {
    Object.assign(S[ch], { to, k: p.k, c: p.c });
    if (REDUCED_MOTION.matches) ((S[ch].x = to), (S[ch].v = 0));
  }
  moving.add(el);
  if (moving.size === 1) requestAnimationFrame(physTick);
}
let physLast = 0;
function physTick(t) {
  const dt = Math.min(1 / 30, physLast ? (t - physLast) / 1000 : 1 / 60);
  physLast = t;
  for (const el of moving) {
    const S = el._sp;
    let busy = false;
    for (const s of Object.values(S)) {
      if (s.to == null) continue;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4,
          a = -s.k * (s.x - s.to) - s.c * s.v;
        s.v += a * h;
        s.x += s.v * h;
      } // semi-implicit Euler, 4 substeps
      if (Math.abs(s.v) > 0.001 || Math.abs(s.x - s.to) > 0.0005) busy = true;
      else ((s.x = s.to), (s.v = 0));
    }
    el.style.scale = `${S.sx.x} ${S.sy.x}`;
    el.style.setProperty('--m', S.m.x);
    if (!busy) {
      moving.delete(el);
      if (S.sx.x === 1 && S.sy.x === 1) el.style.scale = '';
    }
  }
  if (moving.size) requestAnimationFrame(physTick);
  else physLast = 0;
}
// touch: squash (a bit wider than tall, like a soft body pressed down); release: wobble back to 1
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('[data-h]');
  if (h && !editing) springTo(h, { sx: 0.965, sy: 0.9 }, PHYS.press);
});
const unpress = (e) => {
  document.querySelectorAll('[data-h]').forEach((h) => h._sp && h._sp.sx.to !== 1 && springTo(h, { sx: 1, sy: 1 }, PHYS.release));
};
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, unpress));

document.addEventListener('click', (e) => {
  const tile = e.target.closest('.tile');
  if (suppressClick) {
    suppressClick = false;
    e.preventDefault();
    return;
  }
  const chip = e.target.closest('[data-h]');
  if (chip && !editing) {
    e.preventDefault();
    const k = chip.dataset.h,
      on = !chip.classList.contains('on');
    chip.classList.toggle('on', on);
    chip.setAttribute('aria-pressed', on);
    TICKED[k] = on;
    localStorage.setItem('kurl-habits', JSON.stringify(TICKED));
    navigator.vibrate?.(on ? 10 : 4);
    springTo(chip, { m: on ? 1 : 0 }, PHYS.liquid); // corners flow to the new shape
    const rows = tile.querySelectorAll('[data-h]'),
      d = tile.querySelectorAll('[data-h].on').length;
    tile.querySelectorAll('.ksegs b').forEach((b, i) => b.classList.toggle('on', i < d));
    const c = tile.querySelector('.cnt');
    if (c) c.textContent = `${d}/${rows.length}`;
    return;
  }
  if (tile && editing) {
    e.preventDefault();
    if (e.target.closest('.t-x')) {
      tile.classList.add('out');
      setTimeout(() => {
        flip(() => tile.remove());
        readLayout();
      }, 170);
      navigator.vibrate?.(8);
    } else if (e.target.closest('.t-sz')) {
      const i = [...tile.parentNode.children].indexOf(tile),
        z = tile.classList.contains('l') ? 's' : 'l';
      flip(() => {
        const n = document.createElement('div');
        n.innerHTML = tileHTML([tile.dataset.k, z], i);
        const nt = n.firstElementChild;
        nt.classList.add('pop');
        tile.replaceWith(nt);
      });
      readLayout();
      navigator.vibrate?.(8);
    }
    return;
  }
  const b = e.target.closest('.custom button, .ebar button');
  if (!b) return;
  ({
    edit: () => setEdit(true),
    done: () => setEdit(false),
    add: openAdd,
    reset: () => {
      layout = DEFAULT.map((x) => [...x]);
      saveLayout();
      redrawTiles();
    },
  })[b.dataset.t]();
});

// long-press a tile = edit mode; in edit mode, drag to reorder
let longPress = null,
  drag = null;
document.addEventListener('pointerdown', (e) => {
  const t = e.target.closest('.tile');
  if (!t || e.button > 0) return;
  if (!editing) {
    longPress = {
      x: e.clientX,
      y: e.clientY,
      id: setTimeout(() => {
        longPress = null;
        suppressClick = true;
        setEdit(true);
      }, 480),
    };
    return;
  }
  if (e.target.closest('button')) return;
  drag = { t, x0: e.clientX, y0: e.clientY, ox: t.offsetLeft, oy: t.offsetTop, on: false, over: null };
});
document.addEventListener(
  'pointermove',
  (e) => {
    if (longPress && Math.hypot(e.clientX - longPress.x, e.clientY - longPress.y) > 8) {
      clearTimeout(longPress.id);
      longPress = null;
    }
    if (!drag) return;
    const { t } = drag;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
      drag.on = true;
      t.classList.add('lift');
      navigator.vibrate?.(6);
    }
    e.preventDefault();
    t.style.translate = `${e.clientX - drag.x0 - (t.offsetLeft - drag.ox)}px ${e.clientY - drag.y0 - (t.offsetTop - drag.oy)}px`;
    t.style.pointerEvents = 'none';
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tile');
    t.style.pointerEvents = '';
    if (!over || over === t) {
      drag.over = null;
      return;
    }
    if (over === drag.over) return;
    drag.over = over;
    const kids = [...t.parentNode.children],
      from = kids.indexOf(t),
      to = kids.indexOf(over);
    flip(() => over.parentNode.insertBefore(t, from < to ? over.nextSibling : over), t);
    t.style.translate = `${e.clientX - drag.x0 - (t.offsetLeft - drag.ox)}px ${e.clientY - drag.y0 - (t.offsetTop - drag.oy)}px`;
  },
  { passive: false },
);
const endDrag = () => {
  if (longPress) {
    clearTimeout(longPress.id);
    longPress = null;
  }
  if (!drag) return;
  const { t, on } = drag;
  drag = null;
  if (!on) return;
  suppressClick = true;
  setTimeout(() => (suppressClick = false), 0);
  t.animate([{ translate: t.style.translate }, { translate: '0 0' }], SPRINGS.bouncy);
  t.style.translate = '';
  t.classList.remove('lift');
  readLayout();
  navigator.vibrate?.(6);
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

// + Add tile: a bottom sheet with the tiles that aren't on Today
