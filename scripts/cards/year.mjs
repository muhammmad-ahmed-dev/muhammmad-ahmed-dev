// year: a dial lying on the floor. Once around is one year, every day with commits stands up,
// and a red hand goes round. A smaller dial does the same for the 24 hours of a day.
import { doc, esc, monthName, n1, T } from '../lib/svg.mjs';
import { space, clock, still } from '../lib/iso.mjs';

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

const SHADES = ['#ecebe8', '#bab9b4', '#8f8e89', '#6a6964', '#4b4a46', '#33322f'];
const hh = (h) => `${String(h % 24).padStart(2, '0')}:00`;

// values around a circle, from `start` degrees on, clockwise. Bars are upright, so they are drawn back to front.
function dial({ cx, cy, R, values, tall, wide, k, turn, marks, start }) {
  const g = space(cx, cy), n = values.length, max = Math.max(...values, 1), out = [];
  const ang = (i) => ((i + 0.5) / n) * 2 * Math.PI + (start * Math.PI) / 180, at = (i, r, z = 0) => g.P(Math.cos(ang(i)) * r, Math.sin(ang(i)) * r, z);
  const L = k.loop, ring = (r, extra) => `<circle r="${r}" fill="none" ${extra}/>`;
  out.push(`<g transform="${g.floor(0, 0)}">${ring(R + 16, 'stroke="#2c2c33" stroke-width="1.4"')}${ring(R * 0.62, 'stroke="#1d1d22" stroke-width="1.4"')}<path d="${values.map((_, i) => { const a = ang(i), c = Math.cos(a), q = Math.sin(a), b = R + 16; return `M${n1(c * (b - 6))} ${n1(q * (b - 6))}L${n1(c * b)} ${n1(q * b)}`; }).join('')}" stroke="#3a3a42" stroke-width="1"/></g>`);
  // behind the ring the bars would cover the names, so there they sit inside it
  const names = marks.map(([i, text]) => { const back = at(i, R)[1] < cy - 12, [x, y] = at(i, back ? R - 30 : R + 36); return `<text x="${x}" y="${n1(y + 4)}" text-anchor="middle" font-size="12.5" class="mute">${text}</text>`; });
  // the hand and the light it drags along
  const a0 = start, wedge = [0, 1, 2, 3, 4, 5].map((q) => { const p = (d) => `${n1(Math.cos((d * Math.PI) / 180) * (R + 16))} ${n1(Math.sin((d * Math.PI) / 180) * (R + 16))}`; return `<path d="M0 0L${p(a0 - q * 5)}A${R + 16} ${R + 16} 0 0 0 ${p(a0 - q * 5 - 5)}Z" fill="${T.red}" opacity="${(0.2 - q * 0.032).toFixed(3)}"/>`; }).join('');
  const spin = k.key([[0, 'transform:rotate(0deg);opacity:1'], [turn, 'transform:rotate(360deg);opacity:1'], [turn + 0.5, 'transform:rotate(360deg);opacity:0'], [L, 'transform:rotate(360deg);opacity:0']]);
  const [hx, hy] = [Math.cos((a0 * Math.PI) / 180) * (R + 16), Math.sin((a0 * Math.PI) / 180) * (R + 16)];
  out.push(`<g transform="${g.floor(0, 0)}" class="gone"><g class="${spin}">${wedge}<path d="M0 0L${n1(hx)} ${n1(hy)}" stroke="${T.red}" stroke-width="2.4"/></g><circle r="5" fill="${T.red}"/></g>`);
  values.map((v, i) => ({ v, i, p: at(i, R) })).filter((b) => b.v > 0).sort((a, b) => a.p[1] - b.p[1]).forEach(({ v, i, p: [x, y] }) => {
    const h = n1(6 + (tall - 6) * Math.sqrt(v / max)), t = ((i + 0.5) / n) * turn, w = wide;
    const bar = (a, b, c) => `<path d="M${n1(x - w / 2)} ${n1(y - h)}l${w * 0.4} ${w * 0.28}V${n1(y + w * 0.28)}l${n1(-w * 0.4)} ${n1(-w * 0.28)}z" fill="${b}"/><path d="M${n1(x - w * 0.1)} ${n1(y - h + w * 0.28)}l${w * 0.6} ${n1(-w * 0.15)}V${n1(y + w * 0.13)}l${n1(-w * 0.6)} ${n1(w * 0.15)}z" fill="${a}"/><path d="M${n1(x - w / 2)} ${n1(y - h)}l${w * 0.4} ${w * 0.28}l${w * 0.6} ${n1(-w * 0.15)}l${n1(-w * 0.4)} ${n1(-w * 0.28)}z" fill="${c}"/>`;
    const jump = k.key([[0, 'transform:none'], [t, `transform:none;${k.EASE}`], [t + 0.25, 'transform:translateY(-12px)'], [t + 0.8, 'transform:none'], [L, 'transform:none']]);
    out.push(`<g class="${jump}">${bar('#55544f', '#3a3a42', '#77766f')}${k.show(t, L - 0.6, bar('#d2d1cc', '#8f8e89', '#ffffff'), { from: 'none', dur: 0.1 })}</g>`);
  });
  return out.join('') + names.join('');
}

