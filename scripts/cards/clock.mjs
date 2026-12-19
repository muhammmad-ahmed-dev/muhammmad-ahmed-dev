// clock: which hour of the day and day of the week my commits land on, from real commit times.
import { doc, label, n1, T } from '../lib/svg.mjs';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const hh = (h) => `${String(h % 24).padStart(2, '0')}:00`;

export function commitClock({ data, content }) {
  const { offset, name } = content.timezone;
  const hours = Array(24).fill(0);
  const week = Array(7).fill(0);
  for (const iso of data.commitTimes) {
    const t = new Date(Date.parse(iso) + offset * 3600e3);
    hours[t.getUTCHours()]++;
    week[(t.getUTCDay() + 6) % 7]++;
  }
  const total = data.commitTimes.length;
  const peak = hours.indexOf(Math.max(...hours));
  // the six hours in a row that hold the most commits
  const windows = hours.map((_, s) => [0, 1, 2, 3, 4, 5].reduce((a, i) => a + hours[(s + i) % 24], 0));
  const from = windows.indexOf(Math.max(...windows));
  const share = Math.round((windows[from] / total) * 100);

  const H = 304;
  const CX = 166, CY = 168, R0 = 46, R1 = 98;
  const TURN = 12; // seconds per lap of the hand
  const max = Math.max(...hours);
  const body = [
    label(26, 32, 'commit clock', "git log --format='%ad'"),
    `<text x="812" y="32" text-anchor="end" class="mute">${total} commits · ${name}</text>`,
    `<circle cx="${CX}" cy="${CY}" r="${R0 - 5}" fill="none" stroke="${T.line}"/>`,
    `<circle cx="${CX}" cy="${CY}" r="${R1 + 6}" fill="none" stroke="${T.line}" stroke-dasharray="2 5"/>`,
  ];

  // dial: midnight on top, one block-stacked bar per hour
  hours.forEach((c, h) => {
    const a = (h / 24) * 360;
    const at = `animation-delay:${((h / 24) * TURN).toFixed(2)}s`;
    const turn = `transform="rotate(${a} ${CX} ${CY})"`;
    if (!c) {
      body.push(`<rect x="${CX - 1.5}" y="${CY - R0 - 3}" width="3" height="3" fill="${T.ramp[1]}" ${turn}/>`);
      return;
    }
    const blocks = Math.max(1, Math.round((c / max) * 10));
    const el = [];
    for (let b = 0; b < blocks; b++)
      el.push(`<rect x="${CX - 5}" y="${n1(CY - R0 - 4 - b * 5.2)}" width="10" height="4"/>`);
    body.push(`<g ${turn}><g class="hr" style="--c:${h === peak ? T.pink : T.ramp[5]};${at}">${el.join('')}</g></g>`);
  });
  for (const h of [0, 6, 12, 18]) {
    const a = ((h / 24) * 360 - 90) * (Math.PI / 180);
    const r = R1 + 19;
    body.push(`<text x="${n1(CX + r * Math.cos(a))}" y="${n1(CY + r * Math.sin(a) + 4)}" text-anchor="middle" font-size="10.5" class="mute">${String(h).padStart(2, '0')}</text>`);
  }
  body.push(
    `<g class="hand"><path d="M${CX} ${CY - R0 + 5}L${CX} ${CY - R1 - 6}A${R1 + 6} ${R1 + 6} 0 0 0 ${n1(CX - (R1 + 6) * Math.sin(0.5))} ${n1(CY - (R1 + 6) * Math.cos(0.5))}L${n1(CX - (R0 - 5) * Math.sin(0.5))} ${n1(CY - (R0 - 5) * Math.cos(0.5))}A${R0 - 5} ${R0 - 5} 0 0 1 ${CX} ${CY - R0 + 5}z" fill="url(#wake)"/>` +
      `<line x1="${CX}" y1="${CY - R0 + 5}" x2="${CX}" y2="${CY - R1 - 6}" stroke="${T.pink}" stroke-width="1.5"/></g>`,
    `<text x="${CX}" y="${CY - 1}" text-anchor="middle" font-size="17" class="b">${hh(peak)}</text>`,
    `<text x="${CX}" y="${CY + 15}" text-anchor="middle" font-size="10" class="mute">peak hour</text>`,
  );

  // headline + weekdays
  const X = 346;
  body.push(
    `<text x="${X}" y="82" font-size="30" class="b red in">${share}%</text>`,
    `<text x="${X + String(share).length * 18 + 30}" y="72" font-size="13" class="in" style="animation-delay:.15s">of my commits land between</text>`,
    `<text x="${X + String(share).length * 18 + 30}" y="89" font-size="13" class="b in" style="animation-delay:.25s">${hh(from)} and ${hh(from + 6)}</text>`,
    `<line x1="${X}" y1="106" x2="812" y2="106" stroke="${T.line}"/>`,
  );
  const top = Math.max(...week);
  const COLS = 40, BP = 9.6;
  week.forEach((c, d) => {
    const y = 130 + d * 23;
    const blocks = c ? Math.max(1, Math.round((c / top) * COLS)) : 0;
    const el = [];
    for (let b = 0; b < blocks; b++) el.push(`<rect x="${n1(X + 40 + b * BP)}" y="${y - 10}" width="7.6" height="11"/>`);
    body.push(
      `<text x="${X}" y="${y}" font-size="11.5" class="${c === top ? 'b' : 'dim'}">${DAYS[d]}</text>`,
      `<g fill="${c === top ? T.red : T.ramp[3]}">${el.map((r, b) => r.replace('/>', ` class="bk" style="animation-delay:${(0.4 + d * 0.16 + b * 0.035).toFixed(2)}s"/>`)).join('')}</g>`,
      `<text x="${n1(X + 46 + blocks * BP)}" y="${y}" font-size="11.5" class="sb">${c}</text>`,
    );
  });

  const defs = `<linearGradient id="wake" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${T.red}" stop-opacity=".4"/><stop offset="1" stop-color="${T.red}" stop-opacity="0"/></linearGradient>`;
  const css = [
    `.hand{transform-origin:${CX}px ${CY}px;animation:hand ${TURN}s linear infinite}@keyframes hand{to{transform:rotate(360deg)}}`,
    `.hr{fill:var(--c);animation:hr ${TURN}s ease-out infinite}@keyframes hr{0%{fill:#fff}11%,100%{fill:var(--c)}}`,
    `.bk{animation:bk 6s ease-in-out infinite}@keyframes bk{0%,12%,100%{opacity:1}5%{opacity:.25}}`,
  ].join('\n');
  return doc({ h: H, title: `commit clock: ${share}% of ${total} commits land between ${hh(from)} and ${hh(from + 6)} ${name}`, css, defs, body: body.join('\n') });
}
