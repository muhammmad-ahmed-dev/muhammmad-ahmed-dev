// Shared bits for every card: theme, the embedded fonts and small helpers.
// Cards are plain strings of SVG. GitHub shows them through <img>, so: no JS, no external
// fonts or images, CSS animations only.
import { readFileSync } from 'node:fs';

const read = (f, enc) => readFileSync(new URL(`../data/${f}`, import.meta.url), enc);
const SANS = read('hanken-grotesk.woff2', 'base64');
const MONO = read('jetbrains-mono.woff2', 'base64');
const WIDTHS = JSON.parse(read('hanken-widths.json', 'utf8'));

// off-white on near-black. Red is the one accent, so it is used for one thing per card.
export const T = {
  bg: '#0a0a0c',
  tile: '#121216',
  line: '#26262c',
  text: '#ecebe8',
  dim: '#b0afab',
  mute: '#85847f',
  red: '#ff3b47',
};

export const W = 840;

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const n1 = (v) => Math.round(v * 10) / 10;

// Hanken Grotesk is proportional: widths per weight come from the font itself
export const measure = (s, size, weight = 400) => [...String(s)].reduce((a, c) => a + (WIDTHS[weight][c] ?? 0.55), 0) * size;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (i) => MONTHS[i];
export const monthYear = (iso) => `${MONTHS[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;

export function doc({ w = W, h, title, css = '', body, defs = '', frame = true }) {
  const mono = body.includes('class="m"');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-size="14" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
@font-face{font-family:HG;src:url(data:font/woff2;base64,${SANS}) format('woff2');font-weight:400 800}
${mono ? `@font-face{font-family:JBM;src:url(data:font/woff2;base64,${MONO}) format('woff2');font-weight:100 800}` : ''}
text{font-family:HG,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:${T.text}}
.m text{font-family:JBM,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-ligatures:none}
.b{font-weight:700}.sb{font-weight:600}.x{font-weight:800}
.dim{fill:${T.dim}}.mute{fill:${T.mute}}.red{fill:${T.red}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>${frame ? `<clipPath id="card"><rect width="${w}" height="${h}" rx="10"/></clipPath>` : ''}${defs}</defs>
<g${frame ? ' clip-path="url(#card)"' : ''}><rect width="${w}" height="${h}" fill="${T.bg}"/>
${body}
</g>
${frame ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="9.5" fill="none" stroke="${T.line}"/>` : ''}
</svg>
`;
}

// simple-icons are 24x24 paths
export function icon(path, x, y, size, fill) {
  return `<path transform="translate(${n1(x)} ${n1(y)}) scale(${size / 24})" fill="${fill}" d="${path}"/>`;
}

// wrap text to a pixel width
export function wrap(s, width, size = 14, lines = 4, weight = 400) {
  const out = [];
  let cur = '';
  for (const word of s.split(/\s+/)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(next, size, weight) > width) { out.push(cur); cur = word; } else cur = next;
  }
  if (cur) out.push(cur);
  if (out.length > lines) throw new Error(`text needs ${out.length} lines, only ${lines} fit: ${s}`);
  return out;
}

// the words beside every project screen: title, one sentence, four numbers, two notes
export function panel({ x, y, w, h, title, desc, facts, notes, foot }) {
  const out = [`<text x="${x - 1}" y="${y + 23}" font-size="30" class="x" letter-spacing="-.6">${esc(title)}</text>`];
  let cy = y + 53;
  for (const l of wrap(desc, w, 14.5, 4)) { out.push(`<text x="${x}" y="${cy}" font-size="14.5" class="dim">${esc(l)}</text>`); cy += 20; }
  const col = (w + 16) / 2, end = y + h, foots = notes.length + (foot ? 1 : 0);
  const fy = Math.max(cy + 2, end - foots * 18 - 104);
  facts.forEach(([num, what], i) => {
    const fx = n1(x + (i % 2) * col), ty = fy + Math.floor(i / 2) * 48;
    out.push(
      `<text x="${fx}" y="${n1(ty + 19)}" font-size="21" class="b">${esc(num)}</text>`,
      `<text x="${fx}" y="${n1(ty + 35)}" font-size="12.5" class="mute">${esc(what)}</text>`,
    );
  });
  notes.forEach((l, i) => out.push(`<text x="${x}" y="${n1(end - 1 - (foots - 1 - i) * 18)}" font-size="13" class="dim">${esc(l)}</text>`));
  if (foot) out.push(`<text x="${x}" y="${end - 1}" font-size="12.5" class="mute">${esc(foot)}</text>`);
  return out.join('\n');
}

// JetBrains Mono advance width is 0.6em
export const monoWidth = (s, size) => [...String(s)].length * size * 0.6;

// mulberry32: same seed -> same layout, so a refresh only changes what the data changed
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// a horizontal line that swells with the numbers, like the lines of the portrait
export function ribbon(xs, y, thick) {
  const half = thick.map((t) => t / 2);
  const run = (pts) => pts.slice(1).map(([x, v], i) => { const m = n1((pts[i][0] + x) / 2); return `C${m} ${pts[i][1]} ${m} ${v} ${x} ${v}`; }).join('');
  const r2 = (v) => Math.round(v * 100) / 100;
  const top = xs.map((x, i) => [n1(x), r2(y - half[i])]), bot = xs.map((x, i) => [n1(x), r2(y + half[i])]).reverse();
  return `M${top[0].join(' ')}${run(top)}L${bot[0].join(' ')}${run(bot)}Z`;
}
