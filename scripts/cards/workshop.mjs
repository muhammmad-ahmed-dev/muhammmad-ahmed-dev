// workshop: what is still being built. One mark walks the loop, the bars show finished phases.
import { doc, esc, wrap, n1, T } from '../lib/svg.mjs';

export function workshop({ content }) {
  const s = content.workshop;
  const H = 236, Y = 132, X0 = 30, X1 = 810, LOOP = 12, k = s.steps.length;
  const done = s.phases.filter((p) => p[1]).length;
  const body = [
    `<text x="24" y="48" font-size="26" class="x" letter-spacing="-.4">${esc(s.title)}</text>`,
    `<text x="816" y="48" text-anchor="end" font-size="14.5" class="dim">In progress, ${done} of ${s.phases.length} phases done</text>`,
    ...wrap(s.desc, 792, 15.5, 1).map((l) => `<text x="24" y="76" font-size="15.5" class="dim">${esc(l)}</text>`),
    `<line x1="${X0}" y1="${Y}" x2="${X1}" y2="${Y}" stroke="${T.line}" stroke-width="2"/>`,
  ];
  s.steps.forEach((name, i) => {
    const x = n1(X0 + ((X1 - X0) * i) / (k - 1)), a = i === 0 ? 'start' : i === k - 1 ? 'end' : 'middle';
    body.push(
      `<circle cx="${x}" cy="${Y}" r="5.5" fill="${T.bg}" stroke="${T.dim}" stroke-width="2"/>`,
      `<text x="${i === 0 ? 24 : i === k - 1 ? 816 : x}" y="${Y - 17}" text-anchor="${a}" font-size="15.5" class="b">${esc(name)}</text>`,
    );
  });
  body.push(`<circle cx="${X0}" cy="${Y}" r="5.5" fill="${T.red}" class="mk"/>`);
  const PW = (792 - (s.phases.length - 1) * 12) / s.phases.length;
  s.phases.forEach(([name, ok], i) => {
    const x = n1(24 + i * (PW + 12));
    body.push(
      `<rect x="${x}" y="176" width="${n1(PW)}" height="6" fill="${ok ? T.text : T.line}"/>`,
      `<text x="${x}" y="203" font-size="13.5" class="${ok ? '' : 'mute'}">${esc(name)}</text>`,
    );
  });
  const stops = s.steps.map((_, i) => `${n1((i / k) * 100)}%,${n1(((i + 0.65) / k) * 100)}%{transform:translateX(${n1(((X1 - X0) * i) / (k - 1))}px)}`).join('');
  const css = `.mk{animation:mk ${LOOP}s ease-in-out infinite}@keyframes mk{${stops}100%{transform:none}}`;
  return doc({ h: H, title: `In progress: ${s.title}, ${done} of ${s.phases.length} phases done. ${s.desc}`, css, body: body.join('\n') });
}
