// hero: a portrait cut like a banknote engraving, standing in front of the name.
// Every line is one ribbon whose thickness follows the light in the photo. The lines fly in
// from both sides and lock into the face, the letters stand up behind it, and a red scan line
// passes over. The face itself never bends: its lines only ever slide in as they are.
import { doc, esc, n1, measure, T } from '../lib/svg.mjs';

export function hero({ content, portrait: p }) {
  const h = content.hero, LOOP = 11;
  const H = 500, K = 0.93, X = 148, Y = 83, LX = 24, RX = 816, BASE = 214, FS = 250;
  const css = [
    `.w{fill:var(--w,${T.text})}.r{fill:var(--r,${T.red})}`,
    // rows live in a 1/10 px space
    `.l,.q{animation:l 1.15s cubic-bezier(.16,1,.3,1) backwards}.q{animation-name:q}@keyframes l{from{transform:translateX(-5200px);opacity:0}}@keyframes q{from{transform:translateX(5200px);opacity:0}}`,
    `.in{animation:in .9s cubic-bezier(.16,1,.3,1) backwards}@keyframes in{from{opacity:0;transform:translateY(16px)}}`,
    `.fade{animation:fade .5s .5s backwards}@keyframes fade{from{opacity:0}}`,
    // letters: lying on the ground, then up. Later in the loop they drop and rise again in turn.
    `.up{animation:up .8s cubic-bezier(.2,1.3,.4,1) backwards}@keyframes up{from{transform:skewX(-58deg) scaleY(.02)}to{transform:skewX(0deg) scaleY(1)}}`,
    `.nod{animation:nod ${LOOP}s infinite}@keyframes nod{0%,62%{transform:skewX(0deg) scaleY(1);animation-timing-function:cubic-bezier(.6,0,.9,.4)}66%{transform:skewX(-58deg) scaleY(.02);animation-timing-function:cubic-bezier(.2,1.3,.4,1)}73%,100%{transform:skewX(0deg) scaleY(1)}}`,
    `.far{animation:far 9s ease-in-out infinite alternate}@keyframes far{from{transform:translateX(-5px)}to{transform:translateX(5px)}}`,
    `.band{animation:band ${LOOP}s linear infinite}@keyframes band{0%,30%{transform:translateY(-60px)}58%,100%{transform:translateY(${H + 60}px)}}`,
  ];
  const rows = p.rows.map((row, k) =>
    `<g class="${k % 2 ? 'l' : 'q'}" style="animation-delay:${(0.35 + k * 0.011).toFixed(2)}s">${['w', 'r'].filter((c) => row[c]).map((c) => `<path class="${c}" d="${row[c]}"/>`).join('')}</g>`);
  const hair = p.hair.map((b, k) => `<g class="${k % 2 ? 'l' : 'q'}" style="animation-delay:${(0.3 + k * 0.05).toFixed(2)}s"><path class="w" d="${b.d}"/></g>`);
  // the name, letter by letter, spread over the card
  const letters = [...h.name], wide = letters.map((c) => measure(c, FS, 800));
  const gap = (802 - wide.reduce((a, b) => a + b)) / (letters.length - 1);
  let x = LX - 7;
  const name = letters.map((c, i) => {
    const at = n1(x);
    x += wide[i] + gap;
    return `<g class="up" style="transform-origin:${at}px ${BASE}px;animation-delay:${(0.05 + i * 0.13).toFixed(2)}s"><g class="nod" style="transform-origin:${at}px ${BASE}px;animation-delay:${(i * 0.12).toFixed(2)}s"><text x="${at}" y="${BASE}" font-size="${FS}" class="x">${esc(c)}</text></g></g>`;
  });
  const right = h.covers.map(([a, b], k) =>
    `<g class="in" style="animation-delay:${(1.9 + k * 0.18).toFixed(2)}s"><text x="${RX}" y="${284 + k * 62}" text-anchor="end" font-size="20" class="b">${esc(a)}</text><text x="${RX}" y="${307 + k * 62}" text-anchor="end" font-size="17" class="dim">${esc(b)}</text></g>`);
  const place = `translate(${X} ${Y}) scale(${K})`;
  const body = [
    `<g class="far">${name.join('')}</g>`,
    `<g transform="${place}"><path d="${p.outline}" fill="${T.bg}" class="fade"/><g id="face" transform="scale(${p.q.join(' ')})">${rows.join('')}${hair.join('')}</g></g>`,
    `<g class="in" style="animation-delay:1.7s"><text x="${LX}" y="284" font-size="23" class="b">${esc(h.full)}</text>`,
    ...h.role.map((l, k) => `<text x="${LX}" y="${n1(310 + k * 23)}" font-size="17.5" class="dim">${esc(l)}</text>`),
    `</g>${right.join('')}`,
    // the scan: the same lines once more, in the other colour, seen through a moving slot
    `<g clip-path="url(#slot)" class="gone"><g transform="${place}"><path d="${p.outline}" fill="${T.bg}"/><use href="#face" style="--w:${T.red};--r:${T.text}"/></g></g>`,
    `<g class="gone"><rect y="0" width="840" height="1.6" fill="${T.red}" class="band"/></g>`,
  ];
  css.push('@media (prefers-reduced-motion:reduce){.gone{display:none}}');
  return doc({ h: H, title: `${h.full}. ${h.role.join(' ')}`, css: css.join('\n'), defs: `<clipPath id="slot"><rect y="-46" width="840" height="46" class="band"/></clipPath>`, body: body.join('\n') });
}
