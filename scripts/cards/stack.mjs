// stack: ls ~/stack, one row per folder, brand icons on dark tiles.
import { doc, label, esc, icon, onDark, n1, T } from '../lib/svg.mjs';

const TILE = 44, PITCH = 86, X0 = 132, ROW = 80, TOP = 60;

// marks simple-icons doesn't carry
const custom = {
  csharp: (x, y) => `<text x="${x + TILE / 2}" y="${y + 28}" text-anchor="middle" font-size="16" class="b" fill="#b98ae0" style="fill:#b98ae0">C#</text>`,
  asm: (x, y) =>
    `<rect x="${x + 11}" y="${y + 12}" width="22" height="20" rx="2" fill="none" stroke="${T.pink}" stroke-width="1.6"/>` +
    [0, 1, 2].map((i) => `<rect x="${x + 15 + i * 6}" y="${y + 8}" width="2" height="4" fill="${T.pink}"/><rect x="${x + 15 + i * 6}" y="${y + 32}" width="2" height="4" fill="${T.pink}"/>`).join('') +
    `<text x="${x + TILE / 2}" y="${y + 25.5}" text-anchor="middle" font-size="8" class="b" style="fill:${T.pink}">x86</text>`,
};

export function stack({ content, icons }) {
  const H = TOP + content.stack.length * ROW + 6;
  const body = [label(26, 36, 'stack', 'ls ~/stack/*')];
  let k = 0;
  content.stack.forEach((row, r) => {
    const y = TOP + r * ROW;
    body.push(`<text x="28" y="${y + 27}" font-size="13" class="blue b in" style="animation-delay:${(0.1 + r * 0.15).toFixed(2)}s">${esc(row.dir)}</text>`);
    row.items.forEach((id, i) => {
      const x = X0 + i * PITCH;
      const delay = (0.2 + k++ * 0.035).toFixed(3);
      const mark = custom[id]
        ? custom[id](x, y)
        : icon(icons[id].path, x + 11, y + 11, 22, onDark(icons[id].hex));
      body.push(
        `<g class="tile" style="animation-delay:${delay}s">` +
          `<rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="9" fill="${T.tile}" stroke="${T.line}"/>${mark}` +
          `<text x="${n1(x + TILE / 2)}" y="${y + TILE + 16}" text-anchor="middle" font-size="10.5" class="dim">${esc(content.stackLabels[id])}</text></g>`,
      );
    });
  });
  const css = [
    `.tile{animation:tile .5s cubic-bezier(.3,1.4,.5,1) backwards}`,
    `@keyframes tile{from{opacity:0;transform:translateY(10px)}}`,
  ].join('\n');
  const names = content.stack.flatMap((r) => r.items.map((i) => content.stackLabels[i])).join(', ');
  return doc({ h: H, title: `stack: ${names}`, css, body: body.join('\n') });
}
