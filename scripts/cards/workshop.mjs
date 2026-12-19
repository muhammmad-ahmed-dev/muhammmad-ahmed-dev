// workshop: what is still being built. A packet runs the pipeline, the bar shows finished phases.
import { doc, label, esc, wrap, textWidth, n1, T } from '../lib/svg.mjs';

export function workshop({ content }) {
  const s = content.workshop;
  const H = 226;
  const LOOP = 9;
  const done = s.phases.filter((p) => p[1]).length;
  const body = [
    label(26, 32, 'in progress', s.title),
    `<text x="812" y="32" text-anchor="end" class="mute">phase ${done} of ${s.phases.length} done</text>`,
  ];
  wrap(s.desc, 110, 2).forEach((l, i) => body.push(`<text x="26" y="${60 + i * 18}" class="dim">${esc(l)}</text>`));

  // pipeline
  const k = s.steps.length, BW = 104, BH = 40, GAP = (786 - k * BW) / (k - 1), Y = 84;
  const mid = Y + BH / 2, x = (i) => 26 + i * (BW + GAP);
  const hit = (i) => ((x(i) + BW / 2 - 26) / 786) * LOOP * 0.8;
  for (let i = 0; i < k - 1; i++)
    body.push(`<line x1="${n1(x(i) + BW)}" y1="${mid}" x2="${n1(x(i + 1))}" y2="${mid}" stroke="${T.ramp[3]}" stroke-width="1.5" stroke-dasharray="3 3" class="dash"/>`);
  // rollback loops back to render
  const rx0 = n1(x(k - 1) + BW / 2), rx1 = n1(x(0) + BW / 2);
  body.push(`<path d="M${rx0} ${Y + BH}v14H${rx1}v-14" fill="none" stroke="${T.ramp[3]}" stroke-width="1.5" stroke-dasharray="3 3" class="dash"/>`);
  body.push(`<rect x="20" y="${mid - 5}" width="11" height="11" fill="${T.pink}" class="pk"/>`);
  s.steps.forEach((name, i) => {
    body.push(
      `<rect x="${n1(x(i))}" y="${Y}" width="${BW}" height="${BH}" fill="${T.tile}" stroke="${T.line}" class="st" style="animation-delay:${hit(i).toFixed(2)}s"/>`,
      `<text x="${n1(x(i) + BW / 2)}" y="${mid + 4}" text-anchor="middle" font-size="12.5" class="sb">${esc(name)}</text>`,
    );
  });

  // phases
  const PW = (786 - 3 * 10) / 4, PY = 168;
  s.phases.forEach(([name, ok], i) => {
    const px = 26 + i * (PW + 10);
    const blocks = Math.floor(PW / 9.45);
    for (let b = 0; b < blocks; b++)
      body.push(`<rect x="${n1(px + b * 9.45)}" y="${PY}" width="7.4" height="10" fill="${ok ? T.red : T.ramp[0]}"${ok ? ` class="bk" style="animation-delay:${(i * 0.9 + b * 0.045).toFixed(2)}s"` : ''}/>`);
    body.push(
      `<text x="${n1(px)}" y="${PY + 29}" font-size="11.5" class="${ok ? 'b' : 'dim'}">${esc(name)}</text>`,
      `<text x="${n1(px)}" y="${PY + 44}" font-size="10.5" class="mute">${ok ? 'done' : 'planned'}</text>`,
    );
  });

  const css = [
    `.dash{animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-12}}`,
    `.pk{animation:pk ${LOOP}s linear infinite}@keyframes pk{0%{transform:none;opacity:1}80%{transform:translateX(786px);opacity:1}81%,100%{transform:translateX(786px);opacity:0}}`,
    `.st{animation:st ${LOOP}s ease-out infinite}@keyframes st{0%{fill:#4d1016;stroke:${T.red}}16%,100%{fill:${T.tile};stroke:${T.line}}}`,
    `.bk{animation:bk 5s ease-in-out infinite}@keyframes bk{0%,14%,100%{opacity:1}6%{opacity:.3}}`,
  ].join('\n');
  return doc({ h: H, title: `in progress: ${s.title}, phase ${done} of ${s.phases.length} done. ${s.desc}`, css, body: body.join('\n') });
}
