// Regras da sala da mesa compartilhada, sem nada do Cloudflare: o código da sala, quem senta onde,
// o que uma rolagem pode trazer e o que cada pessoa recebe dela. O worker.js guarda e entrega; as
// decisões ficam aqui, para serem testadas sem servidor (test/room.test.js).

export const PROTOCOL = 1;        // muda quando o app e o servidor deixam de se entender
export const MAX_PLAYERS = 6;     // jogadores, fora o Guardião
export const GUARDIAN = 'g';      // o lugar do Guardião; os jogadores sentam em j1, j2… na ordem de entrada
export const HISTORY = 100;       // rolagens mandadas a quem entra ou volta
export const MAX_DICE = 8;        // como no app (src/core/formula.js)
export const MAX_FIXED = 99;
export const VISIBILITY = ['open', 'private', 'secret'];

// Versão do app ('1.2', a de src/version.js). Aparelhos com versões diferentes se entendem enquanto
// o PROTOCOL for o mesmo, mas quem está com uma versão mais velha que a de alguém na mesa recebe o
// aviso para atualizar: publicar com gente jogando deixa aparelhos com a versão anterior até o app
// ser aberto de novo. Sem versão, ou fora do formato, conta como a mais velha de todas.
export const cleanVersion = input => (typeof input === 'string' && /^\d{1,3}\.\d{1,3}$/.test(input) ? input : '0.0');
export function compareVersions(a, b) {
  const [a1, a2] = a.split('.').map(Number), [b1, b2] = b.split('.').map(Number);
  return a1 - b1 || a2 - b2;   // número, e não letra: 1.10 vem depois de 1.9
}
export const newest = versions => versions.reduce((top, v) => (compareVersions(v, top) > 0 ? v : top), '0.0');

// Código da sala: 6 letras e números, sem os que se confundem (0 e O, 1, I e L).
export const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;

export function newCode(randomBytes = n => crypto.getRandomValues(new Uint8Array(n))) {
  const fair = 256 - (256 % CODE_CHARS.length);   // bytes acima disso são descartados: toda letra tem a mesma chance
  let code = '';
  while (code.length < CODE_LENGTH) {
    for (const b of randomBytes(CODE_LENGTH)) {
      if (b < fair && code.length < CODE_LENGTH) code += CODE_CHARS[b % CODE_CHARS.length];
    }
  }
  return code;
}

// O código como a pessoa digitou (minúsculas, espaços e traços valem); null se não for um código.
export function cleanCode(input) {
  const code = String(input ?? '').toUpperCase().replace(/[\s-]/g, '');
  return code.length === CODE_LENGTH && [...code].every(c => CODE_CHARS.includes(c)) ? code : null;
}

// Chave do aparelho: sorteada pelo app e guardada só nele. O servidor guarda só um resumo dela
// (SHA-256): com o resumo dá para reconhecer o aparelho, mas não para se passar por ele.
export const validDevice = key => typeof key === 'string' && /^[A-Za-z0-9_-]{22,64}$/.test(key);

export async function digest(key) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

// Texto que veio de um aparelho: sem caracteres de controle nem invisíveis, sem espaços sobrando e
// com no máximo `max` letras (um emoji conta como uma). Quebras de linha, só onde `lines` deixa.
const INVISIBLE = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿]/g;
function cleanText(input, max, { lines = false } = {}) {
  if (typeof input !== 'string') return '';
  const s = input.replace(INVISIBLE, '');
  const tidy = lines
    ? s.split('\n').map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n')
    : s.replace(/\s+/g, ' ').trim();
  return Array.from(tidy).slice(0, max).join('').trim();
}

export const MAX_NAME = 30;
export const cleanName = input => cleanText(input, MAX_NAME);

// O menor e o maior total possíveis de um conjunto: 'd100', ou uma fórmula escrita como no app,
// sem espaços ('2d6+6', '1d3+1d4', '1d6−2'). Cada dado dN vale de 1 a N (o d3 também: o d6 dele é
// convertido antes de somar). null se não for um conjunto que o app rola.
const FORMULA = /^(\d{1,2}d\d{1,3}(?:\+\d{1,2}d\d{1,3})*)([+-]\d{1,2})?$/;
export function bounds(set) {
  const s = String(set ?? '').replace(/−/g, '-').toLowerCase();
  if (s === 'd100') return { min: 1, max: 100 };
  const m = FORMULA.exec(s);
  if (!m) return null;
  let dice = 0, min = 0, max = 0;
  for (const [, n, faces] of m[1].matchAll(/(\d+)d(\d+)/g)) {
    if (Number(n) < 1 || Number(faces) < 2) return null;
    dice += Number(n);
    min += Number(n);
    max += Number(n) * Number(faces);
  }
  const fixed = Number(m[2] ?? 0);
  return dice <= MAX_DICE ? { min: min + fixed, max: max + fixed } : null;
}

// O número de uma rolagem ou de uma pista, sorteado pelo app; null fora do formato.
const idOf = input => (typeof input === 'string' && /^[A-Za-z0-9_-]{8,40}$/.test(input) ? input : null);

