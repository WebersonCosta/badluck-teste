import { newDevice, newRollId, cleanCode, showCode, createRoom, connect, putFace, faceHash } from './core/room-link.js';
import { createRoomLog } from './room-log.js';
import { createRoomLabel } from './room-label.js';
import { createRoomCounters } from './room-counters.js';
import { createRoomAlerts } from './room-alerts.js';
import { createRoomClues } from './room-clues.js';
import { sweepTabs } from './core/clue-store.js';
import { createCharacterSheet } from './character-sheet.js';
import { APP_NAME, VERSION } from './version.js';
import { closeOnBackdrop } from './lib/util.js';
import { cleanFace, bytesOf } from './lib/picture.js';

// O painel da mesa compartilhada. O botão "Mesa", no alto da tela, abre a folha de entrar numa mesa
// com o código (os jogadores) ou de criar uma (o Guardião). Dentro de uma mesa, ele abre o painel
// dela: o código e o convite, quem está na mesa e as rolagens de todos (room-log.js). No celular o
// painel é uma gaveta; no PC ele fica à vista, ao lado da mesa de dados. Perto da bandeja ficam
// quem vê a próxima rolagem, o rótulo dela (room-label.js), no celular, o atalho para as rolagens
// e, para os jogadores, os valores do personagem (room-counters.js). O Guardião recebe os alertas
// dos valores dos jogadores (room-alerts.js) e pode tirar um jogador da mesa. As pistas (room-clues.js):
// o Guardião mostra imagens, e cada jogador guarda as que recebeu.
// O nome do personagem, a chave do aparelho e a mesa atual ficam guardados no aparelho: ao abrir o
// app, ele volta sozinho para a mesa em que estava. A ficha do personagem (character-sheet.js), que o
// botão "Ficha" abre dentro e fora de uma mesa, fica guardada no mesmo lugar, ao lado dos valores.

// Os dois servidores, como os dois endereços do app (veja server/wrangler.toml).
const SERVERS = {
  oficial: 'https://mesa-arkham.mesa-arkham.workers.dev',
  teste: 'https://mesa-arkham-teste.mesa-arkham.workers.dev'
};
const MAX_NAME = 30;
const WIDE = '(min-width: 960px)';   // a partir dessa largura (PC, tablet deitado), o painel fica ao lado
const MAX_PENDING = 20;              // rolagens guardadas esperando a conexão
const MAX_LABEL = 40;                // o rótulo de uma rolagem, como no servidor (server/room.js)
const DROP_NOTICE = 3000;            // sem conexão por mais que isso, aparece o aviso perto da bandeja
const CONFIRM_WAIT = 4000;           // a mesa não confirmou a rolagem nesse tempo: a conexão é conferida
const COUNTERS_WAIT = 300;           // tocando várias vezes no − ou no +, os valores vão para a mesa no máximo nesse ritmo

