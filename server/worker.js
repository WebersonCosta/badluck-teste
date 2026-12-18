import { DurableObject } from 'cloudflare:workers';
import {
  PROTOCOL, GUARDIAN, HISTORY, REMOVED,
  newCode, cleanCode, cleanName, cleanVersion, compareVersions, newest, cleanRules,
  validDevice, digest, readRoll, seenBy, readCounters, seesCounters, nextSeat, publicSeat, isPlayerSeat,
  MAX_CLUES, MAX_IMAGE, readShow, isJpeg, widen, seesClue, clueFor, readPoint, readMove, mayMove, MAX_FACE, faceHash
} from './room.js';

// Servidor da mesa compartilhada, no Cloudflare. Cada sala é um Durable Object: um pequeno programa
// com memória própria, que recebe as rolagens, entrega a cada pessoa só o que ela pode ver e se
// apaga sozinho depois de algumas horas sem uso. Quem vê o quê é decidido em room.js.
//
// Como o app conversa com ele:
// - POST /rooms, com { protocol, device, name, rules }: cria uma sala e devolve { code }. Quem cria
//   é o Guardião.
// - /rooms/<código>: a conexão ao vivo (WebSocket). A primeira mensagem do app é
//   { type: 'hello', protocol, device, name, app, join? }, e a resposta é a sala ({ type: 'room' }).
//   join: true quando a pessoa entrou de propósito, pela folha com o código (e não o app voltando
//   sozinho). Depois chegam 'members', 'roll', 'counters', 'clue' (o Guardião mostrou uma pista),
//   'recalled' (recolheu), 'point' (alguém apontou numa pista), 'move' (alguém moveu um marcador num
//   mapa), 'outdated' (o app ficou para trás), 'removed' (o Guardião tirou este lugar da mesa),
//   'error' e 'ended'; o app manda 'roll', 'point' ({ id, x, y }) e 'move' ({ id, seat, x, y }), o
//   jogador manda 'counters' (os dele) e o Guardião manda 'recall' ({ id }), 'remove' ({ seat }) e 'end'.
// - POST /rooms/<código>/show: o Guardião mostra uma pista. Vem como um formulário: data, com
//   { device, id, title, to, map }, e image, o JPEG (só precisa ir na primeira vez).
// - POST /rooms/<código>/image, com { device, id }: a imagem de uma pista, para quem pode vê-la.
// - POST /rooms/<código>/face: o jogador põe o retrato do investigador dele na mesa (um formulário: data,
//   com { device }, e image, o JPEG; sem image, o retrato sai).
// - POST /rooms/<código>/face-image, com { device, seat }: o retrato de um jogador.
// As imagens não passam pela conexão ao vivo: numa internet fraca, uma delas seguraria as rolagens
// atrás dela, e o app acharia que a conexão caiu.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    // pelo navegador, só o app (e, na mesa de teste, o computador de testes) usa a mesa
    if (origin && !allowed(origin, env.ORIGINS)) return new Response('Origem não permitida\n', { status: 403 });
    const cors = origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};

    if (url.pathname === '/rooms' && request.method === 'POST') return createRoom(request, env, cors);
    if (url.pathname === '/rooms' && request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' }
      });
    }
    const [, room, action] = url.pathname.match(/^\/rooms\/([^/]+?)(?:\/(show|image|face|face-image))?$/) || [], code = cleanCode(room);
    const ask = () => env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(request);
    if (code && action && request.method === 'POST') {
      const size = Number(request.headers.get('Content-Length'));
      const max = action === 'show' ? MAX_IMAGE + 4096 : action === 'face' ? MAX_FACE + 4096 : 1024;
      if (!(size > 0 && size <= max)) return Response.json({ error: 'too-big' }, { status: 413, headers: cors });
      const answer = await ask();
      return new Response(answer.body, { status: answer.status, headers: { ...Object.fromEntries(answer.headers), ...cors } });
    }
    if (code && !action && request.headers.get('Upgrade') === 'websocket') return ask();
    if (url.pathname === '/') return new Response(`Mesa de Arkham (${env.PLACE})\n`, { headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8' } });
    return new Response('Não encontrado\n', { status: 404, headers: cors });
  }
};

