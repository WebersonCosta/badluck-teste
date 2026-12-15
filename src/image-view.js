import { clamp } from './lib/util.js';

// Uma imagem na tela inteira, para ler e ampliar: afastando dois dedos, com dois toques ou com a roda do
// mouse. Ampliada, um dedo (ou o mouse) a arrasta.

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

const TAP_MS = 300, TAP_PX = 24;   // dois toques: rápidos, e quase no mesmo lugar

// onClose: a tela fechou.
export function createImageView({ onClose }) {
  const $ = id => document.getElementById(id);
  const sheet = $('clueView'), stage = $('clueStage'), img = $('clueImage'), wait = $('clueWait'), retry = $('btnClueRetry');
  const fingers = new Map();
  let shown = null, url = '', view = WHOLE, size = { w: 0, h: 0 }, box = size, max = 1;
  let lastTap = null, still = false, watcher = null;

  function draw(next, smooth = false) {
    view = bounded(next, size, box, max);
    img.style.transition = smooth ? 'transform .18s ease-out' : 'none';
    img.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
    stage.classList.toggle('is-zoomed', view.z > 1);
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
  }

  // Busca a imagem e mostra. Enquanto isso, o nome já aparece; se não vier, dá para tentar de novo.
  async function load() {
    const now = shown;
    clear();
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

  const at = ev => {
    const r = stage.getBoundingClientRect();
    return { x: ev.clientX - r.left - r.width / 2, y: ev.clientY - r.top - r.height / 2 };
  };
  stage.addEventListener('pointerdown', ev => {
    if (ev.button || img.hidden) return;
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
  // Dois toques no mesmo lugar ampliam ali; ampliada, voltam à imagem inteira.
  stage.addEventListener('pointerup', ev => {
    if (!fingers.delete(ev.pointerId) || !still || ev.timeStamp - still.time > TAP_MS) return;
    const tap = { ...still, time: ev.timeStamp };
    const twice = lastTap && tap.time - lastTap.time < TAP_MS && Math.hypot(tap.x - lastTap.x, tap.y - lastTap.y) < TAP_PX;
    lastTap = twice ? null : tap;
    if (twice) draw(view.z > 1 ? WHOLE : zoomed(view, 2.5, tap, max), true);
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
    // next: { id, title, note, load }, em que load() busca a imagem (os bytes).
    open(next) {
      const opening = !shown;
      shown = next;
      $('clueTitle').textContent = next.title;
      $('clueNote').textContent = next.note;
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
    get id() { return shown?.id ?? null; }
  };
}