export function year({ data, content, calendar }) {
  const { days } = calendar, { total, active } = calendar.summary;
  const stars = data.repos.reduce((s, r) => s + r.stars, 0), k = clock(15), H = 470;
  const months = days.map((d, i) => [i, d.date]).filter(([, d]) => d.endsWith('-15')).slice(0, 12).map(([i, d]) => [i, monthName(+d.slice(5, 7) - 1)]);
  const big = dial({ cx: 272, cy: 306, R: 196, values: days.map((d) => d.count), tall: 104, wide: 9, k, turn: 12, marks: months, start: 96 });

  const hours = Array(24).fill(0);
  for (const iso of data.commitTimes) hours[new Date(Date.parse(iso) + content.timezone.offset * 3600e3).getUTCHours()]++;
  const six = hours.map((_, s) => [0, 1, 2, 3, 4, 5].reduce((a, i) => a + hours[(s + i) % 24], 0));
  const from = six.indexOf(Math.max(...six)), share = Math.round((six[from] / data.commitTimes.length) * 100);
  const small = dial({ cx: 688, cy: 216, R: 78, values: hours, tall: 52, wide: 9, k, turn: 12, start: -97.5, marks: [[0, '00'], [6, '06'], [12, '12'], [18, '18']].map(([h, l]) => [h - 0.5, l]) });

  const LX = 580, LW = 236, langs = languageShares(data.languages, content.notCode);
  let x = LX;
  const bar = langs.map((l, i) => {
    const w = (l.pct / 100) * LW, out = `<rect x="${n1(x)}" y="362" width="${n1(Math.max(w - 2, 1.5))}" height="12" fill="${SHADES[i]}"/><rect x="${LX + (i % 2) * 124}" y="${386 + Math.floor(i / 2) * 22}" width="10" height="10" fill="${SHADES[i]}"/><text x="${LX + 16 + (i % 2) * 124}" y="${395 + Math.floor(i / 2) * 22}" font-size="13" class="dim">${esc(l.name)} ${Math.round(l.pct)}%</text>`;
    x += w;
    return out;
  }).join('');
  const body = [
    big, small, bar,
    `<text x="27" y="56" font-size="30" class="x" letter-spacing="-.6">${total} contributions in the last year</text>`,
    `<text x="28" y="82" font-size="15" class="dim">${active} active days, ${stars} stars across ${data.user.publicRepos} repos</text>`,
    `<text x="816" y="56" text-anchor="end" font-size="15" class="b">${share}% of my commits land</text><text x="816" y="76" text-anchor="end" font-size="15" class="b">between ${hh(from)} and ${hh(from + 6)}</text>`,
    `<text x="${LX}" y="346" font-size="15" class="b">Languages, by bytes of code</text>`,
  ];
  return doc({ h: H, title: `${total} contributions in the last year on ${active} days. ${share}% of my commits land between ${hh(from)} and ${hh(from + 6)}.`, css: [still, ...k.css].join('\n'), body: body.join('\n') });
}
