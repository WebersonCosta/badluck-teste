// Mede a rolagem da ficha numa tela de celular, no computador: abre um Chrome à parte, sem janela,
// com um perfil temporário, e rola a ficha com um dedo simulado. Com o servidor local ligado
// (python tools/servidor-local.py):
//
//   node tools/medir-rolagem.mjs        // como neste computador
//   node tools/medir-rolagem.mjs 4      // com o processador 4 vezes mais lento
//
// Mostra, para cada rodada: quantas vezes por segundo a ficha andou na tela (perto de 60 é lisa), a
// maior parada em milissegundos, quantos quadros se perderam, quanto a placa de vídeo e as contas da
// página ficaram ocupadas e quantas vezes a mesa 3D foi desenhada (atrás da ficha, nenhuma).
//
// O dedo anda ponto a ponto (Input.dispatchTouchEvent): o gesto pronto do Chrome
// (Input.synthesizeScrollGesture) só encosta na tela e não rola nada. Feche as outras abas do app
// antes de medir: elas usam a mesma placa de vídeo.

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL_APP = 'http://localhost:8766/', SCREEN = { width: 412, height: 915, deviceScaleFactor: 2.625, mobile: true };
const slow = Number(process.argv[2]) || 1, rounds = 3;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* ---------------------------------------------------------------- o Chrome à parte */
const port = 9600 + Math.floor(Math.random() * 300), profile = mkdtempSync(join(tmpdir(), 'rolagem-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let page = null;
for (let i = 0; i < 60 && !page; i++) {
  await wait(250);
  try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch (e) {}
}
const socket = new WebSocket(page.webSocketDebuggerUrl), waiting = new Map();
await new Promise(resolve => socket.addEventListener('open', resolve));
let id = 0, events = [], traced = null;
socket.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Tracing.dataCollected') events.push(...m.params.value);
  if (m.method === 'Tracing.tracingComplete') traced();
  waiting.get(m.id)?.(m.result);
  waiting.delete(m.id);
});
const send = (method, params = {}) => new Promise(resolve => { waiting.set(++id, resolve); socket.send(JSON.stringify({ id, method, params })); });
async function run(code) {
  const r = await send('Runtime.evaluate', {
    expression: `(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); ${code} })()`, awaitPromise: true, returnByValue: true, userGesture: true
  });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}

/* ---------------------------------------------------------------- o dedo */
const touch = (type, y) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 246, y: Math.round(y) }] });
// de y0 a y1 em ms, um ponto a cada 16 ms, sem esperar a página responder
async function swipe(y0, y1, ms) {
  const n = Math.round(ms / 16), all = [touch('touchStart', y0)], start = performance.now();
  for (let i = 1; i <= n; i++) {
    while (performance.now() - start < i * 16) await wait(1);
    all.push(touch('touchMove', y0 + (y1 - y0) * i / n));
  }
  all.push(touch('touchEnd'));
  await Promise.all(all);
}

/* ---------------------------------------------------------------- a medição */
try {
  await send('Emulation.setDeviceMetricsOverride', SCREEN);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url: URL_APP });
  let ready = false;
  for (let i = 0; i < 120 && !ready; i++) { await wait(250); ready = await run('return !!window.__dados'); }
  if (!ready) throw new Error('O app não abriu. O servidor local está ligado?');
  await wait(1500);
  if (slow > 1) await send('Emulation.setCPUThrottlingRate', { rate: slow });
  await run(`document.getElementById('btnSheet').click(); await wait(2000);
    const card = document.getElementById('charCard');
    window.__seen = []; (function see() { window.__seen.push([performance.now(), card.scrollTop]); requestAnimationFrame(see); })();`);
  for (let n = 0; n < rounds; n++) {
    await run(`document.getElementById('charCard').scrollTop = 0; await wait(900); window.__seen.length = 0; window.__draws = __dados.stage.renderer.info.render.frame;`);
    events = [];
    await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['cc', 'benchmark', 'toplevel', 'blink.user_timing', '__metadata'] } });
    await run(`performance.mark('de')`);
    for (let i = 0; i < 3; i++) { await swipe(760, 300, 260); await wait(650); }   // rápido
    await swipe(760, 250, 900);                                                     // devagar, lendo
    await wait(300);
    await run(`performance.mark('ate')`);
    const done = new Promise(resolve => { traced = resolve; });
    await send('Tracing.end');
    await done;
    const seen = await run(`const p = window.__seen, gaps = [];
      for (let i = 1; i < p.length; i++) if (p[i][1] !== p[i - 1][1]) gaps.push(p[i][0] - p[i - 1][0]);
      return { gaps, end: Math.round(p.at(-1)[1]), draws: __dados.stage.renderer.info.render.frame - window.__draws };`);

    const from = events.find(e => e.name === 'de'), to = events.find(e => e.name === 'ate').ts;
    const inside = events.filter(e => e.ts >= from.ts && e.ts <= to);
    const threads = new Map(events.filter(e => e.name === 'thread_name').map(e => [`${e.pid}:${e.tid}`, e.args.name]));
    // quanto do tempo uma linha de trabalho ficou ocupada
    const busy = (name, pid) => {
      let sum = 0, end = 0;
      for (const e of inside.filter(e => e.ph === 'X' && e.dur && /RunTask/.test(e.name) && threads.get(`${e.pid}:${e.tid}`) === name && (!pid || e.pid === pid)).sort((a, b) => a.ts - b.ts)) {
        sum += Math.max(0, e.ts + e.dur - Math.max(e.ts, end));
        end = Math.max(end, e.ts + e.dur);
      }
      return `${Math.round(sum / (to - from.ts) * 100)}%`;
    };
    const frames = inside.filter(e => e.name === 'PipelineReporter' && e.ph === 'b' && e.pid === from.pid)
      .map(e => e.args.frame_reporter).filter(f => f && f.scroll_state !== 'SCROLL_NONE' && f.state !== 'STATE_NO_UPDATE_DESIRED');
    if (!seen.gaps.length) { console.log('a ficha não rolou: a medida não vale'); continue; }
    console.log(JSON.stringify({
      porSegundo: Math.round(seen.gaps.length / seen.gaps.reduce((a, b) => a + b, 0) * 1000),
      maiorParada: Math.round(Math.max(...seen.gaps)),
      perdidos: `${frames.filter(f => f.state === 'STATE_DROPPED').length} de ${frames.length}`,
      placa: busy('CrGpuMain'), contas: busy('CrRendererMain', from.pid), desenhosDaMesa: seen.draws, rolouAte: seen.end
    }));
  }
} finally {
  await Promise.race([send('Browser.close'), wait(2000)]);
  socket.close();
  await wait(900);
  chrome.kill();
  try { rmSync(profile, { recursive: true, force: true }); } catch (e) {}
}
