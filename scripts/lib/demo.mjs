// Frame for the "running" project cards: a looping screen on the left, facts on the right.
import { doc, label, esc, wrap, pixelTitle, trace, n1, T } from './svg.mjs';

export const SX = 26, SY = 52, SW = 515, SH = 296;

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

const common = `text{font-variant-ligatures:none}@media (prefers-reduced-motion:reduce){.gone{display:none}}`;

export function demoCard({ s, st, screen, bg = '#000', phase = 0, repo }) {
  const H = 374;
  const body = [
    label(26, 32, s.repo, s.cmd),
    `<text x="812" y="32" text-anchor="end" class="mute">${esc(s.right)}${repo?.stars ? ` · ${repo.stars} star${repo.stars > 1 ? 's' : ''}` : ''}</text>`,
    box(SX, SY, SW, SH, bg, 'rx="6"'),
    `<g clip-path="url(#crt)">${screen}${box(SX, SY - 70, SW, 70, 'url(#roll)', 'class="roll"')}</g>`,
    `<rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="6" fill="none" stroke="#2c2c34"/>`,
  ];
  const RX = SX + SW + 22;
  const title = pixelTitle(s.title, RX, SY + 2, Math.min(6.6, 249 / (s.title.length * 6 - 1)));
  body.push(title.el);
  let y = SY + 66;
  for (const l of wrap(s.desc, 34, 4)) {
    body.push(`<text x="${RX}" y="${y}" class="dim">${esc(l)}</text>`);
    y += 18;
  }
  y += 4;
  s.facts.forEach(([num, what], i) => {
    const fx = RX + (i % 2) * 132, fy = y + Math.floor(i / 2) * 48;
    body.push(
      `<line x1="${fx}" y1="${fy}" x2="${fx + 116}" y2="${fy}" stroke="${T.line}"/>`,
      `<line x1="${fx}" y1="${fy}" x2="${fx + 116}" y2="${fy}" stroke="${T.red}" stroke-dasharray="24 116" class="run" style="animation-delay:${i * 0.45}s"/>`,
      `<text x="${fx}" y="${fy + 24}" font-size="18" class="b">${esc(num)}</text>`,
      `<text x="${fx}" y="${fy + 39}" font-size="10.5" class="mute">${esc(what)}</text>`,
    );
  });
  y += 114;
  for (const l of s.notes) {
    body.push(`<text x="${RX}" y="${y}" font-size="11.5" class="dim">${esc(l)}</text>`);
    y += 17;
  }
  const tr = trace(840, H, -phase * 1.7, 10);
  body.push(tr.el);
  const css = [
    common, ...st.css,
    `.roll{animation:roll 6s linear infinite}@keyframes roll{to{transform:translateY(${SH + 90}px)}}`,
    `.run{animation:run 3.6s linear infinite}@keyframes run{from{stroke-dashoffset:24}to{stroke-dashoffset:-116}}`,
    title.css, tr.css,
  ].join('\n');
  const defs =
    `<clipPath id="crt"><rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="6"/></clipPath>` +
    `<linearGradient id="roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>`;
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css, defs, body: body.join('\n') });
}

// half-width version: the screen sits on top, 372x190 at (20,52)
export function miniCard({ s, st, screen, bg = '#000', repo, phase = 0 }) {
  const H = 330;
  const tr = trace(412, H, -phase * 1.7);
  const body = [
    label(20, 32, s.repo),
    `<text x="392" y="32" text-anchor="end" class="mute">${repo?.stars ? `${repo.stars} stars` : s.right}</text>`,
    box(20, 52, 372, 190, bg, 'rx="6"'),
    `<g clip-path="url(#crt)">${screen}</g>`,
    `<rect x="20" y="52" width="372" height="190" rx="6" fill="none" stroke="#2c2c34"/>`,
    ...wrap(s.desc, 51, 2).map((l, i) => `<text x="20" y="${266 + i * 17}" class="dim">${esc(l)}</text>`),
    `<text x="20" y="310" font-size="10.5" class="mute">${esc(s.tags)}</text>`,
    tr.el,
  ];
  return doc({
    w: 412, h: H, title: `${s.repo}: ${s.desc}`,
    css: [common, ...st.css, tr.css].join('\n'),
    defs: `<clipPath id="crt"><rect x="20" y="52" width="372" height="190" rx="6"/></clipPath>`,
    body: body.join('\n'),
  });
}
