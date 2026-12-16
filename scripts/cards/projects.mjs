// projects: a header strip, one card per repo (each its own SVG so the README can link it),
// and the link buttons.
import { doc, label, esc, wrap, star, textWidth, icon, n1, T } from '../lib/svg.mjs';

export function projectsHeader({ data, content }) {
  const stars = data.repos.reduce((s, r) => s + r.stars, 0);
  const body = [
    label(26, 32, 'projects', 'gh repo list --pinned'),
    `<text x="812" y="32" text-anchor="end" class="mute">${data.user.publicRepos} public repos · ${stars} stars</text>`,
  ];
  return doc({ h: 50, title: `projects: ${content.projects.map((p) => p.repo).join(', ')}`, body: body.join('\n') });
}

export function projectCard({ project: p, data, index }) {
  const w = 412, h = 172;
  const repo = data.repos.find((r) => r.name === p.repo) || { stars: 0 };
  const body = [];

  // repo glyph + name + pills
  body.push(
    `<rect x="22" y="23" width="11" height="14" rx="1.5" fill="none" stroke="${T.mute}" stroke-width="1.4"/>` +
      `<line x1="25.5" y1="23" x2="25.5" y2="37" stroke="${T.mute}" stroke-width="1.4"/>`,
    `<text x="42" y="35" font-size="15" class="red b">${esc(p.repo)}</text>`,
  );
  let px = 42 + textWidth(p.repo, 15) + 10;
  const pill = (txt, color, dot) => {
    const pw = textWidth(txt, 10) + (dot ? 22 : 14);
    const out = `<rect x="${px}" y="21" width="${pw}" height="18" rx="9" fill="none" stroke="${color === T.blue ? '#1d3a4d' : T.line}"/>` +
      (dot ? `<circle cx="${px + 9}" cy="30" r="2.5" fill="${color}" class="pulse"/>` : '') +
      `<text x="${px + (dot ? 15 : 7)}" y="33.5" font-size="10" style="fill:${color}">${txt}</text>`;
    px += pw + 6;
    return out;
  };
  body.push(pill('Public', T.mute));
  if (p.live) body.push(pill('live', T.blue, true));

  // the three status pixels in the corner
  [0, 1, 2].forEach((i) =>
    body.push(`<rect x="${w - 52 + i * 10}" y="24" width="7" height="7" fill="${i === 2 ? T.ramp[1] : T.red}" class="sq" style="animation-delay:${(index * 0.3 + i * 0.4).toFixed(1)}s"/>`),
  );

  const lines = wrap(p.desc, 50, 3);
  lines.forEach((line, i) =>
    body.push(`<text x="22" y="${68 + i * 18}" font-size="12" class="dim in" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s">${esc(line)}</text>`),
  );
  const ly = 68 + (lines.length - 1) * 18;
  body.push(`<rect x="${22 + textWidth(lines.at(-1), 12) + 4}" y="${ly - 10}" width="7" height="13" fill="${T.red}" class="blink"/>`);

  // footer: language, tags, stars
  const fy = 146;
  body.push(
    `<circle cx="26" cy="${fy - 4}" r="4.5" fill="none" stroke="${T.red}" class="ping" style="animation-delay:${(index * 0.35).toFixed(2)}s"/>`,
    `<circle cx="26" cy="${fy - 4}" r="4.5" fill="${T.red}"/><text x="37" y="${fy}" font-size="11.5">${esc(p.lang)}</text>`,
  );
  let tx = 37 + textWidth(p.lang, 11.5) + 14;
  for (const t of p.tags) {
    body.push(`<text x="${tx}" y="${fy}" font-size="10.5" class="mute">${esc(t)}</text>`);
    tx += textWidth(t, 10.5) + 12;
  }
  const sc = String(repo.stars);
  body.push(star(w - 26 - textWidth(sc, 11.5) - 10, fy - 4, 6, T.pink), `<text x="${w - 22}" y="${fy}" text-anchor="end" font-size="11.5" class="sb">${sc}</text>`);

  const tr = trace(w, h, -index * 1.7);
  body.push(tr.el);
  const css = [
    `.sq{animation:sq 1.2s steps(1) infinite}`,
    `@keyframes sq{50%{opacity:.2}}`,
    `.pulse{animation:blink 1.6s steps(1) infinite}`,
    `.ping{transform-box:fill-box;transform-origin:center;animation:ping 2s ease-out infinite}`,
    `@keyframes ping{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(2.8)}}`,
    tr.css,
  ].join('\n');
  return doc({ w, h, title: `${p.repo}: ${p.desc} (${repo.stars} stars)`, css, body: body.join('\n') });
}

