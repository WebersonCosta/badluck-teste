import { clamp } from './lib/util.js';

// Uma imagem na tela inteira, para ler e ampliar: afastando dois dedos, com dois toques ou com a roda do
// mouse. Ampliada, um dedo (ou o mouse) a arrasta. Um toque só aponta: um círculo naquele ponto, com o nome de
// quem apontou, que a mesa leva a quem também está vendo a imagem (room-clues.js).
// Num mapa, a imagem ganha os marcadores dos investigadores: cada um no ponto em que parou, ou na faixa "Fora do
// mapa", embaixo dela. O que a pessoa pode mover (o dela; o Guardião, todos), ela arrasta; os outros não pegam o
// dedo, e um toque neles aponta, como em qualquer lugar da imagem.

// O que está à vista: a imagem fica no centro, num tamanho em que cabe inteira (size), ampliada z vezes e
// deslocada (x, y). box: o espaço que ela tem; max: o maior z. As contas ficam aqui, para serem testadas
// sem navegador (tests/pistas.test.js).
export const WHOLE = { z: 1, x: 0, y: 0 };

// Nunca sobra uma faixa vazia de um lado com a imagem escondida do outro.
export function bounded({ z, x, y }, size, box, max) {
  z = clamp(z, 1, max);
  const mx = Math.max(0, (size.w * z - box.w) / 2), my = Math.max(0, (size.h * z - box.h) / 2);
  return { z, x: clamp(x, -mx, mx) + 0, y: clamp(y, -my, my) + 0 };   // + 0: nunca "-0px"
}

// Amplia k vezes em volta de um ponto (contado a partir do centro): o que estava sob o dedo continua ali.
export function zoomed(view, k, point, max) {
  const z = clamp(view.z * k, 1, max), r = z / view.z;
  return { z, x: point.x - (point.x - view.x) * r, y: point.y - (point.y - view.y) * r };
}

// Os dedos na tela, como uma coisa só: o meio deles e, com dois, a distância entre eles.
export function grip(fingers) {
  const [a, b = a] = fingers;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) };
}

// Um ponto da tela (contado a partir do centro) na imagem: de 0 a 1, da esquerda para a direita e de cima para
// baixo. Assim ele vale em qualquer tela, com qualquer ampliação. null fora da imagem.
export function spotOf(point, view, size) {
  const x = (point.x - view.x) / (size.w * view.z) + .5, y = (point.y - view.y) / (size.h * view.z) + .5;
  return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
}

// E o contrário: onde fica, na tela, um ponto da imagem.
export const placeOf = (spot, view, size) => ({ x: view.x + (spot.x - .5) * size.w * view.z, y: view.y + (spot.y - .5) * size.h * view.z });

// Onde mostrar um ponto: nele mesmo, se está à vista; se não está (a imagem ampliada em outro lugar), na borda, a
// `margin` dela, na direção dele (turn: o ângulo, a partir da direita, no sentido do relógio).
export function onScreen(place, box, margin) {
  const hw = box.w / 2, hh = box.h / 2;
  if (Math.abs(place.x) <= hw && Math.abs(place.y) <= hh) return { x: place.x, y: place.y, away: false };
  const k = Math.min(Math.max(0, hw - margin) / Math.abs(place.x), Math.max(0, hh - margin) / Math.abs(place.y));
  return { x: place.x * k, y: place.y * k, away: true, turn: Math.atan2(place.y, place.x) };
}

const TAP_MS = 300, TAP_PX = 24;          // dois toques: rápidos, e quase no mesmo lugar (um só espera isso para apontar)
const MARK_MS = 6000, FADE_MS = 1000;     // quanto tempo o círculo de quem apontou fica (no fim, apagando)
const EDGE = 36;                          // o círculo que espera na borda, com a seta, fica a isso dela (cabe inteiro)
const DRAG_PX = 6;                        // o dedo andou isso num marcador: é um arraste, e não um toque
const LIFT = 34;                          // no celular, o marcador arrastado fica acima do dedo, à vista

// O lugar de um marcador na tela, guardado para saber se ele mudou ('' fora do mapa).
const spotKey = spot => (spot ? `${spot.x},${spot.y}` : '');

