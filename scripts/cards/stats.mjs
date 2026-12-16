// stats: pixel bars for the headline numbers + a 10x10 language waffle.
import { doc, label, esc, n1, T } from '../lib/svg.mjs';

const LANG_COLORS = ['#ff3b47', '#ffc2c5', '#a3182a', '#f2f2f5', '#8e8e99', '#ff7f87', '#5a141b', '#3a3a44'];

export function languageShares(languages, notCode, top = 7) {
  const rows = Object.entries(languages)
    .filter(([k]) => !notCode.includes(k))
    .sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((s, [, v]) => s + v, 0) || 1;
  const head = rows.slice(0, top).map(([name, bytes]) => ({ name, bytes }));
  const rest = rows.slice(top).reduce((s, [, v]) => s + v, 0);
  if (rest) head.push({ name: 'other', bytes: rest });
  // largest remainder -> exactly 100 waffle cells
  const raw = head.map((l) => (l.bytes / total) * 100);
  const cells = raw.map(Math.floor);
  let left = 100 - cells.reduce((s, v) => s + v, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) cells[i]++; });
  return head.map((l, i) => ({ ...l, pct: raw[i], cells: cells[i], color: LANG_COLORS[i] }));
}

export function stats({ data, content, calendar }) {
  const H = 268;
  const body = [label(26, 36, 'stats', `gh api users/${data.user.login}`)];
  const css = [];

  const stars = data.repos.reduce((s, r) => s + r.stars, 0);
  const langs = Object.keys(data.languages).length;
  const bars = [
    { k: 'contribs', sub: 'last year', v: calendar.total },
    { k: 'stars', v: stars },
    { k: 'repos', v: data.user.publicRepos },
    { k: 'languages', v: langs },
    { k: 'followers', v: data.user.followers },
  ];
  const max = Math.max(...bars.map((b) => b.v), 1);
  const BW = 44, GAP = 30, X0 = 36, BASE = 222, BLOCKS = 16, BH = 7, BG = 2;
  bars.forEach((b, i) => {
    const x = X0 + i * (BW + GAP);
    const n = b.v ? Math.max(1, Math.round((b.v / max) * BLOCKS)) : 0;
    for (let j = 0; j < n; j++) {
      const y = BASE - (j + 1) * (BH + BG);
      const tone = T.ramp[Math.min(7, 2 + Math.floor((j / BLOCKS) * 6))];
      body.push(`<rect x="${x}" y="${y}" width="${BW}" height="${BH}" fill="${j === n - 1 ? T.pink : tone}" class="blk" style="animation-delay:${(0.2 + i * 0.12 + j * 0.035).toFixed(3)}s"/>`);
    }
    const top = BASE - n * (BH + BG);
    body.push(
      `<text x="${x + BW / 2}" y="${top - 8}" text-anchor="middle" font-size="14" class="b val" style="animation-delay:${(0.3 + i * 0.12 + n * 0.035).toFixed(2)}s">${b.v.toLocaleString('en-US')}</text>`,
      `<text x="${x + BW / 2}" y="${BASE + 18}" text-anchor="middle" font-size="10.5" class="dim">${b.k}</text>`,
    );
    if (b.sub) body.push(`<text x="${x + BW / 2}" y="${BASE + 32}" text-anchor="middle" font-size="9.5" class="mute">${b.sub}</text>`);
  });
  body.push(`<line x1="${X0 - 6}" y1="${BASE + 0.5}" x2="${X0 + 5 * BW + 4 * GAP + 6}" y2="${BASE + 0.5}" stroke="${T.line}"/>`);
  // bars build up block by block, hold, clear, and build again (7s loop)
  css.push(
    `.blk{animation:blk 7s ease-out infinite backwards}`,
    `@keyframes blk{0%{opacity:0;transform:translateY(5px)}5%{opacity:1;transform:none}84%{opacity:1;transform:none}90%,100%{opacity:0;transform:translateY(-3px)}}`,
    `.val{animation:val 7s ease-out infinite backwards}`,
    `@keyframes val{0%{opacity:0;transform:translateY(4px)}5%{opacity:1;transform:none}84%{opacity:1}90%,100%{opacity:0}}`,
  );

  // languages
  const LX = 432;
  body.push(label(LX, 36, 'languages', 'by bytes of code'));
  const shares = languageShares(data.languages, content.notCode);
  const WX = LX, WY = 60, CP = 15.5, CS = 13;
  let idx = 0;
  shares.forEach((l) => {
    for (let c = 0; c < l.cells; c++, idx++) {
      const col = idx % 10, row = Math.floor(idx / 10);
      body.push(`<rect x="${WX + col * CP}" y="${WY + row * CP}" width="${CS}" height="${CS}" rx="2" fill="${l.color}" class="wf" style="animation-delay:${(0.2 + (col + row) * 0.07).toFixed(2)}s"/>`);
    }
  });
  // a diagonal shimmer keeps passing over the waffle
  css.push(`.wf{animation:wf 4.5s ease-in-out infinite}`, `@keyframes wf{0%,26%,100%{opacity:1}11%{opacity:.22}}`);
  const KX = WX + 10 * CP + 22;
  shares.forEach((l, i) => {
    const y = WY + 11 + i * 19.5;
    body.push(
      `<g class="in" style="animation-delay:${(0.5 + i * 0.07).toFixed(2)}s"><rect x="${KX}" y="${y - 9}" width="10" height="10" rx="2" fill="${l.color}"/>` +
        `<text x="${KX + 18}" y="${y}">${esc(l.name)}</text>` +
        `<text x="812" y="${y}" text-anchor="end" class="dim">${l.pct.toFixed(1)}%</text></g>`,
    );
  });
  const codeBytes = shares.reduce((s, l) => s + l.bytes, 0);
  body.push(`<text x="${LX}" y="${WY + 10 * CP + 26}" font-size="10" class="mute">${n1(codeBytes / 1e6)} MB of code · markup &amp; build files left out</text>`);

  return doc({
    h: H,
    title: `stats: ${bars.map((b) => `${b.v} ${b.k}`).join(', ')}; top languages ${shares.slice(0, 4).map((l) => l.name).join(', ')}`,
    css: css.join('\n'),
    body: body.join('\n'),
  });
}
