// spotlight: the live project, its real homepage scrolling section by section.
import { readFileSync } from 'node:fs';
import { doc, esc, panel, n1, T } from '../lib/svg.mjs';

export function spotlight({ content }) {
  const s = content.spotlight;
  const X = 24, Y = 24, IW = 515, BAR = 26, IH = n1((IW * 600) / 960), H = Math.round(Y + BAR + IH + 24);
  const HEAD = n1((IW * 65) / 1280), VH = n1(IH - HEAD);
  const HOLD = 2.6, SLIDE = 0.9, LOOP = s.frames * (HOLD + SLIDE);
  const b64 = (f) => readFileSync(new URL(`../data/${f}`, import.meta.url)).toString('base64');
  const RX = X + IW + 24, RW = 816 - RX;
  const body = [
    `<g clip-path="url(#view)"><rect x="${X}" y="${Y}" width="${IW}" height="${BAR + IH}" fill="${T.tile}"/>`,
    `<text x="${X + 12}" y="${Y + 17.5}" font-size="13" class="dim">${esc(s.host)}</text>`,
    `<svg x="${X}" y="${n1(Y + BAR + HEAD)}" width="${IW}" height="${VH}"><image href="data:image/webp;base64,${b64(s.page)}" width="${IW}" height="${n1(VH * s.frames)}" preserveAspectRatio="none" class="page"/></svg>`,
    `<image href="data:image/webp;base64,${b64(s.head)}" x="${X}" y="${Y + BAR}" width="${IW}" height="${HEAD}" preserveAspectRatio="none"/>`,
    `<rect x="${X}" y="${Y + BAR - 2}" width="${IW}" height="2" fill="${T.red}" class="read"/></g>`,
    `<rect x="${X}" y="${Y}" width="${IW}" height="${BAR + IH}" rx="6" fill="none" stroke="${T.line}"/>`,
    panel({ x: RX, y: Y, w: RW, h: BAR + IH - 56, ...s }),
    `<rect x="${RX}" y="${n1(Y + BAR + IH - 40)}" width="${RW}" height="40" rx="6" fill="${T.text}"/>`,
    `<text x="${RX + 16}" y="${n1(Y + BAR + IH - 14.5)}" font-size="15.5" class="b" style="fill:${T.bg}">Open the live site</text>`,
    `<path d="M${816 - 34} ${n1(Y + BAR + IH - 20)}h16m-6-6l6 6l-6 6" fill="none" stroke="${T.bg}" stroke-width="2"/>`,
  ];
  // hold on each section, slide to the next, then run back up to the top
  const at = (sec) => n1((sec / LOOP) * 100);
  const steps = (prop) => [...Array(s.frames).keys()].map((i) => `${at(i * (HOLD + SLIDE))}%,${at(i * (HOLD + SLIDE) + HOLD)}%{transform:${prop(i)}}`).join('') + `100%{transform:${prop(0)}}`;
  const css = [
    `.page{animation:page ${n1(LOOP)}s ease-in-out infinite}@keyframes page{${steps((i) => `translateY(${n1(-i * VH)}px)`)}}`,
    `.read{transform-origin:${X}px 0;animation:read ${n1(LOOP)}s ease-in-out infinite}@keyframes read{${steps((i) => `scaleX(${n1((i / (s.frames - 1)) * 100) / 100})`)}}`,
  ].join('\n');
  const defs = `<clipPath id="view"><rect x="${X}" y="${Y}" width="${IW}" height="${BAR + IH}" rx="6"/></clipPath>`;
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css, defs, body: body.join('\n') });
}
