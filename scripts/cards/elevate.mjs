// Elevate UI: a real audit, played back. The scan drops through a test page and pulls every fault out of
// it, with the number it has in the report. Then the example page at three sizes, scrolled from the
// surface to the bottom of its well. Findings, places and scores: scripts/tools/elevate-film.mjs.
import { readFileSync } from 'node:fs';
import { esc, n1, measure, T } from '../lib/svg.mjs';
import { clock, scene, shot } from '../lib/iso.mjs';
import { stage, txt } from '../lib/demo.mjs';

const WALL = (x, y) => `matrix(.9 -.22 0 1 ${x} ${y})`;
const OUT = [0.578, 0.487]; // one step towards the viewer, on a standing sheet
const TAKE = { blocker: 0.86, major: 0.94, minor: 0.985 }; // Elevate's own formula: what is left after a fault

export function elevate(a) {
  const d = JSON.parse(readFileSync(new URL('../data/elevate.json', import.meta.url), 'utf8'));
  const L = 24, H = 580, k = clock(L), st = stage(L), { EASE } = k, FALL = 'animation-timing-function:cubic-bezier(.5,0,.9,.4)';
  const defs = [], svg = (x, y, w, h, vw, vh, inner) => `<svg x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none">${inner}</svg>`;

  // ---- one: the test page
  const S0 = 1.7, S1 = 6.1, DROP = 11, PW = 500, [VW, VH] = [1440, 1187], q = PW / VW, PH = n1(VH * q);
  const when = (y) => S0 + ((S1 - S0) * y) / VH, mid = (b) => b[1] + b[3] / 2;
  defs.push(`<image id="bad" href="${shot('elevate-bad.webp')}" width="${VW}" height="${VH}" preserveAspectRatio="none"/>`);
  const lifted = a.s.faults.map(([n, text, depth, at]) => ({ n, text, depth, at, box: d.issues[n - 1].boxes[0] }));
  const edge = (w, h, inner) => `<path d="M0 0H${w}l-6-5H-6z" fill="#3a3a42"/><path d="M0 0l-6-5V${n1(h - 5)}L0 ${h}z" fill="#1d1d22"/>${inner}`;
  const parts = lifted.map(({ n, depth, at, box: [bx, by, bw, bh] }, i) => {
    const pad = 9, x = n1((bx - pad) * q), y = n1((by - pad) * q), w = n1((bw + 2 * pad) * q), h = n1((bh + 2 * pad) * q);
    const t = when(by + bh / 2), end = DROP + i * 0.06, to = `translate(${n1(OUT[0] * depth)}px,${n1(OUT[1] * depth)}px)`, [ox, oy] = OUT.map((v) => n1(v * depth));
    const c = k.key([[0, 'transform:none;opacity:0'], [t, `transform:none;opacity:0`], [t + 0.05, `transform:none;opacity:1;${EASE}`], [t + 0.65, `transform:${to};opacity:1`], [end, `transform:${to};opacity:1;${FALL}`], [end + 0.7, `transform:translate(${ox}px,${oy + 620}px);opacity:1`], [end + 0.75, 'transform:none;opacity:0'], [L, 'transform:none;opacity:0']]);
    const fw = n1(measure(n, 11.5, 800) + 9), [fx, fy] = at === 'right' ? [w + 3, n1(h / 2 - 7.5)] : [-0.7, -15];
    const hole = k.show(t, DROP + 1.1, `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#050507" stroke="${T.red}" stroke-width=".8" stroke-dasharray="3 3"/>`, { from: 'none', dur: 0.1, out: 0.02 });
    const lines = k.show(t + 0.4, end, `<path d="M${x} ${y}l${ox} ${oy}M${n1(x + w)} ${y}l${ox} ${oy}M${x} ${n1(y + h)}l${ox} ${oy}M${n1(x + w)} ${n1(y + h)}l${ox} ${oy}" stroke="${T.red}" stroke-width=".7" opacity=".55"/>`, { from: 'none', dur: 0.25, out: 0.1 });
    const piece = `<g class="${c}" transform="translate(${ox} ${oy})"><g transform="translate(${x} ${y})">${edge(w, h, svg(0, 0, w, h, bw + 2 * pad, bh + 2 * pad, `<use href="#bad" x="${pad - bx}" y="${pad - by}"/>`))}` +
      `<rect width="${w}" height="${h}" fill="none" stroke="${T.red}" stroke-width="1.5"/><g transform="translate(${fx} ${fy})"><rect width="${fw}" height="15" fill="${T.red}"/><text x="${n1(fw / 2)}" y="11.6" text-anchor="middle" font-size="11.5" class="b" style="fill:#fff">${n}</text></g></g></g>`;
    return { hole, lines, piece };
  });
  // the scan: a sheet of light that reaches out in front of the page
  const run = k.key([[0, 'transform:translateY(-60px);opacity:0'], [S0 - 0.5, 'transform:translateY(-60px);opacity:0'], [S0, 'transform:none;opacity:1'], [S1, `transform:translateY(${PH}px);opacity:1`], [S1 + 0.4, `transform:translateY(${PH + 30}px);opacity:0`], [L, 'opacity:0']]);
  const D = 74, beam = `<g class="${run} gone"><path d="M-14 0H${PW + 4}l${n1(D * OUT[0])} ${n1(D * OUT[1])}H${n1(D * OUT[0] - 14)}z" fill="${T.red}" fill-opacity=".14" stroke="${T.red}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
  const sheet = k.key([[0, 'transform:none;opacity:1'], [DROP + 0.35, `transform:none;opacity:1;${FALL}`], [DROP + 1.05, 'transform:translateY(600px);opacity:1'], [DROP + 1.1, 'transform:translateY(-560px);opacity:0'], [L - 1, `transform:translateY(-560px);opacity:0;${EASE}`], [L - 0.95, `transform:translateY(-560px);opacity:1;${EASE}`], [L, 'transform:none;opacity:1']]);
  const first = `<g class="${sheet}"><g transform="${WALL(345, 132)}">${edge(PW, PH, `<use href="#bad" transform="scale(${q.toFixed(5)})"/>`)}<rect width="${PW}" height="${PH}" fill="none" stroke="#55555f" stroke-width=".8"/>` +
    `<text x="${PW}" y="${PH + 20}" text-anchor="end" font-size="12.5" class="mute">${esc(a.s.page)}</text>${parts.map((p) => p.hole).join('')}${beam}${parts.map((p) => p.lines + p.piece).join('')}</g></g>`;

  // ---- two: the example page. `u` is the depth of the drill in metres, below zero it is still on its way down
  // the first screen. All three sizes are at the same depth at the same moment.
  const IN = 11.7, REST = 35, GO = [[13.3, 16.8, -1, REST], [17.6, 20.7, REST, 62]], desk = d.devices[0];
  const glide = (x, r = 0.2) => (x < r ? (x * x) / (2 * r * (1 - r)) : x > 1 - r ? 1 - ((1 - x) ** 2) / (2 * r * (1 - r)) : (x - r / 2) / (1 - r));
  const scroll = (v, u) => { const s = v.top - v.line; return u < 0 ? (1 + u) * s : s + u * v.metre; };
  const depth = (s) => { const s0 = desk.top - desk.line; return s < s0 ? s / s0 - 1 : (s - s0) / desk.metre; };
  const uAt = (t) => { for (const [t0, t1, u0, u1] of GO) { if (t <= t0) return u0; if (t < t1) return depth(scroll(desk, u0) + (scroll(desk, u1) - scroll(desk, u0)) * glide((t - t0) / (t1 - t0))); } return 62; };
  const tAt = (u) => { let lo = GO[0][0], hi = GO[1][1]; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (uAt(m) < u) lo = m; else hi = m; } return hi; };
  const X = [0, 0.05, 0.1, 0.15, 0.2, 0.8, 0.85, 0.9, 0.95, 1], beats = GO.flatMap(([t0, t1]) => X.map((x) => t0 + x * (t1 - t0)));
  const track = (f, ...extra) => k.key([0, ...beats, ...extra.map(tAt), L].sort((p, r) => p - r).map((t) => [t, `transform:translateY(${n1(f(uAt(t)))}px)`]));
  const count = k.key([[0, 'transform:translateY(-20px)'], ...Array.from({ length: 61 }, (_, i) => [tAt(i + 2), `transform:translateY(-${(i + 2) * 10}px)`]), [L, 'transform:translateY(-620px)']], 'steps(1)');
  defs.push(`<pattern id="auger" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="16.2" height="22" fill="#ffc31f"/><rect x="16" width="6" height="22" fill="#7a5a06"/></pattern>`);

  const device = (v, w, x, y, i, round) => {
    const z = w / v.width, h = n1(v.height * z), [hx, hw] = v.hole, s0 = v.top - v.line, up = v.top - v.bit, [sx, sy, sw, sh] = v.sign, bar = v.name !== 'desktop';
    const roll = track((u) => -scroll(v, u), 0), twist = track((u) => scroll(v, u) + 46 * Math.max(0, u), 0), land = track((u) => (u < 0 ? -u * s0 : 0), 0);
    const water = v.top + 31 * v.metre, end = v.top + 62 * v.metre, casing = 11 * v.metre;
    const column = svg(hx, 0, hw, v.line - v.bit * 0.45, hw, n1(v.line - v.bit * 0.45), `<g class="${roll}"><rect y="${n1(up)}" width="${hw}" height="${n1(water - up)}" fill="#0b1416"/><rect y="${n1(water)}" width="${hw}" height="${n1(end - water)}" fill="#7fd0e4"/></g>`);
    const pipe = svg(hx + hw * 0.35, 0, hw * 0.3, v.line - v.bit * 0.8, hw * 0.3, n1(v.line - v.bit * 0.8), `<g class="${roll}">${svg(0, up, hw * 0.3, end - up, hw * 0.3, n1(end - up), `<g class="${twist}"><rect y="-7600" width="${hw}" height="12000" fill="url(#auger)"/></g>`)}</g>`);
    const pipes = `<g class="${roll}"><path d="M${hx + 2.5} ${n1(v.top)}v${n1(casing)}M${hx + hw - 2.5} ${n1(v.top)}v${n1(casing)}" stroke="#a9b8bd" stroke-width="5"/></g>`;
    const bit = `<g class="${land}"><g transform="translate(${hx} ${n1(v.line - v.bit)}) scale(${n1(hw / 8) / 10} ${(v.bit / 56).toFixed(3)})"><path fill="#52616a" d="M26 0h28l10 22H16z"/><path fill="#2c3438" d="M8 22h64l-6 18H14z"/><path fill="#8fa3ab" d="M14 40h14l-7 16zM33 40h14l-7 16zM52 40h14l-7 16z"/><path fill="#ffc31f" d="M22 6h36l3 7H19z"/></g></g>`;
    // depth, day and cost: a plate beside the bit, on small screens a bar at the bottom
    const strip = (yy) => svg(sx, yy, sw, sh, 10, 10, `<g class="${count}"><image href="${shot(`elevate-${v.name}-sign.webp`)}" width="10" height="630" preserveAspectRatio="none"/></g>`);
    const seen = tAt(1), stop = (v.end - v.height - s0) / v.metre;
    const sign = bar
      ? `<g class="${track((u) => Math.min(0, v.end - scroll(v, u) - v.height), stop)}">${k.show(seen, L, strip(v.height - sh), { from: 'translateY(64px)', dur: 0.2 })}</g>`
      : k.show(seen, L, `${strip(sy)}<rect x="${n1(sx + sw)}" y="${n1(sy + sh / 2 - 1.5)}" width="22" height="3" fill="#ffc31f"/>`, { from: 'none', dur: 0.15 });
    const page = svg(0, 0, w, h, v.width, v.height, `<rect width="${v.width}" height="${v.height}" fill="#083f52"/><g class="${roll}"><image href="${shot(`elevate-${v.name}.webp`)}" width="${v.width}" height="${v.long}" preserveAspectRatio="none"/></g>${column}${pipe}${pipes}${bit}${sign}`);
    // slides in from outside the card and leaves the same way
    const AWAY = 'transform:translate(510px,-125px);opacity', t0 = IN + i * 0.16, t1 = L - 1.3 + i * 0.08;
    const come = k.key([[0, `${AWAY}:0`], [t0, `${AWAY}:0`], [t0 + 0.01, `${AWAY}:1;animation-timing-function:cubic-bezier(.16,1,.3,1)`], [t0 + 1.1, 'transform:none;opacity:1'], [t1, `transform:none;opacity:1;${FALL}`], [t1 + 0.6, `${AWAY}:1`], [t1 + 0.61, `${AWAY}:0`], [L, `${AWAY}:0`]]);
    let body;
    if (round) {
      const b = 5, back = Array.from({ length: 7 }, (_, j) => `<rect x="${-b - 6 + j}" y="${n1(-b - 5 + j * 0.83)}" width="${w + 2 * b}" height="${n1(h + 2 * b)}" rx="${round}" fill="${j ? '#26262c' : '#3a3a42'}"/>`).join('');
      defs.push(`<clipPath id="glass${i}"><rect width="${w}" height="${h}" rx="${round - 4}"/></clipPath>`);
      body = `${back}<rect x="${-b}" y="${-b}" width="${w + 2 * b}" height="${n1(h + 2 * b)}" rx="${round}" fill="#0c0c0f" stroke="#55555f" stroke-width=".8"/><g clip-path="url(#glass${i})">${page}</g>`;
    } else body = edge(w, h, page) + `<rect width="${w}" height="${h}" fill="none" stroke="#55555f" stroke-width=".8"/>`;
    return `<g class="${come} gone"><g transform="${WALL(x, y)}">${body}<text x="${round ? -5 : 0}" y="${n1(h + (round ? 24 : 20))}" font-size="12.5" class="mute">${v.name} ${v.width}px</text></g></g>`;
  };
  const [desktop, tablet, phone] = d.devices;
  const second = device(desktop, 460, 350, 164, 0, 0) + device(tablet, 130, 692, 262, 1, 9) + device(phone, 86, 464, 354, 2, 11);

  // ---- the report beside it: what was typed, the score, the list. Without animation the first report stays.
  const left = 28, now = { from: 'none', dur: 0.01, out: 0.01 };
  const big = (s) => `<text x="${left - 2}" y="228" font-size="46" class="x" letter-spacing="-1.5">${s}</text><text x="${n1(left + measure(s, 46, 800) - String(s).length * 1.5 + 5)}" y="228" font-size="16" class="mute">of 100</text>`;
  const cmd = (from, to, s, gone) => {
    const start = from + 0.35, done = start + s.length * 0.035 + 0.1;
    return `<g class="m">${k.show(from, to, `<text x="${left}" y="176" font-size="12.5" class="red">&gt;</text>`, { ...now, gone })}${st.typed(left + 15, 176, s, start, done, { size: 12.5, fill: T.text, speed: 0.035 })}${k.show(done, to, txt(left + 15, 176, s, T.text, 12.5), { ...now, gone })}</g>`;
  };
  const found = d.issues.filter((x) => x.boxes.length).map((x) => ({ t: when(mid(x.boxes[0])), x })).sort((p, r) => p.t - r.t);
  const score = (list) => Math.floor(100 * list.reduce((s, { x }) => s * TAKE[x.severity], 1)), marks = [[S0 - 0.4, 100]];
  found.forEach(({ t }, i) => { if (found[i + 1]?.t !== t) marks.push([t, score(found.slice(0, i + 1))]); });
  marks.push([S1 + 0.5, d.score]);
  const gone = DROP + 0.4, tally = (s) => ['blocker', 'major', 'minor'].map((w) => d.issues.filter((x) => x.severity === w).length).map((n, i) => `${n} ${s[i]}`).join(', ');
  const say = (from, to, s) => k.show(from, to, `<text x="${left}" y="252" font-size="14.5" class="dim">${esc(s)}</text>`, { from: 'translateY(6px)', gone: from > DROP });
  const list = [...lifted].sort((p, r) => p.n - r.n).map(({ n, text, box }, i) => {
    const y = 288 + i * 24, w = n1(measure(n, 11.5, 800) + 9);
    return k.show(when(mid(box)) + 0.1, gone, `<rect x="${n1(left + 22 - w)}" y="${y - 12}" width="${w}" height="15" fill="${T.red}"/><text x="${n1(left + 22 - w / 2)}" y="${n1(y - 0.4)}" text-anchor="middle" font-size="11.5" class="b" style="fill:#fff">${n}</text><text x="${left + 31}" y="${y}" font-size="14">${esc(text)}</text>`, { from: 'translateX(-14px)' });
  }).join('');
  const clean = [phone, tablet, desktop].map((v, i) => {
    const y = 288 + i * 30, bar = k.key([[0, 'transform:scaleX(0)'], ...beats.map((t) => [t, `transform:scaleX(${((uAt(t) + 1) / 63).toFixed(3)})`]), [L, 'transform:none']]);
    return `<text x="${left}" y="${y}" font-size="14">${v.name}</text><text x="${left + 62}" y="${y}" font-size="14" class="mute">${v.width}px</text><rect x="${left + 122}" y="${y - 6}" width="96" height="3" fill="#2f2f36"/><rect x="${left + 122}" y="${y - 6}" width="96" height="3" fill="${T.text}" class="${bar}" style="transform-origin:${left + 122}px 0"/>` + k.show(GO[1][1] + 0.1 + i * 0.12, L, `<text x="${left + 230}" y="${y}" font-size="14" class="b">clean</text>`, { from: 'translateX(-10px)' });
  }).join('');
  const END = L - 0.9;
  const falling = marks.slice(0, -1).map(([t, n], i) => st.during(t, marks[i + 1][0], big(n))).join('');
  const report = cmd(0, gone, a.s.typed[0]) + falling + k.show(marks.at(-1)[0], gone, big(d.score), now) + say(S1 + 0.6, gone, tally(['broken', 'noticeable', 'polish'])) + list +
    cmd(IN + 0.3, END, a.s.typed[1], true) + st.during(IN + 1.4, END, big(d.good)) + say(GO[1][1] + 0.5, END, a.s.fine) + k.show(IN + 0.9, END, clean, { from: 'translateY(8px)', gone: true });
  const facts = a.s.facts.map(([n, l], i) => `<text x="${left + i * 92}" y="${H - 44}" font-size="21" class="b">${esc(n)}</text><text x="${left + i * 92}" y="${H - 26}" font-size="12.5" class="mute">${esc(l)}</text>`).join('');
  return scene({ s: a.s, h: H, css: [...k.css, ...st.css], defs: defs.join(''), art: first + second + report + facts, facts: null });
}