// A origem está na lista? Uma regra como 'http://localhost:*' vale para qualquer porta.
function allowed(origin, list = '') {
  return list.split(',').map(rule => rule.trim()).filter(Boolean).some(rule => rule.endsWith(':*')
    ? origin.startsWith(rule.slice(0, -1)) && /^\d+$/.test(origin.slice(rule.length - 1))
    : origin === rule);
}

async function createRoom(request, env, cors) {
  const reply = (body, status) => Response.json(body, { status, headers: cors });
  if (Number(request.headers.get('Content-Length')) > 2048) return reply({ error: 'invalid' }, 413);
  let body = null;
  try { body = JSON.parse(await request.text()); } catch (e) {}
  if (body?.protocol !== PROTOCOL) return reply({ error: 'version' }, 409);
  if (!validDevice(body.device)) return reply({ error: 'invalid' }, 400);
  const device = await digest(body.device), name = cleanName(body.name), rules = cleanRules(body.rules);
  // um código sorteado que já esteja em uso (muito raro) é trocado por outro
  for (let tries = 0; tries < 5; tries++) {
    const code = newCode();
    if (await env.ROOMS.get(env.ROOMS.idFromName(code)).create(code, device, name, rules)) return reply({ code }, 201);
  }
  return reply({ error: 'busy' }, 503);
}

// Uma rolagem como fica guardada (body: o que o app mandou, já conferido) e como viaja.
const fromRow = r => ({ ...JSON.parse(r.body), id: r.id, seq: r.seq, seat: r.seat, at: r.at, vis: r.vis });

