// Everything the Elevate UI card shows, taken from the real thing: a real audit of the test page, and the
// example page at three sizes with its drill at every metre.
//
//   node scripts/tools/elevate-film.mjs <folder of elevate-ui> <output folder>
//   python scripts/tools/elevate-pack.py <output folder>
//
// Needs the dependencies of elevate-ui installed, and Chrome or Edge.
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const app = resolve(process.argv[2]), out = resolve(process.argv[3]);
const posix = (p) => p.replace(/\\/g, '/');
mkdirSync(out, { recursive: true });

// 1. the audits. Exit code 1 only says that the page has faults.
const audit = (page) => {
  try {
    execFileSync(process.execPath, [join(app, 'skills/elevate-ui/scripts/elevate.mjs'), 'audit', join(app, page)], { cwd: out, stdio: 'ignore' });
  } catch (e) { if (e.status !== 1) throw e; }
  return JSON.parse(readFileSync(join(out, '.elevate/latest/report.json'), 'utf8'));
};
const good = audit('examples/borehole/index.html');
if (good.issues.length) throw new Error('the example page has faults, so the card may not call it clean');
const report = audit('tests/fixtures/pages/slop.html');
copyFileSync(join(out, '.elevate/latest/shots/desktop-1.png'), join(out, 'bad.png'));
const data = {
  score: report.score, good: good.score,
  issues: report.issues.map((x, i) => ({
    n: i + 1, severity: x.severity, title: x.title,
    boxes: x.places.map((p) => p.boxes?.desktop).filter(Boolean).map((b) => [b.x, b.y, b.w, b.h].map(Math.round)),
  })),
  devices: [],
};

// 2. the example page, through Elevate's own browser driver
const { build } = createRequire(join(app, 'package.json'))('esbuild');
const engine = join(out, 'engine.mjs');
await build({
  stdin: { contents: `export { Browser } from "${posix(app)}/src/engine/chrome.ts"; export { Tab } from "${posix(app)}/src/engine/tab.ts";`, resolveDir: app, loader: 'ts' },
  bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: engine, logLevel: 'error',
});
const { Browser, Tab } = await import(pathToFileURL(engine).href);
const browser = await Browser.launch();
try {
  await Promise.all([['desktop', 1440, 900], ['tablet', 820, 1180], ['phone', 390, 844, true]].map(async ([name, width, height, mobile]) => {
    const tab = await Tab.open(browser, { width, height, mobile });
    await tab.goto(pathToFileURL(join(app, 'examples/borehole/index.html')).href);
    const m = await tab.run(async () => {
      await document.fonts.ready;
      const css = document.head.appendChild(document.createElement('style'));
      css.id = 'film';
      css.textContent = 'html{scroll-behavior:auto!important}*{transition:none!important}';
      const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height]; };
      const [, top, , long] = box('.ground'), [x, , w] = box('.hole');
      return { top, end: top + long, metre: box('.clay')[3] / 8.6, hole: [x, w], bit: box('.bit')[3], page: document.documentElement.scrollHeight };
    });
    const snap = async (file, y) => {
      await tab.run((to) => new Promise((done) => { scrollTo(0, to); requestAnimationFrame(() => requestAnimationFrame(() => done(1))); }), y);
      writeFileSync(join(out, file), Buffer.from(await tab.shot(), 'base64'));
    };
    // the sign with depth, day and cost: a plate beside the bit, or a bar at the bottom on small screens
    const line = height * 0.62, sign = name === 'desktop' ? '.plate' : '.bar', signs = [];
    for (let d = 0; d <= 62; d++) {
      await snap(`${name}-sign-${d}.png`, m.top - line + d * m.metre);
      signs.push(await tab.run((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, sign));
    }
    // the ground without the drill, screen by screen
    await tab.run(() => { document.getElementById('film').textContent += '.drill,.bar{visibility:hidden!important}'; });
    const last = m.top - line + 62 * m.metre + height, tiles = [];
    for (let y = 0; y < last; y += height) { await snap(`${name}-ground-${tiles.length}.png`, y); tiles.push(await tab.run(() => scrollY)); }
    data.devices.push({ name, width, height, line, ...m, last, tiles, signs });
    await tab.close();
  }));
} finally { await browser.close(); }
writeFileSync(join(out, 'film.json'), JSON.stringify(data, null, 1));
console.log(`score ${data.score}, ${data.issues.length} issues`, data.devices.map((d) => `${d.name}: surface ${d.top}, metre ${d.metre}, ${d.tiles.length} tiles`).join(' | '));
