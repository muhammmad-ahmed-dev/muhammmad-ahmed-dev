// about: a git log --graph over real repos, real SHAs, real dates.
import { doc, label, esc, monthYear, T } from '../lib/svg.mjs';

export function about({ data, content }) {
  const entries = content.log
    .filter((e) => data.heads[e.repo])
    .map((e) => ({ ...e, ...data.heads[e.repo] }))
    .sort((a, b) => b.date.localeCompare(a.date));
  entries.push({ ...content.root, as: 'init', root: true });

  const top = 74, step = 27;
  const H = top + (entries.length - 1) * step + 30;
  const GX = 44;
  const lastY = top + (entries.length - 1) * step;
  const len = lastY - top;
  const body = [label(26, 36, 'about', 'git log --oneline --graph')];

  body.push(
    `<line x1="${GX + 0.5}" y1="${top - 4}" x2="${GX + 0.5}" y2="${lastY - 4}" stroke="${T.ramp[2]}" stroke-width="2" class="trail"/>`,
    // a pulse keeps travelling from HEAD down to the root commit
    `<line x1="${GX + 0.5}" y1="${top - 4}" x2="${GX + 0.5}" y2="${lastY - 4}" stroke="${T.pink}" stroke-width="2" stroke-dasharray="18 ${len + 40}" class="flow"/>`,
  );

  const MAX = 88; // chars that fit between the graph and the date column
  entries.forEach((e, i) => {
    const y = top + i * step;
    const head = i === 0;
    const delay = (0.25 + i * 0.11).toFixed(2);
    const node = e.root
      ? `<rect x="${GX - 4}" y="${y - 8}" width="9" height="9" fill="${T.bg}" stroke="${T.red}" stroke-width="1.5"/>`
      : `<rect x="${GX - 4.5}" y="${y - 8.5}" width="10" height="10" fill="${head ? T.red : T.ramp[5]}"/>`;
    const ring = head
      ? `<rect x="${GX - 4.5}" y="${y - 8.5}" width="10" height="10" fill="none" stroke="${T.red}" class="ping"/>`
      : '';
    const headTag = head
      ? `<tspan class="mute">(</tspan><tspan class="blue b">HEAD -&gt;</tspan><tspan class="red b"> main</tspan><tspan class="mute">)</tspan> `
      : '';
    const fixed = 8 + (head ? 15 : 0) + e.as.length + 2;
    let msg = e.msg;
    if (fixed + msg.length > MAX) msg = msg.slice(0, MAX - fixed - 1).trimEnd() + '…';
    body.push(
      `<g class="row" style="animation-delay:${delay}s">${node}${ring}` +
        `<text x="64" y="${y}" font-size="12.5"><tspan class="pink">${e.sha}</tspan> ${headTag}` +
        `<tspan class="b">${esc(e.as)}</tspan><tspan class="dim">: ${esc(msg)}</tspan></text>` +
        `<text x="812" y="${y}" text-anchor="end" class="mute">${monthYear(e.date)}</text></g>`,
    );
  });

  const css = [
    `.trail{stroke-dasharray:${len};animation:trail 1.4s cubic-bezier(.4,0,.2,1) .15s backwards}`,
    `@keyframes trail{from{stroke-dashoffset:${len}}}`,
    `.row{animation:row .6s cubic-bezier(.2,.7,.2,1) backwards}`,
    `@keyframes row{from{opacity:0;transform:translateX(-10px)}}`,
    `.flow{stroke-dashoffset:18;animation:flow 3.2s cubic-bezier(.5,0,.5,1) 1.6s infinite;opacity:0}`,
    `@keyframes flow{0%{stroke-dashoffset:18;opacity:1}85%{opacity:1}100%{stroke-dashoffset:${-len};opacity:0}}`,
    `.ping{transform-box:fill-box;transform-origin:center;animation:ping 2.2s ease-out 1.4s infinite}`,
    `@keyframes ping{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}`,
  ].join('\n');

  return doc({ h: H, title: 'about: a git log of what I have shipped', css, body: body.join('\n') });
}
