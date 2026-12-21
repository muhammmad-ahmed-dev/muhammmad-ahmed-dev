// Drawing in depth with plain 2D transforms, so it also works inside <img>.
// U runs along a sheet, V comes towards the viewer, z goes up. Everything that turns is
// moved from one 2D matrix to another; nothing here needs CSS perspective.
import { readFileSync } from 'node:fs';
import { doc, esc, wrap, n1, T } from './svg.mjs';

export const U = [0.9, -0.22], V = [0.52, 0.36];
export const INK = { top: '#1b1b20', front: '#131317', side: '#0e0e11', line: '#34343c' };
export const PALE = { top: '#ecebe8', front: '#a9a8a4', side: '#83827e', line: '#ecebe8' };
export const HOT = { top: '#ff5a64', front: '#ff3b47', side: '#b3202b', line: '#ff8a91' };

// how far a step of (x, y, z) moves on the card
export const shift = (x, y = 0, z = 0) => [n1(U[0] * x + V[0] * y), n1(U[1] * x + V[1] * y - z)];
export const move = (x, y = 0, z = 0) => `translate(${shift(x, y, z).map((v) => `${v}px`).join(',')})`;

export function space(ox, oy) {
  const P = (x, y, z = 0) => [n1(ox + U[0] * x + V[0] * y), n1(oy + U[1] * x + V[1] * y - z)];
  const d = (...pts) => `M${pts.map((p) => P(...p).join(' ')).join('L')}Z`;
  const face = (path, fill, extra = '') => `<path d="${path}" fill="${fill}" ${extra}/>`;
  // coordinate systems for flat content: lying down, or standing up facing the viewer
  const floor = (x, y, z = 0) => `matrix(${U.join(' ')} ${V.join(' ')} ${P(x, y, z).join(' ')})`;
  const wall = (x, y, z = 0) => `matrix(${U.join(' ')} 0 1 ${P(x, y, z).join(' ')})`;
  const side = (x, y, z = 0) => `matrix(${V.join(' ')} 0 1 ${P(x, y, z).join(' ')})`;
  // a box standing on z. We look from the front left, so its top, front and left side show;
  // paint boxes from right to left and from back to front
  const box = (x, y, z, w, dp, h, c = INK, extra = '') => {
    const t = z + h, line = c.line ? `stroke="${c.line}" stroke-width=".8" stroke-linejoin="round"` : '';
    return `<g ${line} ${extra}>` +
      face(d([x, y, t], [x + w, y, t], [x + w, y + dp, t], [x, y + dp, t]), c.top) +
      face(d([x, y + dp, t], [x + w, y + dp, t], [x + w, y + dp, z], [x, y + dp, z]), c.front) +
      face(d([x, y, t], [x, y + dp, t], [x, y + dp, z], [x, y, z]), c.side) + '</g>';
  };
  // a box that grows out of the ground: the full box pushed down, seen through its own outline
  const rise = (id, x, y, z, w, dp, h, c, cls) => {
    const [ax, ay] = P(x, y, z), [bx, by] = P(x, y + dp, z), [cx, cy] = P(x + w, y + dp, z);
    return `<clipPath id="${id}"><path d="M${ax - 1} ${ay}L${bx} ${by}L${cx + 1} ${cy}V${n1(cy - h - 200)}H${ax - 1}Z"/></clipPath><g clip-path="url(#${id})"><g class="${cls}">${box(x, y, z, w, dp, h, c)}</g></g>`;
  };
  return { P, d, face, floor, wall, side, box, rise };
}

// played once, when the card first comes into view
export const enter = (delay, inner, how = 'drop') => `<g class="${how}" style="animation-delay:${delay.toFixed(2)}s">${inner}</g>`;
const ENTER = `.drop,.push{animation:drop .9s cubic-bezier(.16,1,.3,1) backwards}.push{animation-name:push}@keyframes drop{from{opacity:0;transform:translateY(-90px)}}@keyframes push{from{opacity:0;transform:translate(70px,-17px)}}`;

// a looping timeline: key([[seconds, css], ...]) returns a class name
export function clock(loop) {
  const css = [];
  let n = 0;
  const pct = (s) => +((Math.max(0, Math.min(s, loop)) / loop) * 100).toFixed(2);
  const key = (frames, timing = 'linear', prefix = 'k') => {
    const id = `${prefix}${n++}`;
    css.push(`.${id}{animation:${id} ${loop}s ${timing} infinite}@keyframes ${id}{${frames.map(([s, c]) => `${pct(s)}%{${c}}`).join('')}}`);
    return id;
  };
  const EASE = 'animation-timing-function:cubic-bezier(.5,0,.1,1)';
  // comes in from `from` (a transform), stays, leaves. Reduced motion shows it unless gone=true.
  const show = (a, b, inner, { from = 'translateY(10px)', dur = 0.45, out = 0.3, gone = false } = {}) => {
    const f = [];
    if (a > 0) f.push([0, `opacity:0;transform:${from}`], [a, `opacity:0;transform:${from};${EASE}`], [a + dur, 'opacity:1;transform:none']);
    else f.push([0, 'opacity:1;transform:none']);
    if (b < loop) f.push([b, 'opacity:1;transform:none'], [b + out, 'opacity:0;transform:none'], [loop, 'opacity:0;transform:none']);
    else f.push([loop, 'opacity:1;transform:none']);
    return `<g class="${key(f)}${gone ? ' gone' : ''}">${inner}</g>`;
  };
  return { css, key, show, pct, loop, EASE };
}

