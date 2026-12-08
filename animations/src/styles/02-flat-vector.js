/* ===== СТИЛЬ: плоский вектор =====
   Чистые заливки без обводок и градиентов, мягкие сочные цвета, скруглённые формы, 30 кадров/с. */
const PAL = { sky: '#8fd3ff', sun: '#ffd54a', cloud: '#ffffff', hill1: '#7ad3a0', hill2: '#46b883', grass: '#38a374', road: '#4b5568',
  edge: '#f3efe2', dash: '#fff4c9', rail: '#e0a86c', post: '#cf9158', seat: '#b3263a', star: '#ffa62b', scarf: '#7b61ff', wrap: '#6a4fee',
  eye: '#ffffff', pupil: '#2b2340', mouth: '#8a3a14', body: '#ef4455', glass: '#c4ebff', trim: '#ffe8a6', tail: '#ff9b5e', light: '#fff3a3',
  bumper: '#e3e7ee', arch: '#2d3347', tire: '#2a2e3f', rim: '#cdd3df', spoke: '#8f98ab', hub: '#ffcd57' };

const STYLE = {
  fps: 30,
  init(svg) { svg.innerHTML = '<g id="m"></g>'; },
  draw(sh) {
    let h = '';
    for (const s of sh) {
      if (s.k === 'shadow') h += geom(s, 'fill="#1b2230" opacity=".2"');
      else if (s.t === 'line') h += geom(s, `stroke="${PAL[s.k]}" stroke-width="${s.w}"`);
      else h += geom(s, `fill="${PAL[s.k]}"`);
    }
    document.getElementById('m').innerHTML = h;
  }
};
