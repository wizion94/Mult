/* Растеризация фигур по клеткам (нужна пиксель-арту и ASCII) */
function bbox(s) {
  switch (s.t) {
    case 'rect': return [s.x, s.y, s.x + s.w, s.y + s.h];
    case 'circ': return [s.cx - s.r, s.cy - s.r, s.cx + s.r, s.cy + s.r];
    case 'ell': return [s.cx - s.rx, s.cy - s.ry, s.cx + s.rx, s.cy + s.ry];
    case 'line': { const h = s.w / 2; return [Math.min(s.x1, s.x2) - h, Math.min(s.y1, s.y2) - h, Math.max(s.x1, s.x2) + h, Math.max(s.y1, s.y2) + h]; }
    default: { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of s.pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a, b, c, d]; }
  }
}
function inPoly(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i], b = p[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
function inside(s, x, y, minW) {
  switch (s.t) {
    case 'rect': return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
    case 'circ': return (x - s.cx) ** 2 + (y - s.cy) ** 2 <= s.r * s.r;
    case 'ell': return ((x - s.cx) / s.rx) ** 2 + ((y - s.cy) / s.ry) ** 2 <= 1;
    case 'line': {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l2 = dx * dx + dy * dy;
      let u = l2 ? ((x - s.x1) * dx + (y - s.y1) * dy) / l2 : 0; u = Math.max(0, Math.min(1, u));
      const px = s.x1 + u * dx - x, py = s.y1 + u * dy - y;
      return Math.hypot(px, py) <= Math.max(s.w / 2, minW || 0);
    }
    default: return inPoly(s.pts, x, y);
  }
}
