/* ===== СТИЛЬ: плоский вектор — бегущий человек =====
   Та же дорога, холмы и облака, но вместо машины бегун. Человек собран из скруглённых отрезков и кругов
   (плоские заливки, без обводок). Цикл бега: 12 полных шагов (по две ноги) за 8 секунд, 30 кадров/с.
   Опорная нога всегда стоит на дороге: высота таза считается из положения обеих ног. */
const PAL = { sky: '#8fd3ff', sun: '#ffd54a', cloud: '#ffffff', hill1: '#7ad3a0', hill2: '#46b883', grass: '#38a374', road: '#4b5568',
  edge: '#f3efe2', dash: '#fff4c9', rail: '#e0a86c', post: '#cf9158' };
const CAR_LAYERS = new Set(['car', 'star', 'wheel', 'shadow']);   // машину из общей сцены не рисуем
const SKIN = '#f4b98f', SKIN2 = '#d99a73', SHIRT = '#ff6b4a', SHIRT2 = '#e5553a', SHORTS = '#2d3a8c', SHORTS2 = '#232e70',
  SHOE = '#ffffff', SHOE2 = '#cfd6e4', SOLE = '#ef4455', HAIR = '#3b2a20', BAND = '#ffd54a';
const GROUND = 792, CYCLES = 12;

const ln = (a, b, w, c) => `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const circ = (c, r, f) => `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="${r}" fill="${f}"/>`;
const ell = (x, y, rx, ry, f, rotd) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${rx}" ry="${ry}" fill="${f}"${rotd ? ` transform="rotate(${n1(rotd)} ${n1(x)} ${n1(y)})"` : ''}/>`;
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

/* нога по фазе pp: угол бедра качается назад-вперёд, колено сгибается только в фазе маха */
function leg(pp) {
  const L1 = 64, L2 = 62, th = 0.2 + 0.65 * Math.sin(pp), u = mod(pp - 4.9, TAU);
  const k = 0.1 + (u < 4.2 ? 1.65 * Math.sin(Math.PI * u / 4.2) : 0), sh = th - k;
  const kx = L1 * Math.sin(th), ky = L1 * Math.cos(th);
  return { kx, ky, ax: kx + L2 * Math.sin(sh), ay: ky + L2 * Math.cos(sh), sh };
}

function runner(s, t) {
  const p = TAU * CYCLES * s, A = leg(p), B = leg(p + Math.PI);
  const hip = [450, GROUND - 16 - Math.max(A.ay, B.ay)];                 // стопа с большей длиной ноги стоит на земле
  const lean = 0.28 + 0.03 * Math.sin(2 * p), TOR = 84, U = 44, F = 42;
  const sho = [hip[0] + TOR * Math.sin(lean), hip[1] - TOR * Math.cos(lean)];
  const head = [sho[0] + 36 * Math.sin(lean + 0.12), sho[1] - 36 * Math.cos(lean + 0.12)];
  const arm = ua => { const el = [sho[0] + U * Math.sin(ua), sho[1] + U * Math.cos(ua)], fa = ua + 1.3;
    return { el, wr: [el[0] + F * Math.sin(fa), el[1] + F * Math.cos(fa)] }; };
  const pts = Lg => ({ k: [hip[0] + Lg.kx, hip[1] + Lg.ky], a: [hip[0] + Lg.ax, hip[1] + Lg.ay] });
  const shoe = (a, f, sh) => ell(a[0] + 9, a[1] + 6, 21, 9.5, f, sh * 18) + ell(a[0] + 9, a[1] + 13, 21, 3.6, SOLE, sh * 18);
  const legDraw = (Lg, skin, shorts, shoeC) => { const q = pts(Lg);
    return ln(hip, q.k, 27, skin) + ln(q.k, q.a, 21, skin) + ln(hip, lerp(hip, q.k, 0.5), 31, shorts) + shoe(q.a, shoeC, Lg.sh); };

  let h = '';
  // дальние конечности (темнее)
  const a2 = arm(0.15 + 0.95 * Math.sin(p));
  h += ln(sho, a2.el, 15, SHIRT2) + ln(a2.el, a2.wr, 13, SKIN2) + circ(a2.wr, 8.5, SKIN2);
  h += legDraw(B, SKIN2, SHORTS2, SHOE2);
  // корпус и таз
  h += ln(hip, sho, 50, SHIRT) + ell(hip[0], hip[1] + 4, 24, 19, SHORTS);
  // ближняя нога
  h += legDraw(A, SKIN, SHORTS, SHOE);
  // шея, голова, волосы
  h += ln(sho, head, 17, SKIN);
  const tail = [head[0] - 24, head[1] - 6], sw = 7 * Math.sin(2 * p + 1);
  h += ln(tail, [tail[0] - 30, tail[1] + 12 + sw], 10, HAIR) + ell(head[0] - 6, head[1] - 7, 26, 23, HAIR);
  h += circ([head[0] + 3, head[1] + 1], 24, SKIN) + ln([head[0] - 20, head[1] - 9], [head[0] + 24, head[1] - 13], 8, BAND);
  h += circ([head[0] + 15, head[1] - 1], 3.6, '#2b2340') + ln([head[0] + 11, head[1] + 12], [head[0] + 19, head[1] + 10], 3, '#c4553a');
  // ближняя рука
  const a1 = arm(0.15 - 0.95 * Math.sin(p));
  h += ln(sho, a1.el, 17, SHIRT) + ln(a1.el, a1.wr, 14, SKIN) + circ(a1.wr, 9, SKIN);
  return h;
}

const STYLE = {
  fps: 30,
  init(svg) { svg.innerHTML = '<g id="m"></g>'; },
  draw(sh, t) {
    let h = '';
    for (const s of sh) {
      if (CAR_LAYERS.has(s.g)) continue;
      h += geom(s, `fill="${PAL[s.k]}"`);
    }
    h += `<ellipse cx="440" cy="796" rx="86" ry="9" fill="#1b2230" opacity=".2"/>`;
    for (let i = 0; i < 3; i++)                                            // линии скорости: 600 px/с, шаг 400 -> 12 шагов за цикл
      h += `<rect x="${n1(i * 400 + 40 - mod(600 * t, 400))}" y="${[560, 604, 700][i]}" width="${[120, 80, 150][i]}" height="7" rx="3.5" fill="#fff" opacity=".55"/>`;
    h += runner(sh.s, t);
    document.getElementById('m').innerHTML = h;
  }
};
