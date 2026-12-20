// section strips, link buttons and the footer.
import { doc, label, esc, textWidth, icon, trace, T } from '../lib/svg.mjs';

export function stripCard({ name, cmd, right }) {
  const body = [label(26, 32, name, cmd), `<text x="812" y="32" text-anchor="end" class="mute">${esc(right)}</text>`];
  return doc({ h: 50, title: name, body: body.join('\n') });
}

export function linkCard({ link, data, icons }) {
  const w = 272, h = 64;
  const handle = link.handle.replace('{repos}', data.user.publicRepos);
  let mark;
  if (link.id === 'linkedin') {
    mark = `<rect x="20" y="20" width="24" height="24" rx="4" fill="${T.red}"/><text x="32" y="38" text-anchor="middle" font-size="14" class="b" style="fill:${T.bg}">in</text>`;
  } else {
    mark = icon(icons[link.id].path, 20, 20, 24, T.red);
  }
  const lw = textWidth(link.label, 14);
  const body = [
    mark,
    `<text x="58" y="30" font-size="14" class="b">${esc(link.label)}</text>`,
    `<line x1="58" y1="36" x2="${58 + lw}" y2="36" stroke="${T.red}" stroke-width="1.5" stroke-dasharray="3 3" class="dash"/>`,
    `<text x="58" y="51" font-size="10.5" class="mute">${esc(handle)}</text>`,
  ];
  const tr = trace(w, h, -['linkedin', 'instagram', 'github'].indexOf(link.id) * 1.3, 5);
  body.push(tr.el, `<text x="${w - 20}" y="37" text-anchor="end" font-size="15" class="red nudge">-&gt;</text>`);
  const css = [
    `.dash{animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-12}}`,
    `.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{50%{transform:translateX(4px)}}`,
    tr.css,
  ].join('\n');
  return doc({ w, h, title: `${link.label}: ${handle}`, css, body: body.join('\n') });
}

export function footer() {
  const body = [
    `<text x="26" y="30" font-size="12.5"><tspan class="red b">ahmed@islamabad</tspan><tspan class="mute">:</tspan><tspan class="blue">~</tspan><tspan class="mute">$ </tspan>exit 0</text>`,
    `<rect x="${26 + textWidth('ahmed@islamabad:~$ exit 0', 12.5) + 4}" y="20" width="7" height="13" fill="${T.red}" class="blink"/>`,
    `<text x="26" y="50" font-size="10.5" class="mute">// every card above is drawn from live GitHub data by a zero-dependency node script and redrawn daily by GitHub Actions</text>`,
  ];
  return doc({ h: 66, title: 'thanks for scrolling', body: body.join('\n') });
}
