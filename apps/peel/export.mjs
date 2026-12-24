/* Writes every sticker to ref/ as a standalone SVG with no CSS — every fill and
   stroke resolved inline, so the files open correctly anywhere.
   Run: node export.mjs */
import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync("stickers.js", "utf8");
const STICKERS = JSON.parse(src.slice(src.indexOf("["), src.lastIndexOf("]") + 1));

const PAPER = "#f6efe2", INK = "#2b0f1c", LW = 6, THIN = 4.2;
const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map(v => Math.max(0, Math.min(255, Math.round(v + amt))).toString(16).padStart(2, "0")).join("");
};

const TAG = /<(path|circle|rect|ellipse|line|text)\b([^>]*?)(\/?)>/g;
const classesOf = a => (a.match(/class="([^"]*)"/) || [, ""])[1].split(/\s+/).filter(Boolean);
const strip = a => a.replace(/\s*class="[^"]*"/, "");

/** Re-emit one element with attributes resolved for the given layer. */
function layer(art, kind, s, colour) {
  const accent = s.accent || colour;
  const cw = s.contour ?? (s.solid ? 8 : 20);
  return art.replace(TAG, (m, tag, attrs, close) => {
    const cls = classesOf(attrs);
    const A = strip(attrs).replace(/\s*(fill|stroke|stroke-width)="[^"]*"/g, "");
    const st = {};

    if (kind === "paper") {
      // keep the element so content and closing tags stay balanced
      if (cls.includes("nocut")) return `<${tag}${A} display="none"${close}>`;
      st.fill = s.filled || tag === "circle" ? PAPER : "none";
      st.stroke = PAPER;
      st["stroke-width"] = cw;
    } else {
      st.fill = "none";
      st.stroke = colour;
      st["stroke-width"] = LW;
      if (s.solid) { st.fill = colour; st.stroke = PAPER; st["stroke-width"] = 2; }
      if (cls.includes("solid")) st.fill = colour;
      if (cls.includes("accent")) { st.stroke = accent; if (cls.includes("solid")) st.fill = accent; }
      if (cls.includes("shade")) st.stroke = shade(colour, -70);
      if (cls.includes("pbody")) st.fill = PAPER;
      if (cls.includes("pline")) st.stroke = PAPER;
      if (cls.includes("thin")) st["stroke-width"] = THIN;
      if (cls.includes("ink")) { st.fill = INK; st.stroke = "none"; }
      if (cls.includes("paper-fill")) { st.fill = PAPER; st.stroke = "none"; }
      if (cls.includes("noline")) st.stroke = "none";
    }
    const out = Object.entries(st).map(([k, v]) => `${k}="${v}"`).join(" ");
    return `<${tag}${A} ${out} stroke-linecap="round" stroke-linejoin="round"${close}>`;
  });
}

const FILTER = `<filter id="rough" filterUnits="userSpaceOnUse" x="-60" y="-60" width="340" height="260">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="19"/>
    <feDisplacementMap in="SourceGraphic" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;

function build(s, size = 512) {
  const colour = s.colour;
  const box = s.box || "-24 -24 156 156";
  const w = Math.round(size * (s.ratio || 1));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${size}">
  <title>${s.name}</title>
  <defs>${FILTER}</defs>
  <g filter="url(#rough)">${layer(s.art, "paper", s, colour)}</g>
  <g filter="url(#rough)">${layer(s.art, "line", s, colour)}</g>
</svg>
`;
}

const slug = n => n.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
fs.rmSync("ref", { recursive: true, force: true });
fs.mkdirSync("ref", { recursive: true });

// finalised only — work in progress stays in stickers.js and the gallery
let done = 0;
for (const s of STICKERS.filter(s => s.done)) {
  fs.writeFileSync(path.join("ref", slug(s.name) + ".svg"), build(s));
  done++;
}
fs.writeFileSync("ref/README.md",
`# ref

The ${done} finalised stickers as standalone SVGs. No CSS, no classes — each fill
and stroke is resolved inline, so these open correctly in a browser, Figma, or
anything else.

Anything still in progress lives in \`stickers.js\` and shows in the gallery when
you untick "finalised only". It lands here once you mark it \`"done": true\`.

Regenerate after editing \`stickers.js\`:

\`\`\`
node export.mjs
\`\`\`
`);
console.log(`ref/ ${done} finalised`);