// onClose: a tela fechou.
export function createImageView({ onClose }) {
  const $ = id => document.getElementById(id);
  const sheet = $('clueView'), stage = $('clueStage'), img = $('clueImage'), wait = $('clueWait'), retry = $('btnClueRetry');
  const layer = $('clueMarks'), pieces = $('clueTokens'), bench = $('clueBench'), benchRow = $('clueBenchRow'), benchNote = $('clueBenchNote');
  const fingers = new Map();
  const marks = new Map();   // quem apontou → o círculo dele ({ spot, name, hue, born, timer, el, w })
  const tokens = new Map();  // os marcadores de um mapa: de quem → { el, img, letter, name, spot, at }
  let shown = null, url = '', view = WHOLE, size = { w: 0, h: 0 }, box = size, max = 1;
  let pending = null, still = false, watcher = null, drag = null;

  function draw(next, smooth = false) {
    view = bounded(next, size, box, max);
    const move = smooth ? 'transform .18s ease-out' : 'none';
    img.style.transition = move;
    img.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
    stage.classList.toggle('is-zoomed', view.z > 1);
    for (const m of marks.values()) place(m, move);
    for (const t of tokens.values()) if (t.spot) settleToken(t, move);
  }

  // A imagem inteira no espaço que há (a tela virou, a janela mudou). Uma imagem pequena cresce até o dobro.
  function fit() {
    box = { w: stage.clientWidth, h: stage.clientHeight };
    if (!img.naturalWidth || !box.w || !box.h) return;
    const k = Math.min(box.w / img.naturalWidth, box.h / img.naturalHeight, 2);
    size = { w: img.naturalWidth * k, h: img.naturalHeight * k };
    max = clamp(2.5 / k, 4, 12);
    img.style.width = `${size.w}px`;
    img.style.height = `${size.h}px`;
    draw(WHOLE);
  }

  function clear() {
    URL.revokeObjectURL(url);
    url = '';
    img.hidden = true;
    img.removeAttribute('src');
    fingers.clear();
    settle(false);
    for (const key of [...marks.keys()]) unmark(key);
    drop(false);
    for (const t of tokens.values()) t.el.remove();
    tokens.clear();
    bench.hidden = true;
  }

  // Busca a imagem e mostra. Enquanto isso, o nome já aparece; se não vier, dá para tentar de novo.
  async function load() {
    const now = shown;
    clear();
    drawTokens();   // a fileira de fora já aparece; os do mapa, quando a imagem chegar
    retry.hidden = true;
    wait.hidden = false;
    wait.textContent = 'Abrindo a imagem…';
    try {
      const bytes = await now.load();
      if (shown !== now) return;
      url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
      await new Promise((done, fail) => { img.onload = done; img.onerror = fail; img.src = url; });
      if (shown !== now) return;
      wait.hidden = true;
      img.alt = now.title;
      img.hidden = false;
      fit();
      for (const m of marks.values()) reveal(m);   // quem apontou enquanto ela vinha
      drawTokens();
    } catch (e) {
      if (shown !== now) return;
      wait.textContent = 'Não consegui abrir a imagem. Confira a internet.';
      retry.hidden = false;
    }
  }

  function close() {
    if (!shown) return;
    shown = null;
    watcher?.destroy();
    watcher = null;
    sheet.hidden = true;
    clear();
    onClose();
  }

  /* ------------------------------------------------------------ apontar */
  // O círculo de quem apontou (key: quem; x e y: o ponto, de 0 a 1; hue: a cor dele). Apontando de novo, o
  // círculo muda de lugar e o tempo dele recomeça.
  function mark({ key, name, x, y, hue }) {
    unmark(key);
    const m = { spot: { x, y }, name, hue, born: performance.now(), el: null, w: 0 };
    m.timer = setTimeout(() => unmark(key), MARK_MS);
    marks.set(key, m);
    reveal(m);
  }

  function unmark(key) {
    const m = marks.get(key);
    if (!m) return;
    clearTimeout(m.timer);
    m.el?.remove();
    marks.delete(key);
  }

  // O círculo aparece quando a imagem está na tela (quem aponta enquanto ela ainda vem é visto quando ela chega).
  function reveal(m) {
    if (m.el || img.hidden) return;
    const el = m.el = document.createElement('div'), label = document.createElement('span');
    const part = name => Object.assign(document.createElement('span'), { className: `clue-mark-${name}` });
    el.className = 'clue-mark';
    el.dataset.hue = m.hue;
    label.className = 'clue-mark-name';
    label.textContent = m.name;
    el.append(part('ring'), part('arrow'), label);
    // começa a apagar um segundo antes do fim do tempo dele, contado desde que ele chegou
    el.style.animationDelay = `${Math.round(MARK_MS - FADE_MS - (performance.now() - m.born))}ms`;
    layer.append(el);
    m.w = label.offsetWidth;
    place(m, 'none');
  }

  // O círculo no ponto (ou na borda, com a seta, se o ponto não está à vista) e o nome onde ele cabe: embaixo do
  // círculo (perto do pé da tela, em cima) e, perto dos lados, puxado para dentro.
  function place(m, move) {
    if (!m.el) return;
    const q = onScreen(placeOf(m.spot, view, size), box, EDGE), room = box.w / 2 - 4, half = m.w / 2;
    m.el.classList.toggle('is-away', q.away);
    m.el.classList.toggle('is-low', q.y > box.h / 2 - 44);
    m.el.style.setProperty('--pull', `${clamp(0, half - room - q.x, room - half - q.x)}px`);
    if (q.away) m.el.style.setProperty('--turn', `${q.turn}rad`);
    m.el.style.transition = move;
    m.el.style.transform = `translate(${q.x}px, ${q.y}px)`;
  }

  // Um toque só espera um pouco, para ver se vem o segundo (dois toques ampliam). Sozinho, ele aponta.
  function settle(fire) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const { spot } = pending;
    pending = null;
    if (fire && spot) shown?.point?.(spot);
  }

  /* ------------------------------------------------------------ os marcadores de um mapa */
  // shown.tokens: { list(), move(key, spot), tap(key) }, em que list() dá os marcadores ({ key, name, hue, face,
  // spot, movable, mine }; spot null: fora do mapa); move(key, spot) recebe onde um marcador foi solto (null: na
  // faixa de fora); tap(key), um toque num marcador que a pessoa pode mover. smooth: os que mudaram de lugar
  // deslizam até o lugar novo (alguém os moveu em outro aparelho).
  function drawTokens(smooth = false) {
    const all = shown?.tokens?.list() || [], keys = new Set(all.map(t => t.key));
    for (const [key, t] of tokens) {
      if (keys.has(key)) continue;
      if (drag?.key === key) drop(false);
      t.el.remove();
      tokens.delete(key);
    }
    let order = 0;
    for (const data of all) {
      const t = tokens.get(data.key) || makeToken(data.key);
      Object.assign(t, { movable: data.movable });
      t.el.dataset.hue = data.hue;
      t.el.classList.toggle('is-mine', !!data.mine);
      t.el.classList.toggle('can-move', !!data.movable);
      t.el.setAttribute('aria-label', `${data.name}, ${data.spot ? 'no mapa' : 'fora do mapa'}`);
      t.name.textContent = data.name;
      t.letter.textContent = Array.from(data.name.trim())[0]?.toUpperCase() || '?';
      if (data.face) {
        if (t.img.getAttribute('src') !== data.face) t.img.src = data.face;
      } else {
        t.img.removeAttribute('src');
      }
      t.el.classList.toggle('has-face', !!data.face);
      if (drag?.key === data.key) continue;   // o que está sendo arrastado fica com o dedo
      const was = t.at;
      t.spot = data.spot;
      t.at = spotKey(data.spot);
      if (data.spot) {
        if (t.el.parentNode !== pieces) {
          pieces.append(t.el);
          settleToken(t, 'none');
        } else {
          settleToken(t, smooth && was !== t.at ? 'transform .45s ease-in-out' : 'none');
        }
        t.el.hidden = img.hidden;   // no mapa, só com a imagem na tela
      } else {
        t.el.style.transform = '';
        t.el.hidden = false;
        if (benchRow.children[order] !== t.el) benchRow.insertBefore(t.el, benchRow.children[order] || null);
        order++;
      }
    }
    showBench();
  }

  // A faixa de fora: em todo mapa com marcadores, também com todos no mapa (assim a imagem não muda de tamanho).
  // Enquanto um marcador do mapa é arrastado, ela se acende: é ali que ele sai do mapa.
  function showBench() {
    const out = benchRow.children.length > 0, leaving = !!drag?.moving && !!drag.from;
    bench.hidden = !tokens.size;
    bench.classList.toggle('is-target', leaving);
    benchNote.hidden = out && !leaving;
    benchNote.textContent = leaving ? 'solte aqui para tirar do mapa' : 'ninguém';
  }

  function makeToken(key) {
    const el = document.createElement('div'), face = document.createElement('span'), img = document.createElement('img');
    const letter = document.createElement('span'), name = document.createElement('span');
    el.className = 'clue-token';
    el.setAttribute('role', 'img');
    face.className = 'clue-token-face';
    img.alt = '';
    img.draggable = false;
    letter.className = 'clue-token-letter';
    name.className = 'clue-token-name';
    face.append(img, letter);
    el.append(face, name);
    const t = { key, el, img, letter, name, spot: null, at: '', movable: false };
    el.addEventListener('pointerdown', ev => grab(t, ev));
    tokens.set(key, t);
    return t;
  }

  function settleToken(t, move) {
    const p = placeOf(t.spot, view, size);
    t.el.style.transition = move;
    t.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
  }

  // Arrastar: o marcador vai com o dedo (uma cópia dele, por cima de tudo) e, solto, fica onde caiu. Um toque, sem
  // arrastar, é o tap.
  function grab(t, ev) {
    if (!t.movable || ev.button || drag) return;
    ev.stopPropagation();   // não é o começo de um arraste da imagem, nem um toque para apontar
    ev.preventDefault();
    t.el.setPointerCapture(ev.pointerId);
    drag = { key: t.key, t, id: ev.pointerId, x: ev.clientX, y: ev.clientY, from: t.spot, moving: false, ghost: null,
      lift: ev.pointerType === 'mouse' ? 0 : LIFT };
  }
  function follow(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moving) {
      if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < DRAG_PX) return;
      drag.moving = true;
      const ghost = drag.ghost = drag.t.el.cloneNode(true);
      ghost.classList.add('is-ghost');
      ghost.style.transition = 'none';
      ghost.hidden = false;
      document.body.append(ghost);
      drag.t.el.classList.add('is-lifted');
      showBench();
    }
    drag.ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY - drag.lift}px)`;
  }
  function release(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const { t, moving, lift } = drag;
    if (!moving) {
      drop(false);
      return shown?.tokens?.tap(t.key);
    }
    // onde ele caiu: na faixa de fora, no mapa, ou fora dos dois (aí, volta para onde estava)
    const x = ev.clientX, y = ev.clientY - lift, inside = r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    const r = stage.getBoundingClientRect();
    let spot;
    if (!bench.hidden && inside(bench.getBoundingClientRect())) spot = null;
    else if (inside(r) && !img.hidden) spot = spotOf({ x: x - r.left - r.width / 2, y: y - r.top - r.height / 2 }, view, size) || undefined;
    drop(true);
    if (spot === undefined || spotKey(spot) === t.at) return drawTokens();
    shown?.tokens?.move(t.key, spot);
  }
  // Acaba o arraste (moved: o marcador foi solto, e quem chamou vai dizer onde ele ficou).
  function drop(moved) {
    if (!drag) return;
    drag.ghost?.remove();
    drag.t.el.classList.remove('is-lifted');
    try { drag.t.el.releasePointerCapture(drag.id); } catch (e) {}
    drag = null;
    if (!moved) showBench();
  }
  document.addEventListener('pointermove', follow);
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', ev => { if (drag?.id === ev.pointerId) { drop(false); drawTokens(); } });

  /* ------------------------------------------------------------ os dedos e o mouse */
  const at = ev => {
    const r = stage.getBoundingClientRect();
    return { x: ev.clientX - r.left - r.width / 2, y: ev.clientY - r.top - r.height / 2 };
  };
  stage.addEventListener('pointerdown', ev => {
    if (ev.button || img.hidden) return;
    // o círculo que espera na borda (alguém apontou fora do que está à vista): um toque leva até o ponto
    const away = [...marks.values()].find(m => m.el?.classList.contains('is-away') && m.el.contains(ev.target));
    if (away) {
      const p = placeOf(away.spot, view, size);
      return draw({ z: view.z, x: view.x - p.x, y: view.y - p.y }, true);
    }
    stage.setPointerCapture(ev.pointerId);
    fingers.set(ev.pointerId, at(ev));
    still = fingers.size === 1 && { ...at(ev), time: ev.timeStamp };   // pode ser um toque
  });
  stage.addEventListener('pointermove', ev => {
    if (!fingers.has(ev.pointerId)) return;
    const before = grip([...fingers.values()]), point = at(ev);
    if (still && Math.hypot(point.x - still.x, point.y - still.y) > 8) still = false;   // está arrastando
    fingers.set(ev.pointerId, point);
    const after = grip([...fingers.values()]);
    const moved = { z: view.z, x: view.x + after.x - before.x, y: view.y + after.y - before.y };
    draw(before.spread ? zoomed(moved, after.spread / before.spread, after, max) : moved);
  });
  // Dois toques no mesmo lugar ampliam ali; ampliada, voltam à imagem inteira. Um toque só aponta.
  stage.addEventListener('pointerup', ev => {
    if (!fingers.delete(ev.pointerId) || !still || ev.timeStamp - still.time > TAP_MS) return;
    const tap = { ...still, time: ev.timeStamp };
    const twice = pending && tap.time - pending.time < TAP_MS && Math.hypot(tap.x - pending.x, tap.y - pending.y) < TAP_PX;
    settle(!twice);   // o toque de antes: se não era o primeiro de dois, aponta já
    if (twice) return draw(view.z > 1 ? WHOLE : zoomed(view, 2.5, tap, max), true);
    pending = { ...tap, spot: spotOf(tap, view, size), timer: setTimeout(() => settle(true), TAP_MS) };
  });
  stage.addEventListener('pointercancel', ev => fingers.delete(ev.pointerId));
  stage.addEventListener('wheel', ev => {
    ev.preventDefault();
    if (img.hidden) return;
    const step = ev.deltaY * (ev.deltaMode ? 30 : 1) * (ev.ctrlKey ? .01 : .002);   // ctrlKey: a pinça no touchpad
    draw(zoomed(view, Math.exp(-step), at(ev), max));
  }, { passive: false });
  // no iPhone, a pinça na imagem não amplia a página inteira (o Safari tem eventos próprios para ela)
  for (const type of ['gesturestart', 'gesturechange']) stage.addEventListener(type, ev => ev.preventDefault());
  new ResizeObserver(fit).observe(stage);

  $('btnCloseClue').addEventListener('click', close);
  retry.addEventListener('click', load);
  // o Esc fecha só esta tela, e não a folha que estiver por baixo
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || !shown) return;
    ev.preventDefault();
    ev.stopPropagation();
    close();
  }, true);

  return {
    // next: { id, title, note, load, point?, tokens? }, em que load() busca a imagem (os bytes) e point(spot)
    // recebe o ponto de um toque (de 0 a 1): sem ele, um toque não aponta. tokens: os marcadores, num mapa (veja
    // drawTokens).
    open(next) {
      const opening = !shown;
      shown = next;
      $('clueTitle').textContent = next.title;
      $('clueNote').textContent = next.note;
      stage.classList.toggle('can-point', !!next.point);
      sheet.hidden = false;
      // no Android, o "voltar" do aparelho fecha a imagem, em vez de sair do app
      if (opening && 'CloseWatcher' in window) {
        watcher = new CloseWatcher();
        watcher.onclose = close;
      }
      if (opening) $('btnCloseClue').focus();
      load();
    },
    close,
    mark,
    // Os marcadores mudaram (smooth: alguém os moveu, e eles deslizam até o lugar novo).
    tokens: smooth => drawTokens(smooth),
    get id() { return shown?.id ?? null; }
  };
}
