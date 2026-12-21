// hero: a portrait cut like a banknote engraving, standing in front of the name.
// Every line is one ribbon whose thickness follows the light in the photo. The lines open from
// flat, top to bottom, then the head turns a few degrees and back.
import { doc, esc, n1, T } from '../lib/svg.mjs';

export function hero({ content, portrait: p }) {
  const h = content.hero;
  const H = 500, K = 0.93, X = 148, Y = 83;
  const css = [
    `.ln{animation:ln 1.7s cubic-bezier(.3,0,.1,1) backwards}@keyframes ln{from{transform:scaleY(.03);opacity:0}}`,
    `.w{fill:${T.text}}.r{fill:${T.red}}`,
    `.in{animation:in 1s ease-out backwards}@keyframes in{from{opacity:0}}`,
  ];
  let i = 0;
  const rows = p.rows.map((row, k) => {
    const lines = ['w', 'r'].filter((c) => row[c]).map((c) => {
      const id = `t${i++}`, [now, turned] = row[c];
      css.push(`.${id}{animation:${id} 8s ease-in-out 4.5s infinite alternate}@keyframes ${id}{to{d:path("${turned}")}}`);
      return `<path class="${c} ${id}" d="${now}"/>`;
    });
    return `<g class="ln" style="transform-origin:0 ${Math.round(row.y / p.q[1])}px;animation-delay:${(0.5 + k * 0.014).toFixed(2)}s">${lines.join('')}</g>`;
  });
  const hair = p.hair.map((b) => {
    const id = `t${i++}`;
    css.push(`.${id}{animation:${id} 8s ease-in-out 4.5s infinite alternate}@keyframes ${id}{to{d:path("${b.d[1]}")}}`);
    return `<g class="in" style="animation-delay:${(0.5 + (b.y / p.pitch) * 0.014).toFixed(2)}s"><path class="w ${id}" d="${b.d[0]}"/></g>`;
  });
  const LX = 24, RX = 816;
  const right = h.covers.flatMap(([a, b], k) => [
    `<text x="${RX}" y="${284 + k * 62}" text-anchor="end" font-size="20" class="b">${esc(a)}</text>`,
    `<text x="${RX}" y="${307 + k * 62}" text-anchor="end" font-size="17" class="dim">${esc(b)}</text>`,
  ]);
  const body = [
    `<text x="${LX - 6}" y="214" font-size="250" class="x" textLength="798" lengthAdjust="spacing">${esc(h.name)}</text>`,
    `<g transform="translate(${X} ${Y}) scale(${K})"><path d="${p.outline}" fill="${T.bg}"/><g transform="scale(${p.q.join(' ')})">${rows.join('')}${hair.join('')}</g></g>`,
    `<g class="in" style="animation-delay:2.2s"><text x="${LX}" y="284" font-size="23" class="b">${esc(h.full)}</text>`,
    ...h.role.map((l, k) => `<text x="${LX}" y="${n1(310 + k * 23)}" font-size="17.5" class="dim">${esc(l)}</text>`),
    `</g><g class="in" style="animation-delay:2.6s">${right.join('')}</g>`,
  ];
  return doc({ h: H, title: `${h.full}. ${h.role.join(' ')}`, css: css.join('\n'), body: body.join('\n') });
}
