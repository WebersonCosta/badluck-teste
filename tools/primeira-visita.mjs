// Testa como o app abre: a primeira visita, quando ainda não há cópia no aparelho (com um arquivo sem
// resposta ou recusado, e com a internet fraca), a chegada de uma versão nova e a abertura sem internet. Abre
// um Chrome à parte, sem janela, num servidor próprio, com o caminho do endereço de teste; não precisa de
// outro ligado:
//
//   node tools/primeira-visita.mjs              // todos os casos (uns 4 minutos)
//   node tools/primeira-visita.mjs "sem resposta"   // só os que têm isso no nome
//
// Cada caso é uma pessoa nova (nada guardado). Mostra em quanto tempo o app abriu e quantas vezes a página
// carregou, e confere se foi o esperado. As bibliotecas (Three.js e cannon-es) são buscadas uma vez na internet
// e servidas daqui, por outro endereço (127.0.0.1), para dar para segurá-las também; as letras vêm da internet.

import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ROOT = dirname(dirname(fileURLToPath(import.meta.url))), BASE = '/badluck-teste/';
const SCREEN = { width: 412, height: 915, deviceScaleFactor: 1, mobile: true };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* ---------------------------------------------------------------- o servidor */
// Só para o que a página pede (os pedidos da cópia, do sw.js, são normais): hold, o arquivo que nunca responde;
// half, o que para no meio; refuse, o recusado. Para os dois: delay, a demora de cada arquivo, em milissegundos;
// rate, a velocidade da internet, em KB por segundo, dividida entre tudo o que está baixando.
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json'
};
const CDN = 'https://cdn.jsdelivr.net/npm/', libs = new Map();
async function library(path) {
  if (!libs.has(path)) libs.set(path, fetch(CDN + path).then(r => { if (!r.ok) throw new Error(path); return r.arrayBuffer(); }).then(b => gzipSync(Buffer.from(b))));
  return libs.get(path);
}
let rule = {}, release = 1000, online = true, free = 0;
async function turn(bytes) {   // cada pedaço espera a sua vez na internet fraca
  if (!rule.rate) return;
  free = Math.max(free, Date.now()) + bytes / 1.024 / rule.rate;
  await wait(free - Date.now());
}
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), lib = url.pathname.startsWith('/npm/');
  const file = decodeURIComponent(url.pathname.slice(lib ? 1 : BASE.length)) || 'index.html';
  const copy = url.searchParams.has('v') || (lib && req.headers['sec-fetch-dest'] === 'empty');   // o pedido é do sw.js
  if (!online) return void req.socket.destroy();
  if (!lib && !url.pathname.startsWith(BASE) || file.includes('..')) return void res.writeHead(404).end();
  if (!copy && file === rule.hold) return;
  if (!copy && file === rule.refuse) return void res.writeHead(503).end();
  if (file !== 'index.html') await wait((rule.delay || 0) * (.6 + Math.random() * .8));
  let body;
  try {
    body = lib ? await library(file.slice(4)) : await readFile(join(ROOT, file));
  } catch (e) { return void res.writeHead(404).end(); }
  if (file === 'src/vendor.js' || file === 'sw.js') {
    body = String(body).replaceAll(CDN, `http://127.0.0.1:${server.address().port}/npm/`).replace("'cdn.jsdelivr.net'", "'127.0.0.1'")
      .replace(/RELEASE = \d+/, `RELEASE = ${release}`);
  }
  if (!lib) body = gzipSync(body);
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Content-Encoding': 'gzip',
    'Access-Control-Allow-Origin': '*', 'Cache-Control': `max-age=${lib ? 31536000 : 600}` });
  if (!copy && file === rule.half) return void res.write(body.subarray(0, body.length / 2));
  for (let i = 0; i < body.length && !res.destroyed; i += 4096) {
    const part = body.subarray(i, i + 4096);
    await turn(part.length);
    res.write(part);
  }
  res.end();
});
await new Promise(resolve => server.listen(0, resolve));
const APP = `http://localhost:${server.address().port}${BASE}`;

