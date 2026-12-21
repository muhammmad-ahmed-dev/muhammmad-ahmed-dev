// journey: repos in the order they were created, along one line.
import { doc, esc, monthYear, n1, T } from '../lib/svg.mjs';

export function journey({ data, content }) {
  const made = new Map(data.repos.map((r) => [r.name, r.createdAt]));
  const stops = content.journey
    .filter((j) => made.get(j.repo))
    .map((j) => ({ ...j, date: made.get(j.repo) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  // the last stop is whatever was pushed most recently
  const [repo, head] = Object.entries(data.heads).sort((a, b) => b[1].date.localeCompare(a[1].date))[0];
  stops.push({ as: content.log.find((l) => l.repo === repo).as, tag: 'Latest push', date: head.date, now: true });

  const H = 190, Y = 95, X0 = 66, X1 = 760, LOOP = 18, step = (X1 - X0) / (stops.length - 1);
  const body = [
    `<line x1="24" y1="${Y}" x2="816" y2="${Y}" stroke="${T.line}" stroke-width="2"/>`,
    `<line x1="24" y1="${Y}" x2="816" y2="${Y}" stroke="${T.red}" stroke-width="2" class="path"/>`,
  ];
  stops.forEach((s, i) => {
    const x = n1(X0 + i * step), y = i % 2 ? 136 : 44;
    body.push(
      `<line x1="${x}" y1="${i % 2 ? Y + 8 : 68}" x2="${x}" y2="${i % 2 ? 120 : Y - 8}" stroke="${T.line}"/>`,
      `<circle cx="${x}" cy="${Y}" r="5.5" fill="${s.now ? T.red : T.bg}" stroke="${s.now ? T.red : T.dim}" stroke-width="2"/>`,
      `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" class="b">${esc(s.as)}</text>`,
      `<text x="${x}" y="${y + 17}" text-anchor="middle" font-size="12.5" class="mute">${esc(s.tag)}, ${monthYear(s.date)}</text>`,
    );
  });
  const css = `.path{stroke-dasharray:792;animation:path ${LOOP}s linear infinite}@keyframes path{0%{stroke-dashoffset:792;opacity:1}75%{stroke-dashoffset:0;opacity:1}90%,100%{stroke-dashoffset:0;opacity:0}}`;
  return doc({ h: H, title: `Projects in order: ${stops.map((s) => s.as).join(', ')}`, css, body: body.join('\n') });
}
