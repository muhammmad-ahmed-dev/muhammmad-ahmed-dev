// journey: repos in the order they were created, with a pixel walker crossing the timeline.
import { doc, label, esc, monthYear, n1, T } from '../lib/svg.mjs';

// 9x11 sprite, two walking frames: h hair, s skin, r hoodie, d trousers, w shoes
const BODY = ['..hhhhh..', '..hssss..', '..hssss..', '...sss...', '..rrrrr..', '.rrrrrrr.', '.srrrrrs.', '..ddddd..'];
const LEGS = [['..dd.dd..', '.dd...dd.', '.ww...ww.'], ['...ddd...', '...ddd...', '...www...']];
const INK = { h: '#5a141b', s: '#ffc2c5', r: T.red, d: '#8e8e99', w: '#f2f2f5' };
const sprite = (rows, px) =>
  rows.flatMap((row, y) => [...row].map((c, x) => (INK[c] ? `<rect x="${n1(x * px)}" y="${n1(y * px)}" width="${px}" height="${px}" fill="${INK[c]}"/>` : ''))).join('');

export function journey({ data, content }) {
  const made = new Map(data.repos.map((r) => [r.name, r.createdAt]));
  const stops = content.journey
    .filter((j) => made.get(j.repo))
    .map((j) => ({ ...j, date: made.get(j.repo) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  // the last stop is whatever was pushed most recently
  const [repo, head] = Object.entries(data.heads).sort((a, b) => b[1].date.localeCompare(a[1].date))[0];
  const last = content.log.find((l) => l.repo === repo);
  stops.push({ as: last.as, tag: 'latest push', date: head.date, now: true });

  const H = 214, AX = 126, X0 = 88, X1 = 776, LOOP = 16;
  const step = (X1 - X0) / (stops.length - 1);
  const body = [
    label(26, 32, 'journey', 'ls -t --reverse ~/projects'),
    `<text x="812" y="32" text-anchor="end" class="mute">${monthYear(stops[0].date)} — now</text>`,
    `<line x1="26" y1="${AX}" x2="814" y2="${AX}" stroke="${T.ramp[2]}" stroke-width="2"/>`,
    `<line x1="26" y1="${AX}" x2="814" y2="${AX}" stroke="${T.red}" stroke-width="2" class="path"/>`,
  ];
  stops.forEach((s, i) => {
    const x = X0 + i * step, up = i % 2 === 0;
    const at = `animation-delay:${(((x - 26) / 788) * LOOP * 0.9).toFixed(2)}s`;
    const ty = up ? 64 : 172;
    body.push(
      `<line x1="${n1(x)}" y1="${up ? 86 : AX + 8}" x2="${n1(x)}" y2="${up ? AX - 8 : 158}" stroke="${T.line}"/>`,
      `<rect x="${n1(x - 5)}" y="${AX - 5}" width="10" height="10" fill="${s.now ? T.red : T.bg}" stroke="${T.red}" stroke-width="1.5" class="${s.now ? '' : 'node'}" style="${at}"/>`,
      s.now ? `<rect x="${n1(x - 5)}" y="${AX - 5}" width="10" height="10" fill="none" stroke="${T.red}" class="ping"/>` : '',
      `<g text-anchor="middle"><text x="${n1(x)}" y="${ty}" font-size="11.5" class="b${s.now ? ' red' : ''}">${esc(s.as)}</text>` +
        `<text x="${n1(x)}" y="${ty + 15}" font-size="10" class="mute">${esc(s.tag)}${s.now ? '' : ` · ${monthYear(s.date).slice(0, 3).toLowerCase()} '${s.date.slice(2, 4)}`}</text></g>`,
    );
  });
  const px = 2.9;
  body.push(
    `<g class="walk"><g class="bob"><g transform="translate(0 ${n1(AX - 1 - 11 * px)})">${sprite(BODY, px)}` +
      LEGS.map((l, i) => `<g class="leg${i}" transform="translate(0 ${n1(8 * px)})">${sprite(l, px)}</g>`).join('') +
      `</g></g></g>`,
  );
  const css = [
    `.walk{transform:translateX(${X1 - 13}px);animation:walk ${LOOP}s linear infinite}@keyframes walk{0%{transform:translateX(14px);opacity:0}2%,90%{opacity:1}90%{transform:translateX(802px)}93%,100%{transform:translateX(802px);opacity:0}}`,
    `.bob{animation:bob .5s steps(1) infinite}@keyframes bob{50%{transform:translateY(-1.5px)}}`,
    `.leg1{opacity:0;animation:leg .5s steps(1) infinite}.leg0{animation:leg .5s steps(1) -.25s infinite}@keyframes leg{0%{opacity:0}50%{opacity:1}}`,
    `.path{stroke-dasharray:788;animation:path ${LOOP}s linear infinite}@keyframes path{0%{stroke-dashoffset:788;opacity:1}90%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}`,
    `.node{animation:node ${LOOP}s ease-out infinite}@keyframes node{0%{fill:#fff}5%,80%{fill:${T.red}}95%,100%{fill:${T.bg}}}`,
    `.ping{transform-box:fill-box;transform-origin:center;animation:ping 2s ease-out infinite}@keyframes ping{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(2.8)}}`,
  ].join('\n');
  return doc({ h: H, title: `journey: ${stops.map((s) => s.as).join(', ')}`, css, body: body.join('\n') });
}
