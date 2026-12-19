// spotlight: the live project, with real screenshots of the site in a browser frame.
import { readFileSync } from 'node:fs';
import { doc, label, esc, wrap, textWidth, pixelTitle, trace, n1, T } from '../lib/svg.mjs';

export function spotlight({ content }) {
  const s = content.spotlight;
  const H = 392;
  const X = 26, Y = 52, IW = 478, BAR = 24, IH = n1((IW * 600) / 960);
  const HOLD = 5, LOOP = HOLD * s.shots.length;
  const shots = s.shots.map((f) => readFileSync(new URL(`../data/${f}`, import.meta.url)).toString('base64'));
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
    shots.map((b64, i) => `<image href="data:image/webp;base64,${b64}" x="${X}" y="${Y + BAR}" width="${IW}" height="${IH}" class="shot" style="animation-delay:${i * HOLD}s${i ? ';opacity:0' : ''}"/>`).join('\n'),
    `<rect x="${X}" y="${Y + BAR - 60}" width="${IW}" height="60" fill="url(#beam)" class="beam"/></g>`,
    `<rect x="${X}" y="${Y}" width="${IW}" height="${BAR + IH}" rx="8" fill="none" stroke="#2c2c34"/>`,
  );
  // one progress tick per screenshot
  shots.forEach((_, i) => {
    const x = X + IW - 12 - (shots.length - i) * 26;
    body.push(
      `<rect x="${x}" y="${Y + 11}" width="21" height="3" fill="${T.ramp[1]}"/>`,
      `<rect x="${x}" y="${Y + 11}" width="21" height="3" fill="${T.red}" class="tick" style="animation-delay:${i * HOLD}s"/>`,
    );
  });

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
  y += 110;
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

  const on = 100 / shots.length;
  const defs =
    `<clipPath id="view"><rect x="${X}" y="${Y + BAR}" width="${IW}" height="${IH}"/></clipPath>` +
    `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.red}" stop-opacity="0"/><stop offset="1" stop-color="${T.red}" stop-opacity=".3"/></linearGradient>` +
    `<linearGradient id="glint"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const css = [
    // each shot fades in over the previous one and stays until the next has covered it
    `.shot{transform-origin:${X + IW / 2}px ${Y + BAR + IH / 2}px;animation:shot ${LOOP}s linear infinite}`,
    `@keyframes shot{0%{opacity:0;transform:scale(1)}5%{opacity:1}${n1(on)}%{opacity:1}${n1(on + 5)}%{opacity:0;transform:scale(1.035)}100%{opacity:0;transform:scale(1)}}`,
    `.shot:first-of-type{animation-name:first}@keyframes first{0%{opacity:1;transform:scale(1)}${n1(on)}%{opacity:1}${n1(on + 5)}%{opacity:0;transform:scale(1.035)}95%{opacity:0;transform:scale(1)}100%{opacity:1}}`,
    `.beam{animation:beam ${HOLD}s ease-in-out infinite}@keyframes beam{0%{opacity:0;transform:translateY(0)}15%,80%{opacity:1}100%{opacity:0;transform:translateY(${IH + 60}px)}}`,
    `.tick{transform-box:fill-box;transform-origin:left;animation:tick ${LOOP}s linear infinite backwards}@keyframes tick{0%{transform:scaleX(0)}${n1(on)}%{transform:scaleX(1);opacity:1}${n1(on + 1)}%,100%{transform:scaleX(1);opacity:0}}`,
    `.run{animation:run 3.6s linear infinite}@keyframes run{from{stroke-dashoffset:26}to{stroke-dashoffset:-130}}`,
    `.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{50%{transform:translateX(4px)}}`,
    `.glint{animation:glint 4.5s ease-in-out infinite}@keyframes glint{0%,50%{opacity:0;transform:translateX(0)}55%{opacity:1}85%{opacity:1}90%,100%{opacity:0;transform:translateX(236px)}}`,
    title.css, tr.css,
  ].join('\n');
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css, defs, body: body.join('\n') });
}
