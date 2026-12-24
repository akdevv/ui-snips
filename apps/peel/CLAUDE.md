# Peel — how to draw a sticker

Read this before drawing anything. It is the accumulated result of getting this
style wrong many times; most of it is a record of what failed.

## The style in one paragraph

A sticker is **one drawing rendered twice**. Underneath, the drawing is stroked
fat in off-white — that is the die-cut edge, and because it is the drawing
itself rather than a shape behind it, the edge hugs the artwork. On top, the
same drawing is stroked thin in a single colour. Nothing else. The hand-drawn
wobble comes from an SVG turbulence filter, not from the path data.

## Adding one

Append an entry to `stickers.js`:

```js
{
  "name": "rubber duck",
  "art": "<path class=\"solid\" d=\"…\"/><circle …/>",
  "colour": "#f5c01c"
}
```

Everything else is optional. Then reload `index.html`.

## Fields

| Field | Meaning |
|---|---|
| `name` | Shown in the gallery. Also the filename when exported. |
| `art` | SVG children only. No `<svg>` wrapper. Default artboard is `0 0 100 100`. |
| `colour` | The one hue. See the colour rule below — it is not a free choice. |
| `accent` | A second hue for one or two shapes. Use sparingly. |
| `solid` | Whole sticker takes a filled body with a shaded gradient. |
| `flat` | With `solid`, a flat fill instead of the gradient. |
| `filled` | Enclosed areas fill in paper, so shapes read solid rather than hollow. |
| `contour` | Override the die-cut width. Default 20, or 8 when `solid`. |
| `box` | Custom viewBox, for non-square or non-100-unit drawings. |
| `ratio` | Display width ÷ height. Set it whenever `box` is not square. |
| `done` | Marks it finalised. The gallery filters on this. |

## Classes you can put on any path

| Class | Effect |
|---|---|
| `solid` | Fill this one shape with the sticker colour. |
| `accent` | Stroke with the accent hue. Add `solid` to fill with it too. |
| `shade` | Stroke with a much darker pass of the hue. For detail drawn **on top of** a solid body — same-colour detail on a filled shape is invisible. |
| `ink` | Fill near-black, no stroke. For lettering inside a banner, or a dark mark. |
| `paper-fill` | Fill off-white, no stroke. A shape cut out of a coloured body. |
| `pbody` | Fill off-white but keep the coloured outline. For a light object that must still read against the paper contour. |
| `pline` | Stroke off-white. Line detail on a coloured body. |
| `thin` | Stroke 4.2 instead of 6. For detail inside another shape. |
| `noline` | Fill only, no stroke. See the chunkiness trap below. |
| `nocut` | The die-cut layer skips this shape, so it gets no white halo. |

## The colour rule

**One hue per sticker, mid-tone and saturated.** Match the weight of the 404
pink `#ee5a9e`.

Pale tints do not work. They sit too close to the paper contour's own lightness
and go flat. Every early pass failed on exactly this and it took several rounds
to name the cause.

Near-black does not work either on a dark background — it reads as an outline
rather than a solid mark. GitHub had to move off `#24262b` to a slate `#40435c`
for this reason. If a brand's mark is black, lighten it.

Unsaturated is a deliberate exception, not a licence: the MacBook is space grey
because a silver laptop is the point.

## Traps, all of which cost a rebuild

**The contour eats thin drawings.** A 20-unit contour covers 10 units inward.
Anything thinner than that disappears into a white blob — the Octocat's arms and
Claude's ray tips both did. Lower `contour` for those. Around 12 for GitHub, 2.1
for Claude in its 24-unit space.

**Prefer spacing over thinning.** When two parts of a drawing bridge into one
blob, move them apart rather than dropping the contour. An edge weight that
does not match the rest of the set reads as a mistake. Git was fixed by spacing
its nodes, not by thinning its edge, and looks right because of it.

**Solid shapes get fat.** A `solid` path is filled *and* stroked in the same
colour, so every edge silently gains 3 units on each side. Fine on a coffee cup,
wrong on a laptop bezel. Use `noline` where the drawn edge should be the real
edge.

**Per-path and whole-sticker solid are exclusive.** If the art already uses
`class="solid"` on individual paths, do **not** also set `"solid": true` — that
fills every path and swallows the detail. This broke the Ghostty icon once.

**The filter region is fixed, not proportional.** A percentage region scales
with each drawing's bounding box, so a narrow drawing gets a narrow region and
the fat contour is sheared flat. It is pinned to user space in `index.html`,
sized for artboards up to about 280 units. A wider drawing than that needs the
region widened.

**Circles always fill in paper.** They are closed by definition, so a ring-shaped
node gets a solid centre rather than a hole through to the page. This is
automatic; you do not need `filled` for it.

**Draw one silhouette, not overlapping parts.** A head circle over a body blob
leaves a seam line across the neck. The duck reads as drawn rather than
assembled because head and body are a single path.

## Known marks

**Do not sketch a logo from memory.** Both attempts failed visibly — the Octocat
came out as an owl, Claude's burst as a flower. Fetch the real geometry:

```
https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/<name>.svg
```

Take the `d` attribute, set `box` to the source viewBox with padding, set
`ratio`, and lower `contour` to suit its line weight.

## Lettering

A sticker with text renders with whatever font the viewer has. The gallery has
no webfonts loaded and neither do the exported files, so always give a real
fallback stack — `Anton, Impact, Haettenschweiler, sans-serif` for condensed
display, `ui-monospace, Menlo, monospace` for code. Mark lettering `ink nocut`:
`ink` so it keeps its own dark colour instead of the sticker hue, `nocut` so the
die-cut ignores it and it sits cleanly inside the shape rather than gaining its
own halo.

## Working method

Look at what you drew. Do not iterate blind — that is how the duck lost its
head and the headphone band got painted over. Screenshot at 3-4x with the tilt
disabled while adjusting, then check it again at real size, because problems
like a too-deep scoop are invisible small and obvious large.
