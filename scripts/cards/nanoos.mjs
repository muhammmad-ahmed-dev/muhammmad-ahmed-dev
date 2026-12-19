// nanoos: an 80x25 text-mode screen that boots, runs `help`, then plays snake.
// Strings and layout follow the OS itself (Apps/shell.asm); only the timing is mine.
import { doc, label, esc, wrap, pixelTitle, trace, n1, T } from '../lib/svg.mjs';
import { pixelText } from '../lib/pixelfont.mjs';

const VGA = { green: '#55ff55', cyan: '#55ffff', red: '#ff5555', yellow: '#ffff55', grey: '#aaaaaa', white: '#ffffff' };
const CW = 6.24, RH = 11.2, FS = 10.4; // one text cell
const LOOP = 20;
const pct = (s) => +((s / LOOP) * 100).toFixed(2);

const HELP = [
  ['[System & Core]', 'green', [
    ['help', 'This screen'], ['about', 'OS info'], ['clear', 'Clear screen'],
    ['ver', 'OS version'], ['time', 'Current time'], ['date', 'Current date'],
    ['uptime', 'System uptime'], ['mem', 'Memory info'], ['regs', 'CPU registers'],
    ['ps', 'Running tasks'], ['reboot', 'Restart'], ['shutdown', 'Power off']]],
  ['[Simulated Filesystem]', 'cyan', [
    ['ls', 'List files'], ['cd', 'Change dir'], ['pwd', 'Current dir'],
    ['mkdir', 'Create dir'], ['rmdir', 'Remove dir'], ['touch', 'Create file'],
    ['rm', 'Delete file'], ['cat', 'View file'], ['files', 'File browser']]],
  ['[Apps & Utilities]', 'yellow', [
    ['calc', 'Calculator'], ['snake', 'Snake game'], ['morse', 'Text to morse'],
    ['paint', 'Text paint'], ['clock', 'Large clock'], ['play', 'Sound player']]],
];