// an image from scripts/data, ready for href
export const shot = (file) => `data:image/webp;base64,${readFileSync(new URL(`../data/${file}`, import.meta.url)).toString('base64')}`;

// a thin screen standing in the scene, its top left corner at x, y
export const screen = (x, y, w, h, file) => `<g transform="matrix(${U.join(' ')} 0 1 ${x} ${y})" stroke="#55555f" stroke-width=".8" stroke-linejoin="round"><path d="M0 0H${w}l-6-5H-6z" fill="#3a3a42"/><path d="M0 0l-6-5V${h - 5}L0 ${h}z" fill="#1d1d22"/><rect width="${w}" height="${h}" fill="#0c0c0f"/><image href="${shot(file)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/><rect width="${w}" height="${h}" fill="none"/></g>`;

// n panels taking turns in front. pose(r) is where a panel stands when r others are before it,
// pose(-1) where it falls to; the next `wait` ones stay in sight behind it, darker by shade(r).
export function deck({ k, n, step, slide, wait, pose, shade, panel, dim }) {
  const vis = (r) => (r < 0 || r > wait ? 0 : 1), out = [];
  for (let j = 0; j < n + wait; j++) {
    const f = [], g = [];
    for (let i = Math.max(0, j - wait - 1); i <= Math.min(n, j + 1); i++) {
      const r = j - i, t = i * step, at = `transform:${pose(r)};opacity:${vis(r)}`;
      f.push([t, at]);
      g.push([t, `opacity:${shade(r)}`]);
      if (i === n) continue;
      f.push([t + step - slide, `${at};${r === 0 ? 'animation-timing-function:cubic-bezier(.6,0,.9,.5)' : k.EASE}`]);
      g.push([t + step - slide, `opacity:${shade(r)}`]);
      if (r === 0) f.push([t + step - slide + 0.45, `transform:${pose(-1)};opacity:0`]);
    }
    if (f[0][0] > 0) f.unshift([0, `transform:${pose(wait + 1)};opacity:0`]);
    if (g[0][0] > 0) g.unshift([0, g[0][1]]);
    for (const q of [f, g]) if (q[q.length - 1][0] < k.loop) q.push([k.loop, q[q.length - 1][1]]);
    const r = Math.min(j, wait);
    out.unshift(`<g class="${k.key(f)}${j > wait ? ' gone' : ''}" transform="${pose(r)}">${panel(j % n)}${dim(k.key(g), shade(r))}</g>`);
  }
  return out.join('');
}

export const still = `${ENTER}@media (prefers-reduced-motion:reduce){.gone{display:none}}`;

// a project card: name and sentence top left, the object, small print bottom right
export function scene({ s, h, css, defs = '', art, w = 840, dw = 300, foot = s.right, notes = s.notes, facts = s.facts, fx = 816, tx = 28, extra = '' }) {
  const out = [art, `<text x="${tx - 1}" y="56" font-size="34" class="x" letter-spacing="-.7">${esc(s.title)}</text>`];
  wrap(s.desc, dw, 15, 5).forEach((l, i) => out.push(`<text x="${tx}" y="${84 + i * 21}" font-size="15" class="dim">${esc(l)}</text>`));
  const small = [...notes.map((l) => [l, 'dim']), ...(foot ? [[foot, 'mute']] : [])];
  small.forEach(([l, c], i) => out.push(`<text x="${fx}" y="${h - 26 - (small.length - 1 - i) * 18}" text-anchor="end" font-size="13" class="${c}">${esc(l)}</text>`));
  if (facts) {
    const base = h - 26 - small.length * 18 - 22;
    facts.forEach(([a, b], i) => {
      const x = fx - (1 - (i % 2)) * 104, y = base - (1 - Math.floor(i / 2)) * 46;
      out.push(`<text x="${x}" y="${y - 14}" text-anchor="end" font-size="21" class="b">${esc(a)}</text><text x="${x}" y="${y + 1}" text-anchor="end" font-size="12.5" class="mute">${esc(b)}</text>`);
    });
  }
  return doc({ w, h, title: `${s.title}: ${s.desc}`, css: [still, ...css].join('\n'), defs, body: out.join('\n') + extra });
}
