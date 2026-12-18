import { showClue, clueImage, faceImage, newRollId } from './core/room-link.js';
import { createClueStore } from './core/clue-store.js';
import { createImageView } from './image-view.js';
import { packPicture, thumbOf } from './lib/picture.js';
import { closeOnBackdrop } from './lib/util.js';

// As pistas da mesa compartilhada: imagens (uma carta, um mapa, uma foto) que o Guardião prepara no
// próprio aparelho, antes da sessão, e mostra na hora certa, a todos ou a jogadores escolhidos.
// - A imagem abre sozinha na tela de quem pode ver. Quem está no meio de um lance, ou com a ficha (ou
//   outra folha) aberta, recebe só um aviso no alto da tela, que fica até a pessoa abrir.
// - Os outros ficam sabendo que o Guardião mostrou algo, e a quem, sem saber o quê.
// - Quem recebe guarda a pista no aparelho, para reler mesmo depois que a mesa acabar.
// - O Guardião pode recolher uma pista: ela sai da lista de todos (quem já viu, já viu).
// - Quem está vendo uma pista da mesa aponta com um toque: o círculo aparece para quem também a está vendo.
// - Uma pista mostrada como mapa ganha os marcadores dos investigadores que a veem, com o retrato de cada um:
//   o jogador arrasta o seu, e o Guardião, todos. A mesa guarda onde cada um parou.
// A mesa só recebe uma imagem quando ela é mostrada, e entrega só a quem pode ver; quando a mesa acaba,
// as imagens se apagam dela (server/worker.js).

const RECENT = 10 * 60000;   // ao voltar para a mesa, uma pista mostrada há menos que isso ainda abre sozinha
const TOLD_MS = 6000;        // o aviso de que o Guardião mostrou algo a outra pessoa
const MAX_TITLE = 40;        // o nome de uma pista, como no servidor (server/room.js)
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';   // no lugar da miniatura que ainda não veio
const DRAFT = /^Pista \d+$/;  // o nome provisório, que o Guardião ainda não trocou

// Os nomes numa frase: "Ana, Bento e Carla".
const join = list => new Intl.ListFormat('pt-BR').format(list);

// Para quem foi uma pista, do jeito que o jogador lê. nameOf(lugar) dá o nome de quem está nele.
export function forPlayer(to, you, nameOf) {
  if (to === 'all') return 'para todos';
  const others = to.filter(seat => seat !== you).map(nameOf);
  return others.length ? `para você e ${join(others)}` : 'só para você';
}
// Como está uma pista preparada, na mesa: to, a quem foi mostrada (nada: a ninguém); gone, recolhida.
export const statusOf = (to, gone, nameOf) => (to === 'all' ? 'mostrada a todos' : to ? `mostrada a ${join(to.map(nameOf))}`
  : gone ? 'recolhida' : 'ainda não mostrada');
// Mostrar a `want` não acrescenta ninguém a quem já via (`to`).
export const covered = (to, want) => !!to && (to === 'all' || (want !== 'all' && want.every(seat => to.includes(seat))));
// A cor do círculo de quem aponta: a do Guardião (0) e a de cada jogador, pelo lugar (do sétimo em diante, repete).
export const hueOf = seat => (seat === 'g' ? 0 : (Math.max(1, Number(String(seat).slice(1)) || 1) - 1) % 6 + 1);

// O lugar de um marcador, como a mesa guarda ([x, y], com 4 casas), em { x, y }.
const spotOf = mark => (mark ? { x: mark[0], y: mark[1] } : null);
const fourth = v => Math.round(v * 1e4) / 1e4;

