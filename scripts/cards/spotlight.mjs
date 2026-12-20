// spotlight: the live project, its real homepage scrolling section by section in a browser frame.
import { readFileSync } from 'node:fs';
import { doc, label, esc, wrap, textWidth, pixelTitle, trace, n1, T } from '../lib/svg.mjs';

export function spotlight({ content }) {
  const s = content.spotlight;
  const H = 392;
  const X = 26, Y = 52, IW = 478, BAR = 24, IH = n1((IW * 600) / 960);
  const HEAD = n1((IW * 65) / 1280), VH = n1(IH - HEAD);
  const HOLD = 2.1, SLIDE = 0.8, LOOP = s.frames * (HOLD + SLIDE);
  const b64 = (f) => readFileSync(new URL(`../data/${f}`, import.meta.url)).toString('base64');
  const body = [
    label(26, 32, 'featured', `curl -I ${s.host}`),
    `<text x="812" y="32" text-anchor="end"><tspan class="blue b">200</tspan><tspan class="mute"> OK</tspan></text>`,
  ];

  // browser frame
  const url = `https://${s.host}`;
  body.push(
    `<rect x="${X}" y="${Y}" width="${IW}" height="${BAR + IH}" rx="8" fill="${T.tile}"/>`,
    [0, 1, 2].map((i) => `<rect x="${X + 12 + i * 12}" y="${Y + 8.5}" width="7" height="7" fill="${[T.red, T.ramp[4], T.ramp[2]][i]}"/>`).join(''),
    `<text x="${X + 58}" y="${Y + 16}" font-size="10.5" class="dim">${esc(url)}</text>`,
    `<g clip-path="url(#view)">`,
    `<image href="data:image/webp;base64,${b64(s.page)}" x="${X}" y="${n1(Y + BAR + HEAD)}" width="${IW}" height="${n1(VH * s.frames)}" preserveAspectRatio="none" class="page"/>`,
    `<image href="data:image/webp;base64,${b64(s.head)}" x="${X}" y="${Y + BAR}" width="${IW}" height="${HEAD}" preserveAspectRatio="none"/>`,
    `<rect x="${X}" y="${n1(Y + BAR + HEAD - 1)}" width="${IW}" height="1.6" fill="${T.red}" class="read"/></g>`,
    `<rect x="${X}" y="${Y}" width="${IW}" height="${BAR + IH}" rx="8" fill="none" stroke="#2c2c34"/>`,
  );
  // right column
  const RX = 530;
  const title = pixelTitle(s.title, RX, Y + 2, 4.75);
  body.push(`<g>${title.el}</g>`);
  let y = Y + 62;
  wrap(s.desc, 39, 4).forEach((l) => { body.push(`<text x="${RX}" y="${y}" class="dim">${esc(l)}</text>`); y += 18; });
  y += 6;
  s.facts.forEach(([num, what], i) => {
    const fx = RX + (i % 2) * 146, fy = y + Math.floor(i / 2) * 48;
    body.push(
      `<line x1="${fx}" y1="${fy}" x2="${fx + 130}" y2="${fy}" stroke="${T.line}"/>`,
      `<line x1="${fx}" y1="${fy}" x2="${fx + 130}" y2="${fy}" stroke="${T.red}" stroke-dasharray="26 130" class="run" style="animation-delay:${i * 0.45}s"/>`,
      `<text x="${fx}" y="${fy + 24}" font-size="18" class="b">${esc(num)}</text>`,
      `<text x="${fx}" y="${fy + 39}" font-size="10.5" class="mute">${esc(what)}</text>`,
    );
  });
  y += 116;
  s.notes.forEach((l) => { body.push(`<text x="${RX}" y="${y}" font-size="11.5" class="dim">${esc(l)}</text>`); y += 17; });

  const by = Y + BAR + IH - 36;
  const cta = 'open the live site';
  body.push(
    `<rect x="${RX}" y="${by}" width="282" height="36" fill="${T.red}"/>`,
    `<text x="${RX + 16}" y="${by + 22.5}" font-size="13" class="b" style="fill:${T.bg}">${cta}</text>`,
    `<text x="${RX + 266}" y="${by + 23}" text-anchor="end" font-size="15" class="b nudge" style="fill:${T.bg}">-&gt;</text>`,
    `<rect x="${RX}" y="${by}" width="46" height="36" fill="url(#glint)" class="glint"/>`,
  );
  const tr = trace(840, H, 0, 10);
  body.push(tr.el);

  // hold on each section, slide to the next, then run back up to the top
  const at = (sec) => n1((sec / LOOP) * 100);
  const steps = (prop) => [...Array(s.frames).keys()].map((i) => `${at(i * (HOLD + SLIDE))}%,${at(i * (HOLD + SLIDE) + HOLD)}%{transform:${prop(i)}}`).join('') + `100%{transform:${prop(0)}}`;
  const defs =
    `<clipPath id="view"><rect x="${X}" y="${Y + BAR}" width="${IW}" height="${IH}"/></clipPath>` +
    `<linearGradient id="glint"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const css = [
    `.page{animation:page ${n1(LOOP)}s ease-in-out infinite}@keyframes page{${steps((i) => `translateY(${n1(-i * VH)}px)`)}}`,
    `.read{transform-box:fill-box;transform-origin:left;animation:read ${n1(LOOP)}s ease-in-out infinite}@keyframes read{${steps((i) => `scaleX(${n1((i / (s.frames - 1)) * 100) / 100})`)}}`,
    `.run{animation:run 3.6s linear infinite}@keyframes run{from{stroke-dashoffset:26}to{stroke-dashoffset:-130}}`,
    `.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{50%{transform:translateX(4px)}}`,
    `.glint{animation:glint 4.5s ease-in-out infinite}@keyframes glint{0%,50%{opacity:0;transform:translateX(0)}55%{opacity:1}85%{opacity:1}90%,100%{opacity:0;transform:translateX(236px)}}`,
    title.css, tr.css,
  ].join('\n');
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css, defs, body: body.join('\n') });
}
