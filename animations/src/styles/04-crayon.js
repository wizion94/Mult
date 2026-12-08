/* ===== СТИЛЬ: детский рисунок мелками =====
   Фон как бумага, обводки дрожат (feTurbulence + feDisplacementMap, новый seed каждые 4 кадра),
   заливка зернистая и чуть вылезает за контур, цвета как у восковых мелков. */
const INK = '#3a2f3c';
const PAL = { sky: '#9fd8f0', sun: '#ffcf3a', cloud: '#ffffff', hill1: '#8ccb7c', hill2: '#5aa863', grass: '#6cb36a', road: '#8f919e',
  edge: '#ffffff', dash: '#fff1a8', rail: '#c28a56', post: '#b57a4a', seat: '#b02a3a', star: '#ff9c1a', scarf: '#7b5ce0', wrap: '#6a49d6',
  eye: '#ffffff', pupil: '#2a2438', mouth: '#7a2b12', body: '#e8393d', glass: '#bfe5f6', trim: '#ffe28a', tail: '#ff8e3c', light: '#fff59a',
  bumper: '#cfd3dc', arch: '#3a3a4d', tire: '#2b2b38', rim: '#d5d8e0', spoke: '#5d6070', hub: '#ffd04a' };
const NOOUT = new Set(['sky', 'shadow', 'edge', 'dash', 'trim', 'pupil', 'mouth', 'grass']);

const STYLE = {
  fps: 30,
  init(svg) {
    const grain = noiseTile(256, 11, 205, 255, 255);
    svg.innerHTML = `<defs>
      <filter id="wob" filterUnits="userSpaceOnUse" x="-40" y="-40" width="980" height="980">
        <feTurbulence id="tb" type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="0" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <pattern id="grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${grain}" width="256" height="256"/></pattern>
      <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="2.2" height="6" fill="#fff" opacity=".16"/></pattern>
    </defs>
    <rect x="-10" y="-10" width="920" height="920" fill="#f7f0dc"/>
    <g id="m" filter="url(#wob)"></g>
    <rect width="900" height="900" fill="url(#hatch)"/>
    <rect width="900" height="900" fill="url(#grain)" opacity=".55" style="mix-blend-mode:multiply"/>`;
  },
  draw(sh, t, i) {
    document.getElementById('tb').setAttribute('seed', Math.floor(i / 4));   // новый seed каждые 4 кадра
    let h = '';
    for (const s of sh) {
      const col = PAL[s.k];
      if (s.k === 'shadow') { h += geom(s, 'fill="#3a2f3c" opacity=".18"'); continue; }
      if (s.t === 'line') { h += geom(s, `stroke="${col}" stroke-width="${s.w + 1}"`); continue; }
      h += geom(s, `fill="${col}"`, 3, 2);                                     // заливка сдвинута: вылезает за контур
      if (!NOOUT.has(s.k)) h += geom(s, `fill="none" stroke="${INK}" stroke-width="${s.k === 'eye' ? 3 : 4.5}" stroke-linejoin="round" stroke-linecap="round"`);
    }
    document.getElementById('m').innerHTML = h;
  }
};
