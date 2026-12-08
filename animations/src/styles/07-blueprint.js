/* ===== СТИЛЬ: синий чертёж =====
   Синий фон с тонкой сеткой, только белые тонкие линии без заливок (заливка цветом фона лишь прячет
   невидимые линии), фон пунктиром, размерные линии со стрелками и подписи моноширинным шрифтом. */
const BG = '#0c3c8f', FG = '#eaf2ff';
const DASHED = new Set(['sun', 'cloud', 'hill1', 'hill2', 'rail', 'post']);
const SKIP = new Set(['sky', 'grass', 'shadow', 'edge']);
const FONT = `font-family="'DejaVu Sans Mono','Courier New',monospace" font-size="15" fill="${FG}"`;

const STYLE = {
  fps: 30,
  init(svg) {
    svg.innerHTML = `<defs>
      <marker id="ar" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0L10,4L0,8Z" fill="${FG}"/></marker>
      <pattern id="g1" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".10"/></pattern>
      <pattern id="g2" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#fff" stroke-opacity=".22"/></pattern></defs>
      <rect x="-10" y="-10" width="920" height="920" fill="${BG}"/><g id="m"></g>
      <rect width="900" height="900" fill="url(#g1)"/><rect width="900" height="900" fill="url(#g2)"/><g id="an"></g>
      <rect x="14" y="14" width="872" height="872" fill="none" stroke="${FG}" stroke-width="2"/>`;
  },
  draw(sh) {
    let h = '';
    for (const s of sh) {
      if (SKIP.has(s.k)) continue;
      if (s.t === 'line') { h += geom(s, `stroke="${FG}" stroke-width="1.5"`); continue; }
      const d = DASHED.has(s.k);
      h += geom(s, `fill="${BG}" stroke="${FG}" stroke-width="${d ? 1.2 : 1.7}" stroke-linejoin="round"${d ? ' stroke-dasharray="9 6"' : ''}`);
    }
    document.getElementById('m').innerHTML = h;

    // --- размеры, осевые линии, выноски: привязаны к машине (подпрыгивают вместе с ней) ---
    const dy = sh.dy;
    const P = (x, y) => [cx_(x), cy_(y + dy)];                 // точка машины в исходных координатах -> на экране
    const top = sh.find(s => s.k === 'star').pts[0];
    const sc = sh.find(s => s.k === 'scarf').strip, tip = [(sc[0][11][0] + sc[1][11][0]) / 2, (sc[0][11][1] + sc[1][11][1]) / 2];
    const L = (a, b, extra = '') => `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="${FG}" stroke-width="1.2" ${extra}/>`;
    const DIM = 'marker-start="url(#ar)" marker-end="url(#ar)"', AX = 'stroke-dasharray="16 4 3 4" stroke-opacity=".8"';
    const TX = (p, str, anc = 'start', fs = 15) => `<text x="${n1(p[0])}" y="${n1(p[1])}" text-anchor="${anc}" ${FONT.replace('font-size="15"', `font-size="${fs}"`)}>${str}</text>`;
    let a = '';
    // осевые линии колёс (штрих-пунктир)
    a += L(P(262, 745), P(638, 745), AX);
    [360, 540].forEach(x => a += L(P(x, 693), P(x, 797), AX));
    // длина
    const x0 = cx_(290), x1 = cx_(612);
    a += L([x0, 790], [x0, 864]) + L([x1, 790], [x1, 864]) + L([x0, 854], [x1, 854], DIM) + TX([(x0 + x1) / 2, 845], 'L = 4200', 'middle');
    // высота
    const yt = cy_(626 + dy), hx = 700;
    a += L([cx_(498), yt], [hx + 8, yt]) + L([x1 + 6, 781], [hx + 8, 781]) + L([hx, yt], [hx, 781], DIM) + TX([hx + 10, (yt + 781) / 2 + 5], 'H = 1250');
    // выноски
    const wp = P(360 - 25.5, 745 + 25.5);
    a += L(wp, [215, 818]) + L([215, 818], [110, 818]) + TX([110, 810], 'КОЛЕСО Ø720');
    a += L(top, [top[0] + 60, 520]) + L([top[0] + 60, 520], [top[0] + 250, 520]) + TX([top[0] + 66, 512], 'ВОДИТЕЛЬ-ЗВЕЗДА Ø92');
    a += L(tip, [tip[0] - 40, 470]) + L([tip[0] - 40, 470], [tip[0] - 150, 470]) + TX([tip[0] - 150, 462], 'ШАРФ L=132');
    const bp = P(560, 716);
    a += L(bp, [770, 650]) + L([770, 650], [860, 650]) + TX([772, 642], 'КУЗОВ');
    // штамп и заголовок
    a += `<rect x="676" y="826" width="204" height="48" fill="${BG}" stroke="${FG}" stroke-width="1.6"/>` + L([676, 850], [880, 850]);
    a += TX([684, 843], 'КАБРИОЛЕТ — ВИД СБОКУ', 'start', 13) + TX([684, 868], 'МАСШТАБ 1:20  ЛИСТ 1/1', 'start', 13);
    a += TX([30, 48], 'СБОРОЧНЫЙ ЧЕРТЁЖ № 7') + TX([30, 70], 'МАСШТАБ 1:20');
    document.getElementById('an').innerHTML = a;
  }
};