// Uma rolagem que chegou de um aparelho, conferida e só com o que o app manda. Devolve { roll } ou
// { error }: 'invalid' (faltando algo ou fora do formato), 'impossible' (um total que a fórmula não
// dá) ou 'guardian-only' (secreta de jogador: os dados rolam no aparelho de quem rola, então só o
// Guardião consegue rolar sem que mais ninguém veja).
export function readRoll(msg, isGuardian) {
  const id = idOf(msg?.id);
  const range = bounds(msg?.set);
  const text = typeof msg?.text === 'string' && /^[−-]?\d{1,3}$/.test(msg.text) ? msg.text : null;
  let vis = VISIBILITY.includes(msg?.vis) ? msg.vis : null;
  if (!id || !range || !text || !vis || !Number.isInteger(msg.total)) return { error: 'invalid' };
  if (Number(text.replace('−', '-')) !== msg.total) return { error: 'invalid' };
  if (msg.total < range.min || msg.total > range.max) return { error: 'impossible' };
  if (vis === 'secret' && !isGuardian) return { error: 'guardian-only' };
  if (vis === 'private' && isGuardian) vis = 'secret';   // para o Guardião, privada e secreta dão no mesmo: só ele vê
  if (msg.pieces !== undefined && (!Array.isArray(msg.pieces) || msg.pieces.length > 12)) return { error: 'invalid' };

  const set = String(msg.set).replace(/−/g, '-').toLowerCase();
  const roll = {
    id, vis, set, total: msg.total, text,
    name: cleanText(msg.name, 40) || set,
    label: cleanText(msg.label, 40),
    detail: cleanText(msg.detail, 80, { lines: true }),
    note: cleanText(msg.note, 160, { lines: true })
  };
  if (msg.pieces) roll.pieces = msg.pieces.map(p => ({ text: cleanText(p?.text, 8), dropped: p?.dropped === true }));
  for (const key of ['label', 'detail', 'note']) if (!roll[key]) delete roll[key];   // campo vazio não viaja
  return { roll };
}

// O que um lugar da mesa recebe de uma rolagem: ela inteira, ou só o sinal de suspense (quem rolou
// e quando, sem número, dados nem rótulo). A aberta vai inteira para todos; a privada, para quem
// rolou e para o Guardião; a secreta, só para o Guardião.
export function seenBy(roll, seat) {
  const sees = roll.vis === 'open' || seat === GUARDIAN || (roll.vis === 'private' && seat === roll.seat);
  return sees ? roll : { id: roll.id, seq: roll.seq, seat: roll.seat, at: roll.at, vis: roll.vis };
}

// Os contadores de um jogador, como o app manda: { hp: { max: 11, cur: 9 }, san: { max: 60, cur: 55 } }.
// Quais são (PV, Sanidade…) é o tema do app que diz; aqui vale só o formato: o máximo e o valor atual
// de cada um, inteiros, com o atual entre 0 e o máximo. null se vier qualquer outra coisa.
export const MAX_COUNTERS = 8;
export const MAX_COUNTER = 999;
export function readCounters(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const entries = Object.entries(input);
  if (entries.length > MAX_COUNTERS) return null;
  const counters = {};
  for (const [id, c] of entries) {
    const good = /^[a-z0-9]{1,12}$/.test(id) && Number.isInteger(c?.max) && Number.isInteger(c?.cur)
      && c.max >= 1 && c.max <= MAX_COUNTER && c.cur >= 0 && c.cur <= c.max;
    if (!good) return null;
    counters[id] = { max: c.max, cur: c.cur };
  }
  return counters;
}

// As regras da mesa, escolhidas pelo Guardião ao criar. counters: quem vê os contadores dos
// jogadores, 'guardian' (o Guardião e o próprio jogador; é o padrão, que não revela nada) ou 'all'.
export const cleanRules = input => ({ counters: input?.counters === 'all' ? 'all' : 'guardian' });

// Quem vê os contadores de um lugar: o próprio, o Guardião e, se a regra da mesa deixar, os outros.
export const seesCounters = (viewer, owner, rules) => viewer === owner || viewer === GUARDIAN || rules.counters === 'all';

// As pistas: imagens que o Guardião mostra a todos ou a alguns jogadores (uma carta, um mapa, uma foto).
export const MAX_CLUES = 40;        // de cada vez, numa mesa (as recolhidas não contam)
export const MAX_IMAGE = 1500000;   // bytes: o app reduz cada imagem antes de mandar
export const MAX_TITLE = 40;

// O pedido do Guardião para mostrar uma pista, conferido: o número dela, o nome, que os jogadores leem, quem vê
// ('all', ou os lugares escolhidos, que precisam ser de jogadores desta mesa) e se ela é um mapa (com os
// marcadores dos jogadores; vale o que veio no último pedido). null se não servir.
export function readShow(msg, seats) {
  const id = idOf(msg?.id);
  const title = cleanText(msg?.title, MAX_TITLE);
  const chosen = Array.isArray(msg?.to) ? msg.to : [];
  const to = msg?.to === 'all' ? 'all' : seats.filter(s => s.role === 'player' && chosen.includes(s.seat)).map(s => s.seat);
  return id && title && to.length ? { id, title, to, map: msg.map === true } : null;
}

