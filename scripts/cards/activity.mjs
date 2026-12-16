// activity: the last year of contributions as a pixel heatmap, plus honest summary numbers.
import { doc, label, monthName, T } from '../lib/svg.mjs';

export function summarize(days) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  let best = 0, run = 0;
  for (const d of days) { run = d.count ? run + 1 : 0; best = Math.max(best, run); }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count) current++;
    else if (i === days.length - 1) continue; // today isn't over yet
    else break;
  }
  const months = new Map();
  for (const d of days) months.set(d.date.slice(0, 7), (months.get(d.date.slice(0, 7)) || 0) + d.count);
  const [bm, bc] = [...months].sort((a, b) => b[1] - a[1])[0] || ['', 0];
  return { total, active, best, current, busiest: bm ? { month: bm, count: bc } : null };
}

const LEVELS = ['#17171c', T.ramp[1], T.ramp[3], T.ramp[5], T.pink];

export function activity({ calendar, fetchedAt }) {
  const { days } = calendar;
  const s = calendar.summary;
  const H = 238;
  const GX = 62, GY = 84, P = 11, C = 9;
  const body = [label(26, 36, 'activity', 'git log --since="1 year ago" | heatmap')];

  const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  const weeks = [];
  days.forEach((d, i) => {
    const idx = i + first;
    (weeks[Math.floor(idx / 7)] ||= []).push({ ...d, row: idx % 7 });
  });

  // month labels where a month starts
  let lastCol = -9;
  weeks.forEach((w, c) => {
    const start = w.find((d) => d.date.endsWith('-01')) || (c === 0 && +w[0].date.slice(8) <= 10 ? w[0] : null);
    if (start && c - lastCol >= 3) {
      body.push(`<text x="${GX + c * P}" y="${GY - 8}" font-size="9.5" class="mute">${monthName(+start.date.slice(5, 7) - 1)}</text>`);
      lastCol = c;
    }
  });
  [['Mon', 1], ['Wed', 3], ['Fri', 5]].forEach(([d, r]) =>
    body.push(`<text x="26" y="${GY + r * P + 8}" font-size="9" class="mute">${d}</text>`),
  );

  // a scanner sweeps the year on a loop; each week column lifts as it passes
  const LOOP = 6.5, SWEEP = 0.8, START = 0.4;
  const dist = weeks.length * P + 24;
  const lastDate = days[days.length - 1].date;
  let tw = 0;
  weeks.forEach((w, c) => {
    const cells = w.map((d) => {
      const cls = d.date === lastDate ? 'today' : d.level > 0 ? 'on' : '';
      const style = cls === 'on' ? ` style="animation-delay:${((tw++ * 0.37) % 2.8).toFixed(2)}s"` : '';
      return `<rect x="${GX + c * P}" y="${GY + d.row * P}" width="${C}" height="${C}" rx="1.5" fill="${LEVELS[d.level] || LEVELS[0]}"${cls ? ` class="${cls}"` : ''}${style}/>`;
    });
    const hit = START + ((c * P + 12) / dist) * SWEEP * LOOP;
    body.push(`<g class="wk" style="animation-delay:${hit.toFixed(3)}s">${cells.join('')}</g>`);
  });
  body.push(`<rect x="${GX - 24}" y="${GY - 3}" width="24" height="${7 * P + 4}" fill="url(#sweep)" class="sweep"/>`);

  // legend
  const ly = GY + 7 * P + 22;
  body.push(`<text x="${GX}" y="${ly}" font-size="9.5" class="mute">less</text>`);
  LEVELS.forEach((c, i) => body.push(`<rect x="${GX + 32 + i * 12}" y="${ly - 8}" width="9" height="9" rx="1.5" fill="${c}"/>`));
  body.push(`<text x="${GX + 32 + 5 * 12 + 6}" y="${ly}" font-size="9.5" class="mute">more</text>`);
  body.push(`<text x="${GX + weeks.length * P - 2}" y="${ly}" text-anchor="end" font-size="9.5" class="mute">synced ${fetchedAt.slice(0, 10)} · refreshed daily</text>`);

  // numbers
  const RX = 684;
  const fmtMonth = (m) => `${monthName(+m.slice(5, 7) - 1)} '${m.slice(2, 4)}`;
  body.push(
    `<text x="${RX}" y="${GY + 22}" font-size="30" class="red b in" style="animation-delay:.4s">${s.total.toLocaleString('en-US')}</text>`,
    `<rect x="${RX + s.total.toLocaleString('en-US').length * 18 + 4}" y="${GY + 2}" width="9" height="20" fill="${T.red}" class="blink"/>`,
    `<text x="${RX}" y="${GY + 40}" font-size="10.5" class="dim">contributions</text>`,
    `<text x="${RX}" y="${GY + 53}" font-size="10.5" class="dim">in the last year</text>`,
  );
  const facts = [
    ['active days', `${s.active}`],
    ['best streak', `${s.best} day${s.best === 1 ? '' : 's'}`],
    s.busiest && ['busiest', `${fmtMonth(s.busiest.month)} · ${s.busiest.count}`],
  ].filter(Boolean);
  facts.forEach(([k, v], i) => {
    const y = GY + 80 + i * 20;
    body.push(`<text x="${RX}" y="${y}" font-size="10" class="mute">${k}</text><text x="812" y="${y}" text-anchor="end" font-size="11" class="sb">${v}</text>`);
  });

  const css = [
    `.wk{animation:wk ${LOOP}s linear infinite}`,
    `@keyframes wk{0%,7%,100%{transform:none;filter:none}2.5%{transform:translateY(-3px);filter:brightness(2.4)}}`,
    `.sweep{opacity:0;animation:sweep ${LOOP}s linear ${START}s infinite}`,
    `@keyframes sweep{0%{opacity:0;transform:translateX(0)}3%{opacity:1}${SWEEP * 100 - 3}%{opacity:1}${SWEEP * 100}%{opacity:0;transform:translateX(${dist}px)}100%{opacity:0;transform:translateX(${dist}px)}}`,
    `.on{animation:on 2.8s ease-in-out infinite}`,
    `@keyframes on{50%{opacity:.45}}`,
    `.today{animation:today 2s ease-in-out infinite}`,
    `@keyframes today{50%{fill:${T.red}}}`,
  ].join('\n');
  const defs = `<linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.red}" stop-opacity="0"/><stop offset=".75" stop-color="${T.red}" stop-opacity=".45"/><stop offset="1" stop-color="${T.pink}" stop-opacity=".9"/></linearGradient>`;

  return doc({ h: H, defs, title: `${s.total} contributions in the last year, ${s.active} active days, best streak ${s.best} days`, css, body: body.join('\n') });
}

