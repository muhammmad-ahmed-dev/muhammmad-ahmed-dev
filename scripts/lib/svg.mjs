// Shared bits for every card: theme, the embedded font, a seeded RNG and small helpers.
// Cards are plain strings of SVG. GitHub shows them through <img>, so: no JS, no external
// fonts or images, CSS animations only.
import { readFileSync } from 'node:fs';

const FONT = readFileSync(new URL('../data/jetbrains-mono.woff2', import.meta.url)).toString('base64');

export const T = {
  bg: '#0a0a0c',
  tile: '#111115',
  line: '#1e1e24',
  text: '#ececf1',
  dim: '#a0a0ab',
  mute: '#62626d',
  red: '#ff3b47',
  pink: '#ff8f94',
  blue: '#4cc2ff',
  // dark -> bright, used for the portrait, bars and heatmap
  ramp: ['#320b0f', '#4d1016', '#6e141c', '#931a24', '#bb202c', '#e02b37', '#ff4f59', '#ff8f94'],
};

export const W = 840;

// JetBrains Mono advance width is 0.6em
export const cw = (size) => size * 0.6;
export const textWidth = (s, size) => [...String(s)].length * cw(size);

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const n1 = (v) => Math.round(v * 10) / 10;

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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (i) => MONTHS[i];
export const monthYear = (iso) => `${MONTHS[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;

export function doc({ w = W, h, title, css = '', body, defs = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-size="12" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
@font-face{font-family:JBM;src:url(data:font/woff2;base64,${FONT}) format('woff2');font-weight:100 800}
text{font-family:JBM,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${T.text};font-variant-ligatures:contextual}
.b{font-weight:700}.sb{font-weight:600}
.dim{fill:${T.dim}}.mute{fill:${T.mute}}.red{fill:${T.red}}.pink{fill:${T.pink}}.blue{fill:${T.blue}}
.in{animation:in .7s cubic-bezier(.2,.7,.2,1) backwards}
@keyframes in{from{opacity:0;transform:translateY(6px)}}
.blink{animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${defs ? `<defs>${defs}</defs>` : ''}
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${T.bg}" stroke="${T.line}"/>
${body}
</svg>
`;
}

// "■ about  git log --graph" style section label
export function label(x, y, name, cmd = '') {
  const nx = x + 16;
  const cx = nx + textWidth(name, 13) + 12;
  return `<rect x="${x}" y="${y - 9}" width="9" height="9" fill="${T.red}"/>` +
    `<text x="${nx}" y="${y}" font-size="13" class="b">${esc(name)}</text>` +
    (cmd ? `<text x="${cx}" y="${y}" class="mute">${esc(cmd)}</text>` : '');
}

// simple-icons are 24x24 paths
export function icon(path, x, y, size, fill) {
  const s = size / 24;
  return `<path transform="translate(${n1(x)} ${n1(y)}) scale(${s})" fill="${fill}" d="${path}"/>`;
}

// brand colours that disappear on a near-black card get pushed toward white
export function onDark(hex) {
  const n = parseInt(hex, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.35) return `#${hex}`;
  const k = lum < 0.08 ? 0.85 : 0.45;
  [r, g, b] = [r, g, b].map((c) => Math.round(c + (255 - c) * k));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// wrap text to at most `max` chars per line
export function wrap(s, max, lines = 3) {
  const out = [];
  let cur = '';
  for (const word of s.split(/\s+/)) {
    if (!cur) cur = word;
    else if ((cur + ' ' + word).length <= max) cur += ' ' + word;
    else { out.push(cur); cur = word; }
  }
  if (cur) out.push(cur);
  if (out.length > lines) {
    out.length = lines;
    out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, '') + '…';
  }
  return out;
}

export function star(cx, cy, r, fill) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${n1(cx + rad * Math.cos(a))},${n1(cy + rad * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}
