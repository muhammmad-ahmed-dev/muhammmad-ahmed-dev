// journey: repos in the order they were created, as a flight of steps. A red block climbs them.
import { doc, esc, monthYear, n1, T } from '../lib/svg.mjs';
import { space, clock, enter, shift, still, INK, PALE, HOT } from '../lib/iso.mjs';

export function journey({ data, content }) {
  const made = new Map(data.repos.map((r) => [r.name, r.createdAt]));
  const stops = content.journey.filter((j) => made.get(j.repo)).map((j) => ({ ...j, date: made.get(j.repo) })).sort((a, b) => a.date.localeCompare(b.date));
  // the last stop is whatever was pushed most recently
  const [repo, head] = Object.entries(data.heads).sort((a, b) => b[1].date.localeCompare(a[1].date))[0];
  stops.push({ as: content.log.find((l) => l.repo === repo).as, tag: 'Latest push', date: head.date });

  const N = stops.length, SP = 690 / (N - 0.2), W = SP - 1, D = 84, RISE = 17, H = 470, L = 3 + N * 1.15, g = space(66, 402), k = clock(L);
  const top = (i) => 16 + i * RISE, t = (i) => 0.5 + i * 1.05, end = L - 0.7;
  const steps = stops.map((s, i) => {
    const x = i * SP, [lx, ly] = g.P(x + W * 0.62, 0, top(i) + 26), now = i === N - 1;
    return enter(0.05 + i * 0.07, g.box(x, 0, 0, W, D, top(i))) + k.show(t(i) + 0.05, end, g.box(x, 0, 0, W, D, top(i), now ? HOT : { ...PALE, front: '#77766f', side: '#55544f', line: '' }), { from: 'none', dur: 0.2 }) +
      `<text x="${lx}" y="${n1(ly - 1)}" text-anchor="end" font-size="14.5" class="b">${esc(s.as)}</text><text x="${lx}" y="${n1(ly + 14)}" text-anchor="end" font-size="12" class="mute">${esc(s.tag)}, ${monthYear(s.date)}</text>`;
  }).reverse().join('');
  const pos = (i, up = 0) => { const [x, y] = shift(i * SP, 0, top(i) - top(0) + up); return `translate(${x}px,${y}px)`; };
  const f = [[0, `transform:${pos(0, 60)};opacity:0`], [t(0), `transform:${pos(0)};opacity:1`]];
  for (let i = 1; i < N; i++) {
    const [ax, ay] = shift((i - 1) * SP, 0, top(i - 1) - top(0)), [bx, by] = shift(i * SP, 0, top(i) - top(0));
    f.push([t(i) - 0.5, `transform:${pos(i - 1)};animation-timing-function:cubic-bezier(.3,0,.7,1)`], [t(i) - 0.25, `transform:translate(${n1((ax + bx) / 2)}px,${n1(Math.min(ay, by) - 24)}px);animation-timing-function:cubic-bezier(.3,0,.6,1)`], [t(i), `transform:${pos(i)}`]);
  }
  f.push([end, `transform:${pos(N - 1)};opacity:1`], [end + 0.3, `transform:${pos(N - 1, 40)};opacity:0`], [L, `transform:${pos(0, 60)};opacity:0`]);
  const c = 24, block = `<g class="${k.key(f)} gone">${g.box((W - c) / 2, D - c - 16, top(0), c, c, c, HOT)}</g>`;
  const body = steps + block + `<text x="27" y="56" font-size="30" class="x" letter-spacing="-.6">One project after another</text><text x="28" y="82" font-size="15" class="dim">${monthYear(stops[0].date)} to ${monthYear(stops[N - 1].date)}</text>`;
  return doc({ h: H, title: `Projects in order: ${stops.map((s) => s.as).join(', ')}`, css: [still, ...k.css].join('\n'), body });
}
