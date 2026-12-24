// habits: each row = name + last 7 days as dots; tap = edit sheet (rename, archive, delete). Add habit sits in the list. Archived = quiet text list.
const HABIT_DAYS = {
  junk: '1101111',
  water: '1111101',
  bed: '0010001',
  read: '1010110',
  stretch: '0000000',
  walk: '0000000',
  phone: '0000000',
  protein: '0000000',
};
// habits: Weight's grammar. One card with hairline rows: name + "n of 7 days", the week as 7 small pills (done = chalk, today red when done, ring when not yet);
// tap a row = edit sheet. Archived = the same card, quieter, with a ghost Restore. Add habit = the extended FAB (hidden at 8).
SCREENS.habits = () => {
  const off = DATA.habitPool.filter((h) => !DATA.habits.includes(h)).slice(0, 2);
  return `<div class="page sp2 hbp">${pageHeader('Habits')}
    <h3 class="rh"><span>On Today</span><small>${DATA.habits.length} of 8</small></h3>
    <ol class="rdl hbl2">${DATA.habits
      .map(([k, n]) => {
        const d7 = HABIT_DAYS[k] || '0000000',
          c = [...d7].filter((x) => x === '1').length;
        return `<li data-edith="${k}" tabindex="0" role="button"><span class="hn"><b>${n}</b><small>${c} of 7 days</small></span>
          <span class="w7" aria-label="${c} of the last 7 days">${[...d7].map((x, i) => `<i class="${x === '1' ? 'y' : ''}${i === 6 ? ' t' : ''}"></i>`).join('')}</span></li>`;
      })
      .join('')}</ol>
    ${
      off.length
        ? `<section class="hacc"><button class="hacc-h" data-hacc aria-expanded="false"><span>Archived</span><small>${off.length}</small>${ICONS['caret-down']}</button>
      <div class="xpb"><div><ol class="rdl hbl2 arc">${off.map(([k, n], i) => `<li><span class="hn"><b>${n}</b><small>Archived ${['12 Dec', '3 Dec'][i] || 'earlier'}</small></span><button class="rs" data-rest="${k}">${ICONS['tray-arrow-up']}Restore</button></li>`).join('')}</ol></div></div></section>`
        : ''
    }
    ${DATA.habits.length < 8 ? `<div class="dock"><button class="rfab" data-addh>${ICONS.plus}Add habit</button></div>` : ''}</div>`;
};
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-edith]');
  if (!t) return;
  const k = t.dataset.edith,
    n = DATA.habitPool.find(([x]) => x === k)[1];
  navigator.vibrate?.(6);

  const days = [...Array(7)].map((_, i) => new Date(+TODAY - (6 - i) * 864e5).toLocaleDateString('en-GB', { weekday: 'narrow' }));
  openDialog(
    `<h2>Edit habit</h2><label class="ff"><small>Name</small><input value="${n}" aria-label="Habit name"></label>
      <p class="dn">Archive hides it from Today and keeps its history.</p>
      <footer><button class="tb" data-a="arch">Archive</button><button class="tb del" data-a="del">Delete</button><button class="fb" data-ok>Save</button></footer>`,
    (b, close) => {
      if (b.dataset.a) {
        DATA.habits = DATA.habits.filter(([x]) => x !== k);
        if (b.dataset.a === 'del') DATA.habitPool = DATA.habitPool.filter(([x]) => x !== k);
      }
      close();
      setTimeout(() => (main.innerHTML = SCREENS.habits()), 200);
    },
  );
});
// system dialog (M3 basic dialog): scrim + centred card that grows in; scrim tap / Esc / any footer button closes
function openDialog(inner, onBtn) {
  const w = document.createElement('div');
  w.className = 'dlg';
  w.innerHTML = `<div class="dsc"></div><div class="dbox" role="dialog" aria-modal="true">${inner}</div>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('on'));
  const close = () => {
    w.classList.remove('on');
    w.classList.add('out');
    setTimeout(() => w.remove(), 180);
    document.removeEventListener('keydown', esc);
  };
  const esc = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', esc);
  w.addEventListener('click', (e) => {
    if (e.target.classList.contains('dsc')) return close();
    const b = e.target.closest('footer button');
    if (b) {
      navigator.vibrate?.(8);
      onBtn(b, close);
    }
  });
  setTimeout(() => {
    const i = w.querySelector('input');
    i?.focus();
    i?.setSelectionRange(i.value.length, i.value.length);
  }, 320);
}
