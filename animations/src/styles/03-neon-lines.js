/* ===== СТИЛЬ: неоновые линии =====
   Чёрный фон, без заливок, три цвета: розовый, бирюзовый, фиолетовый.
   Свечение: тот же контур, размытый feGaussianBlur, под чёткой линией. Лёгкое мерцание. */
const BG = '#06020f';
const NEON = { pink: '#ff2bd6', cyan: '#19f3ff', purple: '#a35bff' };
const MAP = { sun: 'pink', cloud: 'purple', hill1: 'purple', hill2: 'cyan', rail: 'purple', post: 'purple', road: 'cyan', dash: 'pink',
  seat: 'purple', body: 'pink', glass: 'cyan', trim: 'purple', light: 'cyan', tail: 'pink', bumper: 'purple', arch: 'purple', tire: 'cyan',
  rim: 'purple', spoke: 'pink', hub: 'cyan', star: 'cyan', eye: 'pink', pupil: 'pink', mouth: 'pink', scarf: 'pink', wrap: 'pink' };
const SOLID = new Set(['pupil', 'mouth', 'hub', 'tail', 'light']);
const r0 = rng(7), STARS = Array.from({ length: 46 }, () => [r0() * 900, r0() * 430, 0.8 + r0() * 1.4, 1 + Math.floor(r0() * 3), r0()]);

const STYLE = {
  fps: 30,
  init(svg) {
    svg.innerHTML = `<defs><filter id="blur" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1020" height="1020">
      <feGaussianBlur stdDeviation="7"/></filter></defs>
      <rect x="-10" y="-10" width="920" height="920" fill="${BG}"/><g id="st"></g><g id="glow" filter="url(#blur)"></g><g id="m"></g>`;
  },
  draw(sh, t, i, N) {
    const s_ = sh.s;
    let glow = '', crisp = '';
    for (const s of sh) {
      const c = MAP[s.k]; if (!c) continue; const col = NEON[c];
      if (s.t === 'line') {
        glow += geom(s, `stroke="${col}" stroke-width="9"`);
        crisp += geom(s, `stroke="${col}" stroke-width="3"`);
      } else {
        glow += geom(s, `fill="none" stroke="${col}" stroke-width="9" stroke-linejoin="round"`);
        crisp += geom(s, `fill="${SOLID.has(s.k) ? col : BG}" stroke="${col}" stroke-width="3" stroke-linejoin="round"`);
      }
    }
    // фоновые звёзды мерцают независимо (целое число колебаний за цикл)
    let st = '';
    for (const [x, y, r, f, ph] of STARS) st += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="#cfd8ff" opacity="${n1(0.35 + 0.35 * Math.sin(TAU * (f * s_ + ph)))}"/>`;
    document.getElementById('st').innerHTML = st;
    const fl = 0.9 + 0.1 * Math.sin(TAU * 24 * s_) * Math.sin(TAU * 5 * s_ + 1);   // мерцание яркости
    const g = document.getElementById('glow'); g.setAttribute('opacity', n1(fl * 100) / 100);
    g.innerHTML = glow;
    document.getElementById('m').innerHTML = crisp;
  }
};
