// The running project screens. Each one replays what the project really does: its own log lines,
// colours and algorithms. Where a screen shows example data, the card says so.
import { readFileSync } from 'node:fs';
import { doc, esc, wrap, rng, monoWidth, n1, T } from '../lib/svg.mjs';
import { U, space, clock, scene, enter, move, shift, still, INK, PALE, HOT } from '../lib/iso.mjs';
import { SX, SY, SW, txt, box, stage } from '../lib/demo.mjs';

const X = SX + 12, row = (r) => SY + 18 + r * 14;
const GREEN = '#5fe08a', RED = '#ff5c66', GREY = '#85858f', CYAN = '#6fd3ff', AMBER = '#f5b942';
const BOLD = 'class="b"', END = 'text-anchor="end"', MID = 'text-anchor="middle"';
const ring = (cx, cy, r, w, col, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" ${extra}/>`;

// ---- ALETHEIA: a disk image copied block by block, checked, then caught with one byte changed.
// Commands, hashes and results are from a real run (32 MiB random image).
export function aletheia(a) {
  const L = 20, g = space(30, 322), k = clock(L), st = stage(L), CX = 16, CY = 8, C = 19, GO = [408, 40];
  const good = '2eec69b7d40463…', bad = 'e62d0a82d5b2e9…';
  const cube = (x, y, c, h = 9) => g.box(x * C, y * C, 0, C - 3, C - 3, h, { ...c, line: '' });
  const field = (dx, dy, c, name, sub) => {
    const [px, py] = g.P(dx, dy + CY * C + 12);
    return g.box(dx - 8, dy - 8, -8, CX * C + 13, CY * C + 13, 8, { top: '#0e0e11', front: '#1d1d22', side: '#17171b', line: '#2c2c33' }) +
      `<g transform="${g.wall(dx - 8, dy + CY * C + 5, -14)}"><text x="0" y="14" font-size="13" class="b">${name}</text><text x="${CX * C + 13}" y="14" font-size="12.5" text-anchor="end" class="mute">${sub}</text></g>`;
  };
  const DARK = { top: '#4a4a53', front: '#33333a', side: '#26262c' }, [ox, oy] = shift(...GO);
  const col = (x, c, h) => Array.from({ length: CY }, (_, y) => cube(x, y, c, h)).join('');
  const source = Array.from({ length: CX }, (_, x) => {
    const t = 3.5 + x * 0.16, c = k.key([[0, 'transform:none'], [t, `transform:none;${k.EASE}`], [t + 0.25, 'transform:translateY(-9px)'], [t + 0.6, 'transform:none'], [L, 'transform:none']]);
    return `<g class="${c}">${col(x, DARK, 9)}</g>`;
  }).reverse().join('');
  // every column flies over from the source, turns white when the hash is right
  const HIT = [10, 5];
  const copy = Array.from({ length: CX }, (_, x) => k.show(3.6 + x * 0.16, L - 0.5,
    col(x, DARK, 9) + k.show(8.2 + x * 0.05, L - 0.5, Array.from({ length: CY }, (_, y) => (x === HIT[0] && y === HIT[1] ? '' : cube(x, y, PALE, 9))).join(''), { from: 'none', dur: 0.15 }),
    { from: `translate(${n1(-ox)}px,${n1(-oy - 26)}px)`, dur: 0.75 }) + (x === HIT[0] ? k.show(10.8, L - 0.5, cube(...HIT, HOT, 34), { from: 'translateY(20px)', dur: 0.4 }) : '')).reverse().join('');
  const [hx, hy] = g.P(GO[0] + (HIT[0] + 0.4) * C, GO[1] + (HIT[1] + 0.9) * C, 0);
  const tag = k.show(11.2, L - 0.5, `<path d="M${hx} ${hy}V${n1(hy + 66)}" fill="none" stroke="${T.red}" stroke-width="1.6"/><text x="${hx}" y="${n1(hy + 83)}" text-anchor="middle" font-size="14" class="b">one byte changed</text>`, { from: 'translateY(8px)' });
  // the custody log, standing: each entry holds on to the one before
  const LX = 392, LY = -140, PWI = 142, plate = (i, t, name, hash, c) => {
    const x = LX + i * (PWI + 12), text = c === HOT ? '#fff' : T.text;
    return k.show(t, L - 0.5, (i ? `<g transform="${g.wall(x - 12, LY + 6, 34)}"><rect width="12" height="5" fill="${c === HOT ? T.red : '#6a6964'}"/></g>` : '') + g.box(x, LY, 0, PWI, 11, 52, c) +
      `<g transform="${g.wall(x, LY + 11, 52)}"><text x="10" y="21" font-size="12.5" class="b" style="fill:${text}">${name}</text><text x="10" y="39" font-size="11.5" style="fill:${c === HOT ? '#ffd9db' : T.mute}">${hash}</text></g>`, { from: 'translateY(-70px)', dur: 0.6 });
  };
  const log = plate(0, 1.4, 'Case opened', '#1', INK) + plate(1, 6.4, 'Evidence acquired', '#2  8f5c25772436…', INK) + plate(2, 14.8, 'Mismatch', '#3  cd8e3145bb0a…', HOT);
  // what is being typed, large enough to read
  const say = (from, to, cmd, res, tone) => st.during(from, to, txt(28, 440, '$', T.red, 13)) + st.typed(42, 440, cmd, from + 0.1, to, { size: 13, fill: T.text, speed: 0.03 }) + (res ? res.map(([t, s, c]) => st.during(from + t, to, txt(42, 461, s, c || T.dim, 13))).join('') : '');
  const term = `<g class="m">${say(0.3, 2.6, 'aletheia init CASE-2026-001', [[1.2, 'case initialized']])}${say(2.6, 7, 'aletheia acquire usb.raw --id EV-001', [[1.2, 'ACQ   3%   1048576 / 33554432 bytes']])}` +
    `${say(7, 10.2, 'aletheia verify EV-001', [[1.9, `verified  ${good}`, T.text]])}${say(10.2, 13, 'printf X | dd of=EV-001.raw bs=1 seek=4096', [])}${say(13, L, 'aletheia verify EV-001', [[1.7, `mismatch  ${bad}`, T.red]])}</g>`;
  const art = enter(0.05, field(0, 0, '', 'usb.raw', '32 MiB') + source) + enter(0.25, `<g>${field(...GO, '', 'EV-001.raw', 'evidence')}</g>`) + `<g transform="translate(${ox} ${oy})">${copy}</g>` + log + tag + term;
  return scene({ s: a.s, h: 496, css: [...k.css, ...st.css], art, facts: null, dw: 330 });
}

// ---- Cerberus: the target as a rack. A scan ring drops past eight units; the broken one slides out.
// Check names come from main.py, the target is an example.
export function cerberus(a) {
  const L = 18, g = space(286, 404), k = clock(L), st = stage(L), W = 196, D = 150, UH = 29, GAP = 5, N = 8;
  const T0 = 2, DT = 1.25, zOf = (i) => (N - 1 - i) * (UH + GAP);
  const checks = [['Host reachable', 'yes'], ['Open ports', '2'], ['CVE lookup', 'none'], ['Security headers', 'missing', 1], ['Admin panels', 'none'], ['XSS detection', 'vulnerable', 2], ['SQL injection', 'secure'], ['Directories', 'done']];
  const units = checks.map(([name, res, bad], i) => {
    const z = zOf(i), t = T0 + i * DT, far = bad === 2 ? -64 : bad ? -24 : 0, end = L - 0.6;
    const c = far ? k.key([[0, 'transform:none'], [t, `transform:none;${k.EASE}`], [t + 0.5, `transform:${move(far)}`], [end, `transform:${move(far)};${k.EASE}`], [L, 'transform:none']]) : '';
    const face = (ink, led) => `<g transform="${g.wall(0, D, z + UH)}"><circle cx="15" cy="${UH / 2}" r="3.6" fill="${led}"/><text x="28" y="${UH / 2 + 4.5}" font-size="12.5" class="sb" style="fill:${ink}">${name}</text>${[0, 1, 2].map((q) => `<rect x="${W - 34 + q * 8}" y="8" width="3.4" height="${UH - 16}" fill="${ink}" opacity=".35"/>`).join('')}</g>`;
    return { z, html: enter((N - i) * 0.09, `<g class="${c}">${g.box(0, 0, z, W, D, UH)}${face(T.mute, '#3a3a42')}` + k.show(t, end, (bad === 2 ? g.box(0, 0, z, W, D, UH, HOT) + face('#fff', '#fff') : face(T.text, bad ? T.red : T.text)), { from: 'none', dur: 0.12 }) + '</g>') };
  });
  // findings, joined to their unit by a line
  const list = checks.map(([name, res, bad], i) => {
    const t = T0 + i * DT + 0.1, [px, py] = g.P(W, D, zOf(i) + UH / 2), y = n1(118 + i * 31.5), x = 610;
    return k.show(t, L - 0.6, `<path d="M${n1(px + 4)} ${py}L${x - 34} ${y - 5}H${x - 10}" fill="none" stroke="${bad === 2 ? T.red : '#3a3a42'}" stroke-width="1.4"/><text x="${x}" y="${y}" font-size="14" class="dim">${name}</text><text x="816" y="${y}" text-anchor="end" font-size="14" class="b ${bad ? 'red' : ''}">${res}</text>`, { from: 'translateX(24px)' });
  }).join('');
  // the ring: back half behind the rack, front half before it
  const top = N * (UH + GAP) + 6, m = 13, ring = k.key([[0, 'transform:translateY(-30px);opacity:0'], [T0 - 0.8, `transform:translateY(-30px);opacity:0`], [T0 - 0.3, 'transform:none;opacity:1'], [T0 + (N - 1) * DT + 0.6, `transform:translateY(${top - UH / 2}px);opacity:1`], [T0 + N * DT + 0.4, `transform:translateY(${top}px);opacity:0`], [L, 'opacity:0']]);
  const arc = (pts, w) => `<g class="${ring} gone"><path d="M${pts.map((p) => g.P(...p, top).join(' ')).join('L')}" fill="none" stroke="${T.red}" stroke-width="${w}" stroke-linejoin="round"/></g>`;
  const back = arc([[-m, -m], [W + m, -m], [W + m, D + m]], 1.6), front = arc([[-m, -m], [-m, D + m], [W + m, D + m]], 2.6);
  // the report comes out at the end
  const sheet = k.show(13.4, L - 0.6, `<g transform="${g.wall(-218, 96, 132)}"><rect width="96" height="122" fill="${T.text}"/><text x="10" y="20" font-size="12.5" class="b" style="fill:${T.bg}">Audit report</text><rect x="10" y="30" width="76" height="5" fill="${T.red}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="10" y="${44 + i * 9}" width="${[76, 60, 70, 48, 74, 56][i]}" height="3.4" fill="#a9a8a4"/>`).join('')}<text x="10" y="113" font-size="11.5" class="b" style="fill:${T.bg}">PDF</text></g>`, { from: move(190, -20, 0), dur: 0.9 });
  const cmd = `<g class="m">${txt(28, 182, '>', T.red, 11.5)}${st.typed(40, 182, 'main.py http://127.0.0.1:8080', 0.4, L, { size: 11.5, fill: T.text })}${st.typed(40, 199, '--profile aggressive', 1.3, L, { size: 11.5, fill: T.text })}</g>`;
  units.sort((p, q) => p.z - q.z);
  return scene({ s: a.s, h: 492, css: [...k.css, ...st.css], art: sheet + back + units.map((u) => u.html).join('') + front + list + cmd, facts: null, dw: 252 });
}

// ---- DevScope AI: its own source as a city. One block per file, height is the file size (bytes from
// the repo), red blocks are the analyzers. The scan passes over it in the app's four stages.
export function devscope(a) {
  const files = JSON.parse(readFileSync(new URL('../data/devscope-files.json', import.meta.url), 'utf8'));
  const L = 16, ROWS = 5, C = 36, g = space(52, 322), k = clock(L), T0 = 1.4, T1 = 9;
  const max = Math.max(...Object.values(files).flat()), cols = [];
  let x = 0;
  const spans = Object.entries(files).map(([name, sizes]) => {
    const from = x;
    for (let i = 0; i < sizes.length; i += ROWS) cols.push({ x: x++, name, sizes: sizes.slice(i, i + ROWS) });
    return { name, from, to: x, x0: (x += 0.35) };
  });
  const WD = x * C, DP = ROWS * C, at = (cx) => T0 + ((T1 - T0) * cx * C) / WD;
  const tower = (c, r, size, tone) => g.box(c.x * C + 3, r * C + 3, 0, C - 7, C - 7, Math.max(3, (size / max) * 128), tone);
  const city = cols.sort((p, q) => q.x - p.x).map((c, i) => {
    const hot = c.name === 'Analyzers', lit = hot ? HOT : { top: '#ecebe8', front: '#8f8e89', side: '#66655f', line: '' };
    // tallest at the back, so nothing hides
    return enter(0.1 + (cols.length - i) * 0.035, c.sizes.map((s, r) => tower(c, r, s, { ...INK, top: '#26262c' })).join('') + k.show(at(c.x) + 0.05, L - 0.8, c.sizes.map((s, r) => tower(c, r, s, lit)).join(''), { from: 'translateY(-14px)', dur: 0.5 }));
  });
  const ground = g.box(-8, -8, -7, WD + 4, DP + 14, 7, { top: '#0f0f12', front: '#1d1d22', side: '#17171b', line: '#2c2c33' });
  const names = spans.map((s) => { const w = (s.to - s.from) * C; return `<g transform="${g.wall(s.from * C, DP + 6, -9)}"><rect y="4" width="${n1(w - 5)}" height="1.4" fill="${s.name === 'Analyzers' ? T.red : '#4a4a53'}"/><text x="0" y="20" font-size="${w < 60 ? 10.5 : 12.5}" class="${s.name === 'Analyzers' ? 'b' : 'dim'}">${s.name}</text></g>`; }).join('');
  const go = k.key([[0, 'transform:none;opacity:0'], [T0 - 0.1, 'transform:none;opacity:0'], [T0, 'transform:none;opacity:1'], [T1, `transform:${move(WD + 8)};opacity:1`], [T1 + 0.3, `transform:${move(WD + 8)};opacity:0`], [L, 'opacity:0']]);
  const beam = `<g class="${go} gone">${g.face(g.d([0, -12, 0], [0, DP + 12, 0], [0, DP + 12, 150], [0, -12, 150]), T.red, `fill-opacity=".13" stroke="${T.red}" stroke-width="1.6"`)}</g>`;
  const steps = ['Clone', 'Static review', 'Deep review', 'Report'], sw = (T1 - 0.4) / 4;
  const bar = steps.map((s, i) => {
    const px = 28 + i * 108, c = k.key([[0, 'transform:scaleX(0)'], [0.4 + i * sw, 'transform:scaleX(0)'], [0.4 + (i + 1) * sw, 'transform:scaleX(1)'], [L - 0.8, 'transform:scaleX(1)'], [L - 0.5, 'transform:scaleX(0)'], [L, 'transform:scaleX(0)']]);
    return `<rect x="${px}" y="456" width="100" height="3" fill="#2f2f36"/><rect x="${px}" y="456" width="100" height="3" fill="${T.red}" class="${c}" style="transform-origin:${px}px 0"/><text x="${px}" y="477" font-size="13" class="dim">${s}</text>`;
  }).join('');
  return scene({ s: a.s, h: 502, css: k.css, art: ground + city.join('') + names + beam + bar, facts: null, dw: 330 });
}

// ---- Quantum Vault: a letter goes into a box, the box counts down, then gives it back.
// Beside it the Bell pair from its circuit endpoint, which only ever answers 00 or 11.
export function quantum(a) {
  const L = 18, g = space(92, 376), k = clock(L), st = stage(L), W = 206, D = 150, H = 104;
  const DARKER = { top: '#0c0c0f', front: '#101014', side: '#0d0d10', line: '#34343c' };
  const pit = g.face(g.d([0, 0, H], [W, 0, H], [W, 0, 0], [0, 0, 0]), '#0c0c0f') + g.face(g.d([W, 0, H], [W, D, H], [W, D, 0], [W, 0, 0]), '#101014') + g.face(g.d([0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]), '#08080a');
  const shell = `<g stroke="#4a4a53" stroke-width="1" stroke-linejoin="round">${g.face(g.d([0, D, H], [W, D, H], [W, D, 0], [0, D, 0]), '#1b1b20')}${g.face(g.d([0, 0, H], [0, D, H], [0, D, 0], [0, 0, 0]), '#131317')}</g>`;
  // the letter: up, down into the box, up again
  const UP = move(0, 0, 132), end = L - 0.6;
  const go = k.key([[0, `transform:${UP}`], [3, `transform:${UP};${k.EASE}`], [3.8, 'transform:none'], [9.7, `transform:none;${k.EASE}`], [10.7, `transform:${UP}`], [L, `transform:${UP}`]]);
  const letter = `<g class="${go}"><g transform="${g.wall(28, 78, 96)}"><rect width="152" height="92" fill="${T.text}"/><text x="13" y="24" font-size="12.5" style="fill:#66655f">to future me</text><g class="m">${st.typed(13, 47, 'did we ship it?', 0.5, L, { size: 12.5, fill: T.bg, speed: 0.09 })}</g><rect x="13" y="62" width="100" height="3" fill="#c9c8c3"/><rect x="13" y="71" width="76" height="3" fill="#c9c8c3"/></g></g>`;
  const OPEN = move(120, -104, 30), lid = k.key([[0, `transform:${OPEN}`], [3.6, `transform:${OPEN};${k.EASE}`], [4.3, 'transform:none'], [9, `transform:none;${k.EASE}`], [9.7, `transform:${OPEN}`], [L, `transform:${OPEN}`]]);
  // the lid passes behind the letter when open and lies on the box when shut: two copies take turns
  const cover = g.box(-5, -5, H, W + 10, D + 10, 13, { top: '#2b2b32', front: '#26262c', side: '#1b1b20', line: '#55555f' });
  const behind = `<g class="${lid}">${st.during(0, 3.95, cover)}${st.during(9.35, L, cover)}</g>`, before = `<g class="${lid} gone">${st.during(3.95, 9.35, cover)}</g>`;
  const sign = (f, t, s, sub, c) => st.during(f, t, `<g transform="${g.wall(0, D, H)}"><text x="${W / 2}" y="54" text-anchor="middle" font-size="27" class="x" style="fill:${c}">${s}</text><text x="${W / 2}" y="76" text-anchor="middle" font-size="12.5" class="dim">${sub}</text></g>`);
  const signs = sign(0, 4.1, 'Open', 'time capsule', T.dim) + [5, 4, 3, 2, 1].map((n, i) => sign(4.1 + i, i === 4 ? 9 : 5.1 + i, `0:0${n}`, 'sealed', T.red)).join('') + sign(9, L, 'Unlocked', 'on the date you picked', T.text);
  const orbit = `<g transform="${g.floor(W / 2, D / 2)}"><circle r="172" fill="none" stroke="#3a3a42" stroke-width="1.6"/><circle r="172" fill="none" stroke="${T.red}" stroke-width="3" stroke-dasharray="90 990" class="orb"/></g>`;
  st.css.push('.orb{animation:orb 5s linear infinite}@keyframes orb{to{stroke-dashoffset:-1080}}');
  // the pair
  const BX = 408, BY = 74, BW = 44, bars = ['00', '01', '10', '11'].map((s, i) => {
    const px = BX + i * 68, hit = i % 3 === 0, h = 118, [tx, ty] = g.P(px + BW / 2, BY + BW / 2, hit ? h + 18 : 12), [lx, ly] = g.P(px + BW / 2, BY + 84);
    const cl = k.key([[0, `transform:translateY(${h + 6}px)`], [11.4 + i * 0.12, `transform:translateY(${h + 6}px);${k.EASE}`], [12.8 + i * 0.12, 'transform:none'], [end, `transform:none;${k.EASE}`], [L, `transform:translateY(${h + 6}px)`]]);
    return g.box(px - 6, BY - 6, -6, BW + 12, BW + 12, 6, { top: '#131317', front: '#1d1d22', side: '#17171b', line: '#2c2c33' }) + (hit ? g.rise(`q${i}`, px, BY, 0, BW, BW, h, i ? HOT : PALE, cl) : '') +
      `<g class="m"><text x="${lx}" y="${ly}" text-anchor="middle" font-size="13.5" class="b">|${s}&gt;</text></g>` + k.show(12.6, end, `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="13" class="${hit ? 'b' : 'mute'}">${hit ? '~50%' : '0%'}</text>`);
  }).join('');
  const cap = `<text x="816" y="58" text-anchor="end" font-size="14" class="b">Bell pair on Qiskit</text><text x="816" y="77" text-anchor="end" font-size="13" class="dim">H, then CNOT, 1,024 shots</text>`;
  return scene({ s: a.s, h: 476, css: [...k.css, ...st.css], art: enter(0.05, orbit) + behind + pit + letter + shell + signs + before + enter(0.3, bars) + cap, facts: null, dw: 300 });
}

// ---- pathfinding: the searches are really run here, on the app's 60x40 grid and colours
function search(kind, walls, W, H, s, e) {
  const id = (x, y) => y * W + x, S = id(...s), E = id(...e);
  const prev = new Map([[S, -1]]), dist = new Map([[S, 0]]), seen = new Set(), order = [], open = [S];
  const guess = (i) => Math.hypot((i % W) - e[0], Math.floor(i / W) - e[1]);
  while (open.length) {
    let k = 0;
    if (kind === 'DFS') k = open.length - 1;
    else if (kind === 'A*') open.forEach((c, j) => { if (dist.get(c) + guess(c) < dist.get(open[k]) + guess(open[k])) k = j; });
    const c = open.splice(k, 1)[0];
    if (seen.has(c)) continue;
    seen.add(c);
    order.push(c);
    if (c === E) break;
    const x = c % W, y = Math.floor(c / W);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, n = id(nx, ny);
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || walls.has(n) || seen.has(n)) continue;
      if (kind !== 'DFS' && dist.has(n) && dist.get(n) <= dist.get(c) + 1) continue;
      dist.set(n, dist.get(c) + 1);
      prev.set(n, c);
      open.push(n);
    }
  }
  const path = [];
  if (seen.has(E)) for (let c = E; c !== -1; c = prev.get(c)) path.unshift(c);
  return { order, path };
}

export function pathfinding(a) {
  const W = 60, H = 40, C = 10, WALL = 6, s = [4, 20], e = [55, 19], RUN = 7;
  const g = space(46, 248), k = clock(RUN * 3), out = [];
  let walls;
  for (let seed = 7; ; seed++) { // the first map that has a way through
    const R = rng(seed);
    walls = new Set();
    for (let i = 0; i < W * H; i++) if (R() < 0.27) walls.add(i);
    for (const [x, y] of [s, e]) walls.delete(y * W + x);
    if (search('BFS', walls, W, H, s, e).path.length) break;
  }
  out.push(g.box(-6, -6, -10, W * C + 12, H * C + 12, 10, { top: '#101013', front: '#1d1d22', side: '#17171b', line: '#2c2c33' }));
  // the wave: floor tiles, 24 groups per search, lighter the later they are reached
  const cells = (list) => `<path d="${list.map((i) => `M${i % W} ${Math.floor(i / W)}h.84v.84h-.84z`).join('')}"/>`;
  const rowsOf = Array.from({ length: H }, () => []);
  const names = [['BFS', 'looks everywhere'], ['DFS', 'dives in, wanders'], ['A*', 'heads for the goal']];
  names.forEach(([name, how], r) => {
    const { order, path } = search(name, walls, W, H, s, e), f = r * RUN, t = f + RUN - 0.35, size = Math.ceil(order.length / 24);
    for (let i = 0; i * size < order.length; i++) {
      const c = Math.round(54 + (i / 24) * 92);
      out.push(k.show(f + 0.25 + i * 0.13, t, `<g transform="${g.floor(0, 0)} scale(${C})" fill="rgb(${c},${c},${c + 6})">${cells(order.slice(i * size, (i + 1) * size))}</g>`, { from: 'translateY(9px)', dur: 0.4, gone: r < 2 }));
    }
    // the way through, raised; drawn row by row between the walls so nearer walls cover it
    const slot = Math.ceil(path.length / 10), by = new Map();
    path.forEach((c, i) => { const id = `${Math.floor(c / W)}|${Math.floor(i / slot)}`; by.set(id, [...(by.get(id) || []), c % W]); });
    for (const [id, xs] of by) {
      const [y, q] = id.split('|').map(Number);
      xs.sort((p, q2) => p - q2);
      const runs = xs.reduce((o, x) => { const l = o[o.length - 1]; if (l && l[1] === x - 1) l[1] = x; else o.push([x, x]); return o; }, []);
      rowsOf[y].push(k.show(f + 3.7 + q * 0.11, t, runs.map(([a0, b0]) => g.box(a0 * C, y * C + 1, 0, (b0 - a0 + 1) * C, C - 2, 9, { ...HOT, line: '' })).join(''), { from: 'translateY(-26px)', dur: 0.35, gone: r < 2 }));
    }
    const n = (v) => v.toLocaleString('en-US');
    out.push(k.show(f + 0.1, t, `<text x="816" y="358" text-anchor="end" font-size="46" class="x" letter-spacing="-1">${name}</text><text x="816" y="379" text-anchor="end" font-size="14" class="dim">${how}</text>` +
      k.show(f + 3.6, t, `<text x="816" y="400" text-anchor="end" font-size="14" class="b">${n(order.length)} cells searched, ${path.length - 1} steps</text>`, { gone: r < 2 }), { from: 'translateX(30px)', gone: r < 2 }));
  });
  for (let y = 0; y < H; y++) {
    const runs = [];
    for (let x = 0; x < W; x++) if (walls.has(y * W + x)) { const l = runs[runs.length - 1]; if (l && l[1] === x - 1) l[1] = x; else runs.push([x, x]); }
    const x0 = (r) => r[0] * C, x1 = (r) => (r[1] + 1) * C - 1.4, y0 = y * C, y1 = y0 + C - 1.4;
    out.push(
      g.face(runs.map((r) => g.d([x0(r), y0, WALL], [x0(r), y1, WALL], [x0(r), y1, 0], [x0(r), y0, 0])).join(''), '#222227'),
      g.face(runs.map((r) => g.d([x0(r), y1, WALL], [x1(r), y1, WALL], [x1(r), y1, 0], [x0(r), y1, 0])).join(''), '#2f2f36'),
      g.face(runs.map((r) => g.d([x0(r), y0, WALL], [x1(r), y0, WALL], [x1(r), y1, WALL], [x0(r), y1, WALL])).join(''), '#4b4b54'),
      ...rowsOf[y],
    );
    for (const [q, label] of [[s, 'start'], [e, 'end']]) if (q[1] === y) {
      const [px, py] = g.P(q[0] * C + 5, y0 + 5, 46);
      out.push(g.box(q[0] * C, y0, 0, C, C, 34, { ...PALE, line: '' }), `<text x="${px}" y="${py}" text-anchor="middle" font-size="13" class="b">${label}</text>`);
    }
  }
  return scene({ s: a.s, h: 486, css: k.css, art: out.join(''), facts: null, dw: 330 });
}

// ---- Edu-Verse: home tiles from home_dashboard.dart, the app's purple and blue
export function eduverse(a) {
  const P = '#6C63FF', B = '#4A90E2', L = 20, st = stage(L), { during: d } = st;
  const w = 146, h = 270, y = SY + 13, x = [SX + 18, SX + 184, SX + 350];
  // each phone is drawn flat at x[i], then stood up in the scene; dark copies behind it make the edge
  const g = space(40, 446), k = clock(L), POS = [[0, 0, 278], [156, 98, 278], [312, 196, 278]];
  const phone = (px, inner) => {
    const i = x.indexOf(px), [gx, gy, gz] = POS[i], body = (dx, dy, f) => `<rect x="${n1(px + dx)}" y="${n1(y + dy)}" width="${w}" height="${h}" rx="16" fill="${f}"/>`;
    const edge = [14, 12, 10, 8, 6, 4, 2].map((q) => `<g transform="${g.wall(gx, gy - q, gz)} translate(${-px} ${-y})">${body(0, 0, q === 14 ? '#6a62b8' : '#2f2a57')}</g>`).join('');
    const bob = k.key([[0, 'transform:none'], [(i + 1) * 1.6, 'transform:translateY(-9px)'], [6 + i, 'transform:translateY(4px)'], [12 + i, 'transform:translateY(-9px)'], [L, 'transform:none']], 'ease-in-out');
    const [sx, sy] = g.P(gx + w / 2, gy + 60, 0);
    return `<ellipse cx="${sx}" cy="${n1(sy + 2)}" rx="78" ry="13" fill="#000" opacity=".5"/>` + enter(0.1 + i * 0.18, `<g class="${bob}">${edge}<g class="m" transform="${g.wall(gx, gy, gz)} translate(${-px} ${-y})">` +
      box(px, y, w, h, '#15122b', 'rx="16" stroke="#4b4480" stroke-width="2"') + box(px + 5, y + 5, w - 10, h - 10, '#2D2557', 'rx="12"') + box(px + w / 2 - 18, y + 9, 36, 5, '#15122b', 'rx="2.5"') + inner + '</g></g>');
  };
  const tile = (i) => [x[0] + 12 + (i % 2) * 63, y + 74 + Math.floor(i / 2) * 46];
  const short = ['Timetable', 'Lost+Found', 'AI Planner', 'Placement', 'Faculty', 'Complaints', 'Market', 'News'];
  const scenes = [
    [0, 'Timetable', [['Mon', 'lecture'], ['Tue', 'lab'], ['Wed', 'lecture'], ['Thu', 'quiz'], ['Fri', 'free']]],
    [2, 'AI Study Planner', [['18:00', 'revise'], ['18:45', 'break'], ['19:00', 'practice'], ['20:00', 'past papers'], ['21:00', 'review']]],
    [6, 'Marketplace', [['books', 'for sale'], ['calculator', 'wanted'], ['lab coat', 'for sale'], ['notes', 'for sale'], ['keyboard', 'wanted']]],
    [1, 'Lost & Found', [['ID card', 'found'], ['bottle', 'lost'], ['USB stick', 'found'], ['umbrella', 'lost'], ['keys', 'found']]],
  ];
  const home = phone(x[0],
    txt(x[0] + 12, y + 32, 'Welcome to Eduverse', '#fff', 9.6, BOLD) + box(x[0] + 12, y + 40, w - 24, 26, P, 'rx="6"') + txt(x[0] + 19, y + 56, 'Exam Season', '#fff', 9.6, BOLD) +
    short.map((n, i) => {
      const [tx, ty] = tile(i);
      return box(tx, ty, 58, 40, '#3d3472', 'rx="7"') + box(tx + 7, ty + 7, 10, 10, i % 2 ? B : P, 'rx="3"') + txt(tx + 6, ty + 32, n, '#e7e4ff', 8);
    }).join('') +
    scenes.map(([m], k) => {
      const [tx, ty] = tile(m);
      return d(k * 5 + 0.4, k * 5 + 5, box(tx, ty, 58, 40, 'none', 'rx="7" stroke="#fff" stroke-width="2"') + `<circle cx="${tx + 29}" cy="${ty + 20}" r="9" fill="#fff" class="tap"/>`);
    }).join(''));
  const detail = phone(x[1],
    d(0, 1, txt(x[1] + w / 2, y + 140, 'loading...', '#8f87c9', 10, MID)) +
    scenes.map(([, name, list], k) => {
      const f = k * 5 + 1, t = Math.min(L, (k + 1) * 5 + 1), col = k % 2 ? B : P;
      return d(f, t, box(x[1] + 12, y + 22, w - 24, 26, col, 'rx="6"') + txt(x[1] + 20, y + 38.5, name, '#fff', 10, BOLD) +
        list.map(([p, q], i) => d(f + 0.4 + i * 0.35, t,
          box(x[1] + 12, y + 58 + i * 38, w - 24, 32, '#3d3472', 'rx="6"') + box(x[1] + 12, y + 58 + i * 38, 4, 32, col, 'rx="2"') +
          txt(x[1] + 24, y + 71 + i * 38, p, '#fff', 9.6, BOLD) + txt(x[1] + 24, y + 83 + i * 38, q, '#b7b0ea', 8.8))).join(''));
    }).join(''));
  const notes = [['Announcement', 'exam dates are out', 2.5], ['Lost & Found', 'your item was found', 7], ['Placement', 'new job posted', 11], ['Complaint', 'status updated', 14.5]];
  const inbox = phone(x[2],
    txt(x[2] + 12, y + 34, 'Notifications', '#fff', 10.4, BOLD) +
    notes.map(([t, s, f], i) => d(f, L,
      box(x[2] + 10, y + 44 + i * 40, w - 20, 34, '#4a4085', 'rx="7"') + `<circle cx="${x[2] + 21}" cy="${y + 61 + i * 40}" r="4" fill="${i % 2 ? B : '#a39dff'}"/>` +
      txt(x[2] + 31, y + 58 + i * 40, t, '#fff', 9, BOLD) + txt(x[2] + 31, y + 70 + i * 40, s, '#c9c4f2', 7.8))).join('') +
    txt(x[2] + 12, y + 220, 'signed in as', '#8f87c9', 8.8) +
    ['student', 'faculty', 'recruiter', 'admin'].map((r, i) => d(i * 5, i * 5 + 5,
      box(x[2] + 12, y + 227, w - 24, 24, i % 2 ? B : P, 'rx="12"') + txt(x[2] + w / 2, y + 243, r, '#fff', 10.4, `${MID} ${BOLD}`))).join(''));
  st.css.push(`.tap{transform-box:fill-box;transform-origin:center;animation:tap 1.2s ease-out infinite}@keyframes tap{0%{transform:scale(.5);opacity:.9}100%{transform:scale(1.8);opacity:0}}`);
  // each notification leaves the last phone and comes towards you
  const fly = notes.map(([t, q, f], i) => k.show(f, i < 3 ? notes[i + 1][2] - 0.3 : L - 0.4,
    `<g transform="matrix(${U.join(' ')} 0 1 600 236)"><rect x="5" y="6" width="222" height="58" rx="12" fill="#000" opacity=".45"/><rect width="222" height="58" rx="12" fill="${T.text}"/><circle cx="27" cy="29" r="11" fill="${i % 2 ? B : P}"/><text x="50" y="25" font-size="14.5" class="b" style="fill:${T.bg}">${esc(t)}</text><text x="50" y="43" font-size="13" style="fill:#4b4a46">${esc(q)}</text></g>`,
    { from: `translate(-120px,20px) scale(.72)`, dur: 0.6, gone: i < 3 })).join('');
  return scene({ s: a.s, h: 500, css: [...st.css, ...k.css], art: home + detail + inbox + fly, dw: 420 });
}

// ---- RateKaro: web-dev benchmark and tax slabs from lib/rateData.ts and lib/taxCalculator.ts
const SLABS = [[0, 6e5, 0, 0], [600001, 12e5, 0.05, 0], [1200001, 24e5, 0.1, 3e4], [2400001, 36e5, 0.15, 15e4], [3600001, 6e6, 0.2, 33e4], [6000001, Infinity, 0.25, 81e4]];
const yearlyTax = (income) => {
  const [min, , rate, fixed] = SLABS.find(([, max]) => income <= max);
  return rate ? Math.round(fixed + (income - min + 1) * rate) : 0;
};
const small = ({ s, h, css, art, defs = '' }) => doc({
  w: 412, h, title: `${s.title}: ${s.desc}`, css: [still, ...css].join('\n'), defs,
  body: `${art}<text x="21" y="46" font-size="27" class="x" letter-spacing="-.5">${esc(s.title)}</text>` + wrap(s.desc, 372, 14.5, 2).map((l, i) => `<text x="22" y="${70 + i * 19}" font-size="14.5" class="dim">${esc(l)}</text>`).join('') +
    `<text x="22" y="${h - 20}" font-size="12.5" class="mute">${esc(s.tags)}</text>`,
});

export function ratekaro(a) {
  const L = 15, g = space(52, 273), k = clock(L), S = 0.21, B = 58, GAP = 112;
  const money = (n) => Math.round(n).toLocaleString('en-US');
  const levels = [['Junior', 35, 80], ['Mid', 80, 180], ['Senior', 150, 400]];
  const art = levels.map(([n, lo, hi], i) => {
    const f = i * 5, t = f + 4.8, x = i * GAP, mid = ((lo + hi) / 2) * 1000, z0 = lo * S, h = (hi - lo) * S;
    const up = k.key([[0, 'transform:none'], [f, `transform:none;${k.EASE}`], [f + 0.6, 'transform:translateY(-10px)'], [t, `transform:translateY(-10px);${k.EASE}`], [Math.min(L, t + 0.2), 'transform:none'], [L, 'transform:none']]);
    const [tx, ty] = g.P(x + B / 2, B / 2, hi * S + 29);
    // what nobody pays is a thin post, the going rate is the block on it
    return { x, html: enter(0.1 + i * 0.15, g.box(x - 7, -7, -6, B + 14, B + 14, 6, { top: '#131317', front: '#1d1d22', side: '#17171b', line: '#2c2c33' }) + g.box(x + B / 2 - 5, B / 2 - 5, 0, 10, 10, z0, { top: '#4a4a53', front: '#4a4a53', side: '#33333a', line: '' }) +
      `<g class="${up}">${g.box(x, 0, z0, B, B, h)}${k.show(f, t, g.box(x, 0, z0, B, B, h, HOT), { from: 'none', dur: 0.2, gone: i < 2 })}</g>` +
      `<g transform="${g.wall(x - 7, B + 7, -4)}"><text x="2" y="20" font-size="13.5" class="b">${n}</text></g>`) +
      k.show(f + 0.2, t, `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="17" class="x">${lo}k - ${hi}k</text>`, { gone: i < 2 }) +
      k.show(f + 0.5, t, `<text x="22" y="336" font-size="13.5" class="dim">On ${money(mid)} PKR a month, tax is</text><text x="390" y="336" text-anchor="end" font-size="13.5" class="b">${money(yearlyTax(mid * 12) / 12)}</text>`, { gone: i < 2 }) +
      k.show(f + 0.9, t, `<text x="22" y="357" font-size="13.5" class="dim">As a registered PSEB exporter, 0.25%</text><text x="390" y="357" text-anchor="end" font-size="13.5" class="b red">${money((mid * 12 * 0.0025) / 12)}</text>`, { gone: i < 2 }) };
  }).sort((p, q) => q.x - p.x).map((b) => b.html).join('');
  return small({ ...a, h: 404, css: k.css, art });
}

// ---- MasmGen: the prompt on the upper sheet, the FindMaxMark routine it turns into on the lower one
export function masmgen(a) {
  const L = 14, st = stage(L), g = space(22, 216), k = clock(L), { during: d, typed } = st, W = 292, D1 = 74, D2 = 176, Z = 62, LOW = 74;
  const code = ['FindMaxMark PROC', '    push esi', '    push ecx', '    lea  esi, marks', '    mov  ecx, 4', '    mov  eax, [esi]', '    add  esi, 4', 'findMax_loop_1:', '    cmp  [esi], eax', '    jle  findMax_skip_1'];
  const HX = 236, HY = 50, [x0, y0] = g.P(HX, HY, Z), [, y1] = g.P(HX, HY, -LOW + 6);
  const drop = k.key([[0, 'transform:none;opacity:0'], [3.4, 'transform:none;opacity:0'], [3.5, `transform:none;opacity:1;${k.EASE}`], [4.3, `transform:translateY(${n1(y1 - y0)}px);opacity:1`], [4.5, `transform:translateY(${n1(y1 - y0)}px);opacity:0`], [L, 'opacity:0']]);
  const sheet = (z, dp, on, c) => g.box(0, 0, z - 6, W, dp, 6, c) + `<g class="m" transform="${g.floor(0, 0, z)}">${on}</g>`;
  const low = sheet(-LOW + 6, D2, code.map((l, i) => {
    const [, ind, op, rest] = l.match(/^(\s*)(\S+)(.*)$/), y = 24 + i * 15.6, c = 38;
    return d(4.4 + i * 0.32, L, txt(14, y, String(i + 1).padStart(2), '#55555f', 11.5) + txt(c + ind.length * 6.9, y, op, ind ? '#ff8a91' : '#fff', 11.5, ind ? '' : BOLD) + txt(c + (ind.length + op.length) * 6.9, y, rest, '#c9c8c3', 11.5));
  }).join(''), INK);
  const high = sheet(Z, D1, typed(14, 25, '"student marks system with', 0.3, L, { fill: '#0a0a0c', size: 12.5 }) + typed(14, 43, ' array, average, grade', 1.4, L, { fill: '#0a0a0c', size: 12.5 }) + typed(14, 61, ' and procedure"', 2.4, L, { fill: '#0a0a0c', size: 12.5 }) +
    `<circle cx="${HX}" cy="${HY}" r="5" fill="${T.red}"/>`, { top: T.text, front: '#a9a8a4', side: '#83827e', line: '' });
  const art = enter(0.05, low) + `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${T.red}" stroke-width="1.6"/>` + enter(0.3, high) + `<circle cx="${x0}" cy="${y0}" r="5" fill="${T.red}" class="${drop} gone"/>` +
    k.show(8, L, `<text x="390" y="360" text-anchor="end" font-size="13.5" class="b">StudentMarks.asm, ready to compile</text>`);
  return small({ ...a, h: 404, css: [...st.css, ...k.css], art });
}

