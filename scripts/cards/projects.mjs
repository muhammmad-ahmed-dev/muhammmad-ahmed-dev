// projects: a header strip, one card per repo (each its own SVG so the README can link it),
// and the link buttons.
import { doc, label, esc, wrap, star, textWidth, icon, T } from '../lib/svg.mjs';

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

  wrap(p.desc, 50, 3).forEach((line, i) =>
    body.push(`<text x="22" y="${68 + i * 18}" font-size="12" class="dim in" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s">${esc(line)}</text>`),
  );

  // footer: language, tags, stars
  const fy = 146;
  body.push(`<circle cx="26" cy="${fy - 4}" r="4.5" fill="${T.red}"/><text x="37" y="${fy}" font-size="11.5">${esc(p.lang)}</text>`);
  let tx = 37 + textWidth(p.lang, 11.5) + 14;
  for (const t of p.tags) {
    body.push(`<text x="${tx}" y="${fy}" font-size="10.5" class="mute">${esc(t)}</text>`);
    tx += textWidth(t, 10.5) + 12;
  }
  const sc = String(repo.stars);
  body.push(star(w - 26 - textWidth(sc, 11.5) - 10, fy - 4, 6, T.pink), `<text x="${w - 22}" y="${fy}" text-anchor="end" font-size="11.5" class="sb">${sc}</text>`);

  const css = [`.sq{animation:sq 2.4s steps(1) infinite}`, `@keyframes sq{50%{opacity:.25}}`, `.pulse{animation:blink 1.6s steps(1) infinite}`].join('\n');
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
    `<text x="${w - 20}" y="37" text-anchor="end" font-size="15" class="dim">-&gt;</text>`,
  ];
  const css = `.dash{animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-12}}`;
  return doc({ w, h, title: `${link.label}: ${handle}`, css, body: body.join('\n') });
}

export function footer() {
  const body = [
    `<text x="26" y="30" font-size="12.5"><tspan class="red b">ahmed@islamabad</tspan><tspan class="mute">:</tspan><tspan class="blue">~</tspan><tspan class="mute">$ </tspan>exit 0</text>`,
    `<text x="26" y="50" font-size="10.5" class="mute">// every card above is drawn from live GitHub data by a zero-dependency node script and redrawn daily by GitHub Actions</text>`,
  ];
  return doc({ h: 66, title: 'thanks for scrolling', body: body.join('\n') });
}
