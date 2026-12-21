// Frame for the "running" project cards: a looping screen on the left, facts on the right.
import { doc, esc, wrap, panel, n1, T } from './svg.mjs';

export const SX = 24, SY = 24, SW = 515, SH = 296;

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

const common = `@media (prefers-reduced-motion:reduce){.gone{display:none}}`;

export function demoCard({ s, st, screen, bg = '#000' }) {
  const H = SY + SH + 24;
  const RX = SX + SW + 24;
  const body = [
    `<g class="m">${box(SX, SY, SW, SH, bg, 'rx="6"')}<g clip-path="url(#crt)">${screen}</g></g>`,
    `<rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="6" fill="none" stroke="${T.line}"/>`,
    panel({ x: RX, y: SY, w: 840 - 24 - RX, h: SH, ...s, foot: s.right }),
  ];
  return doc({
    h: H, title: `${s.title}: ${s.desc}`,
    css: [common, ...st.css].join('\n'),
    defs: `<clipPath id="crt"><rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="6"/></clipPath>`,
    body: body.join('\n'),
  });
}

// half-width version: the screen sits on top, 372x190 at (20,52)
export function miniCard({ s, st, screen, bg = '#000' }) {
  const H = 322;
  const body = [
    `<g transform="translate(0 -32)"><g class="m">${box(20, 52, 372, 190, bg, 'rx="6"')}<g clip-path="url(#crt)">${screen}</g></g>`,
    `<rect x="20" y="52" width="372" height="190" rx="6" fill="none" stroke="${T.line}"/></g>`,
    `<text x="20" y="243" font-size="21" class="x" letter-spacing="-.3">${esc(s.title)}</text>`,
    ...wrap(s.desc, 372, 14, 2).map((l, i) => `<text x="20" y="${267 + i * 18}" class="dim">${esc(l)}</text>`),
    `<text x="20" y="306" font-size="12.5" class="mute">${esc(s.tags)}</text>`,
  ];
  return doc({
    w: 412, h: H, title: `${s.title}: ${s.desc}`,
    css: [common, ...st.css].join('\n'),
    defs: `<clipPath id="crt"><rect x="20" y="52" width="372" height="190" rx="6"/></clipPath>`,
    body: body.join('\n'),
  });
}
