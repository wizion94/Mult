/* ===== СТИЛЬ: лоу-поли =====
   Все объекты собраны из треугольников с плоской заливкой, у каждой грани свой оттенок одного цвета,
   без обводок, небо горизонтальными полосами. */
const PAL = { sun: '#ffd23f', cloud: '#f6fbff', hill1: '#58c27d', hill2: '#2f9e6b', grass: '#2a8a5e', rail: '#c98f5a', post: '#b9783f',
  road: '#5a6478', edge: '#e9e6da', dash: '#fff1b8', seat: '#a81f35', star: '#ffa21f', scarf: '#8b6bff', wrap: '#7656f0', eye: '#ffffff',
  pupil: '#2a2142', mouth: '#7a2d10', body: '#ee3d4d', glass: '#b9e8ff', trim: '#ffe08a', tail: '#ff8a3c', light: '#fff09a', bumper: '#dfe4ec',
  arch: '#2b3045', tire: '#262a3a', rim: '#cfd5e2', spoke: '#8590a8', hub: '#ffcc4d', shadow: '#10162a' };

/* цвет грани: общий свет сверху-слева + индивидуальный разброс на каждую грань */
function lit(col, tx, ty, cx, cy, id) {
  const ang = Math.atan2(ty - cy, tx - cx);
  return shade(col, Math.max(-0.4, Math.min(0.4, 0.11 * Math.cos(ang + 3 * Math.PI / 4) + (hash(id) - .5) * 0.14)));
}
function tri(a, b, c, f) {
  const p = ptsStr([a, b, c]);
  return `<polygon points="${p}" fill="${f}" stroke="${f}" stroke-width=".8" stroke-linejoin="round"/>`;
}
function triL(a, b, c, col, id, cx, cy) { return tri(a, b, c, lit(col, (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, cx, cy, id)); }
/* веер треугольников от центра по контуру */
function fan(P, cx, cy, col, key) { let o = ''; for (let j = 0; j < P.length; j++) o += triL([cx, cy], P[j], P[(j + 1) % P.length], col, key * 31 + j, cx, cy); return o; }

function lowpoly(s, idx) {
  const col = PAL[s.k] || '#999', key = idx + 1;
  switch (s.t) {
    case 'rect': {
      const P = [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.h], [s.x, s.y + s.h]];
      return fan(P, s.x + s.w / 2, s.y + s.h / 2, col, key);
    }
    case 'circ': case 'ell': {
      const rx = s.rx || s.r, ry = s.ry || s.r, n = Math.max(7, Math.min(14, Math.round(Math.max(rx, ry) / 5))), P = [];
      for (let q = 0; q < n; q++) { const a = TAU * q / n + 0.3, j = 0.93 + 0.07 * hash(key * 7 + q); P.push([s.cx + rx * j * Math.cos(a), s.cy + ry * j * Math.sin(a)]); }
      return fan(P, s.cx, s.cy, col, key);
    }
    case 'line': {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * s.w / 2, ny = dx / l * s.w / 2;
      const A = [s.x1 + nx, s.y1 + ny], B = [s.x2 + nx, s.y2 + ny], Cc = [s.x2 - nx, s.y2 - ny], D = [s.x1 - nx, s.y1 - ny];
      return triL(A, B, Cc, col, key, s.x1, s.y1) + triL(A, Cc, D, col, key + 1, s.x1, s.y1);
    }
  }
  if (s.strip) {                                            // шарф: лента из треугольников
    const [tp, bt] = s.strip; let o = '';
    for (let j = 0; j < tp.length - 1; j++) {
      o += tri(tp[j], tp[j + 1], bt[j], shade(col, (hash(j * 3.3 + 1) - .5) * 0.3 + 0.05));
      o += tri(tp[j + 1], bt[j + 1], bt[j], shade(col, (hash(j * 5.1 + 2) - .5) * 0.3 - 0.05));
    }
    return o;
  }
  if (s.prof) {                                             // холм: полосы из граней, вершины на сетке 60 px
    const Tp = s.prof.filter(p => mod(p[2], 4) === 0), n = Tp.length, hid = s.k === 'hill1' ? 0 : 97;
    const M = [], B = [];
    for (let i = 0; i < n - 1; i++) {
      const k = mod(Tp[i][2], 60);
      M.push([(Tp[i][0] + Tp[i + 1][0]) / 2, (Tp[i][1] + Tp[i + 1][1]) / 2 + 55 + 30 * hash(k * 3.1 + hid)]);
      B.push([(Tp[i][0] + Tp[i + 1][0]) / 2, H + 40]);
    }
    const c = (base, ty, id) => shade(base, Math.max(-0.4, Math.min(0.4, 0.09 - (ty - 480) * 0.0005 + (hash(id) - .5) * 0.2)));
    let o = '';
    const T3 = (a, b, d, id) => { o += tri(a, b, d, c(col, (a[1] + b[1] + d[1]) / 3, hid + id)); };
    for (let i = 0; i < n - 1; i++) {
      const k = mod(Tp[i][2], 60);
      T3(Tp[i], Tp[i + 1], M[i], k * 4 + 1);
      if (i < n - 2) { T3(Tp[i + 1], M[i + 1], M[i], k * 4 + 2); T3(M[i], M[i + 1], B[i], k * 4 + 3); T3(M[i + 1], B[i + 1], B[i], k * 4 + 4); }
    }
    return o;
  }
  if (s.k === 'mouth') { const n = (s.pts.length - 1) / 2; return tri(s.pts[0], s.pts[8], s.pts[12], col); }
  let cx = 0, cy = 0; for (const p of s.pts) { cx += p[0]; cy += p[1]; } cx /= s.pts.length; cy /= s.pts.length;
  return fan(s.pts, cx, cy, col, key);
}

const STYLE = {
  fps: 30,
  init(svg) { svg.innerHTML = '<g id="sky"></g><g id="m"></g>'; },
  draw(sh) {
    // небо — горизонтальные полосы от тёмного к светлому
    let sky = '';
    for (let j = 0; j < 14; j++) {
      const c = mix('#3f9be0', '#cdeffb', j / 13), y = j * 48, P = [[-30, y], [930, y], [930, y + 49], [-30, y + 49]];
      sky += tri(P[0], P[1], P[2], shade(c, 0.02)) + tri(P[0], P[2], P[3], shade(c, -0.02));
    }
    document.getElementById('sky').innerHTML = sky;
    let h = '';
    sh.forEach((s, idx) => {
      if (s.k === 'sky') return;
      if (s.k === 'shadow') { h += `<g opacity=".28">${lowpoly(s, idx)}</g>`; return; }
      h += lowpoly(s, idx);
    });
    document.getElementById('m').innerHTML = h;
  }
};