/* ---------------------------------------------------------------- o Chrome à parte */
const port = 9600 + Math.floor(Math.random() * 300), profile = mkdtempSync(join(tmpdir(), 'visita-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
async function connect(address) {
  const socket = new WebSocket(address), waiting = new Map(), hear = [];
  await new Promise(resolve => socket.addEventListener('open', resolve));
  let id = 0;
  socket.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    waiting.get(m.id)?.(m.result);
    waiting.delete(m.id);
    for (const fn of hear) fn(m);
  });
  return { hear, close: () => socket.close(),
    send: (method, params = {}) => new Promise(resolve => { waiting.set(++id, resolve); socket.send(JSON.stringify({ id, method, params })); }) };
}
let main = null;
for (let i = 0; i < 60 && !main; i++) {
  await wait(250);
  try { main = await connect((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl); } catch (e) {}
}

// Uma pessoa nova (person) abre o app; a mesma pessoa pode abrir de novo.
const newPerson = async () => (await main.send('Target.createBrowserContext')).browserContextId;
async function visit(person, { hash = '', touch = false } = {}) {
  const { targetId } = await main.send('Target.createTarget', { url: 'about:blank', browserContextId: person });
  const page = await connect(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
  page.loads = 0;
  page.hear.push(m => { if (m.method === 'Page.frameNavigated' && !m.params.frame.parentId && m.params.frame.url.startsWith('http')) page.loads++; });
  page.run = async code => (await page.send('Runtime.evaluate', { expression: `(() => { ${code} })()`, returnByValue: true }))?.result?.value;
  page.until = async (code, seconds) => {   // espera um sim; devolve quantos segundos levou, ou 0
    for (const start = Date.now(); Date.now() - start < seconds * 1000; await wait(150)) if (await page.run(`return ${code}`)) return (Date.now() - start) / 1000 || .1;
    return 0;
  };
  page.opened = seconds => page.until(`document.getElementById('btnSheet')?.getBoundingClientRect().width > 20`, seconds);
  page.leave = async () => { await main.send('Target.closeTarget', { targetId }); page.close(); };
  await page.send('Page.enable');
  await page.send('Emulation.setDeviceMetricsOverride', SCREEN);
  if (touch) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded', () => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })))` });
  await page.send('Page.navigate', { url: APP + hash });
  return page;
}
const COPY = n => `(window.__keys ||= (caches.keys().then(k => { window.__found = k.join(); window.__keys = null; }), 1)) && window.__found === 'badluck-teste-v${n}' && !!navigator.serviceWorker.controller`;

/* ---------------------------------------------------------------- os casos */
// first: a primeira visita com uma regra do servidor. max: em quantos segundos, no máximo, o app tem de
// abrir; loads: quantas vezes a página carrega (1: não recarregou; 2: abriu de novo, da cópia).
const first = (given, max, loads, hash = '') => async () => {
  rule = given;
  const page = await visit(await newPerson(), { hash }), time = await page.opened(max);
  if (time) await wait(loads === 1 ? 10000 : 1500);   // com uma carga só, espera para ver se não recarrega depois
  const still = await page.opened(5), kept = !hash || await page.run(`return location.hash === '${hash}' && !document.getElementById('tableSheet').hidden`);
  const result = { ok: !!time && !!still && page.loads === loads && kept, text: `${time ? `abriu em ${time.toFixed(1)} s` : `não abriu em ${max} s`}, ${page.loads} carga(s)${kept ? '' : ', e o convite se perdeu'}` };
  await page.leave();
  return result;
};
// Uma versão nova chega a quem já tem a cópia: antes do primeiro toque, a página recarrega logo; depois, só
// quando o app sai da tela.
const update = touch => async () => {
  rule = {};
  const person = await newPerson(), before = await visit(person);
  if (!await before.opened(30) || !await before.until(COPY(release), 15)) return { ok: false, text: 'a primeira visita não guardou a cópia' };
  await before.leave();
  release++;
  const page = await visit(person, { touch });
  const came = await page.until(COPY(release), 20);
  await wait(3000);
  const early = page.loads;
  if (touch) { await page.run(`Object.defineProperty(document, 'hidden', { get: () => true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true }))`); await wait(2500); }
  const time = await page.opened(20), corner = await page.run(`return document.getElementById('version').textContent`);
  const result = { ok: !!came && !!time && early === (touch ? 1 : 2) && page.loads === 2 && corner.endsWith(`teste ${release}`), text: `${early} carga(s)${touch ? ` com o app em uso, ${page.loads} depois de sair da tela` : ''}, e o canto diz "${corner}"` };
  await page.leave();
  return result;
};
const offline = async () => {
  rule = {};
  const person = await newPerson(), before = await visit(person);
  await before.opened(30); await before.until(COPY(release), 15); await before.leave();
  online = false;
  const page = await visit(person), time = await page.opened(20);
  online = true;
  const result = { ok: !!time && page.loads === 1, text: time ? `abriu em ${time.toFixed(1)} s, ${page.loads} carga(s)` : 'não abriu' };
  await page.leave();
  return result;
};

const SHEET = 'src/character-sheet.js', SCENE = 'src/themes/arkham/scene.js', THREE = 'npm/three@0.160.0/build/three.module.js';
const cases = [
  ['tudo certo', first({}, 15, 1)],
  ['devagar (1 s por arquivo)', first({ delay: 1000 }, 40, 1)],
  // a cópia não pode começar cedo demais e disputar a internet com a página: assim, levaria uns 29 s
  ['internet muito fraca (30 KB por segundo)', first({ rate: 30 }, 25, 1)],
  ['um arquivo do tema sem resposta', first({ hold: SCENE }, 20, 2)],
  ['um arquivo do tema sem resposta, com um convite', first({ hold: SCENE }, 20, 2, '#mesa=K7QX3M')],
  ['um arquivo do main.js sem resposta', first({ hold: SHEET }, 25, 2)],
  ['o app.css sem resposta', first({ hold: 'src/app.css' }, 25, 2)],
  ['o Three.js sem resposta', first({ hold: THREE }, 25, 2)],
  ['o Three.js parado no meio', first({ half: THREE }, 25, 2)],
  ['um arquivo do tema recusado', first({ refuse: SCENE }, 20, 2)],
  ['um arquivo do main.js recusado', first({ refuse: SHEET }, 20, 2)],
  ['versão nova, antes do primeiro toque', update(false)],
  ['versão nova, com o app em uso', update(true)],
  ['sem internet, já com a cópia', offline]
].filter(([name]) => !process.argv[2] || name.includes(process.argv[2]));

let wrong = 0;
try {
  for (const [name, play] of cases) {
    const { ok, text } = await play();
    if (!ok) wrong++;
    console.log(`${ok ? 'certo ' : 'ERRADO'} ${name}: ${text}`);
  }
  console.log(wrong ? `${wrong} de ${cases.length} com problema` : `os ${cases.length} casos estão certos`);
} finally {
  await Promise.race([main?.send('Browser.close'), wait(2000)]);
  server.closeAllConnections();
  server.close();
  await wait(900);
  chrome.kill();
  try { rmSync(profile, { recursive: true, force: true }); } catch (e) {}
}
process.exit(wrong ? 1 : 0);