// ---- client sites: the real page scrolls in a window that turns as it goes
export function clientCard({ c }) {
  const w = 264, h = 376, fw = 236, bar = 24, fh = 258, PH = bar + fh, L = 30, k = clock(L);
  const img = readFileSync(new URL(`../data/${c.image}`, import.meta.url)).toString('base64');
  const ih = (fw * c.size[1]) / c.size[0], go = ih - fh;
  const FLAT = 'matrix(1,0,0,1,14,14)', LEFT = 'matrix(.74,-.17,.2,.83,24,54)', RIGHT = 'matrix(.74,.17,-.2,.83,68,16)';
  const E = k.EASE, turn = k.key([[0, `transform:${LEFT}`], [2, `transform:${LEFT};${E}`], [3.4, `transform:${FLAT}`], [11, `transform:${FLAT};${E}`], [12.6, `transform:${RIGHT}`], [18, `transform:${RIGHT};${E}`], [19.6, `transform:${FLAT}`], [27, `transform:${FLAT};${E}`], [28.6, `transform:${LEFT}`], [L, `transform:${LEFT}`]]);
  const roll = k.key([[0, 'transform:none'], [3.2, 'transform:none;animation-timing-function:ease-in-out'], [20, `transform:translateY(${n1(-go)}px)`], [24, `transform:translateY(${n1(-go)}px);animation-timing-function:ease-in-out`], [28.5, 'transform:none'], [L, 'transform:none']]);
  // empty sheets fan out behind the window while it is turned
  const fan = (q) => { const at = (s) => `transform:translate(${n1(s * q * 9)}px,${-q * 8}px);opacity:${1 - q * 0.25}`, off = 'transform:none;opacity:0'; return k.key([[0, at(-1)], [2, `${at(-1)};${E}`], [3.4, off], [11, `${off};${E}`], [12.6, at(1)], [18, `${at(1)};${E}`], [19.6, off], [27, `${off};${E}`], [28.6, at(-1)], [L, at(-1)]]); };
  const body = [
    `<g class="drop"><g class="${turn}" transform="${FLAT}">`,
    ...[3, 2, 1].map((q) => `<rect width="${fw}" height="${PH}" fill="#141418" stroke="#4a4a53" class="${fan(q)}"/>`),
    `<rect width="${fw}" height="${bar}" fill="#1d1d22"/><text x="10" y="16.5" font-size="12.5" class="dim">${esc(c.host)}</text>`,
    `<svg y="${bar}" width="${fw}" height="${fh}"><rect width="${fw}" height="${fh}" fill="${c.bg}"/><image href="data:image/webp;base64,${img}" width="${fw}" height="${n1(ih)}" class="${roll}"/></svg>`,
    `<rect x=".5" y=".5" width="${fw - 1}" height="${PH - 1}" fill="none" stroke="#4a4a53"/></g></g>`,
    `<text x="14" y="327" font-size="19" class="x" letter-spacing="-.3">${esc(c.name)}</text>`,
    ...wrap(c.desc, fw, 13.5, 2).map((l, i) => `<text x="14" y="${346 + i * 17}" font-size="13.5" class="dim">${esc(l)}</text>`),
  ];
  return doc({ w, h, title: `${c.name}: ${c.desc}`, css: [still, ...k.css].join('\n'), body: body.join('\n') });
}
