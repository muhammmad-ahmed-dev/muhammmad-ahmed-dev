// year: seven lines, one per weekday, that swell with the commits of each week. Below them the
// hours those commits land on and the languages they are written in.
import { doc, esc, monthName, n1, ribbon, T } from '../lib/svg.mjs';

export function summarize(days) {
  const total = days.reduce((s, d) => s + d.count, 0);
  return { total, active: days.filter((d) => d.count > 0).length };
}

export function languageShares(languages, notCode, top = 5) {
  const rows = Object.entries(languages).filter(([k]) => !notCode.includes(k)).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((s, [, v]) => s + v, 0) || 1;
  const head = rows.slice(0, top).map(([name, v]) => ({ name, pct: (v / total) * 100 }));
  head.push({ name: 'Other', pct: 100 - head.reduce((s, l) => s + l.pct, 0) });
  return head;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHADES = ['#ecebe8', '#bab9b4', '#8f8e89', '#6a6964', '#4b4a46', '#33322f'];
const hh = (h) => `${String(h % 24).padStart(2, '0')}:00`;

export function year({ data, content, calendar }) {
  const { days } = calendar, { total, active } = calendar.summary;
  const stars = data.repos.reduce((s, r) => s + r.stars, 0);
  const H = 396, X0 = 66, X1 = 814, Y0 = 104, ROW = 21;
  const body = [
    `<text x="24" y="47" font-size="26" class="x" letter-spacing="-.4">${total} contributions in the last year</text>`,
    `<text x="816" y="47" text-anchor="end" font-size="14.5" class="dim">${active} active days, ${stars} stars across ${data.user.publicRepos} repos</text>`,
  ];

  const mon = (d) => (new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7;
  const lead = mon(days[0].date), weeks = Math.ceil((lead + days.length) / 7);
  const grid = DAYS.map(() => Array(weeks).fill(0));
  const xs = Array.from({ length: weeks }, (_, c) => X0 + ((X1 - X0) * c) / (weeks - 1));
  let shown = -9;
  days.forEach((d, i) => {
    const c = Math.floor((i + lead) / 7);
    grid[mon(d.date)][c] = d.count;
    if (d.date.endsWith('-01') && c - shown > 2 && c < weeks - 1) {
      body.push(`<text x="${n1(xs[c])}" y="78" font-size="12.5" class="mute">${monthName(+d.date.slice(5, 7) - 1)}</text>`);
      shown = c;
    }
  });
  const max = Math.max(...days.map((d) => d.count), 1);
  const lines = grid.map((row, r) => ribbon(xs, Y0 + r * ROW, row.map((v) => 0.9 + 18 * Math.sqrt(v / max)))).join('');
  DAYS.forEach((d, r) => body.push(`<text x="24" y="${Y0 + r * ROW + 4.5}" font-size="12.5" class="mute">${d}</text>`));
  body.push(
    `<path d="${lines}" fill="#5c5b57"/><g clip-path="url(#sofar)"><path d="${lines}" fill="${T.text}"/></g>`,
    `<line x1="${X0 - 4}" y1="${Y0 - 13}" x2="${X0 - 4}" y2="${Y0 + 6 * ROW + 13}" stroke="${T.red}" stroke-width="1.6" class="head"/>`,
  );

  // hours
  const hours = Array(24).fill(0);
  for (const iso of data.commitTimes) hours[new Date(Date.parse(iso) + content.timezone.offset * 3600e3).getUTCHours()]++;
  const six = hours.map((_, s) => [0, 1, 2, 3, 4, 5].reduce((a, i) => a + hours[(s + i) % 24], 0));
  const from = six.indexOf(Math.max(...six)), share = Math.round((six[from] / data.commitTimes.length) * 100);
  const HX0 = 24, HX1 = 396, HY = 329, top = Math.max(...hours);
  const hx = [...hours, hours[0]].map((_, i) => HX0 + ((HX1 - HX0) * i) / 24);
  body.push(
    `<text x="24" y="292" font-size="15.5" class="b">${share}% of my commits land between ${hh(from)} and ${hh(from + 6)}</text>`,
    `<path d="${ribbon(hx, HY, [...hours, hours[0]].map((v) => 0.9 + 32 * Math.sqrt(v / top)))}" fill="${T.text}"/>`,
    ...[0, 6, 12, 18, 24].map((h) => `<text x="${n1(HX0 + ((HX1 - HX0) * h) / 24)}" y="370" font-size="12.5" class="mute" text-anchor="${h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}">${h === 24 ? '24:00' : hh(h)}</text>`),
  );

  // languages
  const LX = 444, LW = 372;
  body.push(`<text x="${LX}" y="292" font-size="15.5" class="b">Languages, by bytes of code</text>`);
  let x = LX;
  languageShares(data.languages, content.notCode).forEach((l, i) => {
    const w = (l.pct / 100) * LW;
    body.push(`<rect x="${n1(x)}" y="308" width="${n1(Math.max(w - 2, 1.5))}" height="14" fill="${SHADES[i]}"/>`);
    x += w;
    const kx = LX + (i % 3) * 128, ky = 346 + Math.floor(i / 3) * 24;
    body.push(`<rect x="${kx}" y="${ky - 9}" width="10" height="10" fill="${SHADES[i]}"/><text x="${kx + 16}" y="${ky}" font-size="13" class="dim">${esc(l.name)} ${Math.round(l.pct)}%</text>`);
  });

  const css = [
    `.sofar{transform-origin:${X0 - 4}px 0;animation:sofar 14s linear infinite}@keyframes sofar{0%{transform:scaleX(0)}62%,100%{transform:none}}`,
    `.head{opacity:0;animation:head 14s linear infinite}@keyframes head{0%{opacity:1;transform:none}62%{opacity:1;transform:translateX(${X1 - X0 + 8}px)}66%,100%{opacity:0;transform:translateX(${X1 - X0 + 8}px)}}`,
  ].join('\n');
  const defs = `<clipPath id="sofar"><rect x="${X0 - 4}" y="${Y0 - 14}" width="${X1 - X0 + 8}" height="${6 * ROW + 28}" class="sofar"/></clipPath>`;
  return doc({ h: H, title: `${total} contributions in the last year on ${active} days. ${share}% of my commits land between ${hh(from)} and ${hh(from + 6)}.`, css, defs, body: body.join('\n') });
}