export function nanoos({ content }) {
  const s = content.nanoos;
  const H = 374;
  const X = 26, Y = 52, SW = n1(80 * CW), SH = n1(25 * RH);
  const at = (row, col) => [n1(X + 8 + col * CW), n1(Y + 8 + row * RH + 8.6)];
  const vt = (row, col, text, color, extra = '') => {
    const [x, y] = at(row, col);
    return `<text xml:space="preserve" x="${x}" y="${y}" font-size="${FS}" style="fill:${VGA[color]}"${extra}>${esc(text)}</text>`;
  };
  const css = [];
  // an element that is only visible between two moments of the loop
  let n = 0;
  const during = (from, to, inner) => {
    const id = `w${n++}`;
    const frames = [[0, from === 0 ? 1 : 0], [pct(from), 1], [pct(to), to >= LOOP ? 1 : 0]];
    css.push(`.${id}{animation:${id} ${LOOP}s steps(1) infinite}@keyframes ${id}{${frames.map(([p, o]) => `${p}%{opacity:${o}}`).join('')}${to >= LOOP ? '' : '100%{opacity:0}'}}`);
    return `<g class="${id}">${inner}</g>`;
  };
  // text typed one character at a time, with a cursor at the end
  const typed = (row, col, text, from, speed = 0.16) =>
    [...text].map((ch, i) => during(from + i * speed, LOOP, vt(row, col + i, ch, 'white'))).join('');
  const prompt = (row) => vt(row, 1, 'nano:', 'green') + vt(row, 6, '/', 'cyan') + vt(row, 7, '>', 'white');

  const chrome =
    vt(0, 1, 'NanoOS v3.0   32-bit Protected Mode   NASM Assembly   x86 IA-32', 'red') +
    vt(24, 1, 'ls cd pwd mkdir touch rm cat ver time date mem regs echo color ps logo snake', 'red');

  // 1. boot: logo, progress bar, done
  const logo = pixelText('NANOOS');
  const LP = 7.2, lx = X + 8 + SW / 2 - (logo.cols * LP) / 2, ly = Y + 74;
  const BW = 40 * CW, bx = X + 8 + SW / 2 - BW / 2, by = Y + 8 + 13.2 * RH;
  css.push(`.bar{transform-origin:${n1(bx)}px 0;animation:bar ${LOOP}s infinite}@keyframes bar{0%,${pct(0.5)}%{transform:scaleX(0);animation-timing-function:steps(20)}${pct(3.2)}%,100%{transform:scaleX(1)}}`);
  const boot = during(0, 4.6,
    logo.cells.map((c) => `<rect x="${n1(lx + c.col * LP)}" y="${n1(ly + c.row * LP)}" width="6.2" height="6.2" fill="${c.row < 4 ? VGA.cyan : VGA.yellow}"/>`).join('') +
      vt(13, 18, '[', 'white') + vt(13, 61, ']', 'white') +
      `<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(BW)}" height="${RH - 2}" fill="${VGA.cyan}" class="bar"/>` +
      during(3.3, 4.6, vt(15, 22, 'System booted successfully! Enjoy.', 'green')));

  // 2. shell: type help, read it, type snake
  const lines = [];
  let row = 5;
  lines.push(during(6.1, 11.2, vt(3, 28, '=== NanoOS Commands ===', 'green')));
  HELP.forEach(([head, color, cmds], g) => {
    const block = [vt(row++, 3, head, 'green')];
    for (let i = 0; i < cmds.length; i += 3) {
      cmds.slice(i, i + 3).forEach(([c, d], k) => block.push(vt(row, 4 + k * 26, c, color === 'green' ? 'green' : color), vt(row, 13 + k * 26, `- ${d}`.slice(0, 16), 'grey')));
      row++;
    }
    row++;
    lines.push(during(6.25 + g * 0.2, 11.2, block.join('')));
  });
  const shell =
    during(4.6, 11.2, prompt(1) + typed(1, 9, 'help', 5.1)) +
    lines.join('') +
    during(6.9, 11.2, prompt(22) + typed(22, 9, 'snake', 9.6));

  // 3. snake: same start cell, food and border as cmd_snake
  const G0 = 11.2, G1 = LOOP;
  const path = [[36, 12], [46, 12], [46, 10], [20, 10], [12, 10], [12, 17], [52, 17], [62, 17], [62, 6], [34, 6], [34, 13], [44, 13]];
  const dist = path.map((p, i) => (i ? Math.abs(p[0] - path[i - 1][0]) + Math.abs(p[1] - path[i - 1][1]) : 0));
  const total = dist.reduce((a, b) => a + b, 0);
  const tick = (G1 - G0 - 0.6) / total;
  let t = G0 + 0.3;
  const when = {};
  const frames = path.map((p, i) => {
    t += dist[i] * tick;
    when[p.join()] = t;
    const step = dist[i + 1] ? `;animation-timing-function:steps(${dist[i + 1]})` : '';
    return `${pct(t)}%{transform:translate(${n1((p[0] - path[0][0]) * CW)}px,${n1((p[1] - path[0][1]) * RH)}px)${step}}`;
  });
  css.push(`.sn{animation:sn ${LOOP}s infinite}@keyframes sn{0%{transform:none}${frames.join('')}100%{transform:translate(${n1((44 - 36) * CW)}px,${RH}px)}}`);
  const cell = (c, r, fill, extra = '') => {
    const [x, y] = at(r, c);
    return `<rect x="${x}" y="${n1(y - 7)}" width="${CW - 1}" height="6.4" fill="${fill}"${extra}/>`;
  };
  const eat1 = when['20,10'], eat2 = when['52,17'];
  const seg = (i) => cell(path[0][0], path[0][1], i ? VGA.green : '#b4ffb4', ` class="sn" style="animation-delay:${(i * tick).toFixed(3)}s"`);
  const hash = (r) => vt(r, 0, '#'.repeat(79), 'green');
  const game = during(G0, G1,
    `<rect x="${X}" y="${Y}" width="${SW + 16}" height="${SH + 16}" fill="#000"/>` +
      hash(0) + hash(24) +
      Array.from({ length: 23 }, (_, i) => vt(i + 1, 0, '#', 'green') + vt(i + 1, 78, '#', 'green')).join('') +
      during(G0, eat1, vt(1, 2, 'Score: 0', 'red') + cell(20, 10, VGA.red)) +
      during(eat1, eat2, vt(1, 2, 'Score: 1', 'red') + cell(52, 17, VGA.red)) +
      during(eat2, G1, vt(1, 2, 'Score: 2', 'red') + cell(50, 13, VGA.red)) +
      [0, 1, 2, 3, 4].map(seg).join('') + during(eat1, G1, seg(5)) + during(eat2, G1, seg(6)));

  const body = [
    label(26, 32, 'nanoos', 'qemu-system-i386 -fda nanoos.img'),
    `<text x="812" y="32" text-anchor="end" class="mute">bare metal · 80x25 text mode</text>`,
    `<rect x="${X}" y="${Y}" width="${SW + 16}" height="${SH + 16}" rx="6" fill="#000"/>`,
    `<g clip-path="url(#crt)">${chrome}<g class="st">${boot}${shell}</g><g>${game}</g>` +
      `<rect x="${X}" y="${Y}" width="${SW + 16}" height="${SH + 16}" fill="url(#lines)"/>` +
      `<rect x="${X}" y="${Y - 70}" width="${SW + 16}" height="70" fill="url(#roll)" class="roll"/></g>`,
    `<rect x="${X}" y="${Y}" width="${SW + 16}" height="${SH + 16}" rx="6" fill="none" stroke="#2c2c34"/>`,
  ];

  // right column
  const RX = X + SW + 16 + 22;
  const title = pixelTitle(s.title, RX, Y + 2, 6.6);
  body.push(title.el);
  let y = Y + 72;
  wrap(s.desc, 34, 4).forEach((l) => { body.push(`<text x="${RX}" y="${y}" class="dim">${esc(l)}</text>`); y += 18; });
  y += 10;
  s.facts.forEach(([num, what], i) => {
    const fx = RX + (i % 2) * 132, fy = y + Math.floor(i / 2) * 50;
    body.push(
      `<line x1="${fx}" y1="${fy}" x2="${fx + 116}" y2="${fy}" stroke="${T.line}"/>`,
      `<line x1="${fx}" y1="${fy}" x2="${fx + 116}" y2="${fy}" stroke="${T.red}" stroke-dasharray="24 116" class="run" style="animation-delay:${i * 0.45}s"/>`,
      `<text x="${fx}" y="${fy + 24}" font-size="18" class="b">${esc(num)}</text>`,
      `<text x="${fx}" y="${fy + 39}" font-size="10.5" class="mute">${esc(what)}</text>`,
    );
  });
  y += 122;
  s.notes.forEach((l) => { body.push(`<text x="${RX}" y="${y}" font-size="11.5" class="dim">${esc(l)}</text>`); y += 17; });
  const tr = trace(840, H, -4, 10);
  body.push(tr.el);

  css.push(
    `text[style]{font-variant-ligatures:none}`,
    `.roll{animation:roll 6s linear infinite}@keyframes roll{to{transform:translateY(${SH + 90}px)}}`,
    `.run{animation:run 3.6s linear infinite}@keyframes run{from{stroke-dashoffset:24}to{stroke-dashoffset:-116}}`,
    // without animation only the last scene (snake) should show
    `@media (prefers-reduced-motion:reduce){.st{display:none}}`,
    title.css, tr.css,
  );
  const defs =
    `<clipPath id="crt"><rect x="${X}" y="${Y}" width="${SW + 16}" height="${SH + 16}" rx="6"/></clipPath>` +
    `<pattern id="lines" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity=".28"/></pattern>` +
    `<linearGradient id="roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".07"/></linearGradient>`;
  return doc({ h: H, title: `${s.title}: ${s.desc}`, css: css.join('\n'), defs, body: body.join('\n') });
}