// name: o nome do banco deste aparelho (core/clue-store.js); server e device: a mesa e a chave deste
// aparelho; send(msg): manda pela conexão ao vivo (false sem conexão); busy(): a pessoa está ocupada, e a
// imagem não abre sozinha. myFace(): o retrato do investigador deste aparelho na mesa (o texto do JPEG, ou '');
// pickFace(): escolhe um (devolve o que dizer, ou null).
export function createRoomClues({ name, server, device, texts, unlock, send, busy, myFace = () => '', pickFace = null }) {
  const $ = id => document.getElementById(id);
  const sheet = $('cluesSheet'), tools = $('clueTools'), nameInput = $('clueName'), whoBox = $('clueWho');
  const btnShow = $('btnShowClue'), showBox = $('clueShowBox'), outside = $('clueOutside'), troubleBox = $('clueTrouble');
  const btnRecall = $('btnRecallClue'), btnDelete = $('btnDeleteClue'), message = $('cluesMsg'), news = $('clueNews');
  const aimHint = $('clueAimHint'), mapBox = $('clueMap'), mapHint = $('clueMapHint'), btnMap = $('btnMap');
  const store = createClueStore(name);
  const viewer = createImageView({ onClose: changed });
  const fine = matchMedia('(pointer: fine)');
  const MESSAGES = {
    offline: 'Sem conexão com a mesa. Confira a internet e tente de novo.',
    'clues-full': 'Esta mesa já tem 40 pistas à vista. Recolha alguma para mostrar outra.',
    'room-not-found': 'Esta mesa não existe mais.',
    lost: 'A imagem desta pista não está mais neste aparelho. Apague e escolha de novo.',
    invalid: 'Algo deu errado. Tente de novo.'
  };

  // as pistas deste aparelho: as preparadas (kind 'mine': { id, title, thumb, made }) e as recebidas
  // ('got': { id, title, thumb, at, code, to, note, seen })
  let list = [];
  // a mesa: { code, you, members, shown, gone, maps }, em que shown são as pistas mostradas que este lugar pode
  // ver (id → { id, at, title, to }), gone, as recolhidas (o número delas), e maps, as que são mapas (id → { at,
  // to, marks }, em que marks é onde está o marcador de cada jogador: { j1: [x, y] }); null fora de uma mesa
  let table = null;
  let mode = 'mine';          // a folha: as preparadas ('mine') ou as recebidas ('got')
  let open = '';              // a pista preparada aberta na folha, com o nome, quem vê e os botões
  let chosen = new Set();     // a quem mostrar a aberta (nenhum: a todos)
  let sending = '', trouble = '', added = [], messageTimer = 0;
  const rows = new Map();     // as linhas das preparadas, feitas uma vez: o campo do nome não perde o foco
  const coming = new Map();   // as imagens a caminho: id → promessa dos bytes
  const faces = new Map();    // os retratos dos outros jogadores: 'lugar:resumo' → endereço da imagem ('' a caminho)

  const el = (tag, className, text) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const guardian = () => table?.you === 'g';
  const nameOf = seat => table?.members.find(m => m.seat === seat)?.name || '?';
  const players = () => (table?.members || []).filter(m => m.role === 'player');
  const mine = () => list.filter(c => c.kind === 'mine').sort((a, b) => a.made - b.made);
  const got = () => list.filter(c => c.kind === 'got').sort((a, b) => b.at - a.at);
  const here = c => !!table && c.code === table.code;
  const unseen = () => (table && !guardian() ? got().filter(c => here(c) && !c.seen) : []);
  const statusHere = c => (table && guardian() ? statusOf(table.shown.get(c.id)?.to, table.gone.has(c.id), nameOf) : '');
  // a pista está à vista nesta mesa agora (e dá para apontar nela)
  const live = c => !!table && (guardian() ? c.kind === 'mine' && table.shown.has(c.id) : c.kind === 'got' && here(c));
  const save = (c, image) => store.save({ ...c }, image);

  // O que já estava guardado chega primeiro; o que vem da mesa espera por ele, na ordem em que chegou.
  let queue = store.all().then(saved => {
    list = [...saved, ...list.filter(c => !saved.some(s => s.id === c.id))];
    changed();
  });
  const later = work => { queue = queue.then(work).catch(() => {}); };

  /* ------------------------------------------------------------ as imagens */
  // A imagem de uma pista: a guardada neste aparelho ou, se não houver, a da mesa (que fica guardada, com a
  // miniatura feita aqui).
  function picture(c) {
    if (!coming.has(c.id)) {
      const code = table?.code;
      coming.set(c.id, (async () => {
        let bytes = await store.image(c.id), fresh = false;
        if (!bytes) {
          if (!code) throw new Error('offline');
          bytes = await clueImage(server, code, device, c.id);
          fresh = true;
        }
        if (list.includes(c) && (fresh || !c.thumb)) {   // pode ter sido recolhida enquanto vinha
          c.thumb = await thumbOf(bytes).catch(() => '');
          save(c, fresh ? bytes : undefined);
          changed();
        }
        return bytes;
      })().finally(() => coming.delete(c.id)));
    }
    return coming.get(c.id);
  }

  // As imagens que faltam neste aparelho, uma de cada vez (sem internet, ficam para a próxima volta à mesa).
  let fetching = false;
  async function fetchMissing() {
    if (fetching) return;
    fetching = true;
    const tried = new Set();
    for (let c; table && (c = list.find(c => here(c) && !c.thumb && !tried.has(c.id)));) {
      tried.add(c.id);
      await picture(c).catch(() => {});
    }
    fetching = false;
  }

  /* ------------------------------------------------------------ o que chega da mesa */
  // A mesa respondeu: ao entrar, ao abrir o app ou ao voltar de uma queda. clues: as que este lugar vê;
  // recalled: as que o Guardião recolheu (o número delas).
  function enter({ code, you, members, clues = [], recalled = [] }) {
    later(() => {
      if (table?.code !== code) forgetFaces();
      table = { code, you, members, shown: new Map(clues.map(c => [c.id, c])), gone: new Set(recalled), maps: new Map() };
      for (const id of recalled) {
        const c = list.find(c => c.id === id && c.kind === 'got' && here(c));
        if (c) drop(c);
      }
      for (const clue of clues) {
        // o Guardião: uma pista mostrada que não está neste aparelho volta para a lista dele (a mesa tem a imagem)
        if (guardian() && !list.some(c => c.id === clue.id)) {
          list.push({ id: clue.id, kind: 'mine', title: clue.title, thumb: '', made: clue.at, code, ...(clue.map && { map: true }) });
        }
        if (!guardian()) receive(clue);
        mapped(clue);
      }
      // de volta à mesa: a mais nova que a pessoa ainda não abriu abre sozinha, se for de agora há pouco
      const fresh = unseen()[0];
      if (fresh && Date.now() - fresh.at < RECENT && !busy()) view(fresh);
      else if (viewer.id) viewer.tokens();   // o mapa aberto: os marcadores como a mesa os tem agora
      changed();
      fetchMissing();
    });
  }

  // Uma pista que chegou da mesa: se é um mapa, os marcadores dela; se deixou de ser, eles saem.
  function mapped(clue) {
    if (clue.map) table.maps.set(clue.id, { at: clue.at, to: clue.to, marks: { ...clue.marks } });
    else table.maps.delete(clue.id);
  }

  // Uma pista que este jogador pode ver: entra (ou é atualizada) na lista dele.
  function receive(clue) {
    let c = list.find(c => c.id === clue.id && c.kind === 'got');
    if (!c) list.push(c = { id: clue.id, kind: 'got', thumb: '', seen: false });
    Object.assign(c, { title: clue.title, at: clue.at, to: clue.to, code: table.code, note: forPlayer(clue.to, table.you, nameOf), map: !!clue.map });
    save(c);
    return c;
  }

  // O Guardião mostrou uma pista (to: a quem, agora). Quem a recebeu agora vê a imagem; quem já a tinha
  // fica sabendo para quem mais ela foi; os outros, só que o Guardião mostrou algo, e a quem.
  function shown({ clue, shown: to }) {
    later(() => {
      if (!table) return;
      if ('title' in clue) mapped(clue);
      if (viewer.id === clue.id) viewer.tokens();
      if (guardian()) {
        table.shown.set(clue.id, clue);
        table.gone.delete(clue.id);
        return changed();
      }
      const whom = to === 'all' ? 'a todos' : `a ${join(to.map(nameOf))}`;
      if (!('title' in clue)) return tell(`O ${texts.guardian} mostrou algo ${whom}`);
      const c = receive(clue);
      if (to !== 'all' && !to.includes(table.you)) {
        changed();
        return tell(`O ${texts.guardian} mostrou ${clue.title} ${whom}`);
      }
      c.seen = false;
      if (busy()) changed();
      else view(c);
      fetchMissing();
    });
  }

  // O Guardião recolheu uma pista: ela sai da lista de quem a tinha.
  function recalled(id) {
    later(() => {
      if (!table) return;
      table.maps.delete(id);
      if (guardian()) {
        table.shown.delete(id);
        table.gone.add(id);
        return changed();
      }
      const c = list.find(c => c.id === id && c.kind === 'got');
      if (!c) return;
      drop(c);
      tell(`O ${texts.guardian} recolheu ${c.title}`);
      changed();
    });
  }

  function drop(c) {
    list = list.filter(x => x !== c);
    store.remove(c.id);
    if (viewer.id === c.id) viewer.close();
  }

  // O aviso que passa, no alto da tela (por cima até da ficha).
  function tell(text) {
    const p = el('p', 'clue-told', text);
    news.append(p);
    setTimeout(() => p.remove(), TOLD_MS);
  }

  /* ------------------------------------------------------------ ver */
  function view(c) {
    unlock?.();
    if (c.kind === 'got' && !c.seen) {
      c.seen = true;
      save(c);
    }
    const zoom = fine.matches ? 'amplie com a roda do mouse' : 'amplie com dois dedos';
    const aim = live(c) && (fine.matches ? 'clique para apontar' : 'toque para apontar');
    const drag = live(c) && table.maps.has(c.id) && (guardian() ? 'arraste os marcadores' : 'arraste o seu marcador');
    const note = c.kind === 'mine' ? [statusHere(c), drag, zoom, aim] : [here(c) ? '' : new Date(c.at).toLocaleDateString('pt-BR'), c.note, drag, zoom, aim];
    viewer.open({
      id: c.id, title: c.title, note: note.filter(Boolean).join(' · '), load: () => picture(c),
      point: aim ? spot => pointAt(c, spot) : null,
      tokens: live(c) ? { list: () => tokensOf(c), move: (seat, spot) => moveToken(c, seat, spot), tap: seat => tapToken(seat) } : null
    });
    changed();
  }

  // Um toque na imagem aberta: o círculo aparece aqui na hora, e a mesa o leva a quem também pode ver a pista.
  function pointAt(c, spot) {
    if (!live(c)) return;
    const sent = send({ type: 'point', id: c.id, x: spot.x, y: spot.y });
    viewer.mark({ key: table.you, name: sent ? 'Você' : 'Você · sem conexão', ...spot, hue: hueOf(table.you) });
  }

  // Alguém apontou numa pista: o círculo, com o nome dele, se ela está aberta aqui.
  function pointed({ id, seat, x, y }) {
    if (table && viewer.id === id) viewer.mark({ key: seat, name: nameOf(seat), x, y, hue: hueOf(seat) });
  }

  /* ------------------------------------------------------------ os mapas */
  // Os marcadores de um mapa: um para cada jogador da mesa que vê o mapa, no lugar em que parou (ou fora do mapa).
  // O jogador move o seu; o Guardião, todos.
  function tokensOf(c) {
    const map = live(c) && table.maps.get(c.id);
    if (!map) return [];
    return players().filter(m => map.to === 'all' || map.to.includes(m.seat)).map(m => ({
      key: m.seat, name: m.name, hue: hueOf(m.seat), face: faceOf(m), spot: spotOf(map.marks[m.seat]),
      movable: guardian() || m.seat === table.you, mine: m.seat === table.you
    }));
  }

  // Um marcador solto no mapa (spot) ou fora dele (null): muda aqui na hora, e a mesa leva aos outros.
  function moveToken(c, seat, spot) {
    const map = live(c) && table.maps.get(c.id);
    if (!map) return viewer.tokens();
    const place = spot && [fourth(spot.x), fourth(spot.y)];   // como a mesa guarda
    if (!send({ type: 'move', id: c.id, seat, x: place ? place[0] : null, y: place ? place[1] : null })) {
      tell('Sem conexão com a mesa: o marcador voltou para onde estava');
      return viewer.tokens();
    }
    if (place) map.marks[seat] = place;
    else delete map.marks[seat];
    viewer.tokens();
  }

  // Um toque no próprio marcador, ainda sem retrato: escolher um.
  function tapToken(seat) {
    if (seat !== table?.you || myFace() || !pickFace) return;
    unlock?.();
    pickFace().then(said => said && tell(said));
  }

  // Alguém moveu um marcador (o dele, ou o Guardião, o de alguém): ele desliza até o lugar novo.
  function moved({ id, seat, x, y }) {
    later(() => {
      const map = table?.maps.get(id);
      if (!map) return;
      if (x === null) delete map.marks[seat];
      else map.marks[seat] = [x, y];
      if (viewer.id === id) viewer.tokens(true);
    });
  }

  // O retrato de um jogador: o deste aparelho, como está aqui; o dos outros, baixado da mesa uma vez a cada
  // troca (a lista de quem está na mesa traz o resumo de cada um).
  function faceOf(m) {
    if (m.seat === table.you) return myFace();
    if (!m.face) return '';
    const key = `${m.seat}:${m.face}`;
    if (!faces.has(key)) {
      faces.set(key, '');
      const code = table.code;
      faceImage(server, code, device, m.seat).then(bytes => {
        if (table?.code !== code || !faces.has(key)) return;
        for (const [k, url] of faces) if (k.startsWith(`${m.seat}:`) && k !== key && url) { URL.revokeObjectURL(url); faces.delete(k); }
        faces.set(key, URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })));
        viewer.tokens();
      }).catch(() => setTimeout(() => { if (faces.get(key) === '') faces.delete(key); }, 30000));   // sem internet: tenta de novo depois
    }
    return faces.get(key);
  }
  function forgetFaces() {
    for (const url of faces.values()) if (url) URL.revokeObjectURL(url);
    faces.clear();
  }

  // O mapa mais novo à vista nesta mesa, para o botão "Mapa", no alto da tela.
  function lastMap() {
    if (!table) return null;
    const seen = guardian() ? mine() : got().filter(here);
    return seen.filter(c => table.maps.has(c.id)).sort((a, b) => table.maps.get(b.id).at - table.maps.get(a.id).at)[0] || null;
  }

  /* ------------------------------------------------------------ o Guardião: preparar e mostrar */
  // Imagens escolhidas (ou coladas, ou arrastadas): cada uma é reduzida e guardada neste aparelho, com um
  // nome provisório ("Pista 3"), que o Guardião troca.
  async function add(files) {
    const images = [...files].filter(f => !f.type || f.type.startsWith('image/'));
    if (!images.length) return;
    say(images.length === 1 ? 'Preparando a imagem…' : `Preparando ${images.length} imagens…`, true);
    const failed = [], fresh = [];
    let kept = true, number = Math.max(0, ...mine().map(c => Number(/^Pista (\d+)$/.exec(c.title)?.[1]) || 0));
    for (const file of images) {
      try {
        const { image, thumb } = await packPicture(file);
        const c = { id: newRollId(), kind: 'mine', title: `Pista ${++number}`, thumb, made: Date.now() };
        list.push(c);
        fresh.push(c.id);
        kept = await save(c, image) && kept;
        changed();
      } catch (e) {
        failed.push(file.name);
      }
    }
    say(failed.length ? `Não consegui abrir ${join(failed)}. Experimente uma foto ou um print (JPG ou PNG).`
      : !kept ? 'Este aparelho não deixou guardar as imagens: elas valem só até o app fechar.'
      : fresh.length > 1 ? 'Prontas. Dê um nome a cada uma (os jogadores veem o nome).' : 'Pronta. Dê um nome a ela (os jogadores veem o nome).');
    added = fresh;
    if (fresh.length) pick(fresh[0], { name: true });
  }

  function say(text, stay = false) {
    clearTimeout(messageTimer);
    message.textContent = text;
    message.hidden = !text;
    if (text && !stay) messageTimer = setTimeout(() => { message.hidden = true; }, 9000);
  }

  // Abre uma pista preparada na folha (ou fecha, se já estava aberta). name: já com o campo do nome em uso.
  function pick(id, { name = false } = {}) {
    const again = open === id && !name, typing = document.activeElement === nameInput;
    rename();
    open = again ? '' : id;
    if (!again) chosen = new Set();
    trouble = '';
    changed();
    if (!open) return;
    rows.get(open)?.li.scrollIntoView({ block: 'nearest' });
    // no celular, o teclado só abre se a pessoa tocar no campo (a não ser ao passar de um nome para o outro)
    if (name && (fine.matches || typing)) {
      nameInput.focus();
      nameInput.select();
    }
  }

  function rename() {
    const c = list.find(c => c.id === nameInput.dataset.for && c.kind === 'mine');
    const title = Array.from(nameInput.value.replace(/\s+/g, ' ').trim()).slice(0, MAX_TITLE).join('').trim();
    if (!c || !title || title === c.title) return;
    c.title = title;
    save(c);
    changed();
  }

  async function show() {
    const c = list.find(c => c.id === open);
    if (!c || !table || !guardian() || sending) return;
    unlock?.();
    rename();
    const to = chosen.size ? players().filter(m => chosen.has(m.seat)).map(m => m.seat) : 'all';
    sending = c.id;
    trouble = '';
    changed();
    try {
      const ask = { id: c.id, title: c.title, to, map: !!c.map };
      let clue;
      try {
        if (!table.shown.has(c.id)) throw new Error('no-image');
        clue = await showClue(server, table.code, device, ask);   // a mesa já tem a imagem
      } catch (e) {
        if (e.message !== 'no-image') throw e;
        const image = await store.image(c.id);
        if (!image) throw new Error('lost');
        clue = await showClue(server, table.code, device, ask, image);
      }
      if (table) {
        table.shown.set(clue.id, clue);
        table.gone.delete(clue.id);
        mapped(clue);
        if (viewer.id === clue.id) viewer.tokens();
      }
    } catch (e) {
      trouble = MESSAGES[e.message] || MESSAGES.invalid;
    }
    sending = '';
    changed();
  }

  function recall() {
    const c = list.find(c => c.id === open);
    if (!c) return;
    unlock?.();
    if (!confirm(`Recolher ${c.title}? Ela sai da lista dos jogadores (quem já viu, já viu).`)) return;
    trouble = send({ type: 'recall', id: c.id }) ? '' : 'Sem conexão com a mesa: tente de novo quando ela voltar.';
    changed();
  }

  function remove() {
    const c = list.find(c => c.id === open);
    if (!c) return;
    unlock?.();
    if (!confirm(`Apagar ${c.title} deste aparelho?`)) return;
    drop(c);
    open = '';
    changed();
  }

  /* ------------------------------------------------------------ a tela */
  function changed() {
    renderMine();
    renderGot();
    renderStrip();
    renderNews();
    btnMap.hidden = !lastMap();
    const many = got().length;
    $('btnReread').hidden = !many;
    $('btnReread').textContent = `Reler as pistas recebidas · ${many}`;
  }

  // Uma linha de pista preparada: a miniatura, o nome e como ela está na mesa. Tocada, abre embaixo dela o
  // nome, quem vê e os botões.
  function makeRow(id) {
    const li = el('li', 'clue'), head = el('button', 'clue-row'), pic = el('img', 'clue-thumb'), text = el('span', 'clue-text');
    head.type = 'button';
    pic.alt = '';
    const title = el('span', 'clue-name'), status = el('small', 'clue-status');
    text.append(title, status);
    head.append(pic, text);
    head.addEventListener('click', () => { unlock?.(); pick(id); });
    li.append(head);
    const row = { li, head, pic, title, status };
    rows.set(id, row);
    return row;
  }

  function renderMine() {
    const all = mine();
    for (const [id, row] of rows) {
      if (all.some(c => c.id === id)) continue;
      if (tools.parentNode === row.li) sheet.append(tools);
      row.li.remove();
      rows.delete(id);
    }
    // as linhas que já estão no lugar não se mexem (mexer tiraria o foco do campo do nome)
    const box = $('cluesMine');
    all.forEach((c, i) => {
      const row = rows.get(c.id) || makeRow(c.id);
      if (box.children[i] !== row.li) box.insertBefore(row.li, box.children[i] || null);
      const thumb = c.thumb || BLANK;
      if (row.pic.getAttribute('src') !== thumb) row.pic.src = thumb;
      row.title.textContent = c.title;
      row.status.textContent = statusHere(c);
      row.li.classList.toggle('is-shown', !!table?.shown.has(c.id));
      row.li.classList.toggle('is-open', c.id === open);
      row.head.setAttribute('aria-expanded', String(c.id === open));
    });
    $('cluesMineEmpty').hidden = !!all.length;

    const c = all.find(c => c.id === open);
    if (!c) {
      open = '';
      tools.hidden = true;
      return;
    }
    const row = rows.get(c.id);
    if (tools.parentNode !== row.li) row.li.append(tools);
    tools.hidden = false;
    // o campo mostra o nome da pista aberta (enquanto a pessoa escreve, o que ela escreveu)
    if (nameInput.dataset.for !== c.id || document.activeElement !== nameInput) {
      nameInput.value = c.title;
      nameInput.dataset.for = c.id;
    }
    const inside = !!table && guardian(), to = table?.shown.get(c.id)?.to;
    mapBox.checked = !!c.map;
    // mudar depois de mostrar só vale na mesa quando ela for mostrada de novo
    const differs = !!to && !!c.map !== !!table?.maps.has(c.id);
    mapHint.textContent = differs ? 'Para valer na mesa, mostre de novo.'
      : 'Cada jogador que vê o mapa põe nele o marcador do investigador dele, e você move todos.';
    mapHint.classList.toggle('table-error', differs);
    showBox.hidden = !inside;
    outside.hidden = inside;
    aimHint.hidden = !inside || !to;
    btnRecall.hidden = !to;
    btnDelete.hidden = !!to;
    troubleBox.hidden = !trouble;
    troubleBox.textContent = trouble;
    if (!inside) return;
    // quem vê: todos (o padrão) ou os jogadores escolhidos; o botão diz o que vai acontecer
    const people = players();
    chosen = new Set([...chosen].filter(seat => people.some(m => m.seat === seat)));
    const chip = (label, on, act) => {
      const b = el('button', 'toggle clue-who-chip', label);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => { unlock?.(); act(); changed(); });
      return b;
    };
    const focused = [...whoBox.children].indexOf(document.activeElement);
    whoBox.replaceChildren(
      chip('Todos', !chosen.size, () => chosen.clear()),
      ...people.map(m => chip(m.online ? m.name : `${m.name} · fora`, chosen.has(m.seat), () => {
        if (!chosen.delete(m.seat)) chosen.add(m.seat);
      }))
    );
    if (focused >= 0) whoBox.children[focused]?.focus();
    const want = chosen.size ? people.filter(m => chosen.has(m.seat)).map(m => m.seat) : 'all';
    btnShow.disabled = !!sending;
    btnShow.textContent = sending === c.id ? 'Enviando…'
      : `Mostrar ${covered(to, want) ? 'de novo ' : ''}a ${want === 'all' ? 'todos' : join(want.map(nameOf))}`;
  }

  // As recebidas: a mais nova em cima. Tocada, abre; as de mesas que já acabaram podem ser apagadas.
  function renderGot() {
    const all = got();
    $('cluesGot').replaceChildren(...all.map(c => {
      const li = el('li', 'clue' + (c.seen ? '' : ' is-new')), head = el('button', 'clue-row'), pic = el('img', 'clue-thumb');
      head.type = 'button';
      pic.src = c.thumb || BLANK;
      pic.alt = '';
      const text = el('span', 'clue-text');
      text.append(el('span', 'clue-name', c.title),
        el('small', 'clue-status', [here(c) ? 'nesta mesa' : new Date(c.at).toLocaleDateString('pt-BR'), c.note, c.seen ? '' : 'nova'].filter(Boolean).join(' · ')));
      head.append(pic, text);
      head.addEventListener('click', () => view(c));
      li.append(head);
      if (!here(c)) {
        const del = el('button', 'link-button clue-delete', 'Apagar');
        del.type = 'button';
        del.setAttribute('aria-label', `Apagar ${c.title} deste aparelho`);
        del.addEventListener('click', () => {
          unlock?.();
          if (!confirm(`Apagar ${c.title} deste aparelho?`)) return;
          drop(c);
          changed();
        });
        li.append(del);
      }
      return li;
    }));
    $('cluesGotEmpty').hidden = !!all.length;
  }

  // No painel da mesa, para o jogador: as pistas desta mesa, a mais nova primeiro, num toque, e o caminho
  // para todas as que ele já recebeu.
  function renderStrip() {
    const inside = !!table && !guardian(), these = inside ? got().filter(here) : [];
    $('clueStrip').hidden = !inside || !got().length;
    $('clueThumbs').hidden = !these.length;
    $('clueThumbs').replaceChildren(...these.map(c => {
      const b = el('button', 'clue-pick' + (c.seen ? '' : ' is-new')), pic = el('img');
      b.type = 'button';
      b.title = c.title;
      b.setAttribute('aria-label', c.title + (c.seen ? '' : ', nova'));
      pic.src = c.thumb || BLANK;
      pic.alt = '';
      b.append(pic);
      b.addEventListener('click', () => view(c));
      return b;
    }));
  }

  // O aviso que fica, no alto da tela, enquanto houver pista desta mesa que a pessoa ainda não abriu (e
  // nenhuma imagem nem a lista estiverem à vista): um toque abre.
  const waiting = el('button', 'clue-waiting');
  waiting.type = 'button';
  waiting.addEventListener('click', () => {
    const fresh = unseen();
    if (fresh.length === 1) view(fresh[0]);
    else openSheet('got');
  });
  function renderNews() {
    const fresh = unseen();
    if (!fresh.length || viewer.id || !sheet.hidden) return waiting.remove();
    waiting.textContent = fresh.length === 1 ? `O ${texts.guardian} mostrou: ${fresh[0].title} · toque para ver`
      : `O ${texts.guardian} mostrou ${fresh.length} pistas · toque para ver`;
    if (!waiting.isConnected) news.prepend(waiting);
  }

  function openSheet(which) {
    unlock?.();
    mode = which;
    sheet.dataset.mode = which;
    $('cluesHead').textContent = which === 'mine' ? 'Pistas' : 'Pistas recebidas';
    say('');
    sheet.hidden = false;
    changed();
    $('btnCloseClues').focus();
  }
  function closeSheet() {
    rename();
    sheet.hidden = true;
    changed();
  }

  $('cluesIntro').textContent = 'Escolha as imagens antes da sessão: elas ficam só neste aparelho até você mostrar. ' +
    `Dentro da mesa, o botão "Pistas", perto dos dados, abre esta lista.`;
  $('cluesGotEmpty').textContent = `Nenhuma ainda. As pistas que o ${texts.guardian} mostrar a você ficam aqui, para reler.`;
  outside.textContent = `Para mostrar, entre numa mesa como ${texts.guardian} (no botão "Mesa", "Criar uma mesa nova").`;
  aimHint.textContent = `Em "Ver grande", ${fine.matches ? 'um clique' : 'um toque'} na imagem aponta para quem a está vendo.`;
  $('cluesAddHint').hidden = !fine.matches;
  $('btnCloseClues').addEventListener('click', closeSheet);
  closeOnBackdrop(sheet, closeSheet);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !sheet.hidden) closeSheet(); });
  $('btnAddClues').addEventListener('click', () => { unlock?.(); $('clueFile').click(); });
  $('clueFile').addEventListener('change', ev => {
    const files = [...ev.target.files];
    ev.target.value = '';
    add(files);
  });
  // no computador, dá para colar um print (Ctrl+V) ou arrastar imagens para a folha
  document.addEventListener('paste', ev => {
    const files = [...(ev.clipboardData?.files || [])];
    if (sheet.hidden || mode !== 'mine' || !files.length) return;
    ev.preventDefault();
    add(files);
  });
  sheet.addEventListener('dragover', ev => { if (mode === 'mine') ev.preventDefault(); });
  sheet.addEventListener('drop', ev => {
    if (mode !== 'mine') return;
    ev.preventDefault();
    add(ev.dataTransfer?.files || []);
  });
  nameInput.addEventListener('change', rename);
  // o Enter passa para a próxima pista que acabou de chegar, ainda com o nome provisório
  nameInput.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    rename();
    const next = added.map(id => list.find(c => c.id === id)).find(c => c && c.id !== open && DRAFT.test(c.title));
    if (next) pick(next.id, { name: true });
    else nameInput.blur();
  });
  nameInput.addEventListener('focus', () => { if (DRAFT.test(nameInput.value)) nameInput.select(); });
  btnShow.addEventListener('click', show);
  mapBox.addEventListener('change', () => {
    const c = list.find(c => c.id === open && c.kind === 'mine');
    if (!c) return;
    c.map = mapBox.checked;
    save(c);
    changed();
  });
  btnMap.addEventListener('click', () => { const c = lastMap(); if (c) view(c); });
  $('btnSeeClue').addEventListener('click', () => { const c = list.find(c => c.id === open); if (c) view(c); });
  btnRecall.addEventListener('click', recall);
  btnDelete.addEventListener('click', remove);
  $('btnAllClues').addEventListener('click', () => openSheet('got'));

  return {
    enter, shown, recalled, pointed, moved,
    open: openSheet,
    // Quem está na mesa mudou (nomes, quem chegou, quem saiu, os retratos).
    members(members) {
      later(() => {
        if (!table) return;
        table.members = members;
        changed();
        if (viewer.id) viewer.tokens();
      });
    },
    // O retrato do investigador deste aparelho mudou.
    face() {
      if (viewer.id) viewer.tokens();
    },
    // Saiu da mesa (ou ela acabou): as recebidas continuam guardadas; o que era da mesa, não.
    leave() {
      later(() => {
        table = null;
        sending = trouble = '';
        forgetFaces();
        changed();
        if (viewer.id) viewer.tokens();
      });
    }
  };
}
