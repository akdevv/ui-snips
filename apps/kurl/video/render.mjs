// node render.mjs            renders the film to ../kurl-demo.mp4
// node render.mjs stills 4   one picture every 1/4 s instead, for checking (out/<scene>/)
// Needs ffmpeg and playwright-core. Set PLAYWRIGHT to its folder and BROWSER to a Chromium browser if yours are elsewhere.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)),
  root = join(here, '..'),
  OUT = process.env.OUT || join(here, 'out');
const { chromium } = createRequire(join(process.env.PLAYWRIGHT || here, 'x.js'))('playwright-core');
const [mode, per = 4, only] = process.argv.slice(2),
  stills = mode === 'stills',
  FPS = 60;

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
const server = createServer((q, r) => {
  try {
    const p = normalize(new URL(q.url, 'http://x').pathname);
    r.setHeader('Content-Type', TYPES[extname(p)] || 'application/octet-stream');
    r.end(readFileSync(join(root, p)));
  } catch {
    r.writeHead(404).end();
  }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const url = `http://127.0.0.1:${server.address().port}/video/film.html`;

const browser = await chromium.launch({ executablePath: process.env.BROWSER || undefined, headless: true });
const open = async () => {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.log('page error:', e.message));
  await p.addInitScript({ path: join(here, 'clock.js') });
  await p.goto(url);
  return p;
};
const first = await open(),
  scenes = await first.evaluate(() => film.scenes);
await first.close();

const shoot = async (i) => {
  const [name, len] = scenes[i],
    dir = join(OUT, name),
    p = await open();
  mkdirSync(dir, { recursive: true });
  await p.evaluate((i) => film.load(i), i);
  await p.waitForLoadState('networkidle');
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('iframe')].map((f) => f.contentDocument.fonts.ready));
    film.start();
  });
  let n = 0;
  for (let f = 0; f < len * FPS; f++) {
    if (f) await p.evaluate(() => film.frame());
    if (!stills || f % Math.round(FPS / per) === 0)
      await p.screenshot({ path: join(dir, String(n++).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: stills ? 80 : 96 });
  }
  await p.close();
  console.log(name, n, 'frames');
};
await Promise.all(scenes.map((s, i) => (only && s[0] !== only ? null : shoot(i))));
await browser.close();
server.close();

if (!stills) {
  const parts = scenes.flatMap(([name, len]) => [
      '-framerate',
      String(FPS),
      '-t',
      String(len),
      '-i',
      join(OUT, name, '%04d.jpg'),
    ]),
    n = scenes.length;
  execFileSync('node', [join(here, 'sound.mjs'), join(OUT, 'sound.wav')], { stdio: 'inherit' });
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      ...parts,
      '-i',
      join(OUT, 'sound.wav'),
      '-filter_complex',
      `concat=n=${n}:v=1:a=0,scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p[v]`,
      '-map',
      '[v]',
      '-map',
      `${n}:a`,
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '16',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movflags',
      '+faststart',
      '-shortest',
      join(root, 'kurl-demo.mp4'),
    ],
    { stdio: 'inherit' },
  );
  console.log('done: kurl-demo.mp4');
}
