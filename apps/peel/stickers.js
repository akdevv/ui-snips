/* The sticker library. Each entry is one drawing plus how to render it.
   See CLAUDE.md for what every field means and how to add a new one. */
window.STICKERS = [
  {
    "name": "404",
    "art": "<path d=\"M14 62h30M34 34 14 62M34 34v40\"/><circle cx=\"60\" cy=\"52\" r=\"15\"/><path d=\"M104 62H74L94 34v40\"/>",
    "colour": "#ee5a9e",
    "filled": true,
    "done": true
  },
  {
    "name": "418 teapot",
    "art": "<path class=\"solid noline\" d=\"M26 48h50c7 0 12 7 12 15s-5 17-14 17H28c-9 0-14-9-14-17s5-15 12-15Z\"/><path class=\"solid noline\" d=\"M37 48c0-7 6-12 13-12s13 5 13 12Z\"/><circle class=\"solid noline\" cx=\"50\" cy=\"31\" r=\"5\"/><path class=\"thin\" d=\"M15 55c-6 1-11 5-11 11 3-3 7-4 11-3\"/><path class=\"thin\" d=\"M88 55c8 1 13 6 13 12s-5 11-12 12\"/><path class=\"thin\" d=\"M40 22c0-5 5-5 5-10M56 22c0-5 5-5 5-10\"/>",
    "colour": "#14a08f",
    "done": true
  },
  {
    "name": "AI sparkle",
    "art": "<path d=\"M50 3C53 40 60 47 97 50C60 53 53 60 50 97C47 60 40 53 3 50C40 47 47 40 50 3Z\"/>",
    "colour": "#6a4ae0",
    "filled": true,
    "solid": true,
    "done": true
  },
  {
    "name": "airpods",
    "art": "<circle class=\"pbody\" cx=\"37\" cy=\"28\" r=\"10\"/><rect class=\"pbody\" x=\"32.5\" y=\"32\" width=\"9\" height=\"26\" rx=\"4.5\"/><circle class=\"pbody\" cx=\"63\" cy=\"21\" r=\"10\"/><rect class=\"pbody\" x=\"58.5\" y=\"25\" width=\"9\" height=\"33\" rx=\"4.5\"/><rect class=\"solid noline\" x=\"16\" y=\"52\" width=\"68\" height=\"44\" rx=\"15\"/><rect class=\"paper-fill nocut\" x=\"24\" y=\"57\" width=\"52\" height=\"4.5\" rx=\"2.2\"/><circle class=\"paper-fill nocut\" cx=\"50\" cy=\"78\" r=\"3.4\"/>",
    "colour": "#2fa877",
    "done": true
  },
  {
    "name": "astro",
    "art": "<path class=\"ink\" d=\"M50 2c6 0 10 4 12 9l26 62c-9-5-18-8-27-9L52 26c-1-3-3-3-4 0L39 64c-9 1-18 4-27 9L38 11c2-5 6-9 12-9Z\"/><path class=\"solid\" d=\"M32 78c5 9 15 13 24 12 7-1 13-5 16-11 1 14-4 24-13 30-2 2-4 4-4 7-1-3-3-5-5-7-11-6-17-17-18-31Z\"/>",
    "colour": "#f2681a",
    "done": true
  },
  {
    "name": "braces",
    "art": "<path d=\"M40 20c-11 0-11 12-11 22 0 8-7 10-12 10 5 0 12 2 12 10 0 10 0 22 11 22\"/><path d=\"M60 20c11 0 11 12 11 22 0 8 7 10 12 10-5 0-12 2-12 10 0 10 0 22-11 22\"/>",
    "colour": "#22b8d6",
    "done": true
  },
  {
    "name": "claude",
    "art": "<path class=\"solid noline\" d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"/>",
    "colour": "#d97757",
    "box": "-5 -5 34 34",
    "ratio": 1,
    "contour": 2.1,
    "done": true
  },
  {
    "name": "coffee",
    "art": "<path class=\"solid\" d=\"M20 38h50v26c0 12-11 20-25 20s-25-8-25-20V38Z\"/><path d=\"M70 46c13-2 20 3 19 11-1 8-9 11-19 10\"/><path d=\"M34 26c0-6 6-6 6-12M52 26c0-6 6-6 6-12\"/><path d=\"M12 92h70\"/>",
    "colour": "#d9553c",
    "filled": true,
    "done": true
  },
  {
    "name": "github",
    "art": "<ellipse class=\"pbody noline nocut\" cx=\"48.854\" cy=\"49.217\" rx=\"48.854\" ry=\"49.217\"/><ellipse class=\"solid noline nocut\" cx=\"48.854\" cy=\"49.217\" rx=\"48.854\" ry=\"49.217\"/><path class=\"paper-fill\" d=\"M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0Z\"/>",
    "colour": "#17171a",
    "box": "-26 -26 150 151",
    "ratio": 0.9934,
    "contour": 0,
    "done": true
  },
  {
    "name": "konami",
    "art": "<rect class=\"solid noline\" x=\"6\" y=\"24\" width=\"90\" height=\"54\" rx=\"14\"/><path class=\"pline nocut thin\" d=\"M18 46L24 38l6 8\"/><path class=\"pline nocut thin\" d=\"M36 46L42 38l6 8\"/><path class=\"pline nocut thin\" d=\"M54 38L60 46l6-8\"/><path class=\"pline nocut thin\" d=\"M72 38L78 46l6-8\"/><path class=\"pline nocut thin\" d=\"M28 56L20 62l8 6\"/><path class=\"pline nocut thin\" d=\"M38 56L46 62l-8 6\"/><path class=\"pline nocut thin\" d=\"M64 56L56 62l8 6\"/><path class=\"pline nocut thin\" d=\"M74 56L82 62l-8 6\"/>",
    "colour": "#e8453f",
    "done": true
  },
  {
    "name": "macbook",
    "art": "<rect class=\"solid noline\" x=\"12\" y=\"16\" width=\"76\" height=\"45\" rx=\"6\"/><rect class=\"paper-fill nocut\" x=\"17\" y=\"21\" width=\"66\" height=\"35\" rx=\"2.5\"/><path class=\"solid noline nocut\" d=\"M42 21h16v3.6c0 1.7-1.4 3-3 3H45c-1.6 0-3-1.3-3-3Z\"/><path class=\"solid noline\" d=\"M5 64h90c1.4 0 2.3 1.2 1.7 2.4l-3.2 7.2c-1 2.2-3 3.4-5.4 3.4H63.5c-2.7-1.7-7-2.6-13.5-2.6s-10.8.9-13.5 2.6H11.9c-2.4 0-4.4-1.2-5.4-3.4l-3.2-7.2C2.7 65.2 3.6 64 5 64Z\"/>",
    "colour": "#5b636f",
    "box": "-22 -30 144 132",
    "ratio": 1.0909,
    "filled": true,
    "done": true
  },
  {
    "name": "rubber duck",
    "art": "<path class=\"solid\" d=\"M86 34C86 22 76 14 64 14 52 14 44 22 44 33c0 5 2 9 5 12C34 48 22 54 18 62L5 53c-2-1-4 1-3 3l7 15c-1 2-1 4-1 6 0 12 14 19 31 19h26c17 0 29-8 29-20 0-11-9-19-22-21 4-3 7-8 7-13Z\"/><path class=\"accent solid\" d=\"M84 25c7-1 14 1 18 4 2 2 2 5 0 6-4 3-11 5-18 4-2-5-2-9 0-14Z\"/><circle cx=\"69\" cy=\"28\" r=\"4\" fill=\"currentColor\" class=\"ink\"/><circle cx=\"70.6\" cy=\"26.4\" r=\"1.4\" class=\"paper-fill\"/><path class=\"shade\" d=\"M44 66c9 9 24 12 37 8\"/><path d=\"M4 96c9-5 17 3 26-1s17 3 26-1 17 3 26-1 15 2 24-1\"/>",
    "colour": "#f5c01c",
    "accent": "#f07818",
    "filled": true,
    "done": true
  },
  {
    "name": "semicolon",
    "art": "<circle cx=\"50\" cy=\"34\" r=\"7\" fill=\"currentColor\"/><path d=\"M50 60c9 0 11 8 7 16-3 6-9 10-16 13\"/>",
    "colour": "#4a6fe0",
    "done": true
  },
  {
    "name": "ship it",
    "art": "<path d=\"M4 6H196L170 44L196 82H4L30 44Z\"/><text class=\"ink nocut\" x=\"100\" y=\"60\" text-anchor=\"middle\" font-family=\"Anton, Impact, Haettenschweiler, sans-serif\" font-size=\"40\">SHIP IT</text>",
    "colour": "#e07ab0",
    "box": "-14 -14 228 116",
    "ratio": 1.9655,
    "filled": true,
    "solid": true,
    "flat": true,
    "done": true
  },
  {
    "name": "terminal",
    "art": "<rect class=\"solid\" x=\"6\" y=\"6\" width=\"88\" height=\"88\" rx=\"27\"/><path class=\"paper-fill nocut\" d=\"M20 44c0-11 8-20 17-20s17 9 17 20v19l-6 4-5-4-6 4-5-4-6 4-6-4V44Z\"/><path class=\"nocut thin\" d=\"M28 35l5.5 5-5.5 5\"/><path class=\"nocut thin\" d=\"M39 40h9\"/>",
    "colour": "#2451c9",
    "filled": true,
    "done": true
  },
  {
    "name": "typescript",
    "art": "<rect class=\"solid\" x=\"8\" y=\"8\" width=\"84\" height=\"84\" rx=\"18\"/><text class=\"paper-fill nocut\" x=\"88\" y=\"84\" text-anchor=\"end\" font-family=\"Helvetica, Arial, ui-sans-serif\" font-weight=\"700\" font-size=\"56\">TS</text>",
    "colour": "#3178c6",
    "done": true
  },
  {
    "name": "wq",
    "art": "<rect class=\"solid noline\" x=\"6\" y=\"26\" width=\"88\" height=\"48\" rx=\"13\"/><text class=\"paper-fill nocut\" x=\"50\" y=\"63\" text-anchor=\"middle\" font-family=\"ui-monospace, Menlo, monospace\" font-weight=\"700\" font-size=\"34\">:wq</text>",
    "colour": "#35a341",
    "done": true
  },
  {
    "name": "anime eye",
    "art": "<path d=\"M12 54c14-20 62-20 76 0-14 22-62 22-76 0Z\"/><circle cx=\"50\" cy=\"54\" r=\"16\"/><circle cx=\"44\" cy=\"47\" r=\"5\" fill=\"currentColor\"/><path d=\"M64 40c1.4 5 3.6 7.2 8.6 8.6-5 1.4-7.2 3.6-8.6 8.6-1.4-5-3.6-7.2-8.6-8.6 5-1.4 7.2-3.6 8.6-8.6\"/><path d=\"M16 36c10-8 26-12 40-10\"/>",
    "colour": "#d94ac2"
  },
  {
    "name": "bolt",
    "art": "<path d=\"M56 10 26 56h20l-6 34 30-46H50l6-34Z\"/>",
    "colour": "#f0a11c"
  },
  {
    "name": "bug",
    "art": "<ellipse cx=\"50\" cy=\"54\" rx=\"22\" ry=\"26\"/><path d=\"M50 28v52M28 46h44M30 32l10 8M70 32l-10 8M28 74l12-8M72 74l-12-8\"/><path d=\"M42 24c0-6 4-10 8-10s8 4 8 10\"/>",
    "colour": "#e8453f"
  },
  {
    "name": "cassette",
    "art": "<rect x=\"10\" y=\"26\" width=\"80\" height=\"48\" rx=\"7\"/><circle cx=\"34\" cy=\"50\" r=\"9\"/><circle cx=\"66\" cy=\"50\" r=\"9\"/><path d=\"M43 50h14M26 68h48\"/>",
    "colour": "#2b9fd8",
    "filled": true
  },
  {
    "name": "cat",
    "art": "<path d=\"M26 44 22 22l18 10a34 34 0 0 1 20 0l18-10-4 22\"/><path d=\"M22 52c0 18 13 30 28 30s28-12 28-30\"/><circle cx=\"38\" cy=\"52\" r=\"3\" fill=\"currentColor\"/><circle cx=\"62\" cy=\"52\" r=\"3\" fill=\"currentColor\"/><path d=\"M50 60l-4 4h8l-4-4Z\"/><path d=\"M30 62H14M30 68l-14 4M70 62h16M70 68l14 4\"/>",
    "colour": "#3d8ee0",
    "filled": true
  },
  {
    "name": "esc key",
    "art": "<rect x=\"16\" y=\"24\" width=\"68\" height=\"52\" rx=\"10\"/><rect x=\"24\" y=\"31\" width=\"52\" height=\"34\" rx=\"6\"/><text x=\"50\" y=\"56\" text-anchor=\"middle\" font-size=\"17\" font-family=\"ui-monospace, monospace\" stroke-width=\"1.4\">esc</text>",
    "colour": "#6faa2c"
  },
  {
    "name": "git",
    "art": "<circle cx=\"18\" cy=\"16\" r=\"11\"/><circle cx=\"18\" cy=\"88\" r=\"11\"/><circle cx=\"88\" cy=\"16\" r=\"11\"/><path d=\"M18 27v50\"/><path d=\"M18 60C18 46 36 44 56 44 78 44 88 42 88 27\"/>",
    "colour": "#8b5cf0"
  },
  {
    "name": "headphones",
    "art": "<path d=\"M22 62V50a28 28 0 0 1 56 0v12\"/><rect x=\"10\" y=\"58\" width=\"18\" height=\"26\" rx=\"8\"/><rect x=\"72\" y=\"58\" width=\"18\" height=\"26\" rx=\"8\"/>",
    "colour": "#1fae6b"
  },
  {
    "name": "night owl",
    "art": "<path d=\"M70 22a30 30 0 1 0 18 38A26 26 0 0 1 70 22Z\"/><path d=\"M16 22h16L16 40h16\"/><path d=\"M14 52h11L14 66h11\"/><path d=\"M12 76h8l-8 10h8\"/>",
    "colour": "#6b5ce0",
    "filled": true
  },
  {
    "name": "plant",
    "art": "<path d=\"M36 84h28l-4-22H40l-4 22Z\"/><path d=\"M50 62V34\"/><path d=\"M50 44c-12 0-20-8-20-18 12 0 20 8 20 18Z\"/><path d=\"M50 50c12 0 22-8 22-20-14 0-22 8-22 20Z\"/>",
    "colour": "#4f9e2e",
    "filled": true
  },
  {
    "name": "rocket",
    "art": "<path d=\"M50 12c12 12 18 28 18 44l-8 12H40l-8-12c0-16 6-32 18-44Z\"/><circle cx=\"50\" cy=\"42\" r=\"7\"/><path d=\"M32 52 18 66l12 2M68 52l14 14-12 2\"/><path d=\"M42 76c3 8 5 12 8 16 3-4 5-8 8-16\"/>",
    "colour": "#a24bd6"
  },
  {
    "name": "vercel",
    "art": "<path class=\"solid noline\" d=\"M50 12 94 86H6Z\"/>",
    "colour": "#24262b"
  }
];
