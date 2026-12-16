// whoami: pixel portrait that assembles itself, the name in block letters, a short boot log.
import { doc, label, esc, rng, n1, textWidth, T } from '../lib/svg.mjs';
import { pixelText } from '../lib/pixelfont.mjs';

export function hero({ data, content, portrait }) {
  const H = 400;
  const R = rng(20261217);
  const css = [];
  const body = [];

  body.push(label(26, 30, 'whoami', 'neofetch --pixel'));

  // ---- portrait: every cell flies in from its own offset, top rows a little earlier
  const N = portrait.n;
  const P = 326 / N;
  const C = n1(P * 0.8);
  const PX = 26, PY = 48;
  const BANDS = 8, VAR = 6;
  for (let b = 0; b < BANDS; b++) {
    for (let v = 0; v < VAR; v++) {
      const a = R() * Math.PI * 2;
      const d = 24 + R() * 80;
      const delay = 0.05 + b * 0.09 + R() * 0.55;
      css.push(`.m${b * VAR + v}{--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d)}px;animation-delay:${delay.toFixed(2)}s}`);
    }
  }
  portrait.rows.forEach((row, y) => {
    const band = Math.min(BANDS - 1, Math.floor((y / N) * BANDS));
    [...row].forEach((lv, x) => {
      if (lv === '0') return;
      const m = band * VAR + Math.floor(R() * VAR);
      body.push(`<use href="#q" x="${n1(PX + x * P)}" y="${n1(PY + y * P)}" class="p${lv} m${m}"/>`);
    });
  });
  T.ramp.forEach((c, i) => css.push(`.p${i + 1}{fill:${c}}`));
  css.push(
    `.pt use{animation:pa 1.1s cubic-bezier(.16,.84,.3,1) backwards}`,
    `@keyframes pa{from{opacity:0;transform:translate(var(--x),var(--y))}}`,
    `.scan{animation:scan 5s linear 2.4s infinite;opacity:0}`,
    `@keyframes scan{0%{opacity:0;transform:translateY(0)}8%{opacity:.55}92%{opacity:.55}100%{opacity:0;transform:translateY(310px)}}`,
  );
  const portraitSvg = `<g class="pt">${body.splice(1).join('')}</g>` +
    `<rect class="scan" x="${PX}" y="${PY}" width="326" height="16" fill="url(#scan)"/>`;
  body.push(portraitSvg);

  // ---- name
  const NX = 384, NY = 94, NP = 13.5, NC = 11.6;
  const name = pixelText(content.hero.name);
  const cells = [];
  for (const c of name.cells) {
    const t = R();
    const tone = t < 0.16 ? 'n2' : t < 0.3 ? 'n3' : 'n1';
    const d = (0.35 + (c.col / name.cols) * 0.7 + R() * 0.35).toFixed(2);
    const fl = R() < 0.12;
    // a light wave runs through the letters left to right every 4.5s
    const wave = (2 + c.col * 0.05 + c.row * 0.02).toFixed(2);
    const style = fl
      ? `animation-delay:${d}s,${wave}s,${(2.5 + R() * 4).toFixed(2)}s`
      : `animation-delay:${d}s,${wave}s`;
    cells.push(`<rect x="${n1(NX + c.col * NP)}" y="${n1(NY + c.row * NP)}" width="${NC}" height="${NC}" class="nm ${tone}${fl ? ' fl' : ''}" style="${style}"/>`);
  }
  css.push(
    `.n1{fill:${T.ramp[5]}}.n2{fill:${T.ramp[6]}}.n3{fill:${T.ramp[4]}}`,
    `.nm{animation:drop .55s cubic-bezier(.3,1.45,.5,1) backwards,shine 4.5s ease-in-out infinite}`,
    `.fl{animation:drop .55s cubic-bezier(.3,1.45,.5,1) backwards,shine 4.5s ease-in-out infinite,flick 4.2s linear infinite}`,
    `@keyframes drop{from{opacity:0;transform:translateY(-22px)}}`,
    `@keyframes shine{0%,14%,100%{}6%{fill:#ffd2d4}}`,
    `@keyframes flick{0%,44%,52%,100%{opacity:1}48%{opacity:.15}}`,
    `.pt{animation:glitch 7s steps(1) 3s infinite}`,
    `@keyframes glitch{0%,90%,100%{transform:none}91%{transform:translateX(5px)}92.5%{transform:translateX(-4px)}94%{transform:translate(2px,1px)}}`,
  );
  const firstX = [...content.hero.first].map((_, i) => NX + i * 13.5).join(' ');
  body.push(
    `<text x="${firstX}" y="76" class="dim b in" style="animation-delay:.2s">${esc(content.hero.first)}</text>`,
    `<line x1="${NX + content.hero.first.length * 13.5 + 8}" y1="72" x2="804" y2="72" stroke="${T.line}" class="in" style="animation-delay:.25s"/>`,
    `<g filter="url(#glow)">${cells.join('')}</g>`,
  );

  // ---- text
  const { hero: h } = content;
  const stars = data.repos.reduce((s, r) => s + r.stars, 0);
  let y = 228;
  body.push(`<text x="${NX}" y="${y}" font-size="17" class="b in" style="animation-delay:1.1s">${esc(h.role)}</text>`);
  h.lines.forEach((l, i) =>
    body.push(`<text x="${NX}" y="${(y += i ? 20 : 24)}" font-size="13" class="dim in" style="animation-delay:${1.2 + i * 0.1}s">${esc(l)}</text>`),
  );
  y += 32;
  body.push(
    `<g class="in" style="animation-delay:1.4s"><rect x="${NX}" y="${y - 9}" width="9" height="9" fill="${T.red}"/>` +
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
    body.push(`<text x="${NX}" y="${(y += i ? 19 : 22)}" class="in" style="animation-delay:${1.8 + i * 0.3}s">${l}</text>`),
  );
  y += 19;
  const prompt = `${h.host}:~$ `;
  body.push(
    `<text x="${NX}" y="${y}" class="in" style="animation-delay:2.4s"><tspan class="red b">${esc(h.host)}</tspan><tspan class="mute">:</tspan><tspan class="blue">~</tspan><tspan class="mute">$</tspan></text>`,
    `<rect x="${n1(NX + textWidth(prompt, 12))}" y="${y - 10}" width="7" height="13" fill="${T.red}" class="blink"/>`,
  );

  const defs =
    `<rect id="q" width="${C}" height="${C}"/>` +
    `<linearGradient id="scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.red}" stop-opacity="0"/><stop offset=".5" stop-color="${T.pink}" stop-opacity=".5"/><stop offset="1" stop-color="${T.red}" stop-opacity="0"/></linearGradient>` +
    `<filter id="glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  return doc({ h: H, title: `${h.first} ${h.name}: ${h.role}, ${h.location}`, css: css.join('\n'), defs, body: body.join('\n') });
}
