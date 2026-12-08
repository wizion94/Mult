/* ===== СТИЛЬ: мультфильм 1930-х (rubber hose) =====
   Чёрно-белая картинка, толстые чёрные контуры, круглые формы, глаза-«пирожки», всё слегка пружинит.
   Поверх: мерцание яркости, плёночное зерно, вертикальные царапины и виньетка. */
const GR = { sky: '#f4f4f4', sun: '#ffffff', cloud: '#ffffff', hill1: '#d8d8d8', hill2: '#b6b6b6', grass: '#8f8f8f', rail: '#ececec', post: '#e2e2e2',
  road: '#626262', edge: '#f2f2f2', dash: '#f2f2f2', seat: '#454545', star: '#ffffff', scarf: '#2e2e2e', wrap: '#2e2e2e', eye: '#ffffff',
  pupil: '#000', mouth: '#000', body: '#dedede', glass: '#ffffff', trim: '#222', tail: '#222', light: '#ffffff', bumper: '#ffffff',
  arch: '#111', tire: '#111', rim: '#ececec', spoke: '#111', hub: '#9a9a9a' };
const OW = { sky: 0, grass: 0, edge: 0, dash: 0, trim: 0, pupil: 0, mouth: 0, eye: 3.5, hub: 3, tail: 0, light: 3.5 };
const CARG = new Set(['star', 'car', 'wheel']);
const INK = '#000';

const STYLE = {
  fps: 30,
  init(svg) {
    const grain = noiseTile(200, 21, 0, 255, 46);
    svg.innerHTML = `<defs>
      <pattern id="fg" width="200" height="200" patternUnits="userSpaceOnUse"><image href="${grain}" width="200" height="200"/></pattern>
      <radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient></defs>
      <rect x="-10" y="-10" width="920" height="920" fill="#f4f4f4"/><g id="m"></g><g id="film"></g>`;
  },
  draw(sh, t, i) {
    const s_ = sh.s;
    // пружинка: сжатие/растяжение машины вокруг точки касания дороги
    const ph = TAU * 16 * s_ + 0.7, sy = 1 - 0.035 * Math.cos(ph), sx = 1 / sy;
    let h = '', inCar = false, cloudOpen = false;
    const body = (s) => {
      const col = GR[s.k], ow = OW[s.k] === undefined ? 7 : OW[s.k];
      if (s.k === 'shadow') return geom(s, 'fill="#000" opacity=".3"');
      if (s.t === 'line') return geom(s, `stroke="${INK}" stroke-width="${s.w + 1}"`);
      if (s.k === 'pupil') {                                           // глаз-«пирожок»: чёрный круг с белым вырезом
        const r = s.r * 1.35;
        return `<circle cx="${n1(s.cx)}" cy="${n1(s.cy)}" r="${n1(r)}" fill="#000"/><path d="M${n1(s.cx)},${n1(s.cy)}L${n1(s.cx + r)},${n1(s.cy)}A${n1(r)},${n1(r)} 0 0 0 ${n1(s.cx)},${n1(s.cy - r)}Z" fill="#fff" transform="rotate(-18 ${n1(s.cx)} ${n1(s.cy)})"/>`;
      }
      return geom(s, `fill="${col}"` + (ow ? ` stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round"` : ''));
    };
    for (let q = 0; q < sh.length; q++) {
      const s = sh[q];
      if (CARG.has(s.g) && !inCar) { h += `<g transform="translate(450 781) scale(${n1(sx * 1000) / 1000} ${n1(sy * 1000) / 1000}) translate(-450 -781)">`; inCar = true; }
      if (s.g === 'cloud') {                                           // облако: контур одной линией вокруг объединения кругов
        if (!cloudOpen) {
          const grp = []; for (let z = q; z < sh.length && sh[z].g === 'cloud'; z++) grp.push(sh[z]);
          h += grp.map(c => geom(c, `fill="${INK}" stroke="${INK}" stroke-width="14" stroke-linejoin="round"`)).join('')
             + grp.map(c => geom(c, 'fill="#fff"')).join('');
          cloudOpen = true;
        }
        continue;
      }
      h += body(s);
    }
    if (inCar) h += '</g>';
    const jx = (hash(i * 3.1) - .5) * 3, jy = (hash(i * 5.7 + 2) - .5) * 3;      // дрожание кадрового окна
    document.getElementById('m').setAttribute('transform', `translate(${n1(jx)} ${n1(jy)})`);
    document.getElementById('m').innerHTML = h;

    // плёнка: мерцание, зерно, царапины, пылинки, виньетка
    let f = '';
    f += `<rect width="900" height="900" fill="#000" opacity="${n1((0.02 + 0.09 * hash(i * 1.9)) * 100) / 100}"/>`;
    f += `<rect x="${-Math.floor(hash(i * 2.3) * 200)}" y="${-Math.floor(hash(i * 4.1) * 200)}" width="1200" height="1200" fill="url(#fg)"/>`;
    for (let k = 0; k < 4; k++) {
      const seed = Math.floor(i / (2 + k)) + k * 17, x = hash(seed * 1.3) * 900;
      if (hash(seed * 2.1) < 0.55) f += `<line x1="${n1(x)}" y1="0" x2="${n1(x + (hash(seed) - .5) * 6)}" y2="${n1(300 + hash(seed * 3.3) * 600)}" stroke="${k % 2 ? '#fff' : '#000'}" stroke-width="${n1(1 + hash(seed * 4.4) * 1.4)}" opacity=".38"/>`;
    }
    for (let k = 0; k < 6; k++) {
      const seed = i * 7 + k; if (hash(seed * 1.1) < 0.45) f += `<circle cx="${n1(hash(seed * 2.7) * 900)}" cy="${n1(hash(seed * 3.9) * 900)}" r="${n1(1 + hash(seed * 5.3) * 2.2)}" fill="#000" opacity=".5"/>`;
    }
    f += '<rect width="900" height="900" fill="url(#vig)"/>';
    document.getElementById('film').innerHTML = f;
  }
};
