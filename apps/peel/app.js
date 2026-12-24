/* Peel — renders the sticker library and lets you take one out as SVG or PNG.
   The render rules live in app.css; this file only wires data to DOM. */
(() => {
  const TILT = [-6, 4, -3, 7, -5, 3, -8, 5, -4, 6, -2, 8, -7, 2, -5, 4, -3, 6, -4, 5];
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      .map(v => Math.max(0, Math.min(255, Math.round(v + amt))));
    return "#" + ch.map(v => v.toString(16).padStart(2, "0")).join("");
  };

  /** Build one sticker as an element. `colour` lets the sheet preview another one live. */
  function render(s, { size, tilt = 0, colour = s.colour }) {
    const accent = s.accent || colour;
    const box = s.box || "-24 -24 156 156";
    const ratio = s.ratio || 1;
    const cw = s.contour ?? (s.solid ? 8 : 20);
    const gid = "g-" + s.name.replace(/[^a-z0-9]/gi, "");

    const wrap = document.createElement("span");
    wrap.className = "sticker";
    wrap.style.cssText =
      `--c:${colour};--a:${accent};--sh:${shade(colour, -70)};--cw:${cw};--lw:6;` +
      `--rot:${tilt}deg;--w:${Math.round(size * ratio)}px;--h:${size}px;` +
      (s.solid ? `--body:${s.flat ? colour : `url(#${gid})`};` : "");

    const grad = s.solid && !s.flat ? `
      <defs><radialGradient id="${gid}" cx="38%" cy="34%" r="78%">
        <stop offset="0%" stop-color="${shade(colour, 46)}"/>
        <stop offset="55%" stop-color="${colour}"/>
        <stop offset="100%" stop-color="${shade(colour, -62)}"/>
      </radialGradient></defs>` : "";

    wrap.innerHTML =
      `<svg viewBox="${box}" overflow="visible" xmlns="http://www.w3.org/2000/svg">${grad}` +
      `<g class="paper${s.filled ? " is-filled" : ""}" filter="url(#rough)">${s.art}</g>` +
      `<g class="line${s.solid ? " is-solid" : ""}" filter="url(#rough)">${s.art}</g></svg>`;
    return wrap;
  }

  /* ---------- gallery ---------- */
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const q = document.getElementById("q");
  const onlyDone = document.getElementById("onlyDone");
  const sizeInput = document.getElementById("size");

  function list() {
    const term = q.value.trim().toLowerCase();
    return STICKERS.filter(s =>
      (!onlyDone.checked || s.done) && (!term || s.name.toLowerCase().includes(term)));
  }

  function draw() {
    const size = +sizeInput.value;
    document.documentElement.style.setProperty("--cell", (size + 40) + "px");
    const items = list();
    grid.replaceChildren(...items.map((s, i) => {
      const cell = document.createElement("figure");
      cell.className = "cell";
      cell.tabIndex = 0;
      cell.append(render(s, { size, tilt: TILT[i % TILT.length] }));
      const cap = document.createElement("figcaption");
      cap.innerHTML = `${s.name}<i class="dot" style="background:${s.colour}"></i>` +
        (s.done ? "" : `<span class="wip">wip</span>`);
      cell.append(cap);
      const open = () => sheet(s);
      cell.onclick = open;
      cell.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
      return cell;
    }));
    count.textContent = `${items.length} of ${STICKERS.length} · ${STICKERS.filter(s => s.done).length} finalised`;
  }

  [q, onlyDone, sizeInput].forEach(el => el.addEventListener("input", draw));
  draw();

  /* ---------- one sticker ---------- */
  const dlg = document.getElementById("sheet");
  const preview = document.getElementById("preview");
  const colourInput = document.getElementById("colour");
  const hex = document.getElementById("hex");
  let current, colour;

  function paint() {
    preview.replaceChildren(render(current, { size: 190, colour }));
    hex.textContent = colour;
  }
  function sheet(s) {
    current = s; colour = s.colour;
    document.getElementById("sheetName").textContent = s.name;
    colourInput.value = colour;
    document.getElementById("flags").textContent =
      [s.solid && "solid", s.flat && "flat", s.filled && "filled",
       s.accent && "accent " + s.accent, s.contour && "contour " + s.contour,
       s.box && "box " + s.box].filter(Boolean).join(" · ") || "default treatment";
    paint();
    dlg.showModal();
  }
  colourInput.oninput = () => { colour = colourInput.value; paint(); };
  document.getElementById("close").onclick = () => dlg.close();
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  /** Inline the computed colours so the exported file stands alone. */
  function standalone(size = 512) {
    const el = render(current, { size, colour });
    document.body.append(el);
    const svg = el.querySelector("svg");
    const cs = getComputedStyle(el);
    svg.querySelectorAll("g, path, circle, rect, text, ellipse, line").forEach(n => {
      const c = getComputedStyle(n);
      ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "display"]
        .forEach(k => { const v = c.getPropertyValue(k); if (v) n.style.setProperty(k, v); });
    });
    // Only once every style is read: children are styled through their group's class.
    svg.querySelectorAll("[class]").forEach(n => n.removeAttribute("class"));
    svg.setAttribute("width", cs.getPropertyValue("--w").trim() || size);
    svg.setAttribute("height", cs.getPropertyValue("--h").trim() || size);
    const defs = document.querySelector("#rough").outerHTML;
    svg.insertAdjacentHTML("afterbegin", `<defs>${defs}</defs>`);
    const out = svg.outerHTML;
    el.remove();
    return out;
  }
  const save = (blob, name) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const slug = () => current.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase();

  document.querySelectorAll(".actions button").forEach(b => b.onclick = async () => {
    const act = b.dataset.act;
    if (act === "svg") { await navigator.clipboard.writeText(standalone()); flash(b, "Copied"); }
    if (act === "json") {
      await navigator.clipboard.writeText(JSON.stringify(current, null, 2)); flash(b, "Copied");
    }
    if (act === "dl-svg") save(new Blob([standalone()], { type: "image/svg+xml" }), slug() + ".svg");
    if (act === "dl-png") {
      const svg = standalone(1024);
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.width || 1024; c.height = img.height || 1024;
        c.getContext("2d").drawImage(img, 0, 0);
        c.toBlob(bl => save(bl, slug() + ".png"), "image/png");
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }
  });
  function flash(btn, text) {
    const old = btn.textContent; btn.textContent = text;
    setTimeout(() => (btn.textContent = old), 1200);
  }
})();
