# Peel

A sticker studio. Twenty-nine drawings in one house style, and everything
needed to add more.

![Sticker gallery in Peel](./screenshots/cover.jpg)

Open `index.html`. No build, no install.

## What you get

- **Gallery** of every sticker, filterable, finalised-only by default
- **Click one** to preview it large, try a different colour, and take it out as
  copied SVG, an SVG file, or a 1024px PNG
- **`CLAUDE.md`** — the house style written down, including the traps

## Making a new one

Open this folder in Claude Code and describe what you want:

> a sticker of a mechanical keyboard keycap
>
> make a sticker from this screenshot *(attach an image)*

The agent reads `CLAUDE.md`, draws it, appends it to `stickers.js`, and you
reload the page. That file is the whole point of the project — it carries the
style so the result is consistent rather than a fresh guess each time.

## Files

```
index.html    gallery, and the turbulence filter every sticker shares
app.css       the render rules — the two-layer treatment lives here
app.js        data to DOM, plus SVG and PNG export
stickers.js   the library
CLAUDE.md     how to draw one
```

## The style, briefly

One drawing rendered twice: stroked fat in off-white underneath as the die-cut
edge, stroked thin in a single saturated hue on top. Roughness comes from an SVG
turbulence filter rather than from the path data, so the drawings stay clean and
editable.

---

Part of the [ui-snips](../../README.md) collection.
