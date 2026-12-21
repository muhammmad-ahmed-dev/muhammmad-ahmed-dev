// Text, rects and a looping timeline for things that switch on and off, such as typing.
import { esc, n1 } from './svg.mjs';

export const SX = 24, SY = 24, SW = 515;

export const txt = (x, y, s, fill = '#d6d6dd', size = 10.4, extra = '') =>
  `<text xml:space="preserve" x="${n1(x)}" y="${n1(y)}" font-size="${size}" style="fill:${fill}" ${extra}>${esc(s)}</text>`;
export const box = (x, y, w, h, fill, extra = '') =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}" ${extra}/>`;

// a looping timeline; times are seconds into the loop
export function stage(loop) {
  const css = [];
  let n = 0;
  const pct = (s) => +((Math.min(s, loop) / loop) * 100).toFixed(2);
  const rule = (frames, timing) => {
    const id = `w${n++}`;
    css.push(`.${id}{animation:${id} ${loop}s ${timing} infinite}@keyframes ${id}{${frames}}`);
    return id;
  };
  // visible only between two moments. Scenes that end early are dropped for reduced motion,
  // so what is left is the last scene.
  const during = (from, to, inner) => {
    const end = to >= loop;
    const id = rule(
      `0%{opacity:${from <= 0 ? 1 : 0}}${from > 0 ? `${pct(from)}%{opacity:1}` : ''}${end ? '100%{opacity:1}' : `${pct(to)}%,100%{opacity:0}`}`,
      'steps(1)',
    );
    return `<g class="${id}${end ? '' : ' gone'}">${inner}</g>`;
  };
  // three characters a step keeps the number of animations down
  const typed = (x, y, s, from, to = loop, { speed = 0.04, fill = '#fff', size = 10.4 } = {}) =>
    (s.match(/.{1,3}/g) || [])
      .map((c, i) => during(from + i * 3 * speed, to, txt(x + i * 3 * size * 0.6, y, c, fill, size)))
      .join('');
  // a rect growing from the left
  const grow = (x, y, w, h, fill, from, to) => {
    const id = rule(`0%,${pct(from)}%{transform:scaleX(0)}${pct(to)}%,100%{transform:none}`, 'linear');
    return box(x, y, w, h, fill, `class="${id}" style="transform-origin:${n1(x)}px 0"`);
  };
  return { css, during, typed, grow, rule, pct, loop };
}
