// Films the character of Bayaan AI for its card: the wave, one signed sentence, a look at the pages, a blink.
// The movements are the app's own (its player, its recordings); only the camera is set for the card.
//   node scripts/tools/bayaan-film.mjs <folder of the app> <folder with puppeteer-core and three> <out folder>
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const [app, modules, out] = process.argv.slice(2).map((p) => path.resolve(p));
const browser = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const puppeteer = createRequire(path.join(modules, 'x.js'))('puppeteer-core');
const W = 368, H = 432, UNIT = 378, YAW = 0.14, EL = 0.27, DPR = 1.2; // pixels, pixels per metre, angles of the camera

const page = `<!doctype html><meta charset="utf-8"><style>body{margin:0}</style>
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/examples/jsm/":"/three/examples/jsm/"}}</script>
<div id="host" style="width:${W}px;height:${H}px"></div><script type="module">
import * as THREE from 'three';
import { SignPlayer } from '/web/src/avatar/player.js';
const p = new SignPlayer(document.getElementById('host'), { base: '/web/assets/avatar/', model: 'woman-blazer' });
await p.init(); cancelAnimationFrame(p.raf); p.ro.disconnect(); p.io.disconnect();
p.R.setPixelRatio(${DPR}); p.R.setSize(${W}, ${H}, false);
// no perspective, like everything else on the cards
const C = new THREE.OrthographicCamera(-${W / 2 / UNIT}, ${W / 2 / UNIT}, ${H / 2 / UNIT}, -${H / 2 / UNIT}, .1, 20);
C.position.set(-Math.sin(${YAW}) * Math.cos(${EL}) * 6, 1.25 + Math.sin(${EL}) * 6, Math.cos(${YAW}) * Math.cos(${EL}) * 6);
C.lookAt(0, 1.25, 0); C.updateMatrixWorld(); p.C = C; p.camera = () => {};
// the face turns to the reader; side = 1 looks at the pages beside it
let side = 0; const pose = p.rig.pose.bind(p.rig);
p.rig.pose = (q, l) => pose(q, { ...l, nod: l.nod - 6 + side * 5, shake: l.shake - 6 - side * 24 }); p.nextBlink = 1e9;
const V = new THREE.Vector3(), tip = (s) => { V.set(.022, 0, 0).applyMatrix4(p.rig.b[s + '_Finger12'].matrixWorld).project(C); return [(V.x + 1) / 2 * ${W}, (1 - V.y) / 2 * ${H}].map((v) => +v.toFixed(2)); };
window.film = async (id, tokens, rate, seconds) => {
  p.tl = p.from = null; side = 0; for (let i = 0; i < 90; i++) p.step(1 / 60);
  if (tokens) { p.rate = rate; p.play(tokens, {}); seconds = p.tl.dur / rate; }
  const n = Math.ceil(seconds * 30), pics = [], pts = [];
  for (let i = 0; i <= n; i++) {
    if (id === 'rest' && i === 2 || id === 'look' && i === 27) p.blink = p.now;
    if (id === 'look') { const x = Math.min(1, i / 18); side = x * x * (3 - 2 * x); }
    if (i) { p.step(1 / 60); p.step(1 / 60); }
    p.R.render(p.S, p.C); pics.push(p.R.domElement.toDataURL('image/png').slice(22)); pts.push(['R', 'L'].map(tip));
  }
  return { d: seconds, pics, pts, marks: (p.tl?.marks || []).map((m) => [m.token.text, +(m.start / rate).toFixed(3), +(m.end / rate).toFixed(3)]) };
};
window.ready = true;</script>`;

const type = { '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer(async (q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(page);
  const file = p.startsWith('/three/') ? path.join(modules, 'node_modules', p) : path.join(app, p);
  try { const b = await readFile(file); r.writeHead(200, { 'content-type': type[path.extname(file)] || 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));

const b = await puppeteer.launch({ executablePath: browser, headless: 'new', args: ['--ignore-gpu-blocklist'] }), tab = await b.newPage();
await tab.goto(`http://127.0.0.1:${server.address().port}/`);
await tab.waitForFunction(() => window.ready, { timeout: 20000 });
const word = (sign, text) => ({ sign, text, mouth: text.toLowerCase(), mood: 'happy' });
const clips = [
  ['wave', [word('<wave>', 'Hello')], 1],
  ['say', [word('me', 'I'), word('hospital', 'hospital'), word('jao', 'go'), word('desire', 'want')], 1.35],
  ['look', null, 1, 1.4],
  ['rest', null, 1, 0.3],
];
mkdirSync(out, { recursive: true });
const film = { dpr: DPR, parts: {} };
for (const c of clips) {
  const { pics, ...r } = await tab.evaluate((...a) => window.film(...a), ...c);
  pics.forEach((q, i) => writeFileSync(path.join(out, `${c[0]}_${String(i).padStart(3, '0')}.png`), Buffer.from(q, 'base64')));
  film.parts[c[0]] = { ...r, n: pics.length };
  console.log(c[0], r.d.toFixed(2), 's,', pics.length, 'pictures');
}
writeFileSync(path.join(out, 'film.json'), JSON.stringify(film));
await b.close();
server.close();
