// workshop: what is still being built. A broken page hops along the six steps of the loop:
// its faults are found, marked, put right and checked.
import { esc, n1, T } from '../lib/svg.mjs';
import { space, clock, scene, enter, shift, INK, HOT } from '../lib/iso.mjs';

export function workshop({ content }) {
  const s = content.workshop, L = 15, N = s.steps.length, STEP = 138, W = 104, D = 74, g = space(38, 302), k = clock(L);
  const done = s.phases.filter((p) => p[1]).length, PER = 2.35, t = (i) => 0.4 + i * PER, last = N - 2;
  const stands = s.steps.map((name, i) => {
    const x = i * STEP, lit = i <= last ? k.show(t(i) + 0.15, t(i + 1) - 0.25, g.box(x, 0, 0, W, D, 13, HOT), { from: 'none', dur: 0.15, gone: true }) : k.show(t(N - 1), L - 0.7, g.box(x, 0, 0, W, D, 13, { ...INK, top: '#3a3a42', line: T.red }), { from: 'none', dur: 0.2, gone: true });
    return enter(0.05 + i * 0.08, g.box(x, 0, 0, W, D, 13) + lit + `<g transform="${g.wall(x, D, -2)}"><text x="1" y="17" font-size="14" class="b">${esc(name)}</text></g>`);
  }).reverse().join('');
  // the page: hops from stand to stand, blocks slide into place at "Patch"
  const f = [[0, 'transform:none;opacity:1']];
  for (let i = 0; i < last; i++) {
    const [ax, ay] = shift(i * STEP), [bx, by] = shift((i + 1) * STEP), at = t(i + 1);
    f.push([at - 0.45, `transform:translate(${ax}px,${ay}px);opacity:1;animation-timing-function:cubic-bezier(.3,0,.7,1)`], [at - 0.2, `transform:translate(${n1((ax + bx) / 2)}px,${n1((ay + by) / 2 - 34)}px);opacity:1;animation-timing-function:cubic-bezier(.3,0,.6,1)`], [at, `transform:translate(${bx}px,${by}px);opacity:1`]);
  }
  const [ex, ey] = shift(last * STEP);
  f.push([t(N - 1) + 0.6, `transform:translate(${ex}px,${ey}px);opacity:1;${k.EASE}`], [t(N - 1) + 1.3, `transform:translate(${ex}px,${ey - 70}px);opacity:0`], [L - 0.5, 'transform:translateY(-60px);opacity:0'], [L, 'transform:none;opacity:1']);
  const PATCH = t(3) + 0.4, fix = (x, y, w, h, fill, from) => {
    const c = k.key([[0, `transform:${from}`], [PATCH, `transform:${from};${k.EASE}`], [PATCH + 0.8, 'transform:none'], [L - 0.6, 'transform:none'], [L - 0.5, `transform:${from}`], [L, `transform:${from}`]]);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" class="${c}"/>`;
  };
  const mark = (a, inner) => k.show(a, PATCH + 0.3, inner, { from: 'none', dur: 0.15, gone: true });
  const page = `<g class="${k.key(f)}"><g transform="${g.wall(10, D * 0.55, 13 + 96)}"><rect width="86" height="96" fill="${T.text}"/>` +
    fix(8, 8, 70, 9, '#4b4a46', 'translate(-3px,5px) rotate(5deg)') + fix(8, 23, 42, 26, '#b9b8b3', 'translate(16px,-4px)') + fix(54, 23, 24, 26, '#8f8e89', 'translate(-14px,10px)') + fix(8, 55, 70, 4, '#b9b8b3', 'translate(12px,3px)') + fix(8, 63, 54, 4, '#b9b8b3', 'translate(-6px,-2px)') + fix(8, 76, 30, 11, T.red, 'translate(40px,-8px) rotate(-8deg)') +
    mark(t(1) + 0.4, `<rect x="22" y="17" width="54" height="42" fill="none" stroke="${T.red}" stroke-width="1.8"/>`) + mark(t(1) + 1, `<rect x="44" y="62" width="38" height="24" fill="none" stroke="${T.red}" stroke-width="1.8"/>`) +
    k.show(t(4) + 0.5, L - 0.8, `<circle cx="66" cy="81" r="11" fill="${T.bg}"/><path d="M60.5 81l4 4l7-8" fill="none" stroke="${T.text}" stroke-width="2.4"/>`, { from: 'none', dur: 0.2 }) + '</g></g>';
  const [cx, cy] = g.P(2 * STEP + 104, 0, 96), say = (a, inner) => k.show(a, t(3) - 0.75, inner, { from: 'translateX(-10px)', gone: true });
  const note = say(t(2) + 0.4, `<text x="${cx}" y="${cy}" font-size="13" class="red b">overlap</text>`) + say(t(2) + 0.8, `<text x="${cx}" y="${n1(cy + 17)}" font-size="13" class="red b">crooked header</text>`);
  // phases, as listed in the README
  const list = s.phases.map(([name, ok], i) => `<rect x="600" y="${326 + i * 22}" width="11" height="11" fill="${ok ? T.text : 'none'}" stroke="${ok ? T.text : '#55555f'}"/><text x="620" y="${336 + i * 22}" font-size="13.5" class="${ok ? 'b' : 'mute'}">${esc(name)}</text>`).join('') + `<text x="600" y="306" font-size="13.5" class="dim">In progress, ${done} of ${s.phases.length} phases done</text>`;
  return scene({ s, h: 424, css: k.css, art: stands + page + note + list, notes: [], facts: null, foot: '', dw: 350 });
}
