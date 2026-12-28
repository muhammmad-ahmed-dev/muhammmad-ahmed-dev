// Bayaan AI: the app's own character waves and signs one sentence. Her finger writes each sign into the
// air, the line flies onto the counter as a solid mark, and the caption grows exactly as the app writes it.
import { readFileSync } from 'node:fs';
import { esc, n1 } from '../lib/svg.mjs';
import { space, clock, scene, enter, shot, screen } from '../lib/iso.mjs';

const RED = { top: '#cf4157', front: '#b01e2f', side: '#6f1220', line: '#e4798a' };
const BLUE = { top: '#3f57d0', front: '#2337a5', side: '#141f63', line: '#6f86ee' };
const TABLE = { top: '#1d2768', front: '#151d55', side: '#0e1440', line: '#4256b4' };
const NIB = [Math.cos(-0.72) * 6, Math.sin(-0.72) * 6]; // a broad pen, so the lines swell like calligraphy

export function bayaan(a) {
  const d = JSON.parse(readFileSync(new URL('../data/bayaan.json', import.meta.url), 'utf8'));
  const L = 22, H = 590, k = clock(L), g = space(26, 510), { EASE } = k, defs = [];
  const LONG = 910, DEEP = 64, HIGH = 66, HEM = 14; // the counter
  const T0 = 2.9, FULL = 15.1; // she starts to sign; the words go back into the counter
  const [BW, BH] = d.box, SC = 1.1, AT = [490, 4], CUT = 4; // her picture on the card

  // everything behind the counter ends at its back edge
  const line = (y, z) => [g.P(-40, y, z), g.P(LONG, y, z)];
  const [p0, p1] = line(20, HIGH);
  defs.push(`<clipPath id="behind"><path d="M-20 -20V${p0[1]}L${p0.join(' ')}L${p1.join(' ')}V-20Z"/></clipPath>`);

  // ---- the ornament of the app: three rings that turn against each other
  const ring = (f) => readFileSync(new URL(`../data/bayaan-${f}.svg`, import.meta.url), 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '');
  const spin = (f, s, back) => `<g style="animation:turn ${s}s linear infinite${back ? ' reverse' : ''};transform-origin:500px 500px">${ring(f)}</g>`;
  k.css.push('@keyframes turn{to{transform:rotate(360deg)}}');
  const disc = [650, 186], R = 156, coin = (q, fill) => `<g transform="matrix(.9 -.22 0 1 ${n1(disc[0] - q * 0.52)} ${n1(disc[1] - q * 0.36)})"><circle r="${R}" fill="${fill}"/></g>`;
  const medal = coin(12, '#0d1340') + coin(8, '#10174c') + coin(4, '#131b58') + coin(0, '#17237a') +
    `<g transform="matrix(.9 -.22 0 1 ${disc}) scale(${(R / 500).toFixed(3)}) translate(-500 -500)" fill="none" stroke-linejoin="round">${spin('ring-outer', 88)}${spin('ring-middle', 66, true)}${spin('ring-star', 44)}</g>`;

  // ---- the character: pictures of a film on one sheet, shown one after the other
  const cell = (i) => `translate(${-(i % d.cols) * BW}px,${-Math.floor(i / d.cols) * BH}px)`, film = [];
  const clip = (name, start, { back = false, from = 0, to = d.times[name].length } = {}) => {
    const t = d.times[name].slice(from, to), n = t.length, first = d.first[name] + from;
    for (let i = 0; i < n; i++) film.push(back ? [start + (i ? t[n - 1] - (t[n - i] + t[n - 1 - i]) / 2 : 0), first + n - 1 - i] : [start + (i ? (t[i] + t[i - 1]) / 2 : t[0] / 2), first + i]);
  };
  const calm = d.first.say + d.times.say.length - 1, turned = d.first.look + 6;
  const blink = (t, half, shut, open) => film.push([t, half], [t + 0.05, shut], [t + 0.13, half], [t + 0.19, open]);
  clip('wave', 0);
  clip('say', T0);
  blink(12.75, d.first.rest, d.first.rest + 1, calm);
  blink(14.5, d.first.rest, d.first.rest + 1, calm);
  clip('look', FULL + 0.2, { to: 7 });
  blink(17.3, turned + 1, turned + 2, turned);
  blink(19.6, turned + 1, turned + 2, turned);
  clip('look', 20.5, { back: true, to: 7 });
  film.push([21.5, calm]);
  film[0][0] = 0;
  const STILL = d.first.say + 32, run = k.key([...film.map(([t, i]) => [t, `transform:${cell(i)}`]), [L, `transform:${cell(d.first.wave)}`]], 'steps(1)');
  k.css.push('.breath{animation:breath 4.4s ease-in-out infinite}@keyframes breath{50%{transform:translateY(1.4px)}}');
  const she = `<g class="breath"><svg x="${AT[0]}" y="${n1(AT[1] + CUT * SC)}" width="${n1(BW * SC)}" height="${n1((BH - CUT) * SC)}" viewBox="0 ${CUT} ${BW} ${BH - CUT}"><image class="${run}" transform="${cell(STILL).replace(/px/g, '')}" href="${shot('bayaan-signer.webp')}" width="${BW * d.cols}" height="${BH * d.rows}" preserveAspectRatio="none"/></svg></g>`;

  // ---- the counter with the hem of an ajrak shawl
  const TILE = [33.6, HEM], hem = readFileSync(new URL('../data/bayaan-hem.svg', import.meta.url), 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '');
  defs.push(`<pattern id="hem" width="${TILE[0]}" height="${TILE[1]}" patternUnits="userSpaceOnUse"><g transform="scale(.7)">${hem}</g></pattern>`);
  k.css.push(`.hem{animation:hem 7s linear infinite}@keyframes hem{to{transform:translateX(${-TILE[0]}px)}}`);
  const cloth = (at, w, off) => `<g transform="${at}"><svg width="${w}" height="${HEM}"><g transform="translate(${off} 0)"><rect class="hem" x="-134.4" width="${LONG + 200}" height="${HEM}" fill="url(#hem)"/></g></svg></g>`;
  const counter = g.box(0, 0, 0, LONG, DEEP, HIGH, TABLE) + cloth(g.wall(0, DEEP, HEM), LONG, 0) + cloth(g.side(0, 0, HEM), DEEP, DEEP);

  // ---- the lines in the air, and what becomes of them
  const s = 0.74, ROW = [['I', 86], ['hospital', 196], ['go', 80], ['want', 92]], GAP = 12, Y = 15, D = 31, UP = 33;
  let x = 16;
  const hop = [], flights = [], blocks = d.ink.map((w, i) => {
    const [word, wide] = ROW[i], x0 = x, on = T0 + Math.max(...['L', 'R'].filter((h) => w[h]).map((h) => w[h][w[h].length - 1][0])) + 0.12, land = on + 0.62;
    x += wide + GAP;
    const hands = ['L', 'R'].filter((h) => w[h]), all = hands.flatMap((h) => w[h]);
    const xs = all.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, foot = Math.max(...all.map((p) => p[2])) + 3;
    // where the drawing stands on the counter: the wall plane, scaled down, its foot on the block
    const [px, py] = g.P(x0 + wide / 2, Y + D / 2, HIGH), ex = px - 0.9 * s * cx, ey = py + 2 + 0.22 * s * cx - s * foot;
    const out = k.key([[0, `transform:translateX(${AT[0]}px)`], [on, `transform:translateX(${AT[0]}px);animation-timing-function:cubic-bezier(.45,0,.55,1)`], [land, `transform:translateX(${n1(ex)}px)`], [L, `transform:translateX(${n1(ex)}px)`]]);
    const air = `matrix(${SC},0,0,${SC},0,${AT[1]})`, stand = `matrix(${(0.9 * s).toFixed(3)},${(-0.22 * s).toFixed(3)},0,${s},0,${n1(ey)})`;
    const inn = k.key([[0, `transform:${air}`], [on, `transform:${air};animation-timing-function:cubic-bezier(.5,-.45,.6,1)`], [land, `transform:${stand};opacity:1`], [land + 0.02, `transform:${stand};opacity:0`], [L, `transform:${stand};opacity:0`]]);
    flights.push(`<g class="${out} gone"><g class="${inn}">${hands.map((h) => {
      const p = w[h], len = [0];
      for (let j = 1; j < p.length; j++) len.push(len[j - 1] + Math.hypot(p[j][1] - p[j - 1][1], p[j][2] - p[j - 1][2]));
      // it grows when the picture of the hand changes, so its end always sits at the finger
      const upTo = (t) => { const j = p.findIndex((q) => q[0] >= t); return j < 0 ? 1 : j === 0 ? 0 : (len[j - 1] + ((len[j] - len[j - 1]) * (t - p[j - 1][0])) / (p[j][0] - p[j - 1][0])) / len[len.length - 1]; };
      const part = d.times.say.map((t, j, o) => [T0 + (j ? (t + o[j - 1]) / 2 : t / 2), upTo(t)]).filter(([, q], j, o) => q > 0 && !(j && o[j - 1][1] === 1)).map(([t, q]) => [t, `stroke-dashoffset:${(1.002 - q).toFixed(3)}`]);
      const id = `l${i}${h}`;
      defs.push(`<path id="${id}" pathLength="1" d="M${p.map((q) => `${q[1]} ${q[2]}`).join('L')}"/>`);
      const pen = k.key([[0, 'stroke-dashoffset:1.002'], ...part, [L, 'stroke-dashoffset:.002']], 'steps(1)');
      return `<g class="${pen}" fill="none" stroke="${h === 'L' ? '#ffc94d' : '#fff'}" stroke-width="2.7" stroke-dasharray="1 2" stroke-dashoffset="1.002" stroke-linejoin="bevel">${[-1, -0.6, -0.2, 0.2, 0.6, 1].map((q) => `<use href="#${id}" x="${n1(NIB[0] * q * 0.82)}" y="${n1(NIB[1] * q * 0.82)}"/>`).join('')}</g>`;
    }).join('')}</g></g>`);
    // the same line as a solid thing
    const solid = hands.map((h) => {
      const p = w[h].filter((_, j, o) => j % 2 === 0 || j === o.length - 1), id = `s${i}${h}`;
      const quad = p.slice(1).map((q, j) => {
        const [, ax, ay] = p[j], [, bx, by] = q, turn = (bx - ax) * NIB[1] - (by - ay) * NIB[0] < 0;
        const c = [[ax - NIB[0], ay - NIB[1]], [bx - NIB[0], by - NIB[1]], [bx + NIB[0], by + NIB[1]], [ax + NIB[0], ay + NIB[1]]];
        return `M${(turn ? c.reverse() : c).map((v) => v.map(n1).join(' ')).join('L')}Z`;
      }).join('');
      defs.push(`<path id="${id}" d="${quad}" stroke-width=".9" stroke-linejoin="round"/>`);
      return [id, h];
    });
    const plate = (q, dark) => `<g transform="translate(${n1(ex - q * 0.52)} ${n1(ey - UP - 2 - q * 0.36)}) matrix(${(0.9 * s).toFixed(3)} ${(-0.22 * s).toFixed(3)} 0 ${s} 0 0)">${solid.map(([id, h]) => { const c = dark ? (h === 'L' ? '#8d641b' : '#4759bd') : h === 'L' ? '#ffc94d' : '#fff'; return `<use href="#${id}" fill="${c}" stroke="${c}"/>`; }).join('')}</g>`;
    const jump = k.key([[0, 'transform:none'], [12.6 + i * 0.16, `transform:none;${EASE}`], [12.85 + i * 0.16, 'transform:translateY(-15px)'], [13.2 + i * 0.16, 'transform:none'], [L, 'transform:none']]);
    const mark = `<g class="${jump}">${[9, 7.5, 6, 4.5, 3, 1.5].map((q) => plate(q, true)).join('')}${plate(0)}</g>`;
    // its word comes out of the counter and lifts it
    const [ax, ay] = g.P(x0, Y, HIGH), [bx, by] = g.P(x0, Y + D, HIGH), [qx, qy] = g.P(x0 + wide, Y + D, HIGH);
    defs.push(`<clipPath id="w${i}"><path d="M${ax - 1} ${ay}L${bx} ${by}L${qx + 1} ${qy}V-20H${ax - 1}Z"/></clipPath>`);
    const down = `transform:translateY(${UP + 2}px)`, gone = FULL + i * 0.07;
    const lift = k.key([[0, down], [land, `${down};animation-timing-function:cubic-bezier(.2,.9,.3,1.35)`], [land + 0.45, 'transform:none'], [gone, `transform:none;${EASE}`], [gone + 0.4, down], [L, down]]);
    const seen = k.key([[0, 'opacity:0'], [land, 'opacity:1'], [gone + 0.42, 'opacity:0'], [L, 'opacity:0']], 'steps(1)');
    const face = (c) => g.box(x0, Y, HIGH, wide, D, UP, c) + `<g transform="${g.wall(x0, Y + D, HIGH + UP)}"><text x="${wide / 2}" y="23" text-anchor="middle" font-size="19" class="b" style="fill:#fff">${word}</text></g>`;
    const after = d.ink[i + 1], next = after ? T0 + after.R[after.R.length - 1][0] + 0.74 : 12.7;
    // red while it is the newest word, then blue, like the words in the app
    const block = face(RED) + k.show(next, L, face(BLUE), { from: 'none', dur: 0.25 });
    // the shrinking drawing sinks behind the front edge of its block
    const fold = k.key([[0, 'transform:none;opacity:1'], [gone, `transform:none;opacity:1;${EASE}`], [gone + 0.4, 'transform:translateY(60px);opacity:0'], [L, 'transform:translateY(60px);opacity:0']]);
    hop.push(land);
    return `<g clip-path="url(#w${i})"><g class="${seen}"><g class="${lift}"><g class="${fold}">${mark}</g>${block}</g></g></g>`;
  });

  // ---- the caption on the front of the counter
  const EM = 0.27, BASE = 34, words = Object.keys(d.urdu.words);
  words.forEach((w, i) => defs.push(`<path id="u${i}" d="${d.urdu.words[w].d}"/>`));
  const urdu = (i, open) => { const l = d.urdu.lines[i]; return `<g transform="translate(${n1(716 - l.w * EM)} ${BASE - 1}) scale(${EM})" fill="#ffd37a">${l.text.split(' ').map((w, j) => `<use href="#u${words.indexOf(w)}" x="${l.at[j]}"/>`).join('')}${open ? [0, 1, 2].map((q) => `<circle cx="${-42 - q * 30}" cy="-6" r="7"/>`).join('') : ''}</g>`; };
  const say = (from, to, text, i, open) => {
    const f = [[0, 'transform:translateY(54px)'], [from, 'transform:translateY(54px);animation-timing-function:cubic-bezier(.2,.8,.2,1)'], [from + 0.4, 'transform:none'], [to, `transform:none;${EASE}`], [to + 0.35, 'transform:translateY(-54px)'], [L, 'transform:translateY(-54px)']];
    return `<g class="${k.key(f)}${i === 4 ? '' : ' gone'}"><text x="17" y="${BASE}" font-size="25" class="b" style="fill:#fff">${esc(text)}${open ? ' …' : ''}</text>${i === undefined ? '' : urdu(i, open)}</g>`;
  };
  const caption = `<g transform="${g.wall(0, DEEP, HIGH)}"><svg width="${LONG}" height="${HIGH - HEM}">${say(0.75, hop[0] - 0.25, 'Hello', 0)}${say(hop[0], hop[1] - 0.25, 'I', 1, true)}${say(hop[1], hop[2] - 0.25, 'I am at the hospital.', 2, true)}${say(hop[2], hop[3] - 0.25, 'I am going to the hospital.', 3, true)}${say(hop[3], 18.3, 'I want to go to the hospital.', 4)}${say(18.6, 21.2, 'Live captions in Google Meet and Zoom')}</svg></g>`;

  // ---- its own pages come up behind the counter
  const PW = 404, page = (file, ratio, frames) => { const h = Math.round(PW * ratio), [px, py] = g.P(34, -6, HIGH + h - 5); return `<g class="${k.key(frames(`transform:translateY(${h + 110}px)`))} gone">${screen(px, py, PW, h, file)}</g>`; };
  const rise = (from, to) => (low) => [[0, low], [from, `${low};animation-timing-function:cubic-bezier(.2,.8,.2,1)`], [from + 0.8, 'transform:none'], [to, `transform:none;${EASE}`], [to + 0.6, low], [L, low]];
  const pages = `<g clip-path="url(#behind)">${page('bayaan-home.webp', 0.604, (low) => [[0, 'transform:none'], [2.7, `transform:none;${EASE}`], [3.3, low], [21.1, `${low};animation-timing-function:cubic-bezier(.2,.8,.2,1)`], [21.9, 'transform:none'], [L, 'transform:none']])}${page('bayaan-sign.webp', 0.575, rise(FULL + 0.3, 18))}${page('bayaan-meet.webp', 0.517, rise(18.3, 20.8))}</g>`;

  const art = enter(0.05, medal) + pages + `<g clip-path="url(#behind)">${she}</g>` + counter + caption + blocks.join('') + flights.join('');
  return scene({ s: a.s, h: H, css: k.css, defs: defs.join(''), art, dw: 330 });
}
