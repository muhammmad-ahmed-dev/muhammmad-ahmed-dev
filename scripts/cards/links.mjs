// link buttons
import { doc, esc, icon, T } from '../lib/svg.mjs';

export function linkCard({ link, data, icons }) {
  const w = 264, h = 66;
  const handle = link.handle.replace('{repos}', data.user.publicRepos);
  const mark = link.id === 'linkedin'
    ? `<rect x="18" y="21" width="24" height="24" rx="4" fill="${T.text}"/><text x="30" y="38.5" text-anchor="middle" font-size="15" class="x" style="fill:${T.bg}">in</text>`
    : icon(icons[link.id].path, 18, 21, 24, T.text);
  const body = [
    mark,
    `<text x="56" y="31" font-size="16" class="b">${esc(link.label)}</text>`,
    `<text x="56" y="49" font-size="13" class="dim">${esc(handle)}</text>`,
    `<path d="M228 33h14m-5-5l5 5l-5 5" fill="none" stroke="${T.red}" stroke-width="2" class="go"/>`,
  ];
  return doc({ w, h, title: `${link.label}: ${handle}`, css: '.go{animation:go 2.4s cubic-bezier(.5,0,.1,1) infinite}@keyframes go{0%,55%,100%{transform:none}75%{transform:translateX(7px)}}', body: body.join('\n') });
}
