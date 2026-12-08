'use strict';
/* ===== ОБЩАЯ СЦЕНА (одинаковая во всех стилях) =====
   Сцена описана как список фигур. Каждая фигура: {k: роль, g: слой, t: тип, ...геометрия}.
   Стиль решает, чем и как нарисовать каждую роль (функция draw в конце файла).
   Цикл: T секунд, все движения кратны периоду, поэтому шва нет. */
const W = 900, H = 900, T = 8, TAU = Math.PI * 2;
const mod = (a, b) => ((a % b) + b) % b;
const n1 = v => Math.round(v * 10) / 10;
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
function hex2rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
function toHex(c) { return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function shade(h, f) { return toHex(hex2rgb(h).map(v => f >= 0 ? v + (255 - v) * f : v * (1 + f))); }
function mix(a, b, u) { const x = hex2rgb(a), y = hex2rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * u)); }
function ptsStr(p, ox = 0, oy = 0) { return p.map(q => n1(q[0] + ox) + ',' + n1(q[1] + oy)).join(' '); }

/* Рисует одну фигуру сцены. a — строка атрибутов стиля (fill, stroke, ...). */
function geom(s, a, ox = 0, oy = 0) {
  switch (s.t) {
    case 'rect': return `<rect x="${n1(s.x + ox)}" y="${n1(s.y + oy)}" width="${n1(s.w)}" height="${n1(s.h)}"${s.r ? ` rx="${n1(s.r)}"` : ''} ${a}/>`;
    case 'circ': return `<circle cx="${n1(s.cx + ox)}" cy="${n1(s.cy + oy)}" r="${n1(s.r)}" ${a}/>`;
    case 'ell': return `<ellipse cx="${n1(s.cx + ox)}" cy="${n1(s.cy + oy)}" rx="${n1(s.rx)}" ry="${n1(s.ry)}" ${a}/>`;
    case 'poly': return `<polygon points="${ptsStr(s.pts, ox, oy)}" ${a}/>`;
    case 'line': return `<line x1="${n1(s.x1 + ox)}" y1="${n1(s.y1 + oy)}" x2="${n1(s.x2 + ox)}" y2="${n1(s.y2 + oy)}" stroke-linecap="round" ${a}/>`;
  }
  return '';
}

/* Шумовая текстура (для зерна бумаги, плёнки) как data-URL */
function noiseTile(size, seed, lo, hi, alpha) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), d = x.createImageData(size, size), r = rng(seed);
  for (let i = 0; i < size * size; i++) {
    const v = lo + r() * (hi - lo);
    d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = alpha;
  }
  x.putImageData(d, 0, 0); return c.toDataURL();
}

/* Профили холмов: период 900 px, поэтому сдвиг на целое число периодов даёт бесшовный цикл */
const f1 = x => 470 + 38 * Math.sin(TAU * x / 900 + 0.6) + 16 * Math.sin(TAU * 2 * x / 900 + 2.1);
const f2 = x => 560 + 30 * Math.sin(TAU * x / 900 + 3.3) + 14 * Math.sin(TAU * 3 * x / 900 + 0.4);
/* Вершины лежат на мировой сетке (шаг 15), k — номер вершины; k mod 60 даёт период холма */
function hill(k, f, shift) {
  const prof = [];
  for (let j = Math.floor(shift / 15) - 6; j <= Math.floor((shift + W) / 15) + 6; j++) prof.push([j * 15 - shift, f(j * 15), j]);
  const pts = prof.map(p => [p[0], p[1]]);
  pts.push([prof[prof.length - 1][0], H + 40], [prof[0][0], H + 40]);
  return { k, g: k, t: 'poly', pts, prof };
}