// As pistas mostradas: sees, quem vê ('all' ou os lugares, em JSON); gone, recolhida (fica só o número
// dela, para o app de quem estava fora saber que ela saiu). maps: as que são mapas; marks: onde está o
// marcador de cada jogador em cada mapa; faces: os retratos dos jogadores (hash: o resumo dos bytes). As
// tabelas sem rowid gravam uma linha só a cada mudança (o plano gratuito conta as linhas gravadas).
const TABLES = [
  'CREATE TABLE IF NOT EXISTS clues (id TEXT PRIMARY KEY, at INTEGER NOT NULL, title TEXT NOT NULL, sees TEXT NOT NULL, image BLOB, gone INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS maps (id TEXT PRIMARY KEY) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS marks (clue TEXT NOT NULL, seat TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, PRIMARY KEY (clue, seat)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS faces (seat TEXT PRIMARY KEY, hash TEXT NOT NULL, image BLOB NOT NULL)'
];
const IMAGE_HEADERS = { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' };

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.idle = (Number(env.IDLE_SECONDS) || 6 * 3600) * 1000;
    // o "ping" do app é respondido sem acordar a sala: mantém a conexão viva sem gastar nada
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // uma sala criada antes das pistas, ou dos mapas, ainda não tem as tabelas deles
    if (this.exists()) for (const table of TABLES) this.sql.exec(table);
  }

  // A sala existe se foi criada e ainda não se apagou. Um código errado não deixa rastro: a sala
  // que não existe não guarda nada.
  exists() {
    return this.sql.exec("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'room'").toArray().length > 0;
  }

  // Cria a sala, com o Guardião no lugar dele. false se o código já estiver em uso.
  async create(code, device, name, rules) {
    if (this.exists()) return false;
    const now = Date.now();
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('CREATE TABLE room (code TEXT NOT NULL, created INTEGER NOT NULL, last INTEGER NOT NULL, rules TEXT NOT NULL)');
      this.sql.exec('CREATE TABLE seats (seat TEXT PRIMARY KEY, device TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL, ord INTEGER NOT NULL, counters TEXT)');
      this.sql.exec('CREATE TABLE rolls (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, seat TEXT NOT NULL, at INTEGER NOT NULL, vis TEXT NOT NULL, body TEXT NOT NULL)');
      for (const table of TABLES) this.sql.exec(table);
      this.sql.exec('INSERT INTO room VALUES (?, ?, ?, ?)', code, now, now, JSON.stringify(rules));
      this.sql.exec("INSERT INTO seats (seat, device, name, role, ord) VALUES (?, ?, ?, 'guardian', 0)", GUARDIAN, device, name);
    });
    await this.ctx.storage.setAlarm(now + this.idle);
    return true;
  }

  // A conexão ao vivo de um aparelho (numa sala que não existe, só avisa e desliga), ou um pedido das pistas.
  async fetch(request) {
    const action = new URL(request.url).pathname.split('/')[3];
    if (action) return this.clueRequest(action, request);
    const [client, server] = Object.values(new WebSocketPair());
    if (this.exists()) {
      this.ctx.acceptWebSocket(server);
    } else {
      server.accept();
      server.send(JSON.stringify({ type: 'error', error: 'room-not-found' }));
      server.close(4000, 'room-not-found');
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, data) {
    let msg = null;
    try { if (typeof data === 'string' && data.length <= 4096) msg = JSON.parse(data); } catch (e) {}
    if (!msg || typeof msg !== 'object') return this.send(ws, { type: 'error', error: 'invalid' });
    if (!this.exists()) return this.refuse(ws, 'room-not-found');
    const seat = ws.deserializeAttachment()?.seat;
    if (!seat) return msg.type === 'hello' ? this.hello(ws, msg) : this.refuse(ws, 'invalid');
    // um lugar que o Guardião tirou não manda mais nada, nem por uma conexão que ainda não fechou
    if (this.sql.exec('SELECT role FROM seats WHERE seat = ?', seat).toArray()[0]?.role !== (seat === GUARDIAN ? 'guardian' : 'player')) {
      return this.refuse(ws, 'removed');
    }
    if (msg.type === 'roll') return this.roll(ws, seat, msg);
    if (msg.type === 'counters') return this.counters(ws, seat, msg);
    if (msg.type === 'point') return this.point(ws, seat, msg);
    if (msg.type === 'move') return this.move(ws, seat, msg);
    if (['recall', 'remove', 'end'].includes(msg.type) && seat !== GUARDIAN) return this.send(ws, { type: 'error', error: 'guardian-only' });
    if (msg.type === 'recall') return this.recall(msg.id);
    if (msg.type === 'remove') return this.remove(ws, msg.seat);
    if (msg.type === 'end') return this.end('guardian');
    this.send(ws, { type: 'error', error: 'invalid' });
  }

  // Chegada (ou volta) de um aparelho. O mesmo aparelho volta sempre para o mesmo lugar; um
  // aparelho novo senta no próximo lugar de jogador livre. O aparelho de um lugar que o Guardião
  // tirou só entra de novo de propósito, pelo código (join): voltando sozinho, é recusado.
  async hello(ws, msg) {
    if (msg.protocol !== PROTOCOL) return this.refuse(ws, 'version');
    if (!validDevice(msg.device)) return this.refuse(ws, 'invalid');
    const device = await digest(msg.device), name = cleanName(msg.name);
    if (!this.exists()) return this.refuse(ws, 'room-not-found');   // apagada enquanto o resumo era feito
    let me = this.sql.exec('SELECT * FROM seats WHERE device = ?', device).toArray()[0];
    if (me?.role === REMOVED) {
      if (msg.join !== true) return this.refuse(ws, 'removed');
      if (!name) return this.refuse(ws, 'name');
      // sem vaga, o aparelho continua marcado como tirado (e não volta sozinho quando abrir uma)
      if (!nextSeat(this.seats())) return this.refuse(ws, 'room-full');
      // entrou de novo pelo código: o lugar antigo fica só no histórico, e ele senta num lugar novo
      this.sql.exec('UPDATE seats SET device = ? WHERE seat = ?', `${REMOVED}:${me.seat}`, me.seat);
      me = null;
    }
    if (!me) {
      if (!name) return this.refuse(ws, 'name');
      const seats = this.seats(), seat = nextSeat(seats);
      if (!seat) return this.refuse(ws, 'room-full');
      me = { seat, name, role: 'player', ord: seats.length };
      this.sql.exec('INSERT INTO seats (seat, device, name, role, ord) VALUES (?, ?, ?, ?, ?)', seat, device, name, me.role, me.ord);
    } else if (name && name !== me.name) {
      this.sql.exec('UPDATE seats SET name = ? WHERE seat = ?', name, me.seat);
    }
    ws.serializeAttachment({ seat: me.seat, app: cleanVersion(msg.app) });
    await this.touch();
    const { code } = this.sql.exec('SELECT code FROM room').one();
    this.send(ws, {
      type: 'room', protocol: PROTOCOL, code, you: me.seat, rules: this.rules(), members: this.members(me.seat), rolls: this.history(me.seat),
      clues: this.clues().filter(c => seesClue(c, me.seat)).map(c => clueFor(c, me.seat)),
      recalled: this.sql.exec('SELECT id FROM clues WHERE gone = 1').toArray().map(r => r.id)
    });
    this.announceMembers({ skip: ws });
    this.checkVersions();
  }

  // Quem está com o app mais velho que o mais novo da mesa recebe o aviso para atualizar.
  checkVersions() {
    const all = this.connections(), top = newest(all.map(c => c.app));
    for (const c of all) if (compareVersions(c.app, top) < 0) this.send(c.ws, { type: 'outdated', newest: top });
  }

  // Uma rolagem nova: guardada e entregue a cada conexão do jeito que aquele lugar pode ver. Quem
  // rolou recebe a dela inteira de volta, como confirmação.
  async roll(ws, seat, msg) {
    const { roll, error } = readRoll(msg, seat === GUARDIAN);
    if (error) return this.send(ws, { type: 'error', error, id: typeof msg.id === 'string' ? msg.id.slice(0, 40) : null });
    const old = this.sql.exec('SELECT * FROM rolls WHERE id = ?', roll.id).toArray()[0];
    if (old) return this.send(ws, { type: 'roll', roll: seenBy(fromRow(old), seat) });   // a mesma rolagem, mandada de novo depois de uma queda
    const { id, vis, ...body } = roll, at = Date.now();
    const { seq } = this.sql.exec('INSERT INTO rolls (id, seat, at, vis, body) VALUES (?, ?, ?, ?, ?) RETURNING seq',
      id, seat, at, vis, JSON.stringify(body)).one();
    await this.touch(at);
    const saved = { ...body, id, seq, seat, at, vis };
    for (const c of this.connections()) this.send(c.ws, { type: 'roll', roll: seenBy(saved, c.seat) });
  }

  // Os contadores de um jogador (PV, Sanidade…). Cada um só muda os seus: a mensagem não diz de quem
  // são, vale o lugar da conexão. O Guardião não tem contadores. Eles vão só para quem pode ver, e o
  // app manda os dele a cada volta à mesa: se nada mudou, ninguém é avisado.
  async counters(ws, seat, msg) {
    if (seat === GUARDIAN) return this.send(ws, { type: 'error', error: 'players-only' });
    const counters = readCounters(msg.counters);
    if (!counters) return this.send(ws, { type: 'error', error: 'invalid' });
    const body = Object.keys(counters).length ? JSON.stringify(counters) : null;
    if (this.sql.exec('SELECT counters FROM seats WHERE seat = ?', seat).one().counters === body) return;
    this.sql.exec('UPDATE seats SET counters = ? WHERE seat = ?', body, seat);
    await this.touch();
    const rules = this.rules();
    for (const c of this.connections()) {
      if (c.ws !== ws && seesCounters(c.seat, seat, rules)) this.send(c.ws, { type: 'counters', seat, counters });
    }
  }

  // As pistas à vista nesta mesa, da mais antiga para a mais nova (sem as imagens; os mapas, com os marcadores).
  clues() {
    const maps = new Set(this.sql.exec('SELECT id FROM maps').toArray().map(r => r.id));
    return this.sql.exec('SELECT id, at, title, sees FROM clues WHERE gone = 0 ORDER BY at').toArray()
      .map(r => this.mapped({ id: r.id, at: r.at, title: r.title, to: JSON.parse(r.sees) }, maps.has(r.id)));
  }

  // Uma pista à vista (sem a imagem e sem os marcadores), ou null.
  clue(id) {
    const r = typeof id === 'string' ? this.sql.exec('SELECT id, at, title, sees FROM clues WHERE id = ? AND gone = 0', id).toArray()[0] : null;
    return r ? { id: r.id, at: r.at, title: r.title, to: JSON.parse(r.sees) } : null;
  }

  isMap(id) {
    return this.sql.exec('SELECT 1 FROM maps WHERE id = ?', id).toArray().length > 0;
  }

  // Num mapa, a pista ganha map e marks: { j1: [x, y] }, onde está o marcador de cada jogador.
  mapped(clue, map = this.isMap(clue.id)) {
    if (!map) return clue;
    const marks = {};
    for (const r of this.sql.exec('SELECT seat, x, y FROM marks WHERE clue = ?', clue.id).toArray()) marks[r.seat] = [r.x, r.y];
    return { ...clue, map: true, marks };
  }

  // Os pedidos das pistas e dos retratos, que vêm por fora da conexão ao vivo: cada um traz a chave do aparelho,
  // como o "hello", e vale o lugar dela nesta mesa. A resposta é a imagem, ou { error }.
  async clueRequest(action, request) {
    const refuse = (error, status) => Response.json({ error }, { status });
    let msg = null, image = null;
    try {
      if (action === 'show' || action === 'face') {
        const form = await request.formData(), file = form.get('image');
        msg = JSON.parse(form.get('data'));
        if (file) image = await file.arrayBuffer();
      } else {
        msg = JSON.parse(await request.text());
      }
    } catch (e) {}
    if (!validDevice(msg?.device)) return refuse('invalid', 400);
    // os resumos antes de olhar a mesa: depois dela, nada espera, e nada muda no meio do caminho
    const device = await digest(msg.device), face = action === 'face' && image ? await faceHash(image) : null;
    if (!this.exists()) return refuse('room-not-found', 404);
    const me = this.sql.exec('SELECT seat, role FROM seats WHERE device = ?', device).toArray()[0];
    if (!me || me.role === REMOVED) return refuse('removed', 403);

    // a imagem, para quem pode vê-la; para os outros, é como se ela não existisse
    if (action === 'image') {
      const clue = this.clue(msg.id);
      if (!clue || !seesClue(clue, me.seat)) return refuse('not-found', 404);
      const { image: bytes } = this.sql.exec('SELECT image FROM clues WHERE id = ?', clue.id).one();
      return new Response(bytes, { headers: IMAGE_HEADERS });
    }

    // o retrato de um jogador: qualquer um na mesa pode ver, como o nome
    if (action === 'face-image') {
      const row = typeof msg.seat === 'string'
        ? this.sql.exec("SELECT f.image FROM faces f JOIN seats s ON s.seat = f.seat WHERE f.seat = ? AND s.role = 'player'", msg.seat).toArray()[0] : null;
      return row ? new Response(row.image, { headers: IMAGE_HEADERS }) : refuse('not-found', 404);
    }

    // o jogador põe (ou tira) o retrato dele: a lista de quem está na mesa vai a todos, com o resumo novo
    if (action === 'face') {
      if (me.seat === GUARDIAN) return refuse('players-only', 403);
      if (image && (image.byteLength > MAX_FACE || !isJpeg(new Uint8Array(image)))) return refuse('invalid', 400);
      if (face) {
        this.sql.exec('INSERT INTO faces (seat, hash, image) VALUES (?, ?, ?) ON CONFLICT (seat) DO UPDATE SET hash = excluded.hash, image = excluded.image',
          me.seat, face, image);
      } else {
        this.sql.exec('DELETE FROM faces WHERE seat = ?', me.seat);
      }
      await this.touch();
      this.announceMembers();
      return Response.json({ face });
    }

    // mostrar: só o Guardião. Mostrar de novo acrescenta gente, e a imagem não precisa vir outra vez
    if (me.seat !== GUARDIAN) return refuse('guardian-only', 403);
    const ask = readShow(msg, this.seats());
    if (!ask || (image && (image.byteLength > MAX_IMAGE || !isJpeg(new Uint8Array(image))))) return refuse('invalid', 400);
    const shown = this.clues(), old = shown.find(c => c.id === ask.id);
    if (!old && !image) return refuse('no-image', 409);
    if (!old && shown.length >= MAX_CLUES) return refuse('clues-full', 409);
    const base = { id: ask.id, at: Date.now(), title: ask.title, to: old ? widen(old.to, ask.to) : ask.to };
    this.sql.exec(`INSERT INTO clues (id, at, title, sees, image, gone) VALUES (?, ?, ?, ?, ?, 0)
      ON CONFLICT (id) DO UPDATE SET at = excluded.at, title = excluded.title, sees = excluded.sees, image = coalesce(excluded.image, image), gone = 0`,
      base.id, base.at, base.title, JSON.stringify(base.to), image);
    // um mapa continua com os marcadores onde estavam; deixando de ser mapa, eles só não aparecem
    if (ask.map) this.sql.exec('INSERT OR IGNORE INTO maps (id) VALUES (?)', ask.id);
    else this.sql.exec('DELETE FROM maps WHERE id = ?', ask.id);
    const clue = this.mapped(base, ask.map);
    await this.touch(clue.at);
    // shown: a quem ele mostrou agora; o app abre a imagem para esses, e avisa os outros
    for (const c of this.connections()) this.send(c.ws, { type: 'clue', clue: clueFor(clue, c.seat), shown: ask.to });
    return Response.json({ clue });
  }

  // Alguém apontou numa pista: o ponto vai a quem também pode vê-la (o app de cada um mostra o círculo se ela
  // estiver aberta na tela). Quem não pode ver não recebe nada, nem o sinal; apontar numa pista que este lugar
  // não vê dá a mesma resposta que numa que não existe. Nada fica guardado, e não conta como uso da mesa.
  point(ws, seat, msg) {
    const p = readPoint(msg);
    if (!p) return this.send(ws, { type: 'error', error: 'invalid' });
    const clue = this.clue(p.id);
    if (!clue || !seesClue(clue, seat)) return this.send(ws, { type: 'error', error: 'not-found' });
    for (const c of this.connections()) {
      if (c.ws !== ws && seesClue(clue, c.seat)) this.send(c.ws, { type: 'point', id: p.id, seat, x: p.x, y: p.y });
    }
  }

  // Alguém moveu um marcador num mapa (o jogador, o dele; o Guardião, qualquer um): o lugar fica guardado, e vai
  // a quem também vê o mapa. Só a posição final de cada arraste chega aqui. Não conta como uso da mesa: mover é
  // como apontar, e cada uso grava duas linhas a mais.
  move(ws, seat, msg) {
    const m = readMove(msg);
    if (!m) return this.send(ws, { type: 'error', error: 'invalid' });
    const clue = this.clue(m.id);
    if (!clue || !seesClue(clue, seat) || !this.isMap(clue.id)) return this.send(ws, { type: 'error', error: 'not-found' });
    if (!mayMove(seat, m.seat)) return this.send(ws, { type: 'error', error: 'not-yours' });
    // o marcador é de um jogador que está na mesa e vê o mapa
    const player = this.sql.exec("SELECT 1 FROM seats WHERE seat = ? AND role = 'player'", m.seat).toArray().length > 0;
    if (!player || !seesClue(clue, m.seat)) return this.send(ws, { type: 'error', error: 'invalid' });
    if (m.x === null) this.sql.exec('DELETE FROM marks WHERE clue = ? AND seat = ?', m.id, m.seat);
    else this.sql.exec('INSERT INTO marks (clue, seat, x, y) VALUES (?, ?, ?, ?) ON CONFLICT (clue, seat) DO UPDATE SET x = excluded.x, y = excluded.y', m.id, m.seat, m.x, m.y);
    for (const c of this.connections()) {
      if (c.ws !== ws && seesClue(clue, c.seat)) this.send(c.ws, { type: 'move', id: m.id, seat: m.seat, x: m.x, y: m.y, by: seat });
    }
  }

  // O Guardião recolhe uma pista: a imagem e o nome se apagam da mesa, e o app de cada um a tira da lista
  // (na hora, ou quando ele voltar). Fica só o número dela.
  async recall(id) {
    if (!this.clue(id)) return;
    this.sql.exec("UPDATE clues SET title = '', sees = '[]', image = NULL, gone = 1 WHERE id = ?", id);
    this.sql.exec('DELETE FROM maps WHERE id = ?', id);
    this.sql.exec('DELETE FROM marks WHERE clue = ?', id);
    await this.touch();
    for (const c of this.connections()) this.send(c.ws, { type: 'recalled', id });
  }

  // O Guardião tira um jogador da mesa (um lugar ocupado por engano, ou de quem trocou de aparelho).
  // Só o Guardião pode (quem chama já foi conferido). O lugar fica na lista só com o nome, para o
  // histórico; os valores dele saem. As conexões daquele lugar são avisadas e desligadas, e a
  // pessoa só volta entrando de novo pelo código, num lugar novo, se houver vaga.
  async remove(ws, target) {
    const row = isPlayerSeat(target) && this.sql.exec("SELECT seat FROM seats WHERE seat = ? AND role = 'player'", target).toArray()[0];
    if (!row) return this.send(ws, { type: 'error', error: 'invalid' });
    this.sql.exec('UPDATE seats SET role = ?, counters = NULL WHERE seat = ?', REMOVED, target);
    this.sql.exec('DELETE FROM marks WHERE seat = ?', target);   // os marcadores e o retrato dele saem dos mapas
    this.sql.exec('DELETE FROM faces WHERE seat = ?', target);
    await this.touch();
    const gone = this.connections().filter(c => c.seat === target).map(c => c.ws);
    for (const socket of gone) {
      this.send(socket, { type: 'removed' });
      try { socket.close(4000, 'removed'); } catch (e) {}
    }
    this.announceMembers({ gone });
  }

  // O Guardião encerrou a sessão, ou a sala ficou tempo demais sem uso: avisa quem está nela,
  // desliga todas as conexões e apaga tudo o que a sala guardava.
  async end(reason) {
    for (const ws of this.ctx.getWebSockets()) {
      this.send(ws, { type: 'ended', reason });
      try { ws.close(4000, reason); } catch (e) {}
    }
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  // O despertador da sala: passadas as horas sem uso, ela se apaga.
  async alarm() {
    if (!this.exists()) return;
    const { last } = this.sql.exec('SELECT last FROM room').one();
    if (Date.now() - last >= this.idle) await this.end('idle');
    else await this.ctx.storage.setAlarm(last + this.idle);
  }

  // Mais um uso (alguém chegou, rolou, mudou um contador, mostrou uma pista ou pôs um retrato): a contagem das horas
  // sem uso começa de novo.
  async touch(now = Date.now()) {
    this.sql.exec('UPDATE room SET last = ?', now);
    await this.ctx.storage.setAlarm(now + this.idle);
  }

  async webSocketClose(ws) {
    try { ws.close(1000); } catch (e) {}
    this.left(ws);
  }

  async webSocketError(ws) {
    this.left(ws);
  }

  // Uma conexão caiu: os outros ficam sabendo se aquele lugar ficou sem ninguém.
  left(ws) {
    if (ws.deserializeAttachment()?.seat && this.exists()) this.announceMembers({ gone: ws });
  }

  seats() {
    return this.sql.exec('SELECT * FROM seats ORDER BY ord').toArray();
  }

  rules() {
    return cleanRules(JSON.parse(this.sql.exec('SELECT * FROM room').one().rules || '{}'));
  }

  // As últimas rolagens, do jeito que esse lugar pode ver.
  history(seat) {
    return this.sql.exec('SELECT * FROM (SELECT * FROM rolls ORDER BY seq DESC LIMIT ?) ORDER BY seq', HISTORY)
      .toArray().map(r => seenBy(fromRow(r), seat));
  }

  // As conexões abertas que já disseram de que lugar são (menos `gone`: a que está caindo, ou a lista
  // das que estão sendo desligadas), com a versão do app de cada uma.
  connections(gone) {
    const skip = new Set([gone].flat());
    return this.ctx.getWebSockets().flatMap(ws => {
      const me = !skip.has(ws) && ws.readyState === 1 && ws.deserializeAttachment();
      return me?.seat ? [{ ws, seat: me.seat, app: me.app || '0.0' }] : [];
    });
  }

  // O que a lista de quem está na mesa precisa saber, lido uma vez só, para todos.
  roster(gone) {
    return {
      seats: this.seats(), rules: this.rules(), online: new Set(this.connections(gone).map(c => c.seat)),
      faces: new Map(this.sql.exec('SELECT seat, hash FROM faces').toArray().map(r => [r.seat, r.hash]))
    };
  }

  // Quem está na mesa, do jeito que esse lugar pode ver.
  members(viewer, gone, { seats, rules, online, faces } = this.roster(gone)) {
    return seats.map(s => publicSeat(s, online.has(s.seat), seesCounters(viewer, s.seat, rules), faces.get(s.seat)));
  }

  // Manda a lista de quem está na mesa para todos (menos `skip`, que já recebeu a sala inteira).
  announceMembers({ skip, gone } = {}) {
    const roster = this.roster(gone);
    for (const c of this.connections(gone)) if (c.ws !== skip) this.send(c.ws, { type: 'members', members: this.members(c.seat, gone, roster) });
  }

  send(ws, msg) {
    try { ws.send(JSON.stringify(msg)); } catch (e) {}
  }

  // Recusa a conexão: diz o motivo e desliga.
  refuse(ws, error) {
    this.send(ws, { type: 'error', error });
    try { ws.close(4000, error); } catch (e) {}
  }
}
