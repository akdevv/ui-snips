# Kurl

A gym tracker design for Android. You can click through every screen, but it isn't a working app: the data is made up and nothing is sent anywhere.

![Kurl running in a phone on its display page](./screenshots/cover.jpg)

![Workout, rest timer, progress and plan screens](./screenshots/screens.jpg)

## Run

Open `index.html` in a browser. There's no build step. It needs internet for the fonts and bottom sheets.

Or serve it locally from this folder:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Try

- Press and hold START on Today to begin a workout
- Log a set and watch the rest timer drain
- Tap a day on Plan, or a lift on Progress
- Switch between dark and light

## Files

- `index.html`, `index.css`, `index.js`: the display page, with the app inside a Pixel frame. Add `#plan`, `#progress` and so on to the address to open a screen
- `app/js/`: the app, split by screen. `icons.js` and `core.js` load first, `router.js` after the screens
- `app/css/`: styles, split by screen. `tokens.css` holds the colours, fonts and corner sizes
- `icon/`: app icon and logo
- `video/`: makes the demo video from the real app, frame by frame. `scenes.js` is the film, `sound.mjs` the soundtrack, `render.mjs` renders it (needs ffmpeg and playwright-core)

To see other states, open `app/index.html` with `?mode=light`, `?fence=0` (away from the gym) or `?moments=all` (more Today banners).

## Credits

Icons from [Phosphor](https://phosphoricons.com), bottom sheets from [Vaul](https://vaul.emilkowal.ski), fonts Barlow Condensed and Roboto.

---

Part of the [ui-snips](../../README.md) collection.