function scene(t, o) {
  o = o || {};
  const turns = o.turns || 15, s = t / T, out = [];
  const add = e => (out.push(e), e);

  // небо и солнце
  add({ k: 'sky', g: 'sky', t: 'rect', x: -30, y: -30, w: 960, h: 960 });
  add({ k: 'sun', g: 'sun', t: 'circ', cx: 735, cy: 150, r: 62 });

  // облака: 150 px/с, диапазон 1200 px = ровно один оборот за цикл
  [[100, 130, 1], [500, 225, 0.8], [900, 95, 1.1]].forEach(([x0, y0, sc], i) => {
    const cx = mod(x0 - 150 * t + 150, 1200) - 150, cy = y0 + 4 * Math.sin(TAU * (2 * s + i / 3));
    [[0, 0, 30], [-38, 10, 22], [40, 8, 25], [12, -20, 26]].forEach(([dx, dy, r]) =>
      add({ k: 'cloud', g: 'cloud', t: 'circ', cx: cx + dx * sc, cy: cy + dy * sc, r: r * sc }));
    add({ k: 'cloud', g: 'cloud', t: 'rect', x: cx - 62 * sc, y: cy + 2 * sc, w: 124 * sc, h: 30 * sc, r: 15 * sc });
  });

  // два слоя холмов (225 и 337.5 px/с: два и три периода за цикл)
  add(hill('hill1', f1, 225 * t));
  add(hill('hill2', f2, 337.5 * t));

  // трава, забор, дорога (450 px/с)
  add({ k: 'grass', g: 'ground', t: 'rect', x: -30, y: 612, w: 960, h: 330 });
  add({ k: 'rail', g: 'ground', t: 'rect', x: -30, y: 604, w: 960, h: 9 });
  add({ k: 'rail', g: 'ground', t: 'rect', x: -30, y: 630, w: 960, h: 9 });
  for (let i = -1; i <= 4; i++)
    add({ k: 'post', g: 'ground', t: 'rect', x: i * 225 - mod(450 * t, 225) + 60, y: 588, w: 14, h: 68, r: 3 });
  add({ k: 'road', g: 'road', t: 'rect', x: -30, y: 660, w: 960, h: 160 });
  add({ k: 'edge', g: 'road', t: 'rect', x: -30, y: 668, w: 960, h: 5 });
  add({ k: 'edge', g: 'road', t: 'rect', x: -30, y: 807, w: 960, h: 5 });
  for (let i = -1; i <= 10; i++)
    add({ k: 'dash', g: 'road', t: 'rect', x: i * 90 - mod(450 * t, 90), y: 736, w: 50, h: 9, r: 2 });
  add({ k: 'shadow', g: 'shadow', t: 'ell', cx: 450, cy: 788, rx: 232, ry: 14 });

  // машина с подпрыгиванием 2 Гц (рисуем в «малых» координатах, в конце увеличиваем в CAR_K раз от точки касания дороги)
  const carStart = out.length;
  const dy =-2.5 * (1 + Math.sin(TAU * 16 * s + 0.7)), Y = y => y + dy;
  const cx = 430, cy = Y(646), wob = 0.07 * Math.sin(TAU * 16 * s + 2.0);
  const R = (x, y) => rot(x, y, cx, cy, wob);

  add({ k: 'seat', g: 'car', t: 'poly', pts: [[324, Y(680)], [332, Y(618)], [394, Y(612)], [400, Y(680)]] });

  // звёздочка-водитель
  const sp = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 23 : 46; sp.push(R(cx + rr * Math.cos(a), cy + rr * Math.sin(a))); }
  add({ k: 'star', g: 'star', t: 'poly', pts: sp });

  // шарф: лента, летящая назад; фаза бегущей волны кратна циклу
  const ax = R(cx - 16, cy - 20), top = [], bot = [], ph = TAU * 24 * s;
  for (let j = 0; j <= 11; j++) {
    const x = ax[0] - j * 12, yc = ax[1] - 0.6 * j + (2 + 1.6 * j) * Math.sin(ph - 0.6 * j), th = 15 - 0.35 * j;
    top.push([x, yc - th / 2]); bot.push([x, yc + th / 2]);
  }
  add({ k: 'scarf', g: 'star', t: 'poly', pts: top.concat(bot.slice().reverse()), strip: [top, bot] });
  const wr = R(cx, cy - 20);
  add({ k: 'wrap', g: 'star', t: 'ell', cx: wr[0], cy: wr[1], rx: 22, ry: 8 });

  const e1 = R(cx - 10, cy - 1), e2 = R(cx + 11, cy - 1);
  add({ k: 'eye', g: 'star', t: 'circ', cx: e1[0], cy: e1[1], r: 9.5 });
  add({ k: 'eye', g: 'star', t: 'circ', cx: e2[0], cy: e2[1], r: 9.5 });
  const p1 = R(cx - 7, cy), p2 = R(cx + 14, cy);
  add({ k: 'pupil', g: 'star', t: 'circ', cx: p1[0], cy: p1[1], r: 4.8 });
  add({ k: 'pupil', g: 'star', t: 'circ', cx: p2[0], cy: p2[1], r: 4.8 });
  const mt = [], mb = [], my = cy + 14;
  for (let i = 0; i <= 8; i++) mt.push(R(cx - 9 + 18 * i / 8, my));
  for (let i = 7; i >= 1; i--) mb.push(R(cx - 9 + 18 * i / 8, my + 7 * Math.sin(Math.PI * i / 8)));
  add({ k: 'mouth', g: 'star', t: 'poly', pts: mt.concat(mb) });

  // кузов (закрывает ноги звезды: она сидит внутри)
  add({ k: 'body', g: 'car', t: 'rect', x: 300, y: Y(675), w: 300, h: 70, r: 22 });
  add({ k: 'body', g: 'car', t: 'rect', x: 300, y: Y(662), w: 112, h: 40, r: 16 });
  add({ k: 'body', g: 'car', t: 'rect', x: 470, y: Y(660), w: 130, h: 44, r: 18 });
  add({ k: 'glass', g: 'car', t: 'poly', pts: [[470, Y(662)], [484, Y(626)], [498, Y(626)], [488, Y(662)]] });
  add({ k: 'trim', g: 'car', t: 'rect', x: 310, y: Y(706), w: 280, h: 6, r: 3 });
  add({ k: 'tail', g: 'car', t: 'rect', x: 298, y: Y(684), w: 8, h: 18, r: 3 });
  add({ k: 'light', g: 'car', t: 'circ', cx: 596, cy: Y(692), r: 8 });
  add({ k: 'bumper', g: 'car', t: 'rect', x: 290, y: Y(722), w: 22, h: 14, r: 6 });
  add({ k: 'bumper', g: 'car', t: 'rect', x: 590, y: Y(722), w: 22, h: 14, r: 6 });

  // колёса
  const ang = TAU * turns * s;
  [360, 540].forEach(wx => {
    const wy = Y(745), arch = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; arch.push([wx + 44 * Math.cos(a), wy + 44 * Math.sin(a)]); }
    add({ k: 'arch', g: 'car', t: 'poly', pts: arch });
    add({ k: 'tire', g: 'wheel', t: 'circ', cx: wx, cy: wy, r: 36 });
    add({ k: 'rim', g: 'wheel', t: 'circ', cx: wx, cy: wy, r: 26 });
    for (let q = 0; q < 4; q++) {
      const a = ang + q * Math.PI / 2;
      add({ k: 'spoke', g: 'wheel', t: 'line', x1: wx, y1: wy, x2: wx + 21 * Math.cos(a), y2: wy + 21 * Math.sin(a), w: 5 });
    }
    add({ k: 'hub', g: 'wheel', t: 'circ', cx: wx, cy: wy, r: 8 });
  });

  for (let q = carStart; q < out.length; q++) scaleShape(out[q]);
  out.dy = dy; out.s = s;
  return out;
}