// critical e nameOf: para o histórico (veja room-log.js); relayout: refaz a área onde os dados rolam,
// quando a bandeja ganha a linha do rótulo ou o painel passa a ocupar o lado da tela. counters: os
// contadores do tema ({ id, short, name }); alerts: o que eles avisam ao Guardião (do tema); sheet: a
// ficha do personagem (do tema; sem ela, não há o botão "Ficha"); onTest: o teste escolhido nela
// (character-sheet.js); levelIn: o nível de sucesso escrito na nota de uma rolagem (do tema); busy(): a pessoa
// está ocupada (um lance, a ficha aberta…), e uma pista que chega não abre sozinha.
export function createRoomPanel({
  place, texts, unlock, notify, critical, levelIn, nameOf, relayout, counters: counterList = [], alerts: alertRules = null,
  sheet: sheetRules = null, onTest, busy = () => false
}) {
  const $ = id => document.getElementById(id);
  const button = $('btnTable'), joinSheet = $('tableSheet'), panel = $('roomPanel'), row = $('roomRow');
  const nameInput = $('tableName'), codeInput = $('tableCodeInput'), errorBox = $('tableError');
  const btnJoin = $('btnJoin'), btnCreate = $('btnCreate'), btnInvite = $('btnInvite'), btnLeave = $('btnLeave');
  const btnLog = $('btnLog'), btnVis = $('btnVis');
  const server = SERVERS[place] || SERVERS.teste;
  const wide = matchMedia(WIDE);
  const MESSAGES = {
    offline: 'Sem conexão com a mesa. Confira a internet e tente de novo.',
    'room-not-found': `Não existe mesa com esse código. Confira com o ${texts.guardian}.`,
    'room-full': 'Essa mesa já está cheia: são 6 jogadores no máximo.',
    version: 'Esta mesa usa outra versão do app. Feche e abra o app para atualizar.',
    name: `Escreva o nome do ${texts.character}.`,
    code: 'O código tem 6 letras e números, como K7Q X3M.',
    busy: 'A mesa está ocupada. Tente de novo em instantes.',
    removed: `O ${texts.guardian} tirou você desta mesa. Para voltar, entre de novo com o código, se houver vaga.`,
    invalid: 'Algo deu errado. Tente de novo.'
  };

  // Num endereço de teste, "?aba" no endereço faz da aba um aparelho à parte, para simular vários
  // jogadores no mesmo computador: o que é da mesa fica guardado só naquela aba.
  const perTab = place !== 'oficial' && new URLSearchParams(location.search).has('aba');
  const store = perTab ? sessionStorage : localStorage;
  const KEY = place === 'teste' ? 'arkham-mesa-teste' : 'arkham-mesa';
  // device: a chave do aparelho; name: o nome do personagem; room: { code, guardian } da mesa atual;
  // labels: os últimos rótulos usados; pending: as rolagens que a mesa ainda não confirmou;
  // characters: os valores de cada personagem deste aparelho (room-counters.js); alerts: os
  // alertas do Guardião na mesa atual (room-alerts.js)
  const saved = { device: '', name: '', room: null, labels: [], pending: [], characters: {} };
  try { Object.assign(saved, JSON.parse(store.getItem(KEY) || '{}')); } catch (e) {}
  if (!saved.device) saved.device = newDevice();
  if (saved.room && !cleanCode(saved.room.code)) saved.room = null;
  if (!saved.room || !Array.isArray(saved.pending)) saved.pending = [];
  const save = () => { try { store.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
  save();
  $('tablePerTab').hidden = !perTab;

  // room: { you, members, rules }, depois que a mesa respondeu. status: 'out', 'connecting', 'reconnecting',
  // 'online' ou 'old' (a mesa recusou este app, que ficou para trás). joining: entrando pela folha,
  // que fica aberta até a mesa responder. drawer: a gaveta aberta (celular); folded: o painel
  // recolhido (PC). seen: a última rolagem que esteve à vista, para contar as novas no botão
  // "Rolagens". dropped: sem conexão há mais que alguns segundos; outdated: a mesa avisou que há
  // uma versão mais nova do app.
  let link = null, room = null, status = 'out', joining = false, drawer = false, folded = false, seen = 0, layout = 'out';
  let dropped = false, dropTimer = 0, outdated = false, countersTimer = 0;
  let managing = false;   // o Guardião abriu o "Tirar alguém": cada jogador mostra o × de tirar da mesa
  const title = document.title;
  const canShare = !!navigator.share && matchMedia('(pointer: coarse)').matches;
  const inviteLabel = canShare ? 'Convidar' : 'Copiar convite';
  btnInvite.textContent = inviteLabel;
  const log = createRoomLog({ list: $('roomLog'), empty: $('roomLogEmpty'), notices: $('notices'), texts, critical, levelIn, nameOf });
  const label = createRoomLabel({ saved, save, unlock });
  const whoSeesValues = () => (!room ? `O ${texts.guardian} vê` : room.rules.counters === 'all' ? 'Todos na mesa veem' : `Só você e o ${texts.guardian} veem`);
  const counters = createRoomCounters({
    list: counterList, saved, save, unlock, onChange: shareCounters,
    // com a ficha, os máximos vêm dela (os contadores que ela calcula)
    fixed: character => (sheetRules && character?.sheet
      ? Object.entries(sheetRules.sheetCounters(character.sheet)).filter(([, made]) => made).map(([id]) => id) : []),
    note: character => (character?.sheet
      ? `Os máximos vêm da ficha (botão "Ficha", no alto); aqui é só ajustar o valor atual com − e +. ${whoSeesValues()} estes valores.`
      : `Escreva os máximos${sheetRules ? ' (ou preencha a ficha, no botão "Ficha", no alto, que faz as contas)' : ''}; depois é só ` +
        `ajustar com − e +. ${whoSeesValues()} estes valores, que ficam guardados neste aparelho, com o nome do ${texts.character}.`)
  });
  // A ficha do personagem: os valores que ela muda vão para a mesa quando são do personagem em uso.
  const charSheet = sheetRules && counterList.length ? createCharacterSheet({
    rules: sheetRules, list: counterList, saved, save, unlock,
    playing: () => (saved.room && !saved.room.guardian ? saved.name : null),
    onCounters: key => { if (counters.key === key) counters.refresh(); },
    // o retrato do investigador da mesa mudou: vai para a mesa, e o marcador dele no mapa aberto muda
    onFace: key => {
      if (counters.key !== key) return;
      syncFace();
      clues.face();
    },
    onTest
  }) : null;
  // os alertas do Guardião, a partir dos valores dos jogadores (só no aparelho dele)
  const alerts = alertRules && counterList.length ? createRoomAlerts({
    list: counterList, rules: alertRules, saved, save, box: $('alerts'), log, unlock,
    nameOf: seat => room?.members.find(m => m.seat === seat)?.name || '?',
    onUpdate: () => render()
  }) : null;
  // as pistas: cada aparelho guarda as suas num banco à parte (num endereço de teste com "?aba", cada aba)
  const CLUES = place === 'teste' ? 'badluck-pistas-teste' : 'badluck-pistas';
  if (perTab) {
    saved.clues ||= `${CLUES}-aba-${Date.now()}`;
    save();
    sweepTabs(`${CLUES}-aba-`, saved.clues);
  }
  // o retrato do investigador deste aparelho na mesa (o texto do JPEG, ou '')
  const myFace = () => (counters.key ? cleanFace(saved.characters[counters.key]?.face) : '');
  const clues = createRoomClues({
    name: perTab ? saved.clues : CLUES, server, device: saved.device, texts, unlock, busy, myFace,
    send: msg => status === 'online' && !!link?.send(msg),
    pickFace: charSheet ? () => charSheet.pickFace(counters.key) : null
  });
  const isGuardian = () => room?.you === 'g';
  // os valores de quem está na mesa, como chegaram, para os alertas (só o Guardião recebe os de todos)
  const watchMembers = members => { for (const m of members) if (m.role === 'player') alerts?.see(m.seat, m.counters); };

  // Quem vê a próxima rolagem. O jogador escolhe entre aberta (o padrão: todos veem) e privada (só
  // ele e o Guardião); o Guardião, entre secreta (o padrão: só ele vê) e aberta. Quem não pode ver
  // recebe da mesa só o sinal de que alguém rolou, sem o número. Depois de cada lançamento a escolha
  // volta para o padrão, como o bônus e o rótulo: ninguém revela um segredo por esquecimento.
  const VIS = {
    open: { chip: 'Aberta', aria: 'Rolagem aberta: todos veem. Trocar' },
    private: { chip: 'Privada', veil: 'privada', aria: `Rolagem privada: só você e o ${texts.guardian} veem. Trocar` },
    secret: { chip: 'Secreta', veil: 'secreta', aria: 'Rolagem secreta: só você vê. Trocar' }
  };
  let flipped = false;   // a outra escolha, só para a próxima rolagem
  const visibility = () => (saved.room?.guardian ? ['secret', 'open'] : ['open', 'private'])[flipped ? 1 : 0];

  /* ------------------------------------------------------------ entrar, criar, sair */
  // join: entrou agora, pela folha com o código (só assim volta quem o Guardião tirou da mesa).
  function enter({ join = false } = {}) {
    link?.leave();
    room = null;
    status = 'connecting';
    outdated = false;
    counters.use(saved.room.guardian ? null : saved.name);
    charSheet?.update();
    link = connect({ server, code: saved.room.code, device: saved.device, name: mine(), app: VERSION, join, onEvent });
    watchDrop();
    render();
  }
  const mine = () => (saved.room?.guardian ? texts.guardian : saved.name);   // o nome deste aparelho na mesa

  // Esquece a mesa neste aparelho (o lugar continua guardado nela, se ela ainda existir). As
  // rolagens que ainda esperavam a conexão ficam de fora.
  function forget() {
    link?.leave();
    link = null;
    room = null;
    status = 'out';
    joining = drawer = folded = flipped = outdated = managing = false;
    saved.room = null;
    saved.pending = [];
    save();
    watchDrop();
    label.clear();
    counters.clear();
    alerts?.clear();
    clues.leave();
    log.clear();
    charSheet?.update();
    render();
  }

  // Sem conexão por mais que alguns segundos (uma queda rápida passa sem aviso), aparece o aviso
  // perto da bandeja; ele sai quando a mesa responde.
  function watchDrop() {
    clearTimeout(dropTimer);
    if (status !== 'connecting' && status !== 'reconnecting') {
      dropped = false;
      return;
    }
    dropTimer = setTimeout(() => {
      dropped = true;
      render();
    }, DROP_NOTICE);
  }

  // O retrato do investigador na mesa: o do aparelho é o que vale. A lista de quem está na mesa traz o resumo do
  // que a mesa tem; se é outro, o app manda o daqui (ou tira o de lá). Uma vez a cada volta à mesa e a cada troca:
  // sem conexão, fica para a próxima.
  let facing = false, faceAgain = false;
  async function syncFace() {
    if (facing) return void (faceAgain = true);
    if (!room || isGuardian() || status !== 'online') return;
    facing = true;
    try {
      const url = myFace(), bytes = url ? bytesOf(url) : null, hash = bytes ? await faceHash(bytes) : null;
      const me = room?.members.find(m => m.seat === room.you);
      if (me && (me.face || null) !== hash) await putFace(server, saved.room.code, saved.device, bytes);
    } catch (e) {}
    facing = false;
    if (faceAgain) {
      faceAgain = false;
      syncFace();
    }
  }

  function onEvent(ev) {
    if (ev.type === 'point') return room && clues.pointed(ev);   // alguém apontou numa pista: só a imagem muda
    if (ev.type === 'move') return room && clues.moved(ev);     // alguém moveu um marcador num mapa
    if (ev.type === 'status' && ev.status !== status) {
      status = ev.status;
      watchDrop();
    }
    if (ev.type === 'room') {
      const fresh = !room;   // a primeira resposta (ao entrar ou ao abrir o app), e não a volta depois de uma queda
      room = { you: ev.you, members: ev.members, rules: ev.rules || {} };
      saved.room.guardian = ev.you === 'g';
      log.reset(ev);
      if (fresh) seen = log.last;   // o que já estava na mesa conta como visto
      // o Guardião: os alertas desta mesa (o que mudou enquanto ele estava fora conta como uma mudança)
      if (isGuardian() && alerts) {
        alerts.start(saved.room.code);
        watchMembers(ev.members);
      }
      counters.use(saved.room.guardian ? null : saved.name);
      clues.enter({ code: saved.room.code, you: ev.you, members: ev.members, clues: ev.clues, recalled: ev.recalled });
      syncFace();
      if (joining) {                // entrou pela folha: ela fecha e, no celular, a gaveta da mesa abre
        joining = false;
        joinSheet.hidden = true;
        dropInvite();
        // quem chega com um personagem ainda sem valores começa por eles
        if (counters.missing) counters.open();
        else drawer = true;
      }
      // os valores do aparelho são os que valem: a cada volta, a mesa recebe os mais novos (mudados
      // sem conexão, ou de outro personagem); sem nada de novo, ela não avisa ninguém
      if (!saved.room.guardian && counterList.length) link.send({ type: 'counters', counters: counters.values() });
      // as rolagens feitas sem conexão: as que a mesa já tinha recebido saem da fila, e o resto vai
      // de novo (a mesa reconhece uma rolagem repetida e conta uma vez só)
      const got = new Set(ev.rolls.map(r => r.id));
      setPending(saved.pending.filter(p => !got.has(p.msg.id)));
      for (const p of saved.pending) link.send(p.msg);
    }
    if (ev.type === 'members' && room) {
      room.members = ev.members;
      log.setMembers(ev.members);
      clues.members(ev.members);
      if (isGuardian()) watchMembers(ev.members);
    }
    if (ev.type === 'clue' && room) clues.shown(ev);
    if (ev.type === 'recalled' && room) clues.recalled(ev.id);
    if (ev.type === 'counters' && room) {
      const member = room.members.find(m => m.seat === ev.seat);
      if (member) member.counters = ev.counters;
      if (isGuardian()) alerts?.see(ev.seat, ev.counters);
    }
    if (ev.type === 'roll' && room) {
      if (saved.pending.some(p => p.msg.id === ev.roll.id)) setPending(saved.pending.filter(p => p.msg.id !== ev.roll.id));
      log.add(ev.roll);
    }
    if (ev.type === 'outdated') outdated = true;
    if (ev.type === 'error' && ev.id) {   // a mesa recusou uma rolagem: mandar de novo não adianta
      setPending(saved.pending.filter(p => p.msg.id !== ev.id));
      notify('A mesa não aceitou esta rolagem');
    }
    if (ev.type === 'ended') {
      forget();
      notify(ev.reason === 'idle' ? 'A mesa se apagou depois de horas sem uso' : `O ${texts.guardian} encerrou a mesa`);
      return;
    }
    // o Guardião tirou este lugar da mesa: na hora, ou ao voltar (o app esquece a mesa e não volta sozinho)
    if (ev.type === 'removed' || (ev.type === 'error' && ev.error === 'removed')) {
      forget();
      notify(MESSAGES.removed);
      return;
    }
    if (ev.type === 'error' && ev.final && ev.error === 'version' && !joining) {
      // O app ficou para trás de um jeito que a mesa não entende mais. A mesa continua guardada (e as
      // rolagens que esperavam também): depois de atualizar, o app volta sozinho para ela.
      link = null;
      status = 'old';
      watchDrop();
    } else if (ev.type === 'error' && ev.final) {
      const code = saved.room.code, wasJoining = joining;
      forget();
      if (wasJoining) showError(ev.error);
      else if (ev.error === 'room-not-found') notify(`A mesa ${showCode(code)} não existe mais`);
      else notify(MESSAGES[ev.error] || MESSAGES.invalid);
      return;
    }
    render();
  }

  // A fila das rolagens que a mesa ainda não confirmou ([{ at, msg }]): guardada no aparelho (vale
  // também se o app for fechado) e mostrada no histórico com "enviando…".
  function setPending(list) {
    saved.pending = list;
    save();
    log.waiting(list, mine());
  }

  // Atualizar o app: a página abre de novo, a versão nova chega pela cópia do app no aparelho
  // (sw.js; veja o index.html) e o app volta sozinho para a mesa.
  function update() {
    unlock();
    location.reload();
  }

  // Criar uma mesa: o Guardião escolhe antes quem vê os valores dos jogadores.
  function askRules(on) {
    btnCreate.hidden = on;
    $('createChoice').hidden = !on;
  }

  async function create(rules) {
    unlock();
    showError(null);
    joining = true;
    render();
    try {
      const code = await createRoom(server, saved.device, texts.guardian, rules);
      if (!joining) return;   // a folha foi fechada enquanto a mesa era criada: desistiu
      saved.room = { code, guardian: true };
      save();
      enter();
    } catch (e) {
      joining = false;
      showError(e.message);
      render();
    }
  }

  function join() {
    unlock();
    const name = Array.from(nameInput.value.replace(/\s+/g, ' ').trim()).slice(0, MAX_NAME).join('').trim();
    const code = cleanCode(codeInput.value);
    if (!name) return showError('name', nameInput);
    if (!code) return showError('code', codeInput);
    showError(null);
    saved.name = name;
    saved.room = { code, guardian: false };
    save();
    joining = true;
    enter({ join: true });
  }

  // O Guardião tira um jogador da mesa (um lugar ocupado por engano, ou de quem trocou de aparelho).
  // Quem confere que só o Guardião pode é a mesa.
  function removeSeat(member) {
    unlock();
    if (!confirm(`Tirar ${member.name} da mesa? O lugar fica livre, e ${member.name} pode entrar de novo pelo código, se houver vaga.`)) return;
    if (status !== 'online' || !link?.send({ type: 'remove', seat: member.seat })) return notify('Sem conexão com a mesa: tente de novo quando ela voltar');
    managing = false;
    render();
  }

  function leave() {
    unlock();
    if (saved.room?.guardian) {
      if (!confirm('Encerrar a mesa? Todos saem dela e ela é apagada.')) return;
      link?.send({ type: 'end' });   // a mesa responde com o fim; se a conexão não estiver aberta, só sai
    }
    forget();
  }

  // Convite: no celular, abre o compartilhar do sistema (Discord, WhatsApp…); no computador, copia
  // o texto com o link, para colar no Discord.
  async function invite() {
    unlock();
    const code = saved.room.code;
    const url = `${location.origin}${location.pathname}#mesa=${code}`;
    const text = `Mesa do ${APP_NAME}, código ${showCode(code)}`;
    if (canShare) {
      try { await navigator.share({ title: APP_NAME, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      btnInvite.textContent = 'Copiado!';
      setTimeout(() => { btnInvite.textContent = inviteLabel; }, 1800);
    } catch (e) {
      prompt('Copie o convite:', url);
    }
  }

  /* ------------------------------------------------------------ as rolagens deste aparelho */
  // Na hora de lançar: o rótulo e quem vê esta jogada ({ label, vis, veil, discreet }, em que veil é a marca
  // "privada" ou "secreta"); null fora de uma mesa. A próxima começa sem rótulo e com o padrão. discreet: numa
  // rolagem aberta do Guardião, os jogadores não recebem de quem é a ficha nem o dano da arma dela: ela pode ser
  // de alguém que eles ainda não conhecem.
  function take() {
    if (!saved.room || joining) return null;
    const vis = visibility();
    flipped = false;
    render();
    return { label: label.take(), vis, veil: VIS[vis].veil || '', discreet: !!saved.room.guardian && vis === 'open' };
  }

  // A rolagem que acabou de parar, para a mesa: o que take() devolveu na hora de lançar e o
  // resultado ({ set, total, text, detail, note, pieces }); test: o teste da ficha, se era um. Ela entra
  // na fila até a mesa confirmar: sem conexão, vai quando a conexão voltar (mesmo que o app seja
  // fechado e aberto de novo). Se a conexão parecia aberta mas a mesa não confirma, ela é conferida na
  // hora (pode ter caído sem avisar, como no celular que troca de rede).
  function share(table, roll, test) {
    if (!saved.room || joining) return;
    const msg = { type: 'roll', id: newRollId(), vis: table.vis, label: labelOf(table, test), ...roll };
    setPending([...saved.pending, { at: Date.now(), msg }].slice(-MAX_PENDING));
    if (status === 'online' && link?.send(msg)) {
      setTimeout(() => { if (saved.pending.some(p => p.msg.id === msg.id)) link?.check(); }, CONFIRM_WAIT);
    } else {
      notify('Sem conexão: a rolagem vai para a mesa quando a conexão voltar');
    }
    render();
  }

  // O rótulo de uma rolagem: num teste, o nome dele ("Encontrar"), no dano de uma arma, "Faca · dano", e, se
  // houver, o que foi escrito à mão, que fica inteiro (quem encolhe para caber é o nome). De uma ficha que não é a
  // do investigador da mesa, o nome dela vai na frente (a não ser numa rolagem discreta: veja take).
  function labelOf(table, test) {
    if (!test) return table.label;
    const name = Array.from(test.who && !table.discreet ? `${test.who}: ${test.name}` : test.name);
    const own = table.label ? ` · ${table.label}` : '', part = test.part ? ` · ${test.part}` : '';
    const room = tail => MAX_LABEL - Array.from(tail).length;
    const tail = room(part + own) < 8 ? own : part + own;   // apertado, sai o "dano": os dados já mostram que não é o ataque
    return (name.length > room(tail) ? `${name.slice(0, room(tail) - 1).join('')}…` : name.join('')) + tail;
  }

  // Os valores deste aparelho mudaram: vão para a mesa no máximo a cada instante, sempre os mais
  // novos. Sem conexão, vão quando ela voltar (a cada volta à mesa, ela recebe os valores).
  function shareCounters() {
    countersTimer ||= setTimeout(() => {
      countersTimer = 0;
      link?.send({ type: 'counters', counters: counters.values() });
    }, COUNTERS_WAIT);
    charSheet?.refreshTest();   // um teste de SAN ou de Sorte pronto passa a valer o número novo
    render();
  }

  /* ------------------------------------------------------------ a tela */
  function render() {
    const inside = !!saved.room && !joining;
    const docked = inside && wide.matches;
    const shown = inside && (docked ? !folded : drawer);
    const online = room?.members.filter(m => m.online).length || 0;
    button.textContent = !inside ? 'Mesa' : status === 'online' ? `Mesa · ${online}` : 'Mesa …';
    button.classList.toggle('is-in', inside);
    button.dataset.status = inside ? status : 'out';
    button.setAttribute('aria-label', inside ? `Mesa ${showCode(saved.room.code)}, ${online} conectados` : 'Mesa compartilhada');
    // fora do endereço oficial, a aba mostra quem é quem (ajuda a testar com várias abas)
    const me = room?.members.find(m => m.seat === room.you);
    document.title = place !== 'oficial' && me ? `${me.role === 'guardian' ? texts.guardian : me.name} · ${title}` : title;

    // a folha de entrar, enquanto a mesa não responde
    btnJoin.disabled = btnCreate.disabled = $('btnCreateClosed').disabled = $('btnCreateOpen').disabled = joining;
    $('tableJoining').hidden = !joining;
    $('tableJoining').textContent = status === 'reconnecting' ? 'Sem resposta da mesa. Tentando de novo…' : 'Entrando na mesa…';

    // o painel da mesa (gaveta no celular, ao lado no PC) e a linha perto da bandeja
    panel.hidden = !shown;
    panel.classList.toggle('is-docked', docked);
    panel.setAttribute('aria-modal', String(!docked));
    document.body.classList.toggle('docked', docked && !folded);
    row.hidden = !inside;
    const vis = VIS[visibility()];
    btnVis.textContent = vis.chip;
    btnVis.classList.toggle('is-veiled', !!vis.veil);
    btnVis.setAttribute('aria-label', vis.aria);
    btnLog.hidden = docked && !folded;
    $('btnClues').hidden = !saved.room?.guardian;
    if (shown) seen = log.last;
    const unseen = log.unseen(seen);
    $('logCount').textContent = unseen ? String(Math.min(unseen, 99)) : '';
    btnLog.setAttribute('aria-label', !unseen ? 'Rolagens da mesa' : `Rolagens da mesa, ${unseen} ${unseen === 1 ? 'nova' : 'novas'}`);
    // a área onde os dados rolam muda quando a bandeja ganha a linha do rótulo ou o painel ocupa o lado
    const now = !inside ? 'out' : docked && !folded ? 'side' : 'row';
    if (now !== layout) {
      layout = now;
      relayout();
    }
    // o aviso que fica perto da bandeja: o app desatualizado (um toque atualiza), ou a mesa sem conexão
    const waiting = saved.pending.length;
    log.banner(!inside ? null
      : status === 'old' ? { text: 'App desatualizado · toque para atualizar e voltar à mesa', action: update }
      : outdated ? { text: 'Versão nova do app · toque para atualizar', action: update }
      : dropped ? { text: 'Sem conexão com a mesa · reconectando…' + (waiting ? ` · ${waiting} ${waiting === 1 ? 'rolagem esperando' : 'rolagens esperando'}` : '') }
      : null);

    if (!inside) return;
    $('tableCode').textContent = showCode(saved.room.code);
    $('tableStatus').textContent = {
      connecting: 'Entrando na mesa…', reconnecting: 'A conexão caiu. Reconectando…', online: 'Conectado',
      old: 'Este app está desatualizado: atualize para voltar à mesa.'
    }[status] || '';
    btnLeave.textContent = saved.room.guardian ? 'Encerrar a mesa' : 'Sair da mesa';
    renderMembers();
  }

  // Quem está na mesa, na ordem de entrada: o Guardião primeiro, depois os jogadores (quem o
  // Guardião tirou fica de fora; o nome só continua no histórico). Para quem vê os valores (o
  // Guardião e, se ele deixou, todos), uma tabela com os de cada um; para os outros, uma fileira de
  // etiquetas: os números dos outros nem chegam a este aparelho. Para o Guardião, cada jogador tem o
  // botão de tirar da mesa, e quem tem um alerta à vista fica destacado.
  function renderMembers() {
    const list = (room?.members || []).filter(m => m.role !== 'removed');
    const withValues = !!room && counterList.length > 0 && (room.you === 'g' || room.rules.counters === 'all');
    const btnManage = $('btnManage');
    if (!isGuardian() || !list.some(m => m.role === 'player')) managing = false;
    btnManage.hidden = !isGuardian() || !list.some(m => m.role === 'player');
    btnManage.textContent = managing ? 'Pronto' : 'Tirar alguém';
    btnManage.setAttribute('aria-pressed', String(managing));
    $('tableMembers').hidden = withValues;
    $('tableValues').hidden = !withValues;
    $('tableMembersTitle').textContent = !withValues ? 'Na mesa' : `Na mesa · ${room.rules.counters === 'all' ? 'todos veem os valores' : 'só você vê os valores'}`;
    if (withValues) return renderValues(list);
    $('tableMembers').replaceChildren(...list.map(m => {
      const li = document.createElement('li');
      li.className = 'member' + (m.online ? ' is-online' : '') + (m.seat === room.you ? ' is-me' : '') + (flagged(m) ? ' is-alert' : '');
      const dot = document.createElement('i');
      dot.className = 'dot';
      const name = document.createElement('span');
      name.className = 'member-name';
      name.textContent = m.role === 'guardian' ? texts.guardian : m.name;
      const note = document.createElement('small');
      note.textContent = [m.seat === room.you ? 'você' : '', m.online ? '' : 'fora da mesa'].filter(Boolean).join(' · ');
      li.append(dot, name, note);
      if (canRemove(m)) li.append(removeButton(m));
      return li;
    }));
  }

  const canRemove = m => managing && isGuardian() && m.role === 'player';
  const flagged = m => isGuardian() && !!alerts?.flagged(m.seat);
  function removeButton(m) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'member-remove';
    b.textContent = '×';
    b.title = `Tirar ${m.name} da mesa`;
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', () => removeSeat(m));
    return b;
  }

  function renderValues(list) {
    const cell = (tag, text) => {
      const e = document.createElement(tag);
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const head = cell('tr');
    head.append(cell('td'), ...counterList.map(c => {
      const th = cell('th', c.short);
      th.scope = 'col';
      th.title = c.name;
      return th;
    }));
    const rows = list.map(m => {
      const tr = cell('tr');
      tr.className = 'member-row' + (m.online ? ' is-online' : '') + (m.seat === room.you ? ' is-me' : '') + (flagged(m) ? ' is-alert' : '');
      const who = cell('th');
      who.scope = 'row';
      who.className = 'member-who';
      const dot = cell('i');
      dot.className = 'dot';
      const name = cell('span', m.role === 'guardian' ? texts.guardian : m.name);
      name.className = 'member-name';
      name.title = name.textContent + (m.online ? '' : ' (fora da mesa)') + (flagged(m) ? ' · com alerta' : '');
      const box = cell('span');
      box.append(dot, name);
      if (canRemove(m)) box.append(removeButton(m));
      who.append(box);
      // o próprio jogador vê os valores do aparelho, que são os mais novos
      const values = m.seat === room.you ? counters.values() : m.counters;
      tr.append(who, ...counterList.map(c => {
        const value = values?.[c.id];
        const td = cell('td');
        if (m.role === 'guardian') return td;
        if (!value) td.textContent = '—';
        else td.append(cell('b', value.cur), `/${value.max}`);
        if (value?.cur === 0) td.className = 'is-zero';   // zerado: chama a atenção de quem vê
        return td;
      }));
      return tr;
    });
    const thead = cell('thead'), tbody = cell('tbody');
    thead.append(head);
    tbody.append(...rows);
    $('tableValues').replaceChildren(thead, tbody);
  }

  function showError(reason, field) {
    errorBox.hidden = !reason;
    errorBox.textContent = reason ? MESSAGES[reason] || MESSAGES.invalid : '';
    field?.focus();
  }

  // O botão "Mesa": fora de uma mesa, a folha de entrar; dentro, o painel da mesa (no PC, que já
  // está ao lado, o botão esconde e mostra o painel).
  function open() {
    unlock();
    if (!saved.room || joining) {
      if (!joining) {
        nameInput.value ||= saved.name;
        showError(null);
        askRules(false);
      }
      joinSheet.hidden = false;
      render();
      (nameInput.value ? codeInput : nameInput).focus();
      return;
    }
    if (wide.matches) folded = !folded;
    else drawer = true;
    render();
    if (!panel.hidden && !wide.matches) $('btnCloseRoom').focus();
  }

  function showLog() {
    unlock();
    if (wide.matches) folded = false;
    else drawer = true;
    render();
  }

  // Fechar a folha de entrar enquanto a mesa não respondeu é desistir de entrar.
  function closeJoin() {
    joinSheet.hidden = true;
    dropInvite();
    if (joining) forget();
  }

  function closePanel() {
    if (wide.matches) folded = true;
    else drawer = false;
    render();
  }

  button.addEventListener('click', open);
  btnLog.addEventListener('click', showLog);
  $('btnClues').addEventListener('click', () => clues.open('mine'));
  // na folha de entrar: preparar as pistas (o Guardião, antes da sessão) e reler as recebidas (o jogador)
  for (const [id, which] of [['btnPrepare', 'mine'], ['btnReread', 'got']]) {
    $(id).addEventListener('click', () => {
      if (joining) return;
      closeJoin();
      clues.open(which);
    });
  }
  btnVis.addEventListener('click', () => {
    unlock();
    flipped = !flipped;
    render();
  });
  $('btnCloseTable').addEventListener('click', closeJoin);
  $('btnCloseRoom').addEventListener('click', closePanel);
  closeOnBackdrop(joinSheet, closeJoin);
  closeOnBackdrop(panel, () => { if (!wide.matches) closePanel(); });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    if (!joinSheet.hidden) closeJoin();
    else if (!panel.hidden && !wide.matches) closePanel();
  });
  wide.addEventListener('change', render);
  btnCreate.addEventListener('click', () => (counterList.length ? askRules(true) : create({})));
  $('btnCreateClosed').addEventListener('click', () => create({ counters: 'guardian' }));
  $('btnCreateOpen').addEventListener('click', () => create({ counters: 'all' }));
  btnJoin.addEventListener('click', join);
  btnInvite.addEventListener('click', invite);
  btnLeave.addEventListener('click', leave);
  $('btnManage').addEventListener('click', () => {
    unlock();
    managing = !managing;
    render();
  });
  $('tableForm').addEventListener('submit', ev => { ev.preventDefault(); join(); });
  $('tableCharacter').textContent = `Nome do ${texts.character}`;
  $('tableGuardian').textContent = `É o ${texts.guardian}?`;
  $('createQuestion').textContent = `Os jogadores veem os valores uns dos outros (${new Intl.ListFormat('pt-BR').format(counterList.map(c => c.short))})?`;
  $('btnCreateClosed').textContent = `Não: só o ${texts.guardian} vê`;

  /* ------------------------------------------------------------ ao abrir o app */
  // Um convite (o link termina com "#mesa=K7QX3M") abre a folha com o código já preenchido. Vale
  // também com o app já aberto: aí só o fim do endereço muda, e a página não recarrega. O convite
  // sai do endereço quando a folha termina (entrou ou fechou): se a página recarregar antes disso
  // (uma versão nova do app chegando, por exemplo), a folha abre de novo com o código.
  function takeInvite() {
    if (!location.hash.includes('mesa=')) return;
    const invited = cleanCode(new URLSearchParams(location.hash.slice(1)).get('mesa'));
    if (!invited || saved.room) dropInvite();   // dentro de uma mesa, a folha não abre: nada fica esperando
    if (!invited) return;
    if (invited !== saved.room?.code) {
      if (saved.room) notify('Saia desta mesa para entrar na do convite');
      codeInput.value = showCode(invited);
    }
    if (saved.room && !joining) showLog();
    else open();
  }
  function dropInvite() {
    if (location.hash.includes('mesa=')) history.replaceState(null, '', location.pathname + location.search);
  }
  addEventListener('hashchange', takeInvite);
  if (saved.room) {   // volta sozinho para a mesa em que estava, com as rolagens que esperavam a conexão
    log.waiting(saved.pending, mine());
    enter();
  } else {
    render();
  }
  takeInvite();

  return {
    open, take, share, log, clues, sheet: charSheet,
    get room() { return room; }, get status() { return status; }
  };
}
