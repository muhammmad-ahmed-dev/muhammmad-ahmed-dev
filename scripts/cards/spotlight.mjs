// spotlight: the live project. Every section of its homepage is a panel in a carousel: the next
// ones wait at an angle on the right, the front one falls towards the viewer when its time is up.
import { readFileSync } from 'node:fs';
import { doc, esc, wrap, n1, T } from '../lib/svg.mjs';
import { clock, still } from '../lib/iso.mjs';

export function spotlight({ content }) {
  const s = content.spotlight, N = s.frames, WAIT = 5, STEP = 2.7, SLIDE = 0.85;
  const X = 28, Y = 122, PW = 500, BAR = 24, IH = n1((PW * 732) / 1280), HEAD = n1((PW * 65) / 1280), VH = n1(IH - HEAD), PH = BAR + IH;
  const k = clock(N * STEP);
  const b64 = (f) => readFileSync(new URL(`../data/${f}`, import.meta.url)).toString('base64');
  // where a panel is, by how many places it is from the front
  const pose = (r) => {
    if (r < 0) return `matrix(1.06,0,-.9,.02,${X + 260},${Y + PH + 14})`; // fallen flat, towards the viewer
    if (r === 0) return `matrix(1,0,0,1,${X},${Y})`;
    const q = 0.93 ** r, w = 0.36 * q;
    return `matrix(${w.toFixed(3)},${(-0.1 * q).toFixed(3)},0,${q.toFixed(3)},${n1(X + PW + 24 + (r - 1) * 46)},${n1(Y + 26 + (1 - q) * PH * 0.42)})`;
  };
  const vis = (r) => (r < 0 || r > WAIT ? 0 : 1), shade = (r) => (r <= 0 ? 0 : Math.min(0.72, 0.3 + r * 0.09));
  const panels = [];
  for (let j = 0; j < N + WAIT; j++) {
    const f = [], g = [];
    for (let i = Math.max(0, j - WAIT - 1); i <= Math.min(N, j + 1); i++) {
      const r = j - i, t = i * STEP;
      if (i > 0) f.push([t, `transform:${pose(r)};opacity:${vis(r)}`]); else f.push([0, `transform:${pose(r)};opacity:${vis(r)}`]);
      g.push([t, `opacity:${shade(r)}`]);
      if (i < N) { f.push([t + STEP - SLIDE, `transform:${pose(r)};opacity:${vis(r)};${r === 0 ? 'animation-timing-function:cubic-bezier(.6,0,.9,.5)' : k.EASE}`]); g.push([t + STEP - SLIDE, `opacity:${shade(r)}`]); if (r === 0) f.push([t + STEP - SLIDE + 0.45, `transform:${pose(-1)};opacity:0`]); }
    }
    const first = f[0][0], lead = first > 0 ? [[0, `transform:${pose(WAIT + 1)};opacity:0`]] : [];
    const last = f[f.length - 1], tail = last[0] < k.loop ? [[k.loop, last[1]]] : [];
    if (g[0][0] > 0) g.unshift([0, g[0][1]]);
    if (g[g.length - 1][0] < k.loop) g.push([k.loop, g[g.length - 1][1]]);
    const c = k.key([...lead, ...f, ...tail]), d = k.key(g), i = j % N;
    panels.unshift(`<g class="${c}${j > WAIT ? ' gone' : ''}" transform="${pose(Math.min(j, WAIT))}">` +
      `<rect width="${PW}" height="${n1(PH)}" fill="#17171b"/><circle cx="14" cy="12" r="3.4" fill="#44444c"/><circle cx="25" cy="12" r="3.4" fill="#44444c"/><circle cx="36" cy="12" r="3.4" fill="#44444c"/><text x="50" y="16.5" font-size="12.5" class="dim">${esc(s.host)}</text>` +
      `<svg y="${BAR + HEAD}" width="${PW}" height="${VH}" viewBox="0 ${n1(i * VH)} ${PW} ${VH}"><use href="#page"/></svg><use href="#head" y="${BAR}"/>` +
      `<rect width="${PW}" height="${n1(PH)}" fill="#000" class="${d}" opacity="${shade(Math.min(j, WAIT))}"/><rect x=".5" y=".5" width="${PW - 1}" height="${n1(PH - 1)}" fill="none" stroke="#3a3a43"/></g>`);
  }
  const fy = Y + PH + 58, H = Math.round(fy + 34);
  const line = wrap(s.desc, 380, 15, 2);
  // one tick per section, filled while it is in front
  const ticks = Array.from({ length: N }, (_, i) => {
    const x = n1(X + i * 38.6), y = Y + PH + 12;
    const c = k.key([[0, `transform:scaleX(${0})`], [i * STEP, 'transform:scaleX(0)'], [(i + 1) * STEP, 'transform:none'], [k.loop - 0.01, 'transform:none'], [k.loop, 'transform:scaleX(0)']]);
    return `<rect x="${x}" y="${y}" width="36" height="3" fill="#2f2f36"/><rect x="${x}" y="${y}" width="36" height="3" fill="${T.red}" class="${c}" style="transform-origin:${x}px 0"/>`;
  });
  const body = [
    `<text x="27" y="58" font-size="40" class="x" letter-spacing="-1">${esc(s.title)}</text>`,
    `<text x="28" y="86" font-size="14" class="mute">${esc(s.notes.join('. '))}</text>`,
    ...line.map((l, i) => `<text x="816" y="${50 + i * 22}" text-anchor="end" font-size="16" class="dim">${esc(l)}</text>`),
    panels.join(''), ticks.join(''),
    ...s.facts.map(([a, b], i) => `<text x="${28 + i * 118}" y="${n1(fy)}" font-size="24" class="b">${esc(a)}</text><text x="${28 + i * 118}" y="${n1(fy + 18)}" font-size="13" class="mute">${esc(b)}</text>`),
    `<rect x="${816 - 236}" y="${n1(fy - 24)}" width="236" height="44" rx="6" fill="${T.text}"/><text x="${816 - 218}" y="${n1(fy + 3.5)}" font-size="16" class="b" style="fill:${T.bg}">Open the live site</text>`,
    `<path d="M${816 - 36} ${n1(fy - 2)}h16m-6-6l6 6l-6 6" fill="none" stroke="${T.bg}" stroke-width="2"/>`,
  ];
  const defs = `<image id="page" href="data:image/webp;base64,${b64(s.page)}" width="${PW}" height="${n1(VH * N)}" preserveAspectRatio="none"/><image id="head" href="data:image/webp;base64,${b64(s.head)}" width="${PW}" height="${HEAD}" preserveAspectRatio="none"/>`;
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css: [still, ...k.css].join('\n'), defs, body: body.join('\n') });
}