export function linkCard({ link, data, icons }) {
  const w = 272, h = 64;
  const handle = link.handle.replace('{repos}', data.user.publicRepos);
  let mark;
  if (link.id === 'linkedin') {
    mark = `<rect x="20" y="20" width="24" height="24" rx="4" fill="${T.red}"/><text x="32" y="38" text-anchor="middle" font-size="14" class="b" style="fill:${T.bg}">in</text>`;
  } else {
    mark = icon(icons[link.id].path, 20, 20, 24, T.red);
  }
  const lw = textWidth(link.label, 14);
  const body = [
    mark,
    `<text x="58" y="30" font-size="14" class="b">${esc(link.label)}</text>`,
    `<line x1="58" y1="36" x2="${58 + lw}" y2="36" stroke="${T.red}" stroke-width="1.5" stroke-dasharray="3 3" class="dash"/>`,
    `<text x="58" y="51" font-size="10.5" class="mute">${esc(handle)}</text>`,
  ];
  const tr = trace(w, h, -['linkedin', 'instagram', 'github'].indexOf(link.id) * 1.3, 5);
  body.push(tr.el, `<text x="${w - 20}" y="37" text-anchor="end" font-size="15" class="red nudge">-&gt;</text>`);
  const css = [
    `.dash{animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-12}}`,
    `.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{50%{transform:translateX(4px)}}`,
    tr.css,
  ].join('\n');
  return doc({ w, h, title: `${link.label}: ${handle}`, css, body: body.join('\n') });
}

// two red segments that keep running around the card's rounded border
function trace(w, h, phase, dur = 7) {
  const r = 14, W = w - 1, H = h - 1;
  const per = Math.round(2 * (W + H) - 8 * r + 2 * Math.PI * r);
  const seg = Math.round(per * 0.09), gap = per / 2 - seg;
  const rect = (sw, op) =>
    `<rect x=".5" y=".5" width="${W}" height="${H}" rx="${r}" fill="none" stroke="${T.red}" stroke-width="${sw}" stroke-opacity="${op}" stroke-linecap="round" stroke-dasharray="${seg} ${n1(gap)}" class="trace" style="animation-delay:${phase.toFixed(2)}s"/>`;
  return {
    el: rect(5, 0.18) + rect(1.6, 0.95),
    css: `.trace{animation:trace ${dur}s linear infinite}@keyframes trace{to{stroke-dashoffset:${-per}}}`,
  };
}

export function footer() {
  const body = [
    `<text x="26" y="30" font-size="12.5"><tspan class="red b">ahmed@islamabad</tspan><tspan class="mute">:</tspan><tspan class="blue">~</tspan><tspan class="mute">$ </tspan>exit 0</text>`,
    `<rect x="${26 + textWidth('ahmed@islamabad:~$ exit 0', 12.5) + 4}" y="20" width="7" height="13" fill="${T.red}" class="blink"/>`,
    `<text x="26" y="50" font-size="10.5" class="mute">// every card above is drawn from live GitHub data by a zero-dependency node script and redrawn daily by GitHub Actions</text>`,
  ];
  return doc({ h: 66, title: 'thanks for scrolling', body: body.join('\n') });
}
