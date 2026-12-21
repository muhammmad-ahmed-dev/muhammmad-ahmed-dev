// spotlight: the live project. Every section of its homepage is a panel in a carousel: the next
// ones wait at an angle on the right, the front one falls towards the viewer when its time is up.
import { doc, esc, wrap, n1, T } from '../lib/svg.mjs';
import { clock, deck, shot, still } from '../lib/iso.mjs';

export function spotlight({ content }) {
  const s = content.spotlight, N = s.frames, WAIT = 5, STEP = 2.7, SLIDE = 0.85;
  const X = 28, Y = 122, PW = 500, BAR = 24, IH = n1((PW * 732) / 1280), HEAD = n1((PW * 65) / 1280), VH = n1(IH - HEAD), PH = BAR + IH;
  const k = clock(N * STEP);
  // where a panel is, by how many places it is from the front
  const pose = (r) => {
    if (r < 0) return `matrix(1.06,0,-.9,.02,${X + 260},${Y + PH + 14})`; // fallen flat, towards the viewer
    if (r === 0) return `matrix(1,0,0,1,${X},${Y})`;
    const q = 0.93 ** r, w = 0.36 * q;
    return `matrix(${w.toFixed(3)},${(-0.1 * q).toFixed(3)},0,${q.toFixed(3)},${n1(X + PW + 24 + (r - 1) * 46)},${n1(Y + 26 + (1 - q) * PH * 0.42)})`;
  };
  const panels = deck({
    k, n: N, step: STEP, slide: SLIDE, wait: WAIT, pose, shade: (r) => (r <= 0 ? 0 : Math.min(0.72, 0.3 + r * 0.09)),
    panel: (i) => `<rect width="${PW}" height="${n1(PH)}" fill="#17171b"/><circle cx="14" cy="12" r="3.4" fill="#44444c"/><circle cx="25" cy="12" r="3.4" fill="#44444c"/><circle cx="36" cy="12" r="3.4" fill="#44444c"/><text x="50" y="16.5" font-size="12.5" class="dim">${esc(s.host)}</text>` +
      `<svg y="${BAR + HEAD}" width="${PW}" height="${VH}" viewBox="0 ${n1(i * VH)} ${PW} ${VH}"><use href="#page"/></svg><use href="#head" y="${BAR}"/>`,
    dim: (c, o) => `<rect width="${PW}" height="${n1(PH)}" fill="#000" class="${c}" opacity="${o}"/><rect x=".5" y=".5" width="${PW - 1}" height="${n1(PH - 1)}" fill="none" stroke="#3a3a43"/>`,
  });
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
    panels, ticks.join(''),
    ...s.facts.map(([a, b], i) => `<text x="${28 + i * 118}" y="${n1(fy)}" font-size="24" class="b">${esc(a)}</text><text x="${28 + i * 118}" y="${n1(fy + 18)}" font-size="13" class="mute">${esc(b)}</text>`),
    `<rect x="${816 - 236}" y="${n1(fy - 24)}" width="236" height="44" rx="6" fill="${T.text}"/><text x="${816 - 218}" y="${n1(fy + 3.5)}" font-size="16" class="b" style="fill:${T.bg}">Open the live site</text>`,
    `<path d="M${816 - 36} ${n1(fy - 2)}h16m-6-6l6 6l-6 6" fill="none" stroke="${T.bg}" stroke-width="2"/>`,
  ];
  const defs = `<image id="page" href="${shot(s.page)}" width="${PW}" height="${n1(VH * N)}" preserveAspectRatio="none"/><image id="head" href="${shot(s.head)}" width="${PW}" height="${HEAD}" preserveAspectRatio="none"/>`;
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css: [still, ...k.css].join('\n'), defs, body: body.join('\n') });
}
