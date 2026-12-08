/* ===== СТИЛЬ: пиксель-арт =====
   Сетка 8 px, без сглаживания, палитра 12 цветов, движение 10 кадров/с. */
const C = 8, NC = Math.ceil(W / C);
const COL = { sky: '#5cc8ff', white: '#ffffff', yellow: '#ffe14a', hillF: '#6fcf8a', hillN: '#3f9a5c', grass: '#2d7a45',
  road: '#4a4f5c', red: '#e03a3a', dred: '#9c1f2d', orange: '#ff9b2f', dark: '#1d1f2b', brown: '#8a5a3a' };
const MAP = { sky: 'sky', sun: 'yellow', cloud: 'white', hill1: 'hillF', hill2: 'hillN', grass: 'grass', rail: 'brown', post: 'brown',
  road: 'road', edge: 'white', dash: 'white', seat: 'dred', star: 'orange', scarf: 'yellow', wrap: 'yellow', eye: 'white', pupil: 'dark',
  mouth: 'dred', body: 'red', glass: 'sky', trim: 'yellow', tail: 'orange', light: 'yellow', bumper: 'white', arch: 'dark', tire: 'dark',
  rim: 'white', spoke: 'dark', hub: 'yellow' };

const STYLE = {
  fps: 10,
  init(svg) { svg.innerHTML = '<g id="m" shape-rendering="crispEdges"></g>'; },
  /* функция отрисовки стиля: каждая фигура превращается в клетки 8x8 */
  draw(sh) {
    let h = '';
    const R = (x, y, w, hh, f) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${f}"/>`;
    for (const s of sh) {
      const c = MAP[s.k]; if (!c) continue; const f = COL[c];
      if (s.t === 'rect') {
        let x0 = Math.round(s.x / C), x1 = Math.round((s.x + s.w) / C), y0 = Math.round(s.y / C), y1 = Math.round((s.y + s.h) / C);
        if (x1 <= x0) x1 = x0 + 1; if (y1 <= y0) y1 = y0 + 1;
        x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(NC, x1); y1 = Math.min(NC, y1);
        if (x1 > x0 && y1 > y0) h += R(x0 * C, y0 * C, (x1 - x0) * C, (y1 - y0) * C, f);
        continue;
      }
      const b = bbox(s);
      const i0 = Math.max(0, Math.floor(b[0] / C)), i1 = Math.min(NC - 1, Math.floor(b[2] / C));
      const j0 = Math.max(0, Math.floor(b[1] / C)), j1 = Math.min(NC - 1, Math.floor(b[3] / C));
      for (let j = j0; j <= j1; j++) {
        const y = j * C + C / 2; let st = -1;
        for (let i = i0; i <= i1 + 1; i++) {
          const on = i <= i1 && inside(s, i * C + C / 2, y, C * 0.55);
          if (on && st < 0) st = i;
          else if (!on && st >= 0) { h += R(st * C, j * C, (i - st) * C, C, f); st = -1; }
        }
      }
    }
    document.getElementById('m').innerHTML = h;
  }
};
