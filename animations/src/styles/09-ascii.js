/* ===== СТИЛЬ: ASCII-арт =====
   Чёрный фон, сцена из символов моноширинного шрифта на сетке; у каждого объекта свой символ и свой цвет,
   движение по клеткам (сетка 112 x 64). */
const COLS = 112, ROWS = 64, CW = W / COLS, CH = H / ROWS;
const MAPC = {
  sun: ['@', '#ffd84a'], cloud: ['%', '#e3edf8'], hill1: [':', '#2f8f5a'], hill2: ['#', '#3fb36f'], grass: [';', '#3f9d63'],
  rail: ['-', '#b07a48'], post: ['|', '#c68e58'], road: ['=', '#5d6575'], edge: ['_', '#e8e8e8'], dash: ['-', '#fff3b0'],
  seat: ['m', '#c23548'], star: ['*', '#ffa31f'], scarf: ['~', '#c3a8ff'], wrap: ['=', '#c3a8ff'], eye: ['O', '#ffffff'],
  pupil: ['@', '#7a5cff'], mouth: ['-', '#ffffff'], body: ['M', '#ff4b55'], glass: ['o', '#7fdcff'], trim: ['=', '#ffe08a'],
  tail: ['*', '#ff8a3c'], light: ['*', '#fff59a'], bumper: ['#', '#c8ced9'], arch: [':', '#6b7285'], tire: ['@', '#8a91a6'],
  rim: ['O', '#e6e9f2'], spoke: ['+', '#c7ccda'], hub: ['@', '#ffd04a'] };

const STYLE = {
  fps: 30,
  init(svg) {
    svg.innerHTML = `<rect x="-10" y="-10" width="920" height="920" fill="#000"/>
      <g id="m" style="white-space:pre" font-family="'DejaVu Sans Mono','Courier New',monospace" font-size="12.6" font-weight="bold"></g>`;
  },
  draw(sh) {
    const ch = new Array(COLS * ROWS), cl = new Array(COLS * ROWS);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {        // небо: редкие точки
      const q = r * COLS + c; ch[q] = hash(c * 13.1 + r * 7.7) < 0.1 ? '.' : ' '; cl[q] = '#4f86c6';
    }
    for (const s of sh) {
      const m = MAPC[s.k]; if (!m) continue;
      const b = bbox(s);
      const c0 = Math.max(0, Math.floor(b[0] / CW)), c1 = Math.min(COLS - 1, Math.floor(b[2] / CW));
      const r0 = Math.max(0, Math.floor(b[1] / CH)), r1 = Math.min(ROWS - 1, Math.floor(b[3] / CH));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++)
        if (inside(s, c * CW + CW / 2, r * CH + CH / 2, CW * 0.55)) { const q = r * COLS + c; ch[q] = m[0]; cl[q] = m[1]; }
    }
    // строки -> тексты одного цвета; textLength держит ровную сетку независимо от шрифта
    let h = '';
    for (let r = 0; r < ROWS; r++) {
      let c = 0;
      while (c < COLS) {
        if (ch[r * COLS + c] === ' ') { c++; continue; }
        const col = cl[r * COLS + c]; let e = c, txt = '';
        while (e < COLS && cl[r * COLS + e] === col) { txt += ch[r * COLS + e]; e++; }
        txt = txt.replace(/ +$/, '');
        h += `<text x="${n1(c * CW)}" y="${n1((r + 1) * CH - 3)}" fill="${col}" textLength="${n1(txt.length * CW)}" lengthAdjust="spacing">${txt.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
        c = e;
      }
    }
    document.getElementById('m').innerHTML = h;
  }
};
