// layers: one sheet per level of the stack, each carrying real content from my own repos.
// A signal leaves the browser, drops through every sheet and comes back up.
import { readFileSync } from 'node:fs';
import { doc, esc, n1, T } from '../lib/svg.mjs';
import { U, V, still } from '../lib/iso.mjs';

const SW = 400, SD = 240, GAP = 73, E = 24, F = 114;
const HIT = [330, 205];
const LOOP = 15;

export function layers({ content }) {
  const L = content.layers, code = JSON.parse(readFileSync(new URL('../data/layers.json', import.meta.url), 'utf8'));
  const shot = readFileSync(new URL('../data/layer-browser.webp', import.meta.url)).toString('base64');
  const at = (i, x, y) => [n1(E + U[0] * x + V[0] * y), n1(F + i * GAP + U[1] * x + V[1] * y)];
  const last = L.length - 1, step = 1, down = (i) => 0.8 + i * step, up = (i) => 0.8 + last * step + 1.2 + (last - i) * step;
  const pc = (s) => +((s / LOOP) * 100).toFixed(2);
  const css = [], out = [];
  const flash = (i) => {
    const hits = i === last ? [[down(i), up(i)]] : [[down(i), down(i)], [up(i), up(i)]];
    return `0%{opacity:0}` + hits.map(([a, b]) => `${pc(a - 0.08)}%{opacity:0}${pc(a)}%,${pc(b)}%{opacity:1}${pc(b + 1)}%{opacity:0}`).join('') + `100%{opacity:0}`;
  };
  const wire = (i, y0, y1) => {
    const x = at(0, ...HIT)[0], d = n1(y1 - y0);
    const id = `p${i + 1}`, a = down(i + 1) - step, b = down(i + 1), c = i < 0 ? up(0) : up(i + 1), e = c + step;
    css.push(`.${id}{animation:${id} ${LOOP}s linear infinite}@keyframes ${id}{0%,${pc(Math.max(a, 0.01))}%{transform:none;opacity:0}${pc(Math.max(a, 0.01) + 0.02)}%{transform:none;opacity:1}${pc(b)}%{transform:translateY(${d}px);opacity:1}${pc(b + 0.02)}%,${pc(c)}%{transform:translateY(${d}px);opacity:0}${pc(c + 0.02)}%{transform:translateY(${d}px);opacity:1}${pc(e)}%{transform:none;opacity:1}${pc(e + 0.02)}%,100%{transform:none;opacity:0}}`);
    return `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${T.red}" stroke-width="1.6"/><circle cx="${x}" cy="${y0}" r="5" fill="${T.red}" class="${id}"/>`;
  };
  for (let i = last; i >= 0; i--) {
    const s = L[i];
    const [ax, ay] = at(i, 0, SD), [bx, by] = at(i, SW, SD), [zx, zy] = at(i, 0, 0);
    css.push(`.f${i}{opacity:0;animation:f${i} ${LOOP}s linear infinite}@keyframes f${i}{${flash(i)}}`);
    const face = s.code
      ? `<rect width="${SW}" height="${SD}" fill="#131317"/><g class="m">` +
        [s.file, ...code[s.code]].slice(0, 15).map((l, k) => `<text xml:space="preserve" x="16" y="${22 + k * 15.2}" font-size="11" class="${k ? (/^\s*(\/\/|;)/.test(l) ? 'mute' : 'dim') : 'b'}">${esc(l.length > 58 ? `${l.slice(0, 57)}…` : l)}</text>`).join('') + '</g>'
      : `<image href="data:image/webp;base64,${shot}" width="${SW}" height="${SD}" preserveAspectRatio="xMidYMin slice"/>`;
    // edge, face, and the glow when the signal lands
    // the sheet falls into place once, and gives a little every time the signal lands
    css.push(`.d${i}{animation:d${i} ${LOOP}s linear infinite}@keyframes d${i}{0%{transform:none}${[...new Set([down(i), up(i)])].map((a) => `${pc(a - 0.02)}%{transform:none}${pc(a + 0.14)}%{transform:translateY(7px)}${pc(a + 0.7)}%{transform:none}`).join('')}100%{transform:none}}`);
    out.push(
      `<g class="drop" style="animation-delay:${(0.05 + (last - i) * 0.13).toFixed(2)}s"><g class="d${i}">`,
      `<path d="M${zx} ${zy}L${ax} ${ay}L${bx} ${by}v5L${ax} ${ay + 5}L${zx} ${zy + 5}Z" fill="${s.code ? '#2b2b32' : '#bdbcb8'}"/>`,
      `<g transform="matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${E} ${F + i * GAP})">${face}<rect x=".5" y=".5" width="${SW - 1}" height="${SD - 1}" fill="none" stroke="${s.code ? '#34343c' : '#fff'}"/>` +
        `<g class="f${i}"><rect width="${SW}" height="${SD}" fill="none" stroke="${T.red}" stroke-width="2.5"/><circle cx="${HIT[0]}" cy="${HIT[1]}" r="15" fill="none" stroke="${T.red}" stroke-width="2.5"/></g>` +
        `<circle cx="${HIT[0]}" cy="${HIT[1]}" r="6" fill="${T.red}"/></g></g></g>`,
    );
    const [, hy] = at(i, ...HIT);
    out.push(wire(i - 1, i ? at(i - 1, ...HIT)[1] : 0, hy));
    const ly = by, tx = 560;
    out.push(
      `<line x1="${bx + 6}" y1="${ly}" x2="${tx - 12}" y2="${ly}" stroke="${T.line}" stroke-width="1.5"/><line x1="${bx + 6}" y1="${ly}" x2="${tx - 12}" y2="${ly}" stroke="${T.red}" stroke-width="1.5" class="f${i}"/>`,
      `<text x="${tx}" y="${n1(ly + 3)}" font-size="19" class="x" letter-spacing="-.2">${esc(s.name)}</text>`,
      ...s.tools.map((t, k) => `<text x="${tx}" y="${n1(ly + 22 + k * 17)}" font-size="13.5" class="dim">${esc(t)}</text>`),
    );
  }
  const H = Math.round(at(last, 0, SD)[1] + 34);
  return doc({ h: H, title: `The stack, from the browser down to assembly: ${L.map((l) => `${l.name} (${l.tools.join(' ')})`).join(', ')}`, css: [still, ...css].join('\n'), body: out.join('\n') });
}
