/* ===== СТИЛЬ: аппликация из цветной бумаги =====
   Приглушённые цвета, у каждого слоя мягкая тень (feDropShadow), зерно бумаги поверх,
   края чуть неровные, движение 12 кадров/с, как в покадровой съёмке. */
const PAL = { sun: '#f2c36b', cloud: '#f6f1e7', hill1: '#a9c4a1', hill2: '#7fa688', grass: '#6b9375', rail: '#b99269', post: '#a98059',
  road: '#5d6470', edge: '#e8e1d0', dash: '#efe6c8', seat: '#93383a', star: '#e8993a', scarf: '#7f6fb0', wrap: '#6e5fa3', eye: '#f7f2e6',
  pupil: '#3a3340', mouth: '#7a3a2a', body: '#c9524a', glass: '#cfe3e8', trim: '#e9d9a8', tail: '#d98b4c', light: '#f3e6a8', bumper: '#d3cdc1',
  arch: '#4a4a56', tire: '#3b3b46', rim: '#ddd7ca', spoke: '#8a8578', hub: '#e7c565', sky: '#bcd9df' };
const UP = new Set(['hill1', 'hill2', 'ground', 'road']);   // эти слои отбрасывают тень вверх, остальные вниз

/* фигура -> многоугольник с неровными краями (как вырезанный ножницами) */
function cut(s, idx, i) {
  let P;
  if (s.t === 'rect') {
    const r = Math.min(s.r || 0, s.w / 2, s.h / 2), x0 = s.x, y0 = s.y, x1 = s.x + s.w, y1 = s.y + s.h;
    if (r < 2) P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    else {
      P = []; const arc = (cx, cy, a0) => { for (let q = 0; q <= 3; q++) { const a = a0 + q * Math.PI / 6; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
      arc(x1 - r, y0 + r, -Math.PI / 2); arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, Math.PI / 2); arc(x0 + r, y0 + r, Math.PI);
    }
  } else if (s.t === 'circ' || s.t === 'ell') {
    const rx = s.rx || s.r, ry = s.ry || s.r, n = 22; P = [];
    for (let q = 0; q < n; q++) { const a = TAU * q / n; P.push([s.cx + rx * Math.cos(a), s.cy + ry * Math.sin(a)]); }
  } else if (s.t === 'line') {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * s.w / 2, ny = dx / l * s.w / 2;
    P = [[s.x1 + nx, s.y1 + ny], [s.x2 + nx, s.y2 + ny], [s.x2 - nx, s.y2 - ny], [s.x1 - nx, s.y1 - ny]];
  } else P = s.pts;
  return P.map((p, j) => {
    const key = s.prof && j < s.prof.length ? mod(s.prof[j][2], 60) : j + idx * 37 + 5000;   // у холмов ключ — номер вершины: края не «плывут»
    const a = (hash(key * 1.7) - .5) * 2.4, b = (hash(key * 2.9 + 3) - .5) * 2.4;
    const c = (hash(key * 5.1 + i * 13.7) - .5) * 1.0, d = (hash(key * 7.3 + i * 9.1) - .5) * 1.0;   // лёгкое «кипение» от кадра к кадру
    return [p[0] + a + c, p[1] + b + d];
  });
}

const STYLE = {
  fps: 12,
  init(svg) {
    const grain = noiseTile(256, 5, 190, 255, 255);
    const fl = (id, dx, dy, sd, op) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="980" height="980">
      <feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${sd}" flood-color="#2c2418" flood-opacity="${op}"/></filter>`;
    svg.innerHTML = `<defs>${fl('dsD', 3, 6, 3.5, .38)}${fl('dsU', 0, -6, 4, .32)}
      <pattern id="grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${grain}" width="256" height="256"/></pattern>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#3a2a14" stop-opacity="0"/><stop offset="1" stop-color="#3a2a14" stop-opacity=".28"/></radialGradient></defs>
      <rect x="-10" y="-10" width="920" height="920" fill="${PAL.sky}"/><g id="m"></g>
      <rect width="900" height="900" fill="url(#grain)" opacity=".5" style="mix-blend-mode:multiply"/>
      <rect width="900" height="900" fill="url(#vig)"/>`;
  },
  draw(sh, t, i) {
    let out = '', cur = null, buf = '';
    const flush = () => { if (cur !== null && buf) out += `<g${cur === 'sky' || cur === 'shadow' ? '' : ` filter="url(#${UP.has(cur) ? 'dsU' : 'dsD'})"`}>${buf}</g>`; buf = ''; };
    sh.forEach((s, idx) => {
      if (s.g !== cur) { flush(); cur = s.g; }
      if (s.k === 'sky' || s.k === 'shadow') return;               // небо — фоновый лист, тени даёт сам слой
      const col = PAL[s.k] || '#999';
      const P = cut(s, idx, i);
      buf += `<polygon points="${ptsStr(P)}" fill="${col}" stroke="rgba(255,255,255,.3)" stroke-width="1.2" stroke-linejoin="round"/>`;
    });
    flush();
    document.getElementById('m').innerHTML = out;
  }
};
