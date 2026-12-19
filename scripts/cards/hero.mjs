// whoami: pixel portrait that prints itself in slowly, the name in block letters, a short boot log.
import { doc, label, esc, rng, n1, textWidth, T } from '../lib/svg.mjs';
import { pixelText } from '../lib/pixelfont.mjs';

export function hero({ data, content, portrait }) {
  const H = 400;
  const R = rng(20261217);
  const css = [];
  const body = [];

  body.push(label(26, 30, 'whoami', 'neofetch --pixel'));

  // ---- portrait: a dim silhouette first, then a print head moves down and the pixels settle in
  // behind it. Pixels are merged into one path per (group, tone), so ~4.5k of them cost only
  // BANDS * VAR animations.
  const N = portrait.n;
  const P = 326 / N;
  const C = n1(P * 0.8);
  const PX = 26, PY = 48;
  const BANDS = 32, VAR = 4;
  const START = 0.6, SPAN = 3.6, SETTLE = 1.6; // seconds
  const LOOP = 8, LOOP_AT = START + SPAN + SETTLE + 1.2;
  const groups = Array.from({ length: BANDS * VAR }, () => ({}));
  const ghost = [];
  portrait.rows.forEach((row, y) => {
    const band = Math.floor((y / N) * BANDS);
    [...row].forEach((lv, x) => {
      if (lv === '0') return;
      const g = groups[band * VAR + Math.floor(R() * VAR)];
      g[lv] = (g[lv] || '') + `M${n1(PX + x * P)} ${n1(PY + y * P)}h${C}v${C}h-${C}z`;
    });
    for (const m of row.matchAll(/[^0]+/g))
      ghost.push(`M${n1(PX + m.index * P)} ${n1(PY + y * P)}h${n1(m[0].length * P)}v${n1(P)}h-${n1(m[0].length * P)}z`);
  });
  const portraitSvg = groups
    .map((g, i) => {
      const band = Math.floor(i / VAR);
      const at = START + ((band + 0.5) / BANDS) * SPAN + R() * 0.55;
      const again = LOOP_AT + ((band + 0.5) / BANDS) * LOOP * 0.6 + R() * 0.12;
      const paths = Object.entries(g).map(([lv, d]) => `<path class="p${lv}" d="${d}"/>`).join('');
      return paths && `<g class="px" style="animation-delay:${at.toFixed(2)}s,${again.toFixed(2)}s">${paths}</g>`;
    })
    .join('');
  T.ramp.forEach((c, i) => css.push(`.p${i + 1}{fill:${c}}`));
  css.push(
    `.in{animation-duration:1.2s}`,
    `.ghost{animation:ghost 1.6s ease-out .1s backwards}@keyframes ghost{from{opacity:0}}`,
    `.px{animation:settle ${SETTLE}s cubic-bezier(.22,.61,.36,1) backwards,ripple ${LOOP}s ease-in-out infinite}`,
    `@keyframes settle{from{opacity:0;transform:translateY(-7px)}}`,
    `@keyframes ripple{0%,13%,100%{opacity:1}5%{opacity:.5}}`,
    `.head{opacity:0;animation:print ${SPAN}s linear ${START}s,again ${LOOP}s linear ${LOOP_AT}s infinite}`,
    `@keyframes print{0%{opacity:0;transform:translateY(0)}6%,92%{opacity:1}100%{opacity:0;transform:translateY(326px)}}`,
    `@keyframes again{0%{opacity:0;transform:translateY(0)}4%,54%{opacity:.5}60%,100%{opacity:0;transform:translateY(326px)}}`,
  );
  body.push(
    `<path class="ghost" fill="url(#cell)" d="${ghost.join('')}"/>`,
    portraitSvg,
    `<g clip-path="url(#photo)"><g class="head"><rect x="${PX}" y="${PY - 34}" width="326" height="34" fill="url(#scan)"/><rect x="${PX}" y="${PY - 1}" width="326" height="1.6" fill="${T.pink}"/></g></g>`,
  );

  // ---- name
  const NX = 384, NY = 94, NP = 13.5, NC = 11.6;
  const name = pixelText(content.hero.name);
  const cells = [];
  for (const c of name.cells) {
    const t = R();
    const tone = t < 0.16 ? 'n2' : t < 0.3 ? 'n3' : 'n1';
    const d = (2 + (c.col / name.cols) * 1.5 + R() * 0.4).toFixed(2);
    const fl = R() < 0.12;
    // a light wave runs through the letters left to right every 4.5s, once the name is in place
    const wave = (6 + c.col * 0.05 + c.row * 0.02).toFixed(2);
    const style = fl
      ? `animation-delay:${d}s,${wave}s,${(6 + R() * 4).toFixed(2)}s`
      : `animation-delay:${d}s,${wave}s`;
    cells.push(`<rect x="${n1(NX + c.col * NP)}" y="${n1(NY + c.row * NP)}" width="${NC}" height="${NC}" class="nm ${tone}${fl ? ' fl' : ''}" style="${style}"/>`);
  }
  css.push(
    `.n1{--c:${T.ramp[5]}}.n2{--c:${T.ramp[6]}}.n3{--c:${T.ramp[4]}}.nm{fill:var(--c)}`,
    `.nm{animation:drop 1.1s cubic-bezier(.22,.61,.36,1) backwards,shine 4.5s ease-in-out infinite}`,
    `.fl{animation:drop 1.1s cubic-bezier(.22,.61,.36,1) backwards,shine 4.5s ease-in-out infinite,flick 4.2s linear infinite}`,
    `@keyframes drop{from{opacity:0;transform:translateY(-9px)}}`,
    `@keyframes shine{0%,16%,100%{fill:var(--c)}6%{fill:#ffd2d4}}`,
    `@keyframes flick{0%,44%,52%,100%{opacity:1}48%{opacity:.15}}`,
  );
  const firstX = [...content.hero.first].map((_, i) => NX + i * 13.5).join(' ');
  body.push(
    `<text x="${firstX}" y="76" class="dim b in" style="animation-delay:1.5s">${esc(content.hero.first)}</text>`,
    `<line x1="${NX + content.hero.first.length * 13.5 + 8}" y1="72" x2="804" y2="72" stroke="${T.line}" class="in" style="animation-delay:1.7s"/>`,
    `<g filter="url(#glow)">${cells.join('')}</g>`,
  );

  // ---- text
  const { hero: h } = content;
  const stars = data.repos.reduce((s, r) => s + r.stars, 0);
  let y = 228;
  body.push(`<text x="${NX}" y="${y}" font-size="17" class="b in" style="animation-delay:3.6s">${esc(h.role)}</text>`);
  h.lines.forEach((l, i) =>
    body.push(`<text x="${NX}" y="${(y += i ? 20 : 24)}" font-size="13" class="dim in" style="animation-delay:${(3.9 + i * 0.2).toFixed(1)}s">${esc(l)}</text>`),
  );
  y += 32;
  body.push(
    `<g class="in" style="animation-delay:4.4s"><rect x="${NX}" y="${y - 9}" width="9" height="9" fill="${T.red}"/>` +
      `<text x="${NX + 16}" y="${y}" font-size="13">${esc(h.location)}<tspan class="mute"> · ${esc(h.school)}</tspan></text></g>`,
  );
  y += 18;
  body.push(`<line x1="${NX}" y1="${y}" x2="812" y2="${y}" stroke="${T.line}"/>`);

  const ok = `<tspan class="mute">[ </tspan><tspan class="blue b">OK</tspan><tspan class="mute"> ]</tspan>`;
  const boot = [
    `${ok}<tspan class="dim"> mounted ~/projects · ${data.user.publicRepos} repos, ${stars} stars</tspan>`,
    `${ok}<tspan class="dim"> started </tspan>${esc(h.service)}<tspan class="mute"> · ${esc(h.serviceNote)}</tspan>`,
  ];
  boot.forEach((l, i) =>
    body.push(`<text x="${NX}" y="${(y += i ? 19 : 22)}" class="in" style="animation-delay:${(4.8 + i * 0.35).toFixed(2)}s">${l}</text>`),
  );
  y += 19;
  const prompt = `${h.host}:~$ `;
  body.push(
    `<text x="${NX}" y="${y}" class="in" style="animation-delay:5.5s"><tspan class="red b">${esc(h.host)}</tspan><tspan class="mute">:</tspan><tspan class="blue">~</tspan><tspan class="mute">$</tspan></text>`,
    `<g class="in" style="animation-delay:5.5s"><rect x="${n1(NX + textWidth(prompt, 12))}" y="${y - 10}" width="7" height="13" fill="${T.red}" class="blink"/></g>`,
  );

  const defs =
    `<clipPath id="photo"><rect x="${PX}" y="${PY}" width="326" height="326"/></clipPath>` +
    `<pattern id="cell" x="${PX}" y="${PY}" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><rect width="${C}" height="${C}" fill="#1f0b0e"/></pattern>` +
    `<linearGradient id="scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.red}" stop-opacity="0"/><stop offset="1" stop-color="${T.red}" stop-opacity=".38"/></linearGradient>` +
    `<filter id="glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  return doc({ h: H, title: `${h.first} ${h.name}: ${h.role}, ${h.location}`, css: css.join('\n'), defs, body: body.join('\n') });
}
