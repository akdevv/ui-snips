// ---- one sheet for the whole app (Vaul behaviour) ----
function openSheet(label, inner, onClick) {
  if (window.vaulSheet) return window.vaulSheet(label, inner, onClick); // real Vaul when it loaded; the code below is the offline fallback
  const el = document.createElement('div');
  el.className = 'sheet';
  el.innerHTML = `<div class="scrim"></div><div class="panel" role="dialog" aria-modal="true" aria-label="${label}"><i class="grab"></i>${inner}</div>`;
  document.body.appendChild(el);
  const panel = el.querySelector('.panel'),
    body = document.body;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.classList.add('on');
      body.classList.add('sheet-on');
    }),
  );
  const close = () => {
    body.style.removeProperty('--sp');
    body.classList.remove('sheet-on', 'sheet-drag');
    panel.style.transition = '';
    el.classList.remove('on');
    panel.style.translate = '';
    setTimeout(() => el.remove(), 520);
  };
  let d = null,
    moved = false;
  panel.addEventListener('pointerdown', (e) => {
    d = { y0: e.clientY, h: panel.offsetHeight, hist: [[e.timeStamp, e.clientY]], dy: 0 };
    moved = false;
  });
  addEventListener('pointermove', (e) => {
    if (!d) return;
    let dy = e.clientY - d.y0;
    if (!moved && Math.abs(dy) < 4) return;
    if (!moved && dy > 0 && panel.scrollTop > 0) {
      d = null;
      return;
    } // let a scrolled list scroll
    moved = true;
    d.hist.push([e.timeStamp, e.clientY]);
    if (d.hist.length > 5) d.hist.shift();
    if (dy < 0) dy = -Math.log1p(-dy) * 6; // rubber band when pulled up
    d.dy = dy;
    panel.style.transition = 'none';
    panel.style.translate = `0 ${dy}px`;
    body.classList.add('sheet-drag');
    body.style.setProperty('--sp', 1 - Math.max(0, dy) / d.h);
  });
  const up = () => {
    if (!d) return;
    const { dy, h, hist } = d;
    d = null;
    if (!moved) return;
    const [t0, y0] = hist[0],
      [t1, y1] = hist.at(-1),
      v = (y1 - y0) / Math.max(1, t1 - t0);
    body.classList.remove('sheet-drag');
    panel.style.transition = '';
    if (dy > h * 0.25 || v > 0.4) close();
    else {
      panel.style.translate = '';
      body.style.removeProperty('--sp');
    }
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  el.addEventListener('click', (e) => {
    if (moved) {
      moved = false;
      return;
    }
    if (e.target.classList.contains('scrim')) return close();
    onClick?.(e, close);
  });
  return close;
}

// + Add tile: a list like the exercises sheet. Tiles not on Today first (tap = add), then the ones already there, greyed.
function openAdd() {
  const on = (k) => layout.some(([x]) => x === k),
    keys = Object.keys(TILES),
    free = keys.filter((k) => !on(k)),
    used = keys.filter(on);
  // a running goal says its plan instead of repeating the goal sentence: "Week 3 of 8 · 1.6 / 5 km" or "8 weeks · 3 runs a week"
  const RG = Object.fromEntries(
    RUN_GOALS.map(([k, , km, w, per]) => [
      k,
      DATA.runEnrolled[k] ? `Week ${DATA.runEnrolled[k]} of ${w} · ${DATA.best5k} / ${km} km` : `${w} weeks · ${per} runs a week`,
    ]),
  );
  const list = (ks) => `<ol class="xl xs">${ks.map((k) => row(k, on(k))).join('')}</ol>`;
  const row = (k, u) => {
    const t = TILES[k];
    return `<li class="${u ? 'on' : ''}" ${u ? 'aria-disabled="true"' : `data-add="${k}" role="button" tabindex="0"`}><i class="ix">${ICONS[t.ic]}</i>
      <span><b class="nm">${t.n}</b><small class="tg">${RG[k] || t.d}</small></span>${u ? `<em class="st">${ICONS.check}On Today</em>` : `<i class="pl" aria-hidden="true">${ICONS.plus}</i>`}</li>`;
  };
  openSheet(
    'Add a tile',
    `<div class="xsh"><h2>Add a tile</h2><span><b>${free.length}</b> to add</span></div>
      ${free.length ? '' : '<p class="none">Everything is already on Today.</p>'}
      ${[
        ['', free.filter((k) => !TILES[k].goal)],
        ['Running goals', free.filter((k) => TILES[k].goal)],
        ['On Today', used],
      ]
        .filter(([, ks]) => ks.length)
        .map(([h, ks], i) => `${h ? `<p class="shl ${i ? '' : 'first'}">${h}</p>` : ''}${list(ks)}`)
        .join('')}`,
    (e, close) => {
      const o = e.target.closest('[data-add]');
      if (!o) return;
      {
        const t = TILES[o.dataset.add];
        layout.push([o.dataset.add, sizeOf(t, t.size)]);
      }
      saveLayout();
      redrawTiles();
      navigator.vibrate?.(10);
      close();
      setTimeout(() => {
        const n = document.querySelector('#tiles .tile:last-child');
        n.classList.add('pop');
        n.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 250);
    },
  );
}