const CAR_K = 1.3, CAR_X = 450, CAR_Y = 781;
const cx_ = x => CAR_X + (x - CAR_X) * CAR_K, cy_ = y => CAR_Y + (y - CAR_Y) * CAR_K;
function scaleShape(s) {
  for (const f of ['x', 'x1', 'x2', 'cx']) if (f in s) s[f] = cx_(s[f]);
  for (const f of ['y', 'y1', 'y2', 'cy']) if (f in s) s[f] = cy_(s[f]);
  for (const f of ['w', 'h', 'r', 'rx', 'ry']) if (f in s) s[f] *= CAR_K;
  if (s.pts) s.pts = s.pts.map(p => [cx_(p[0]), cy_(p[1])]);
  if (s.strip) s.strip = s.strip.map(a => a.map(p => [cx_(p[0]), cy_(p[1])]));
}

function start(st) {
  const svg = document.getElementById('stage');
  const fps = st.fps || 30, N = Math.round(T * fps), turns = Math.round(fps * T / 20);   // 30 к/с: 12 оборотов, 12 к/с: 5, 10 к/с: 4 (4 спицы: цикл бесшовный)
  st.init(svg);
  let last = -1;
  const frame = i => st.draw(scene(i / fps, { turns }), i / fps, i, N);
  window.renderAt = sec => frame(((Math.round(sec * fps) % N) + N) % N);
  // для проверки бесшовности: время может выходить за цикл, номер кадра берётся по модулю
  window.renderRaw = sec => st.draw(scene(sec, { turns }), sec, ((Math.round(sec * fps) % N) + N) % N, N);
  window.__N = N; window.__fps = fps;
  const tick = now => {
    const i = Math.floor(now / 1000 * fps) % N;
    if (i !== last) { last = i; frame(i); }
    requestAnimationFrame(tick);
  };
  frame(0); requestAnimationFrame(tick);
}