// As imagens chegam sempre em JPEG: o app converte. Outra coisa não passa (a mesa não guarda arquivos).
export const isJpeg = bytes => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

// Quem já via continua vendo: mostrar de novo só acrescenta gente.
export const widen = (to, more) => (to === 'all' || more === 'all' ? 'all' : [...new Set([...to, ...more])]);

export const seesClue = (clue, seat) => seat === GUARDIAN || clue.to === 'all' || clue.to.includes(seat);

// O que um lugar da mesa recebe de uma pista: ela (o nome; num mapa, onde está cada marcador; a imagem, só quem
// vê pode pedir), ou só o sinal de que o Guardião mostrou algo a alguém, sem dizer o quê.
export function clueFor(clue, seat) {
  if (!seesClue(clue, seat)) return { id: clue.id, at: clue.at, to: clue.to };
  const seen = { id: clue.id, at: clue.at, title: clue.title, to: clue.to };
  return clue.map ? { ...seen, map: true, marks: clue.marks || {} } : seen;
}

// Apontar: um toque numa pista acende um círculo naquele ponto, na tela de quem também a está vendo. x e y vão de
// 0 a 1 (da esquerda para a direita e de cima para baixo, na imagem inteira): valem em qualquer tela, com qualquer
// ampliação. null se não servir.
export function readPoint(msg) {
  const id = idOf(msg?.id);
  const part = v => (typeof v === 'number' && v >= 0 && v <= 1 ? Math.round(v * 1e4) / 1e4 : null);
  const x = part(msg?.x), y = part(msg?.y);
  return id && x !== null && y !== null ? { id, x, y } : null;
}

// O lugar que o Guardião tirou da mesa continua na lista, com o papel REMOVED: sem aparelho, sem
// valores e sem conexão, só com o nome, para o histórico continuar dizendo quem rolou.
export const REMOVED = 'removed';
export const isPlayerSeat = seat => typeof seat === 'string' && /^j\d{1,3}$/.test(seat);

// Os mapas: uma pista mostrada como mapa ganha os marcadores dos jogadores que a veem. Mover um marcador é como
// apontar (x e y de 0 a 1, na imagem inteira), mas o lugar fica guardado: quem chega ou volta vê cada marcador
// onde ele parou. x e y null: o marcador sai do mapa. seat: de quem é o marcador. null se não servir.
export function readMove(msg) {
  const id = idOf(msg?.id), seat = isPlayerSeat(msg?.seat) ? msg.seat : null;
  if (!id || !seat) return null;
  if (msg.x === null && msg.y === null) return { id, seat, x: null, y: null };
  const p = readPoint(msg);
  return p && { id, seat, x: p.x, y: p.y };
}

// Cada jogador move o seu marcador; o Guardião move todos.
export const mayMove = (by, seat) => by === GUARDIAN || by === seat;

// Os retratos: cada jogador pode pôr na mesa o retrato do investigador dele, que aparece no marcador dele nos
// mapas. Um JPEG pequeno (o app faz um quadrado de 256 pontos), guardado com um resumo dos bytes: a lista de quem
// está na mesa leva só o resumo, e cada aparelho baixa um retrato de novo só quando ele muda.
export const MAX_FACE = 65536;
export async function faceHash(bytes) {
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(sum.slice(0, 6), b => b.toString(16).padStart(2, '0')).join('');
}

// O lugar de quem chega pela primeira vez: o próximo de jogador, ou null com a mesa cheia (os lugares
// tirados pelo Guardião não contam). O número nunca se repete numa mesa: quem chega depois de alguém
// ter sido tirado não herda o lugar dele, nem as rolagens privadas que só aquele lugar podia ver.
export function nextSeat(seats) {
  const players = seats.filter(s => s.role === 'player').length;
  if (players >= MAX_PLAYERS) return null;
  const used = seats.filter(s => isPlayerSeat(s.seat)).map(s => Number(s.seat.slice(1)));
  return `j${Math.max(0, ...used) + 1}`;
}

// Quem está na mesa, como cada lugar recebe: o lugar, o nome, o papel, a ordem de entrada, se está
// conectado, o resumo do retrato (face, de quem pôs um) e, só para quem pode ver (showCounters), os
// contadores. Para os outros, o campo nem existe. A chave do aparelho (nem o resumo dela) nunca sai do
// servidor.
export function publicSeat(s, online, showCounters = false, face = null) {
  const seat = { seat: s.seat, name: s.name, role: s.role, order: s.ord, online };
  if (showCounters && s.counters) seat.counters = JSON.parse(s.counters);
  if (face && s.role === 'player') seat.face = face;
  return seat;
}
