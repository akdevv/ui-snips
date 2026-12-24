// ---- spring physics ----
// A damped spring (stiffness k, damping c, mass m) sampled into a CSS linear() curve, so CSS transitions,
// keyframes and element.animate() all move like real springs: fast start, natural settle, overshoot only when underdamped.
function spring(k, c, m = 1) {
  const w0 = Math.sqrt(k / m),
    z = c / (2 * Math.sqrt(k * m)),
    wd = w0 * Math.sqrt(Math.max(0, 1 - z * z));
  const x = (t) =>
    z < 1
      ? 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t))
      : 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  let end = 0;
  for (let t = 0; t < 4; t += 1 / 120) if (Math.abs(1 - x(t)) > 0.0015) end = t;
  end = Math.max(end, 0.12);
  const pts = Array.from({ length: 48 }, (_, i) => +x((end * i) / 47).toFixed(4));
  pts[47] = 1;
  return { easing: `linear(${pts.join(', ')})`, duration: Math.round(end * 1000) };
}
const SPRINGS = { snappy: spring(420, 32), soft: spring(170, 24), bouncy: spring(260, 18), roll: spring(90, 15) };
for (const [n, v] of Object.entries(SPRINGS)) {
  document.documentElement.style.setProperty(`--${n}`, v.easing);
  document.documentElement.style.setProperty(`--${n}-d`, v.duration + 'ms');
}
// theme: ?mode=light, default dark
document.documentElement.dataset.mode = new URLSearchParams(location.search).get('mode') || 'dark';
const nav = document.getElementById('nav'),
  thumb = nav.querySelector('.thumb'),
  main = document.getElementById('screen');
// one render function per screen: SCREENS.name = () => html
const SCREENS = {};
// test states from the URL: ?fence=0 = away from the gym, ?moments=all = every Today banner
const PARAMS = new URLSearchParams(location.search),
  AT_GYM = PARAMS.get('fence') !== '0';
// the clock is always 12-hour here; a real app would follow the phone
const formatTime = (t, short) => {
  let [h, m] = t.split(':').map(Number);
  const ap = h < 12 ? 'am' : 'pm';
  h = h % 12 || 12;
  return short && !m ? `${h} ${ap}` : `${h}:${String(m).padStart(2, '0')} ${ap}`;
};
document.querySelector('.sb span').textContent = formatTime('18:42').replace(/ [ap]m$/, '');
