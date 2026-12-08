/* ===== СТИЛЬ: пластилиновая анимация =====
   Мягкие объёмные формы с бликами и тенями через SVG feSpecularLighting и feDropShadow,
   скруглённые края, тёплые цвета, движение 12 кадров/с, как в покадровой съёмке. */
const CL = { sky: '#a8d5e8', sun: '#ffc43d', cloud: '#fff1dc', hill1: '#9cc864', hill2: '#6fa64e', grass: '#8ab652', rail: '#c98a52', post: '#b9783f',
  road: '#85736b', edge: '#f0e4cf', dash: '#ffeeb3', seat: '#a62f3a', star: '#ff9f2e', scarf: '#8d6be8', wrap: '#7a55d9', eye: '#fffaf0',
  pupil: '#2f2440', mouth: '#8a3a1c', body: '#e64a43', glass: '#bfe4f2', trim: '#ffe3a0', tail: '#ff8f45', light: '#fff0a8', bumper: '#e9e2d6',
  arch: '#3b3347', tire: '#2e2a38', rim: '#d9d2c4', spoke: '#8f8678', hub: '#ffcb55' };
const BIG = new Set(['hill1', 'hill2', 'ground', 'road']);   // большие слои: фильтр дешевле (без шума), «кипение» даёт дрожание всего слоя

/* толщина «обводки» того же цвета со скруглёнными стыками: делает края мягкими, как у вылепленной глины */
function puff(s) {
  if (s.t === 'rect') return Math.min(8, Math.min(s.w, s.h) / 3);
  if (s.t === 'circ') return Math.min(8, s.r / 3);
  if (s.t === 'ell') return 8;
  return 6;
}
/* глина: блур по альфе -> рельеф -> диффузный свет (объём) + зеркальный блик (влажный пластилин) + тень */
function clayFilter(id, noise) {
  return `<filter id="${id}" x="-8%" y="-12%" width="116%" height="124%" color-interpolation-filters="sRGB">
    ${noise ? `<feTurbulence id="ct" type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="1" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>`
            : '<feOffset in="SourceGraphic" dx="0" dy="0" result="d"/>'}
    <feGaussianBlur in="d" stdDeviation="5" result="b"/>
    <feDiffuseLighting in="b" surfaceScale="6" diffuseConstant="1.08" lighting-color="#ffffff" result="df"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting>
    <feComposite in="d" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="sh"/>
    <feSpecularLighting in="b" surfaceScale="7" specularConstant="0.85" specularExponent="20" lighting-color="#fff4dc" result="sp"><feDistantLight azimuth="225" elevation="52"/></feSpecularLighting>
    <feComposite in="sp" in2="d" operator="in" result="spIn"/>
    <feComposite in="sh" in2="spIn" operator="arithmetic" k1="0" k2="1" k3="0.8" k4="0" result="lit"/>
    <feDropShadow in="lit" dx="4" dy="7" stdDeviation="5" flood-color="#2a1608" flood-opacity=".38"/>
  </filter>`;
}

const STYLE = {
  fps: 12,
  init(svg) {
    const grain = noiseTile(256, 33, 170, 255, 255);
    svg.innerHTML = `<defs>${clayFilter('clay', true)}${clayFilter('clayB', false)}
      <pattern id="grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${grain}" width="256" height="256"/></pattern>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#3a1f0a" stop-opacity="0"/><stop offset="1" stop-color="#3a1f0a" stop-opacity=".3"/></radialGradient></defs>
      <rect x="-10" y="-10" width="920" height="920" fill="${CL.sky}"/><g id="m"></g>
      <rect width="900" height="900" fill="url(#grain)" opacity=".28" style="mix-blend-mode:multiply"/>
      <rect width="900" height="900" fill="url(#vig)"/>`;
  },
  draw(sh, t, i) {
    document.getElementById('ct').setAttribute('seed', i);                 // «кипение» глины от кадра к кадру
    let out = '', cur = null, buf = '', q = 0;
    const flush = () => {
      if (cur !== null && buf) {
        if (cur === 'shadow') out += buf;
        else if (BIG.has(cur)) out += `<g filter="url(#clayB)"><g transform="translate(${n1((hash(i * 3.7 + q) - .5) * 3)} ${n1((hash(i * 5.3 + q) - .5) * 3)})">${buf}</g></g>`;
        else out += `<g filter="url(#clay)">${buf}</g>`;
      }
      buf = ''; q++;
    };
    for (let s of sh) {
      if (s.g !== cur) { flush(); cur = s.g; }
      if (s.k === 'sky') continue;
      if (s.k === 'shadow') { buf += geom(s, 'fill="#2a1608" opacity=".26"'); continue; }
      const col = CL[s.k];
      // холмы и трава ниже дороги не видны: обрезаем, чтобы фильтр считал только видимую область
      if (s.prof) s = { ...s, pts: s.pts.map((p, z) => z >= s.pts.length - 2 ? [p[0], 700] : p) };
      if (s.k === 'grass') s = { ...s, h: 300 };
      if (s.t === 'line') { buf += geom(s, `stroke="${col}" stroke-width="${s.w + 1}"`); continue; }
      buf += geom(s, `fill="${col}" stroke="${col}" stroke-width="${n1(puff(s))}" stroke-linejoin="round"`);
    }
    flush();
    document.getElementById('m').innerHTML = out;
  }
};
