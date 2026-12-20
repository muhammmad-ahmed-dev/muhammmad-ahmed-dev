// The running project screens. Each one replays what the project really does: its own log lines,
// colours and algorithms. Where a screen shows example data, the card says so.
import { readFileSync } from 'node:fs';
import { doc, esc, wrap, rng, trace, textWidth, n1, T } from '../lib/svg.mjs';
import { SX, SY, SW, SH, txt, box, stage, demoCard, miniCard } from '../lib/demo.mjs';

const X = SX + 12, row = (r) => SY + 18 + r * 14;
const GREEN = '#5fe08a', RED = '#ff5c66', GREY = '#85858f', CYAN = '#6fd3ff', AMBER = '#f5b942';
const BOLD = 'class="b"', END = 'text-anchor="end"', MID = 'text-anchor="middle"';
const ring = (cx, cy, r, w, col, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" ${extra}/>`;

// ---- ALETHEIA: output of a real run (32 MiB random image, one byte changed afterwards)
export function aletheia(a) {
  const L = 20, st = stage(L);
  const { during: d, typed } = st;
  const C = 'cases/CASE-2026-001';
  const good = '2eec69b7d404634708042443ee694956', bad = 'e62d0a82d5b2e93fa69ac6b632f8bd43';
  const cmd = (r, s, from) => d(from - 0.2, L, txt(X, row(r), '$', RED)) + typed(X + 12, row(r), s, from, L);
  const verdict = (r, s, col) => txt(X, row(r), 'VERIFY|EV-001|') + txt(X + 14 * 6.24, row(r), s, col, 10.4, BOLD);
  // the image as 128 blocks, copied left to right
  const G = { x: X, y: SY + 222, n: 64, p: 7.7 };
  let grid = box(G.x, G.y, G.n * G.p - 1.5, 13.9, '#17351f');
  for (const r of [0, 1]) grid += st.grow(G.x, G.y + r * G.p, G.n * G.p - 1.5, 6.2, '#2f9d57', 3.6 + r * 1.2, 4.8 + r * 1.2);
  for (let i = 0; i < G.n; i++) grid += box(G.x + i * G.p + 6.2, G.y, 1.5, 15, '#000');
  grid += box(G.x, G.y + 6.2, G.n * G.p, 1.5, '#000') + d(12.6, L, box(G.x - 1, G.y - 1, 8.2, 8.2, RED, 'class="bad"'));
  const link = (i, name, hash, from, col) => {
    const x = X + i * 170, y = SY + 250;
    return d(from, L,
      (i ? `<line x1="${x - 18}" y1="${y + 16}" x2="${x}" y2="${y + 16}" stroke="${col}" stroke-width="2" stroke-dasharray="3 2"/>` : '') +
      box(x, y, 152, 32, '#0d0d10', `stroke="${col}" rx="3"`) + txt(x + 8, y + 13, name, col, 9.4) + txt(x + 8, y + 25, hash, GREY, 9));
  };
  const screen =
    cmd(0, `aletheia init ${C} --examiner "M. Ahmed"`, 0.4) +
    d(1.4, L, txt(X, row(1), 'CASE|initialized|CASE-2026-001|M. Ahmed', GREY)) +
    cmd(2, `aletheia acquire ${C} usb.raw --id EV-001 --algo B`, 2) +
    d(3.4, 6, txt(X, row(3), 'ACQ   3%  1048576 / 33554432 bytes', AMBER)) +
    d(6, L, txt(X, row(3), 'ACQ 100%  33554432 / 33554432 bytes', AMBER)) +
    d(6.3, L, txt(X, row(4), `ACQUIRED|EV-001|${good}…`, GREY)) +
    cmd(5, `aletheia verify ${C} EV-001`, 7.2) +
    d(8.8, L, verdict(6, 'verified', GREEN) + txt(X, row(7), `expected=${good}…`, GREY) + txt(X, row(8), `actual=  ${good}…`, GREEN)) +
    d(10.2, L, txt(X, row(9), '# now change a single byte of the stored image', '#62626d')) +
    cmd(10, 'printf X | dd of=EV-001.raw bs=1 seek=4096 conv=notrunc', 10.8) +
    cmd(11, `aletheia verify ${C} EV-001`, 13) +
    d(14.6, L, verdict(12, 'mismatch', RED) + txt(X, row(13), `actual=  ${bad}…`, RED)) +
    grid +
    link(0, 'CASE_OPENED', '#1', 1.4, GREEN) +
    link(1, 'EVIDENCE_ACQUIRED', '#2 8f5c25772436…', 6.3, GREEN) +
    link(2, 'VERIFICATION_MISMATCH', '#3 cd8e3145bb0a…', 14.8, RED);
  st.css.push('.bad{animation:blink .7s steps(1) infinite}');
  return demoCard({ ...a, st, screen });
}

// ---- Cerberus: phases and module names from main.py, against an example target
export function cerberus(a) {
  const GOLD = '#f2c230', L = 18, st = stage(L);
  const { during: d, typed, pct } = st;
  const px = SX + 150, cx = SX + 69, cy = SY + 84, right = SX + SW - 12;
  const per = 2 * Math.PI * 42;
  const prog = st.rule(
    `0%,${pct(1.6)}%{stroke-dashoffset:${n1(per)}}${pct(5)}%{stroke-dashoffset:${n1(per * 0.7)}}${pct(8)}%{stroke-dashoffset:${n1(per * 0.45)}}${pct(13)}%,100%{stroke-dashoffset:0}`,
    'linear');
  const marks = [[0, 1.6, '0%'], [1.6, 3.4, '10%'], [3.4, 5.4, '30%'], [5.4, 8, '50%'], [8, 9.6, '60%'], [9.6, 11.4, '75%'], [11.4, 13, '90%'], [13, L, '100%']];
  const phases = [[0, 1.6, 'READY'], [1.6, 4.2, 'RECON'], [4.2, 7.2, 'PORTS + CVE'], [7.2, 13, 'WEB SCAN'], [13, L, 'DONE']];
  const rule = (r, s, from, col) =>
    d(from, L, txt(px, row(r), s, col, 10.4, BOLD) + `<line x1="${n1(px + textWidth(s, 10.4) + 8)}" y1="${row(r) - 3.5}" x2="${right}" y2="${row(r) - 3.5}" stroke="${col}" stroke-opacity=".4"/>`);
  const ok = (r, s, from, res, col = GREEN) =>
    d(from, L, txt(px, row(r), '[+]', GREEN) + txt(px + 26, row(r), s) + txt(right, row(r), res, col, 10.4, `${END} ${BOLD}`));
  const screen =
    box(SX, SY, 138, SH, '#131210') + txt(cx, SY + 24, 'CERBERUS', GOLD, 12, `${MID} ${BOLD}`) +
    ring(cx, cy, 42, 7, '#2b2820') + ring(cx, cy, 42, 7, GOLD, `class="${prog}" stroke-dasharray="${n1(per)}" transform="rotate(-90 ${cx} ${cy})"`) +
    marks.map(([f, t, s]) => d(f, t, txt(cx, cy + 6, s, GOLD, 16, `${MID} ${BOLD}`))).join('') +
    phases.map(([f, t, s]) => d(f, t, txt(cx, SY + 146, s, GOLD, 9.5, MID))).join('') +
    ['Quick', 'Standard', 'Aggressive', 'Web Only', 'Network'].map((p, i) => {
      const y = SY + 178 + i * 22, on = i === 2;
      return ring(SX + 24, y, 4.5, 1.4, on ? RED : '#57534a') + (on ? `<circle cx="${SX + 24}" cy="${y}" r="2" fill="${RED}"/>` : '') + txt(SX + 36, y + 4, p, on ? '#fff' : GREY);
    }).join('') +
    txt(px, row(0), '>', GOLD) + typed(px + 12, row(0), 'main.py http://127.0.0.1:8080 --profile aggressive', 0.3) +
    rule(2, 'RECONNAISSANCE PHASE', 1.6, CYAN) +
    ok(3, 'Host Reachable', 2.2, 'Yes') + ok(4, 'DNS Resolved', 2.9, 'Yes') + ok(5, 'TCP Port 80', 3.6, 'Open') +
    rule(6, 'PORTS + CVE LOOKUP', 4.2, CYAN) +
    ok(7, 'Service Detection', 5.2, '2 ports') + ok(8, 'CVE Lookup', 6.4, '0 CVEs') +
    rule(9, 'WEB VULNERABILITY SCAN', 7.2, CYAN) +
    ok(10, 'Security Headers', 8, 'Missing', AMBER) + ok(11, 'Admin Panels', 9, 'None') + ok(12, 'XSS Detection', 10, 'Vulnerable', RED) +
    ok(13, 'SQL Injection', 11.2, 'Secure') + ok(14, 'Directory Enum', 12.4, 'Done') +
    rule(16, 'SCAN SUMMARY', 13, '#d98cff') +
    d(13.6, L, txt(px, row(17), 'PDF report saved', GREEN) + txt(px + 112, row(17), 'outputs/', GREY)) +
    d(14.2, L, txt(px, row(18), 'log: outputs/cerberus_log.txt', GREY));
  return demoCard({ ...a, st, screen, bg: '#0b0a08' });
}

// ---- DevScopeAI: the scanner page, then a report (numbers from the screenshot in its README)
export function devscope(a) {
  const B = '#5b8cff', INK = '#d9e2ff', L = 18, R = 9.6, st = stage(L);
  const { during: d, typed, grow } = st;
  const steps = [['[SYSTEM]', 'CLONING REPOSITORY', 1.8, 3.4], ['[ANALYSIS]', 'STATIC CODE REVIEW', 3.4, 5.4], ['[AI_CORE]', 'DEEP HEURISTIC REVIEW', 5.4, 7.4], ['[OUTPUT]', 'GENERATING REPORT', 7.4, 9]];
  const lx = SX + 280;
  const log = (r, tag, s, from, col) =>
    d(from, R, txt(lx, SY + 78 + r * 42, tag, col, 9.6, BOLD) + txt(lx, SY + 92 + r * 42, s, '#b9c3dd', 9.6));
  const scan = d(0, R,
    box(X, SY + 12, SW - 24, 30, '#0e1730', 'stroke="#25386b" rx="4"') + txt(X + 10, SY + 31, 'https://', '#51638f') +
    typed(X + 60, SY + 31, 'github.com/you/your-repo', 0.3, R) +
    d(1.6, R, box(SX + SW - 102, SY + 17, 84, 20, B, 'rx="3"') + txt(SX + SW - 60, SY + 30.5, 'SCANNING', '#fff', 10, `${MID} ${BOLD}`)) +
    steps.map(([tag, s, f, t], i) => {
      const y = SY + 78 + i * 56;
      return (i < 3 ? `<line x1="${X + 8}" y1="${y + 6}" x2="${X + 8}" y2="${y + 46}" stroke="#25386b" stroke-width="2"/>` : '') +
        ring(X + 8, y - 3, 6, 2, '#3a4c7d') + d(f, t, ring(X + 8, y - 3, 6, 2, B, 'class="pulse"')) +
        d(t, R, `<circle cx="${X + 8}" cy="${y - 3}" r="7" fill="${GREEN}"/>`) +
        txt(X + 26, y, tag, B, 9.6, BOLD) + txt(X + 26, y + 14, s, INK, 10) +
        box(X + 26, y + 21, 210, 3, '#16213f') + grow(X + 26, y + 21, 210, 3, B, f, t);
    }).join('') +
    box(lx - 12, SY + 56, SW - 280, SH - 68, '#070c1a', 'stroke="#1b2a52" rx="4"') +
    log(0, 'SYSTEM', 'Cloning repository...', 1.8, B) + log(1, 'ANALYSIS', 'Static code review in progress...', 3.4, AMBER) +
    log(2, 'AI_CORE', 'Deep heuristic review initiated...', 5.4, '#c08cff') + log(3, 'OUTPUT', 'Compiling scan report...', 7.4, CYAN) +
    log(4, 'COMPLETED', 'Scan complete - opening report', 9, GREEN));
  const hx = SX + 84, hy = SY + 92;
  const hex = [0, 1, 2, 3, 4, 5].map((i) => `${n1(hx + 56 * Math.sin((i * Math.PI) / 3))},${n1(hy - 56 * Math.cos((i * Math.PI) / 3))}`).join(' ');
  const sev = [['CRITICAL', 1, RED], ['WARNING', 15, AMBER], ['INFO', 3, B]];
  const find = [['secrets', 'High Entropy String Detected', AMBER], ['git', 'Potentially Malicious Git Hook', RED], ['api', 'Unprotected API Endpoint', AMBER], ['api', 'No Rate Limiting on Mutating Endpoint', AMBER]];
  const report = d(R, L,
    `<polygon points="${hex}" fill="#1c1608" stroke="${AMBER}" stroke-width="3" class="glow"/>` +
    txt(hx, hy + 6, '64', AMBER, 30, `${MID} ${BOLD}`) + txt(hx, hy + 23, '/100 HEALTH', GREY, 9, MID) +
    txt(SX + 170, SY + 34, 'SEVERITY BREAKDOWN', B, 10.4, BOLD) + txt(SX + SW - 16, SY + 34, '19 issues · 28h debt', GREY, 10.4, END) +
    sev.map(([n, c, col], i) =>
      txt(SX + 170, SY + 66 + i * 30, n, INK) + box(SX + 240, SY + 57 + i * 30, 220, 10, '#111a33') +
      grow(SX + 240, SY + 57 + i * 30, (c / 15) * 220, 10, col, R + 0.4 + i * 0.4, R + 1.4 + i * 0.4) +
      txt(SX + 472, SY + 66 + i * 30, String(c), col, 11, BOLD)).join('') +
    txt(X, SY + 180, 'WHAT IT LOOKS FOR', B, 10.4, BOLD) +
    find.map(([k, s, col], i) => d(R + 1.8 + i * 0.6, L,
      box(X, SY + 190 + i * 24, SW - 24, 20, '#0e1526', 'rx="3"') + box(X, SY + 190 + i * 24, 3, 20, col) +
      txt(X + 12, SY + 203.5 + i * 24, s, INK) + txt(SX + SW - 22, SY + 203.5 + i * 24, k, col, 9.6, END))).join(''));
  st.css.push(`.pulse{animation:blink .8s steps(1) infinite}.glow{animation:glow 2s ease-in-out infinite}@keyframes glow{50%{stroke-opacity:.35}}`);
  return demoCard({ ...a, st, screen: scan + report, bg: '#080d1c' });
}

// ---- Quantum Vault: seal a capsule, wait, unlock it; plus a Bell pair on its circuit endpoint
export function quantum(a) {
  const C = '#00ffff', M = '#ff4dff', L = 18, st = stage(L);
  const { during: d, typed, grow } = st;
  const cx = SX + 385, cy = SY + 78;
  const field = (y, name, value, from) =>
    txt(X, y, name, GREY, 9.6) + box(X, y + 6, 214, 24, '#0d0d1c', 'stroke="#1d4a5c" rx="4"') + typed(X + 9, y + 22, value, from, L);
  const orbit = [0, 1, 2].map((i) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="80" ry="22" fill="none" stroke="${i % 2 ? M : C}" stroke-opacity=".45" transform="rotate(${i * 60 - 60} ${cx} ${cy})" stroke-dasharray="5 4" class="orb"/>`).join('');
  const shackle = (open) =>
    `<path d="M${cx - 20} ${cy - 10}v-12a20 20 0 0 1 40 0v12" fill="none" stroke="${open ? GREEN : C}" stroke-width="6" ${open ? `transform="rotate(28 ${cx + 20} ${cy - 10})"` : ''}/>`;
  const status = (f, t, s, col) => d(f, t, txt(cx, SY + 166, s, col, 12, `${MID} ${BOLD}`));
  const qx = X, qy = SY + 214, gate = (x, y, g, f) =>
    d(f, L, box(x - 10, y - 10, 20, 20, M, 'rx="3"') + txt(x, y + 4, g, '#000', 11, `${MID} ${BOLD}`));
  const wire = [0, 1].map((i) => txt(qx, qy + 14 + i * 36, `q${i}`, GREY) + `<line x1="${qx + 20}" y1="${qy + 10 + i * 36}" x2="${qx + 226}" y2="${qy + 10 + i * 36}" stroke="#4a4a66"/>`).join('');
  const counts = ['00', '01', '10', '11'].map((s, i) => {
    const y = SY + 210 + i * 19, x = SX + 290, hit = i % 3 === 0;
    return txt(x, y + 9, `|${s}>`) + box(x + 34, y, 130, 11, '#11111f') + (hit ? grow(x + 34, y, 65, 11, i ? M : C, 12.2, 13.6) : '') + d(13.6, L, txt(x + 174, y + 9, hit ? '~50%' : '0%', GREY));
  }).join('');
  const screen =
    txt(X, SY + 22, 'CREATE TIME CAPSULE', C, 11.5, BOLD) +
    field(SY + 44, 'capsule name', 'to future me', 0.4) + field(SY + 90, 'message', 'did we ship it?', 1.4) + field(SY + 136, 'capsule type', 'memory', 2.6) +
    orbit + d(0, 9, shackle(false)) + d(9, L, shackle(true)) +
    box(cx - 32, cy - 12, 64, 48, '#10101f', `stroke="${C}" stroke-width="2" rx="6"`) + `<circle cx="${cx}" cy="${cy + 8}" r="6" fill="${C}"/>` + box(cx - 2, cy + 10, 4, 14, C) +
    status(0, 3.4, 'EMPTY VAULT', GREY) + status(3.4, 4, 'SEALING...', M) +
    [5, 4, 3, 2, 1].map((n, i) => status(4 + i, 5 + i, `LOCKED  00:00:0${n}`, M)).join('') +
    status(9, L, 'UNLOCKED "did we ship it?"', GREEN) +
    `<line x1="${SX}" y1="${SY + 182}" x2="${SX + SW}" y2="${SY + 182}" stroke="#1b1b33"/>` +
    txt(X, SY + 200, 'CIRCUIT', C, 10.4, BOLD) + txt(X + 56, SY + 200, 'qiskit simulator, shots=1024', GREY, 9.6) +
    wire + gate(qx + 54, qy + 10, 'H', 10) +
    d(10.8, L, `<line x1="${qx + 110}" y1="${qy + 10}" x2="${qx + 110}" y2="${qy + 55}" stroke="${C}" stroke-width="2"/><circle cx="${qx + 110}" cy="${qy + 10}" r="4" fill="${C}"/>` + ring(qx + 110, qy + 46, 9, 2, C)) +
    gate(qx + 180, qy + 10, 'M', 11.6) + gate(qx + 180, qy + 46, 'M', 11.6) + counts;
  st.css.push(`.orb{animation:orb 2s linear infinite}@keyframes orb{to{stroke-dashoffset:-18}}`);
  return demoCard({ ...a, st, screen, bg: '#06060f' });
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
  const W = 60, H = 40, P = 7.2, x0 = SX + 4, y0 = SY + 4, s = [4, 20], e = [55, 19], px = SX + 444;
  let walls;
  for (let seed = 7; ; seed++) { // the first map that has a way through
    const R = rng(seed);
    walls = new Set();
    for (let i = 0; i < W * H; i++) if (R() < 0.27) walls.add(i);
    for (const [x, y] of [s, e]) walls.delete(y * W + x);
    if (search('BFS', walls, W, H, s, e).path.length) break;
  }
  const st = stage(21), { during: d } = st;
  const paint = (list, fill) =>
    `<path d="${list.map((i) => `M${n1(x0 + (i % W) * P)} ${n1(y0 + Math.floor(i / W) * P)}h6.2v6.2h-6.2z`).join('')}" fill="${fill}"/>`;
  const runs = ['BFS', 'DFS', 'A*'].map((k, r) => {
    const { order, path } = search(k, walls, W, H, s, e), f = r * 7, t = f + 7, out = [];
    const size = Math.ceil(order.length / 26), ps = Math.ceil(path.length / 8);
    for (let i = 0; i * size < order.length; i++) out.push(d(f + 0.3 + i * 0.14, t, paint(order.slice(i * size, (i + 1) * size), '#4a78d6')));
    for (let i = 0; i * ps < path.length; i++) out.push(d(f + 4.2 + i * 0.12, t, paint(path.slice(i * ps, (i + 1) * ps), '#ffe600')));
    out.push(
      d(f, t, txt(px, SY + 26, k, '#fff', 18, BOLD) + txt(px, SY + 56, 'visited', GREY, 9.6) + txt(px, SY + 108, 'path', GREY, 9.6)),
      d(f + 4, t, txt(px, SY + 76, String(order.length), '#7fa6ff', 16, BOLD)),
      d(f + 5.2, t, txt(px, SY + 128, String(path.length - 1), '#ffe600', 16, BOLD)),
    );
    return out.join('');
  });
  const legend = [['start', '#00ff44'], ['end', '#ff2a2a'], ['wall', '#4a4a4a'], ['visited', '#4a78d6'], ['path', '#ffe600']];
  const screen =
    paint([...Array(W * H).keys()].filter((i) => !walls.has(i)), '#161616') + paint([...walls], '#4a4a4a') + runs.join('') +
    paint([s[1] * W + s[0]], '#00ff44') + paint([e[1] * W + e[0]], '#ff2a2a') +
    legend.map(([n, c], i) => box(px, SY + 186 + i * 20, 8, 8, c) + txt(px + 14, SY + 194 + i * 20, n, GREY, 9.6)).join('');
  return demoCard({ ...a, st, screen, bg: '#0c0c0c' });
}

// ---- Edu-Verse: home tiles from home_dashboard.dart, the app's purple and blue
export function eduverse(a) {
  const P = '#6C63FF', B = '#4A90E2', L = 20, st = stage(L), { during: d } = st;
  const w = 146, h = 270, y = SY + 13, x = [SX + 18, SX + 184, SX + 350];
  const phone = (px, inner) =>
    box(px, y, w, h, '#15122b', 'rx="16" stroke="#4b4480" stroke-width="2"') + box(px + 5, y + 5, w - 10, h - 10, '#2D2557', 'rx="12"') +
    box(px + w / 2 - 18, y + 9, 36, 5, '#15122b', 'rx="2.5"') + inner;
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
  return demoCard({ ...a, st, screen: home + detail + inbox, bg: '#0e0b1f' });
}

// ---- RateKaro: web-dev benchmark and tax slabs from lib/rateData.ts and lib/taxCalculator.ts
const SLABS = [[0, 6e5, 0, 0], [600001, 12e5, 0.05, 0], [1200001, 24e5, 0.1, 3e4], [2400001, 36e5, 0.15, 15e4], [3600001, 6e6, 0.2, 33e4], [6000001, Infinity, 0.25, 81e4]];
const yearlyTax = (income) => {
  const [min, , rate, fixed] = SLABS.find(([, max]) => income <= max);
  return rate ? Math.round(fixed + (income - min + 1) * rate) : 0;
};
export function ratekaro(a) {
  const G = '#3ecf8e', st = stage(15), { during: d, grow } = st, x = 36, k = 340 / 400;
  const money = (n) => `${Math.round(n).toLocaleString('en-US')} / month`;
  const levels = [['junior', 35, 80], ['mid', 80, 180], ['senior', 150, 400]];
  const screen =
    txt(x, 76, 'Web Dev', '#fff', 13, BOLD) + txt(376, 76, 'PKR per month', GREY, 9.6, END) + box(x, 152, 340, 8, '#14241d') +
    levels.map(([n], i) => box(x + i * 72, 88, 66, 20, '#14241d', 'rx="10"') + txt(x + 33 + i * 72, 101.5, n, GREY, 10, MID)).join('') +
    levels.map(([n, lo, hi], i) => {
      const f = i * 5, t = f + 5, mid = ((lo + hi) / 2) * 1000, year = mid * 12;
      return d(f, t,
        box(x + i * 72, 88, 66, 20, G, 'rx="10"') + txt(x + 33 + i * 72, 101.5, n, '#04140c', 10, `${MID} ${BOLD}`) +
        txt(x, 138, `${lo}k - ${hi}k`, G, 20, BOLD) + grow(x + lo * k, 152, (hi - lo) * k, 8, G, f + 0.3, f + 1.4) +
        d(f + 1.6, t, txt(x, 184, `on ${mid.toLocaleString('en-US')} a month:`, '#7d9388', 9.6)) +
        d(f + 2, t, txt(x, 204, 'standard tax', GREY) + txt(376, 204, money(yearlyTax(year) / 12), AMBER, 11, `${END} ${BOLD}`)) +
        d(f + 2.6, t, txt(x, 224, 'PSEB exporter, 0.25%', GREY) + txt(376, 224, money((year * 0.0025) / 12), G, 11, `${END} ${BOLD}`)));
    }).join('');
  return miniCard({ ...a, st, screen, bg: '#07100c' });
}

// ---- MasmGen: a prompt and the FindMaxMark routine from its student-marks template
export function masmgen(a) {
  const L = 14, st = stage(L), { during: d, typed } = st, x = 34;
  const code = ['FindMaxMark PROC', '    push esi', '    push ecx', '    lea  esi, marks', '    mov  ecx, 4', '    mov  eax, [esi]', '    add  esi, 4', 'findMax_loop_1:', '    cmp  [esi], eax', '    jle  findMax_skip_1'];
  const screen =
    txt(x, 72, '>', RED) + typed(x + 12, 72, 'MasmGen -i32 "student marks system with', 0.3) + typed(x + 12, 85, 'array, average, grade and procedure"', 2) +
    code.map((l, i) => {
      const [, ind, op, rest] = l.match(/^(\s*)(\S+)(.*)$/), y = 104 + i * 12, c = x + 22;
      return d(4 + i * 0.4, L, txt(x, y, String(i + 1).padStart(2), '#45454f', 9.6) + txt(c + ind.length * 5.76, y, op, ind ? '#c08cff' : CYAN, 9.6) + txt(c + (ind.length + op.length) * 5.76, y, rest, '#d6d6dd', 9.6));
    }).join('') +
    d(8.6, L, txt(x, 230, 'Generated successfully: StudentMarks.asm', GREEN, 10.4, BOLD));
  return miniCard({ ...a, st, screen, bg: '#09090d' });
}

// ---- client sites: the real page scrolling in a browser frame
export function clientCard({ c, index }) {
  const w = 272, h = 382, fx = 16, fy = 16, fw = 240, bar = 20, fh = 250;
  const img = readFileSync(new URL(`../data/${c.image}`, import.meta.url)).toString('base64');
  const ih = (fw * c.size[1]) / c.size[0], move = Math.max(0, ih - fh);
  const tr = trace(w, h, -index * 2.1, 8);
  const body = [
    box(fx, fy, fw, bar + fh, T.tile, 'rx="7"'),
    [0, 1, 2].map((i) => box(fx + 9 + i * 10, fy + 7, 6, 6, [T.red, T.ramp[4], T.ramp[2]][i])).join(''),
    txt(fx + 46, fy + 13.5, c.host, T.dim, 9.6),
    `<g clip-path="url(#v)">${box(fx, fy + bar, fw, fh, c.bg)}<image href="data:image/webp;base64,${img}" x="${fx}" y="${n1(fy + bar + (move ? 0 : (fh - ih) / 2))}" width="${fw}" height="${n1(ih)}"${move ? ' class="page"' : ''}/>` +
      (move ? '' : box(fx, fy + bar - 40, fw, 40, 'url(#b)', 'class="beam"')) + `</g>`,
    `<rect x="${fx}" y="${fy}" width="${fw}" height="${bar + fh}" rx="7" fill="none" stroke="#2c2c34"/>`,
    `<text x="16" y="310" font-size="14" class="red b">${esc(c.name)}</text>`,
    `<circle cx="${n1(w - 16 - textWidth(c.status, 10.5) - 9)}" cy="305.5" r="3" fill="${T.blue}" class="blink"/><text x="${w - 16}" y="309" font-size="10.5" text-anchor="end" class="blue">${c.status}</text>`,
    ...wrap(c.desc, 33, 3).map((l, i) => `<text x="16" y="${330 + i * 16}" class="dim">${esc(l)}</text>`),
    tr.el,
  ];
  const css = [
    `.page{animation:page ${Math.max(24, Math.round(move / 25))}s ease-in-out infinite}@keyframes page{0%,8%{transform:none}50%,58%{transform:translateY(${n1(-move)}px)}100%{transform:none}}`,
    `.beam{animation:beam 4s linear infinite}@keyframes beam{to{transform:translateY(${fh + 40}px)}}`, tr.css,
  ].join('\n');
  const defs =
    `<clipPath id="v"><rect x="${fx}" y="${fy + bar}" width="${fw}" height="${fh}"/></clipPath>` +
    `<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4caf6a" stop-opacity="0"/><stop offset="1" stop-color="#4caf6a" stop-opacity=".4"/></linearGradient>`;
  return doc({ w, h, title: `${c.name}: ${c.desc}`, css, defs, body: body.join('\n') });
}
