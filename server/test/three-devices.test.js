// Teste da proteção com aparelhos simulados conversando com um servidor da mesa de verdade: o
// Guardião, Ana e Bento (e mais quatro jogadores, para encher a mesa). Tudo o que cada aparelho
// recebe fica registrado como chegou, e o teste falha se aparecer algo que ele não podia ver.
//
// Com o simulador local ligado (npm run local, em outra janela):
//   MESA_URL=http://localhost:8787 npm run test:mesa
// Ou contra a mesa de teste publicada: MESA_URL=https://mesa-arkham-teste.mesa-arkham.workers.dev
// A mesa oficial só aceita o endereço do app: MESA_URL=https://mesa-arkham.mesa-arkham.workers.dev
// MESA_ORIGEM=https://webersoncosta.github.io
// O teste da sala que se apaga sozinha só roda com MESA_INATIVIDADE (os segundos sem uso
// configurados no servidor, como em "npm run local -- --var IDLE_SECONDS:3").
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.MESA_URL?.replace(/\/$/, '');
const IDLE = Number(process.env.MESA_INATIVIDADE) || 0;
const ORIGIN = process.env.MESA_ORIGEM || 'http://localhost:8766';   // como se fosse o app aberto no computador
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const newDevice = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
let counter = 0;
const newId = () => `teste${Date.now().toString(36)}x${(counter++).toString(36)}`;

async function createRoom(device, rules) {
  const res = await fetch(`${BASE}/rooms`, {
    method: 'POST', headers: { Origin: ORIGIN }, body: JSON.stringify({ protocol: 1, device, name: 'Guardião', rules })
  });
  assert.equal(res.status, 201);
  return (await res.json()).code;
}

// Um aparelho na sala (app: a versão do app dele; extra: mais campos no "hello", como o join de quem
// entra pela folha com o código). `raw` guarda o texto de cada mensagem exatamente como chegou.
const devices = [];
function join(code, device, name, app, extra = {}) {
  return new Promise(resolve => {
    const ws = new WebSocket(`${BASE.replace(/^http/, 'ws')}/rooms/${code}`, { headers: { Origin: ORIGIN } });
    const me = { name, device, ws, raw: [], messages: [] };
    devices.push(me);
    ws.onopen = () => ws.send(JSON.stringify({ type: 'hello', protocol: 1, device, name, app, ...extra }));
    ws.onmessage = ev => {
      me.raw.push(ev.data);
      const msg = JSON.parse(ev.data);
      me.messages.push(msg);
      if (msg.type === 'room') { me.room = msg; resolve(me); }
      if (msg.type === 'error' && !me.room) { me.error = msg.error; resolve(me); }
    };
    ws.onclose = () => resolve(me);
  });
}

// Espera uma mensagem que o aparelho recebeu (ou ainda vai receber).
async function until(me, match, ms = 4000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(15)) {
    const msg = me.messages.find(match);
    if (msg) return msg;
  }
  throw new Error(`${me.name} não recebeu a mensagem esperada`);
}
const rollOf = id => msg => msg.type === 'roll' && msg.roll.id === id;
const SUSPENSE = ['at', 'id', 'seat', 'seq', 'vis'];
const send = (me, msg) => me.ws.send(JSON.stringify(msg));

test('a mesa só entrega a cada um o que ele pode ver', { skip: !BASE && 'defina MESA_URL' }, async t => {
  try {
    const keys = { g: newDevice(), a: newDevice(), b: newDevice() };
    const code = await createRoom(keys.g);
    const g = await join(code, keys.g, 'Guardião');
    const a = await join(code, keys.a, 'Ana');
    const b = await join(code, keys.b, 'Bento');
    assert.deepEqual([g.room.you, a.room.you, b.room.you], ['g', 'j1', 'j2']);
    await until(g, msg => msg.type === 'members' && msg.members.length === 3 && msg.members.every(m => m.online));

    await t.test('aberta: todos veem tudo', async () => {
      const id = newId();
      send(a, { type: 'roll', id, vis: 'open', set: '2d6+6', name: '2d6 + 6', total: 14, text: '14', detail: '5 + 3 + 6 = 14', label: 'Dano' });
      for (const me of [g, a, b]) {
        const { roll } = await until(me, rollOf(id));
        assert.equal(roll.total, 14);
        assert.equal(roll.label, 'Dano');
        assert.equal(roll.seat, 'j1');
      }
    });

    await t.test('privada: só quem rolou e o Guardião', async () => {
      const id = newId();
      send(a, { type: 'roll', id, vis: 'private', set: 'd100', name: 'd100', total: 37, text: '37', detail: '30 + 7', label: 'Furtividade SEGREDO-ANA' });
      for (const me of [g, a]) assert.equal((await until(me, rollOf(id))).roll.total, 37);
      const { roll } = await until(b, rollOf(id));
      assert.deepEqual(Object.keys(roll).sort(), SUSPENSE);
      assert.equal(roll.seat, 'j1');
    });

    await t.test('secreta do Guardião: só ele', async () => {
      const id = newId();
      send(g, { type: 'roll', id, vis: 'secret', set: 'd100', name: 'd100', total: 88, text: '88', detail: '80 + 8', label: 'Psicologia SEGREDO-GUARDIAO' });
      assert.equal((await until(g, rollOf(id))).roll.total, 88);
      for (const me of [a, b]) {
        const { roll } = await until(me, rollOf(id));
        assert.deepEqual(Object.keys(roll).sort(), SUSPENSE);
        assert.equal(roll.seat, 'g');
      }
    });

    await t.test('jogador não consegue rolar secreta, e nada chega aos outros', async () => {
      const id = newId();
      send(b, { type: 'roll', id, vis: 'secret', set: '1d20', total: 12, text: '12', label: 'SEGREDO-BENTO' });
      assert.equal((await until(b, msg => msg.type === 'error' && msg.id === id)).error, 'guardian-only');
      await wait(300);
      for (const me of [g, a, b]) assert.ok(!me.messages.some(rollOf(id)));
    });

    await t.test('número impossível é recusado', async () => {
      const id = newId();
      send(a, { type: 'roll', id, vis: 'open', set: '3d6', total: 25, text: '25' });
      assert.equal((await until(a, msg => msg.type === 'error' && msg.id === id)).error, 'impossible');
    });

    await t.test('a mesma rolagem mandada duas vezes conta uma vez só', async () => {
      const id = newId(), roll = { type: 'roll', id, vis: 'open', set: '1d4', total: 3, text: '3' };
      send(a, roll);
      await until(g, rollOf(id));
      send(a, roll);
      await wait(300);
      assert.equal(g.messages.filter(rollOf(id)).length, 1);
    });

    await t.test('quem volta senta no mesmo lugar e recebe o histórico filtrado', async () => {
      const b2 = await join(code, keys.b, 'Bento');
      assert.equal(b2.room.you, 'j2');
      const [open, priv, secret] = b2.room.rolls;
      assert.equal(open.total, 14);
      assert.deepEqual(Object.keys(priv).sort(), SUSPENSE);
      assert.deepEqual(Object.keys(secret).sort(), SUSPENSE);
      const a2 = await join(code, keys.a, 'Ana');
      assert.equal(a2.room.you, 'j1');
      assert.equal(a2.room.rolls[1].total, 37);                         // a privada dela
      assert.deepEqual(Object.keys(a2.room.rolls[2]).sort(), SUSPENSE); // a secreta do Guardião
      const g2 = await join(code, keys.g, 'Guardião');
      assert.equal(g2.room.you, 'g');
      assert.ok(g2.room.rolls.every(r => Number.isInteger(r.total)));   // o Guardião vê tudo
    });

    const full = [];
    await t.test('a mesa tem 6 lugares de jogador', async () => {
      for (const [i, name] of ['Carla', 'Davi', 'Elisa', 'Fábio'].entries()) {
        const me = await join(code, newDevice(), name);
        assert.equal(me.room.you, `j${i + 3}`);
        full.push(me);
      }
      assert.equal((await join(code, newDevice(), 'Gustavo')).error, 'room-full');
    });

    await t.test('a mesa cheia rola ao mesmo tempo e cada rolagem chega uma vez a cada um', async () => {
      const ids = [g, a, b, ...full].map(me => {
        const id = newId();
        send(me, { type: 'roll', id, vis: 'open', set: '1d20', total: 7, text: '7', label: 'Iniciativa' });
        return id;
      });
      for (const me of [g, a, b, ...full]) {
        for (const id of ids) await until(me, rollOf(id));
      }
      await wait(300);
      for (const me of [g, a, b, ...full]) {
        for (const id of ids) assert.equal(me.messages.filter(rollOf(id)).length, 1, `${me.name} recebeu uma rolagem repetida`);
      }
    });

    await t.test('ninguém recebeu o que não podia ver', () => {
      const seen = name => devices.filter(d => d.name === name).flatMap(d => d.raw).join('\n');
      for (const name of ['Bento', 'Carla', 'Davi', 'Elisa', 'Fábio', 'Gustavo']) {
        assert.ok(!seen(name).includes('SEGREDO-ANA'), `${name} viu a privada de Ana`);
        assert.ok(!seen(name).includes('SEGREDO-GUARDIAO'), `${name} viu a secreta do Guardião`);
      }
      assert.ok(!seen('Ana').includes('SEGREDO-GUARDIAO'), 'Ana viu a secreta do Guardião');
      assert.ok(seen('Guardião').includes('SEGREDO-ANA') && seen('Guardião').includes('SEGREDO-GUARDIAO'));
      assert.ok(devices.flatMap(d => d.raw).every(text => !text.includes('SEGREDO-BENTO')));
      // a chave de um aparelho nunca volta, nem para ele mesmo
      const everything = devices.flatMap(d => d.raw).join('\n');
      for (const key of [...Object.values(keys), ...devices.map(d => d.device)]) assert.ok(!everything.includes(key));
      assert.ok(!everything.includes('"device"'));
    });

    await t.test('o Guardião encerra a sessão e a sala se apaga', async () => {
      send(g, { type: 'end' });
      for (const me of [g, a, b]) assert.equal((await until(me, msg => msg.type === 'ended')).reason, 'guardian');
      assert.equal((await join(code, keys.a, 'Ana')).error, 'room-not-found');
    });
  } finally {
    for (const d of devices) d.ws.close();
  }
});

test('quem está com o app mais velho que o de alguém na mesa recebe o aviso', { skip: !BASE && 'defina MESA_URL' }, async () => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião', '1.2');
  const a = await join(code, keys.a, 'Ana', '1.1');
  try {
    assert.equal((await until(a, msg => msg.type === 'outdated')).newest, '1.2');
    const b = await join(code, keys.b, 'Bento', '1.10');   // 1.10 é mais nova que 1.2
    for (const me of [g, a]) await until(me, msg => msg.type === 'outdated' && msg.newest === '1.10');
    await wait(300);
    assert.ok(!b.messages.some(msg => msg.type === 'outdated'));
    assert.ok(!g.messages.some(msg => msg.type === 'outdated' && msg.newest === '1.2'));   // ninguém avisa da própria versão
    send(g, { type: 'end' });
    await until(b, msg => msg.type === 'ended');
  } finally {
    for (const d of devices) d.ws.close();
  }
});

// Os valores do investigador. Os números marcados (733, 777…) só existem nesses testes: se aparecerem
// no que chegou a alguém, aquele aparelho recebeu o que não podia.
const isCounters = seat => msg => msg.type === 'counters' && msg.seat === seat;
const memberOf = (list, seat) => list.find(m => m.seat === seat);

test('sem a escolha do Guardião, só ele e o próprio jogador recebem os valores', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice() };
  const code = await createRoom(keys.g, { counters: 'guardian' });
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  const secret = { hp: { max: 777, cur: 733 }, san: { max: 666, cur: 655 } };
  try {
    assert.deepEqual(a.room.rules, { counters: 'guardian' });

    await t.test('o Guardião vê em tempo real; o outro jogador não recebe nada', async () => {
      send(a, { type: 'counters', counters: secret });
      assert.deepEqual((await until(g, isCounters('j1'))).counters, secret);
      await wait(300);
      assert.ok(!b.messages.some(msg => msg.type === 'counters'));
      assert.ok(!a.messages.some(msg => msg.type === 'counters'));   // quem mandou não precisa de volta
    });

    await t.test('quem chega ou volta recebe a lista filtrada', async () => {
      const b2 = await join(code, keys.b, 'Bento');
      assert.ok(!('counters' in memberOf(b2.room.members, 'j1')));
      const a2 = await join(code, keys.a, 'Ana');
      assert.deepEqual(memberOf(a2.room.members, 'j1').counters, secret);   // os dele, sim
      const g2 = await join(code, keys.g, 'Guardião');
      assert.deepEqual(memberOf(g2.room.members, 'j1').counters, secret);
      const c = await join(code, newDevice(), 'Carla');
      assert.ok(!('counters' in memberOf(c.room.members, 'j1')));
      // a chegada dela avisa todos: cada um recebe a lista do jeito que pode ver
      const seen = await until(g, msg => msg.type === 'members' && msg.members.length === 4);
      assert.deepEqual(memberOf(seen.members, 'j1').counters, secret);
      const told = await until(b, msg => msg.type === 'members' && msg.members.length === 4);
      assert.ok(!('counters' in memberOf(told.members, 'j1')));
    });

    await t.test('cada um só muda os seus', async () => {
      const mine = { hp: { max: 12, cur: 11 } };
      send(b, { type: 'counters', seat: 'j1', counters: mine });   // dizendo ser Ana: vale o lugar da conexão
      assert.deepEqual((await until(g, isCounters('j2'))).counters, mine);
      assert.ok(!g.messages.some(msg => isCounters('j1')(msg) && msg.counters.hp.max === 12));
    });

    await t.test('o Guardião não tem valores nem muda os dos outros', async () => {
      send(g, { type: 'counters', seat: 'j1', counters: { hp: { max: 1, cur: 0 } } });
      assert.equal((await until(g, msg => msg.type === 'error')).error, 'players-only');
      await wait(300);
      assert.ok(!a.messages.some(msg => msg.type === 'counters'));
      const g2 = await join(code, keys.g, 'Guardião');
      assert.ok(!('counters' in memberOf(g2.room.members, 'g')));
      assert.deepEqual(memberOf(g2.room.members, 'j1').counters, secret);
    });

    await t.test('valores fora do formato são recusados, e os mesmos valores não avisam de novo', async () => {
      const told = g.messages.filter(isCounters('j1')).length;
      send(a, { type: 'counters', counters: { hp: { max: 5, cur: 9 } } });
      await until(a, msg => msg.type === 'error' && msg.error === 'invalid');
      send(a, { type: 'counters', counters: secret });
      await wait(400);
      assert.equal(g.messages.filter(isCounters('j1')).length, told);
    });

    await t.test('ninguém recebeu os números de Ana sem poder', () => {
      for (const d of devices.filter(d => ['Bento', 'Carla'].includes(d.name))) {
        for (const number of ['733', '777', '655', '666']) assert.ok(!d.raw.join('\n').includes(`:${number}`), `${d.name} recebeu ${number}`);
      }
    });
  } finally {
    send(g, { type: 'end' });
    await until(a, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

test('o Guardião deixou: todos recebem os valores de todos', { skip: !BASE && 'defina MESA_URL' }, async () => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice() };
  const code = await createRoom(keys.g, { counters: 'all' });
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  try {
    assert.deepEqual(b.room.rules, { counters: 'all' });
    const values = { hp: { max: 11, cur: 9 } };
    send(a, { type: 'counters', counters: values });
    for (const me of [g, b]) assert.deepEqual((await until(me, isCounters('j1'))).counters, values);
    const late = await join(code, newDevice(), 'Carla');
    assert.deepEqual(memberOf(late.room.members, 'j1').counters, values);
    send(a, { type: 'counters', counters: {} });                         // apagou tudo: o campo some da lista
    await until(b, msg => isCounters('j1')(msg) && !msg.counters.hp);
    const again = await join(code, newDevice(), 'Davi');
    assert.ok(!('counters' in memberOf(again.room.members, 'j1')));
  } finally {
    send(g, { type: 'end' });
    await until(a, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

test('o Guardião tira um lugar: só ele pode, e quem saiu só volta pelo código', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  const errors = me => me.messages.filter(msg => msg.type === 'error');
  let back = null, again = null;
  try {
    // antes de sair, Ana rola uma privada e manda os valores dela
    const secretId = newId();
    send(a, { type: 'roll', id: secretId, vis: 'private', set: 'd100', name: 'd100', total: 42, text: '42', label: 'SEGREDO-TIRADA' });
    await until(g, rollOf(secretId));
    send(a, { type: 'counters', counters: { hp: { max: 10, cur: 9 } } });
    await until(g, isCounters('j1'));

    await t.test('jogador não tira ninguém', async () => {
      send(b, { type: 'remove', seat: 'j1' });
      assert.equal((await until(b, msg => msg.type === 'error')).error, 'guardian-only');
      await wait(300);
      assert.ok(!a.messages.some(msg => msg.type === 'removed'));
    });

    await t.test('o Guardião não tira a si mesmo, nem um lugar que não existe', async () => {
      for (const seat of ['g', 'j9', { x: 1 }]) send(g, { type: 'remove', seat });
      for (const end = Date.now() + 4000; errors(g).length < 3 && Date.now() < end;) await wait(15);
      assert.deepEqual(errors(g).map(e => e.error), ['invalid', 'invalid', 'invalid']);
    });

    await t.test('Ana sai na hora; os outros veem o lugar tirado, sem os valores dela', async () => {
      send(g, { type: 'remove', seat: 'j1' });
      await until(a, msg => msg.type === 'removed');
      const gone = msg => msg.type === 'members' && memberOf(msg.members, 'j1')?.role === 'removed';
      for (const me of [g, b]) {
        const seen = memberOf((await until(me, gone)).members, 'j1');
        assert.equal(seen.name, 'Ana');   // o nome fica, para o histórico dizer quem rolou
        assert.equal(seen.online, false);
        assert.ok(!('counters' in seen));
      }
    });

    await t.test('voltando sozinha, é recusada; entrando pelo código, senta num lugar novo', async () => {
      assert.equal((await join(code, keys.a, 'Ana')).error, 'removed');
      back = await join(code, keys.a, 'Ana', undefined, { join: true });
      assert.equal(back.room.you, 'j3');
      // a privada do lugar antigo não volta nem para ela: só o Guardião continua vendo
      assert.deepEqual(Object.keys(back.room.rolls.find(r => r.id === secretId)).sort(), SUSPENSE);
      again = await join(code, keys.a, 'Ana');   // depois disso, ela volta sozinha para o lugar novo
      assert.equal(again.room.you, 'j3');
      const g2 = await join(code, keys.g, 'Guardião');
      assert.equal(g2.room.rolls.find(r => r.id === secretId).total, 42);
    });

    await t.test('ninguém além do Guardião recebeu a privada do lugar tirado', () => {
      for (const me of [b, back, again]) assert.ok(!me.raw.join('\n').includes('SEGREDO-TIRADA'), `${me.name} recebeu a privada`);
    });
  } finally {
    send(g, { type: 'end' });
    await until(b, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

// Um pedido das pistas, que não passa pela conexão ao vivo. Sem imagem de verdade: basta começar como um JPEG.
async function ask(code, action, body) {
  const res = await fetch(`${BASE}/rooms/${code}/${action}`, { method: 'POST', headers: { Origin: ORIGIN }, body });
  const bytes = new Uint8Array(await res.arrayBuffer()), text = new TextDecoder().decode(bytes);
  return { status: res.status, type: res.headers.get('Content-Type'), origin: res.headers.get('Access-Control-Allow-Origin'), bytes, text, error: res.ok ? null : JSON.parse(text).error };
}
const jpeg = (text, size = 0) => new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), text, new Uint8Array(size)], { type: 'image/jpeg' });
function show(code, device, clue, image) {
  const form = new FormData();
  form.append('data', JSON.stringify({ device, ...clue }));
  if (image) form.append('image', image);
  return ask(code, 'show', form);
}
const imageOf = (code, device, id) => ask(code, 'image', JSON.stringify({ device, id }));
const SIGN = ['at', 'id', 'to'];   // o que recebe de uma pista quem não pode vê-la

test('as pistas: a imagem e o nome só chegam a quem pode ver', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice(), c: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  const letter = { id: newId(), title: 'Carta PISTA-DA-ANA', to: ['j1'] }, plan = { id: newId(), title: 'Planta da casa', to: 'all' };
  const clueOf = (id, n = 0) => msg => msg.type === 'clue' && msg.clue.id === id && msg.clue.to.length > n;
  try {
    assert.deepEqual([a.room.clues, a.room.recalled], [[], []]);

    await t.test('mostrada só a Ana: ela recebe o nome e a imagem; Bento, só o sinal', async () => {
      const sent = await show(code, keys.g, letter, jpeg('IMAGEM-DA-ANA', 300000));
      assert.equal(sent.status, 200, sent.text);
      assert.equal(sent.origin, ORIGIN);
      for (const me of [g, a]) {
        const { clue, shown } = await until(me, clueOf(letter.id));
        assert.equal(clue.title, letter.title);
        assert.deepEqual([clue.to, shown], [['j1'], ['j1']]);
      }
      const { clue, shown } = await until(b, clueOf(letter.id));
      assert.deepEqual(Object.keys(clue).sort(), SIGN);
      assert.deepEqual(shown, ['j1']);
      const got = await imageOf(code, keys.a, letter.id);
      assert.equal(got.status, 200);
      assert.equal(got.type, 'image/jpeg');
      assert.equal(got.bytes.length, 300000 + 4 + 'IMAGEM-DA-ANA'.length);
      assert.ok(got.text.includes('IMAGEM-DA-ANA'));
      assert.equal((await imageOf(code, keys.g, letter.id)).status, 200);
    });

    await t.test('quem não pode ver não consegue baixar a imagem', async () => {
      const refused = [await imageOf(code, keys.b, letter.id), await imageOf(code, keys.b, newId())];
      for (const r of refused) assert.deepEqual([r.status, r.error], [404, 'not-found']);   // a mesma resposta: não dá para saber se ela existe
      assert.equal((await imageOf(code, newDevice(), letter.id)).status, 403);              // um aparelho que não é da mesa
      assert.equal((await imageOf('ZZZZZZ', keys.a, letter.id)).error, 'room-not-found');
      assert.equal((await ask(code, 'image', 'não é json')).status, 400);
    });

    await t.test('jogador não mostra nem recolhe', async () => {
      assert.equal((await show(code, keys.a, { id: newId(), title: 'Falsa', to: 'all' }, jpeg('x'))).error, 'guardian-only');
      send(a, { type: 'recall', id: letter.id });
      assert.equal((await until(a, msg => msg.type === 'error')).error, 'guardian-only');
      assert.equal((await imageOf(code, keys.a, letter.id)).status, 200);
    });

    await t.test('o que não serve é recusado', async () => {
      assert.equal((await show(code, keys.g, { id: newId(), title: 'Sem imagem', to: 'all' })).error, 'no-image');
      assert.equal((await show(code, keys.g, { id: newId(), title: 'Não é foto', to: 'all' }, new Blob(['<script>alert(1)</script>']))).error, 'invalid');
      assert.equal((await show(code, keys.g, { id: newId(), title: 'Para ninguém', to: ['j9'] }, jpeg('x'))).error, 'invalid');
      assert.equal((await show(code, keys.g, { id: newId(), title: 'Enorme', to: 'all' }, jpeg('x', 1600000))).error, 'too-big');
    });

    await t.test('mostrada a todos: também a quem chega depois, e a imagem não precisa ir de novo', async () => {
      assert.equal((await show(code, keys.g, plan, jpeg('PLANTA'))).status, 200);
      for (const me of [a, b]) assert.deepEqual((await until(me, clueOf(plan.id))).clue.title, plan.title);
      const c = await join(code, keys.c, 'Carla');
      assert.deepEqual(c.room.clues.map(x => x.title), ['Planta da casa']);   // a de Ana não aparece, nem como sinal
      assert.ok((await imageOf(code, keys.c, plan.id)).text.includes('PLANTA'));
      assert.equal((await show(code, keys.g, { ...letter, title: 'Carta', to: ['j3'] })).status, 200);
      assert.equal((await until(c, clueOf(letter.id))).clue.title, 'Carta');
      const { clue, shown } = await until(a, clueOf(letter.id, 1));
      assert.deepEqual([clue.to, shown], [['j1', 'j3'], ['j3']]);             // Ana continua vendo, e sabe que agora foi para Carla
      assert.deepEqual(Object.keys((await until(b, clueOf(letter.id, 1))).clue).sort(), SIGN);
      assert.equal((await imageOf(code, keys.b, letter.id)).status, 404);
      const b2 = await join(code, keys.b, 'Bento');
      assert.deepEqual(b2.room.clues.map(x => x.id), [plan.id]);
      const g2 = await join(code, keys.g, 'Guardião');
      assert.deepEqual(g2.room.clues.map(x => [x.id, x.to]), [[plan.id, 'all'], [letter.id, ['j1', 'j3']]]);
    });

    await t.test('recolhida: sai de todos, na hora ou quando voltam, e a imagem se apaga', async () => {
      send(g, { type: 'recall', id: letter.id });
      for (const me of [g, a, b]) await until(me, msg => msg.type === 'recalled' && msg.id === letter.id);
      for (const key of [keys.a, keys.g]) assert.equal((await imageOf(code, key, letter.id)).status, 404);
      const a2 = await join(code, keys.a, 'Ana');
      assert.deepEqual([a2.room.clues.map(x => x.id), a2.room.recalled], [[plan.id], [letter.id]]);
      assert.equal((await show(code, keys.g, letter)).error, 'no-image');     // para mostrar de novo, a imagem vai outra vez
      assert.equal((await show(code, keys.g, letter, jpeg('DE-NOVO'))).status, 200);
      assert.ok((await imageOf(code, keys.a, letter.id)).text.includes('DE-NOVO'));
      const a3 = await join(code, keys.a, 'Ana');
      assert.deepEqual(a3.room.recalled, []);
    });

    await t.test('quem foi tirado da mesa não baixa mais nada', async () => {
      send(g, { type: 'remove', seat: 'j1' });
      await until(a, msg => msg.type === 'removed');
      assert.equal((await imageOf(code, keys.a, plan.id)).error, 'removed');
    });

    await t.test('Bento nunca recebeu o nome da pista de Ana', () => {
      for (const d of devices.filter(d => d.device === keys.b)) assert.ok(!d.raw.join('\n').includes('PISTA-DA-ANA'));
      for (const d of devices.filter(d => d.device === keys.a)) assert.ok(!d.raw.join('\n').includes('IMAGEM-DA-ANA'));   // pela conexão ao vivo, a imagem nunca vai
    });
  } finally {
    send(g, { type: 'end' });
    await until(g, msg => msg.type === 'ended');
    assert.equal((await imageOf(code, keys.b, plan.id)).error, 'room-not-found');   // com o fim da mesa, as imagens se apagam
    for (const d of devices) d.ws.close();
  }
});

// Apontar: o ponto não fica guardado; vai na hora, só a quem pode ver a pista (e não volta para quem apontou).
test('apontar: o ponto chega só a quem pode ver a pista', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice(), c: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  const c = await join(code, keys.c, 'Carla');
  const letter = { id: newId(), title: 'Carta', to: ['j1'] }, map = { id: newId(), title: 'Mapa', to: 'all' };
  const pointOf = (id, seat) => msg => msg.type === 'point' && msg.id === id && msg.seat === seat;
  const points = me => me.messages.filter(msg => msg.type === 'point').map(p => [p.id, p.seat]);
  const errors = me => me.messages.filter(msg => msg.type === 'error').map(e => e.error);
  try {
    assert.equal((await show(code, keys.g, letter, jpeg('CARTA'))).status, 200);
    assert.equal((await show(code, keys.g, map, jpeg('MAPA'))).status, 200);
    await until(c, msg => msg.type === 'clue' && msg.clue.id === map.id);

    await t.test('na carta de Ana: ela e o Guardião apontam um para o outro', async () => {
      send(a, { type: 'point', id: letter.id, x: .25, y: .75 });
      assert.deepEqual(await until(g, pointOf(letter.id, 'j1')), { type: 'point', id: letter.id, seat: 'j1', x: .25, y: .75 });
      send(g, { type: 'point', id: letter.id, x: 1, y: 0 });
      assert.deepEqual(await until(a, pointOf(letter.id, 'g')), { type: 'point', id: letter.id, seat: 'g', x: 1, y: 0 });
    });

    await t.test('no mapa, mostrado a todos: todos recebem, menos quem apontou', async () => {
      send(b, { type: 'point', id: map.id, x: .5, y: 1 / 3 });
      for (const me of [g, a, c]) assert.equal((await until(me, pointOf(map.id, 'j2'))).y, .3333);
    });

    await t.test('quem não vê a carta não aponta nela, e o que não serve é recusado', async () => {
      send(b, { type: 'point', id: letter.id, x: .5, y: .5 });
      send(b, { type: 'point', id: newId(), x: .5, y: .5 });
      send(b, { type: 'point', id: map.id, x: 2, y: .5 });
      for (const end = Date.now() + 4000; errors(b).length < 3 && Date.now() < end;) await wait(15);
      assert.deepEqual(errors(b), ['not-found', 'not-found', 'invalid']);   // a de Ana e a que não existe: a mesma resposta
    });

    await t.test('recolhida, ninguém aponta mais nela', async () => {
      send(g, { type: 'recall', id: letter.id });
      await until(a, msg => msg.type === 'recalled' && msg.id === letter.id);
      send(a, { type: 'point', id: letter.id, x: .5, y: .5 });
      assert.equal((await until(a, msg => msg.type === 'error')).error, 'not-found');
    });

    await t.test('ninguém recebeu um ponto que não podia, nem o próprio', async () => {
      await wait(500);   // o que tivesse de chegar já teria chegado
      assert.deepEqual(points(g), [[letter.id, 'j1'], [map.id, 'j2']]);
      assert.deepEqual(points(a), [[letter.id, 'g'], [map.id, 'j2']]);
      assert.deepEqual(points(b), []);
      assert.deepEqual(points(c), [[map.id, 'j2']]);
    });
  } finally {
    send(g, { type: 'end' });
    await until(g, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

// Os mapas: o lugar de cada marcador fica guardado e vai a quem vê o mapa. Cada jogador move o seu, e o Guardião
// move todos.
test('os mapas: cada um move o seu marcador, o Guardião move todos, e só quem vê o mapa recebe', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice(), c: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  const c = await join(code, keys.c, 'Carla');
  const map = { id: newId(), title: 'Mapa MAPA-DE-ANA-E-BENTO', to: ['j1', 'j2'], map: true }, letter = { id: newId(), title: 'Carta', to: 'all' };
  const moveOf = (id, seat, by) => msg => msg.type === 'move' && msg.id === id && msg.seat === seat && msg.by === by;
  const errors = me => me.messages.filter(msg => msg.type === 'error').map(e => e.error);
  const marksAt = async key => (await join(code, key, 'De volta')).room.clues.find(x => x.id === map.id)?.marks;
  let before = 0;   // as mensagens que Carla tinha recebido antes de ver o mapa
  try {
    assert.equal((await show(code, keys.g, map, jpeg('MAPA'))).status, 200);
    assert.equal((await show(code, keys.g, letter, jpeg('CARTA'))).status, 200);
    await until(c, msg => msg.type === 'clue' && msg.clue.id === letter.id);

    await t.test('quem vê o mapa recebe que é um mapa, ainda sem marcadores; quem não vê, só o sinal', async () => {
      for (const me of [g, a, b]) {
        const { clue } = await until(me, msg => msg.type === 'clue' && msg.clue.id === map.id);
        assert.deepEqual([clue.map, clue.marks], [true, {}]);
      }
      assert.deepEqual(Object.keys((await until(c, msg => msg.type === 'clue' && msg.clue.id === map.id)).clue).sort(), SIGN);
      assert.ok(!('map' in (await until(a, msg => msg.type === 'clue' && msg.clue.id === letter.id)).clue));
    });

    await t.test('Ana move o dela: o Guardião e Bento recebem; Carla, não', async () => {
      send(a, { type: 'move', id: map.id, seat: 'j1', x: .25, y: 1 / 3 });
      for (const me of [g, b]) {
        assert.deepEqual(await until(me, moveOf(map.id, 'j1', 'j1')), { type: 'move', id: map.id, seat: 'j1', x: .25, y: .3333, by: 'j1' });
      }
    });

    await t.test('Ana não move o de Bento; o Guardião move', async () => {
      send(a, { type: 'move', id: map.id, seat: 'j2', x: .5, y: .5 });
      assert.equal((await until(a, msg => msg.type === 'error')).error, 'not-yours');
      send(g, { type: 'move', id: map.id, seat: 'j2', x: .75, y: .5 });
      for (const me of [a, b]) assert.equal((await until(me, moveOf(map.id, 'j2', 'g'))).x, .75);
    });

    await t.test('o que não serve é recusado', async () => {
      send(g, { type: 'move', id: map.id, seat: 'j3', x: .5, y: .5 });       // Carla não vê o mapa
      send(g, { type: 'move', id: map.id, seat: 'j9', x: .5, y: .5 });       // ninguém senta em j9
      send(c, { type: 'move', id: map.id, seat: 'j3', x: .5, y: .5 });       // quem não vê o mapa não move nada nele
      send(b, { type: 'move', id: letter.id, seat: 'j2', x: .5, y: .5 });    // a carta não é um mapa
      send(b, { type: 'move', id: map.id, seat: 'j2', x: 1.5, y: .5 });
      for (const end = Date.now() + 4000; errors(g).length + errors(c).length + errors(b).length < 5 && Date.now() < end;) await wait(15);
      assert.deepEqual([errors(g), errors(c), errors(b)], [['invalid', 'invalid'], ['not-found'], ['not-found', 'invalid']]);
    });

    await t.test('quem volta encontra cada marcador onde ele parou; fora do mapa, ele sai', async () => {
      assert.deepEqual(await marksAt(keys.a), { j1: [.25, .3333], j2: [.75, .5] });
      send(b, { type: 'move', id: map.id, seat: 'j2', x: null, y: null });
      assert.deepEqual(await until(g, moveOf(map.id, 'j2', 'j2')), { type: 'move', id: map.id, seat: 'j2', x: null, y: null, by: 'j2' });
      assert.deepEqual(await marksAt(keys.g), { j1: [.25, .3333] });
    });

    await t.test('mostrado também a Carla: ela recebe o mapa com os marcadores e move o dela', async () => {
      before = c.messages.length;
      assert.equal((await show(code, keys.g, { ...map, to: ['j3'] })).status, 200);
      const { clue } = await until(c, msg => msg.type === 'clue' && msg.clue.id === map.id && msg.clue.title);
      assert.deepEqual([clue.map, clue.marks, clue.to], [true, { j1: [.25, .3333] }, ['j1', 'j2', 'j3']]);
      send(c, { type: 'move', id: map.id, seat: 'j3', x: 0, y: 1 });
      for (const me of [g, a, b]) await until(me, moveOf(map.id, 'j3', 'j3'));
    });

    await t.test('deixando de ser mapa, os marcadores só somem; de volta, estão lá', async () => {
      assert.equal((await show(code, keys.g, { ...map, map: false })).status, 200);
      assert.ok(!('map' in (await until(a, msg => msg.type === 'clue' && msg.clue.id === map.id && !msg.clue.map)).clue));
      send(a, { type: 'move', id: map.id, seat: 'j1', x: .5, y: .5 });
      for (const end = Date.now() + 4000; errors(a).length < 2 && Date.now() < end;) await wait(15);
      assert.deepEqual(errors(a), ['not-yours', 'not-found']);
      assert.equal((await show(code, keys.g, map)).status, 200);
      assert.deepEqual(await marksAt(keys.c), { j1: [.25, .3333], j3: [0, 1] });
    });

    await t.test('quem é tirado da mesa sai dos mapas', async () => {
      send(g, { type: 'remove', seat: 'j3' });
      await until(c, msg => msg.type === 'removed');
      assert.deepEqual(await marksAt(keys.g), { j1: [.25, .3333] });
    });

    await t.test('recolhido e mostrado de novo, o mapa começa sem marcadores', async () => {
      send(g, { type: 'recall', id: map.id });
      await until(a, msg => msg.type === 'recalled' && msg.id === map.id);
      assert.equal((await show(code, keys.g, map, jpeg('MAPA'))).status, 200);
      assert.deepEqual(await marksAt(keys.a), {});
    });

    await t.test('Carla não recebeu nada do mapa antes de poder ver, e ninguém recebeu a própria jogada', () => {
      assert.ok(!c.raw.slice(0, before).join('\n').includes('MAPA-DE-ANA-E-BENTO'));
      assert.ok(!c.messages.slice(0, before).some(msg => msg.type === 'move'));
      assert.ok(!a.messages.some(moveOf(map.id, 'j1', 'j1')));
      assert.ok(!b.messages.some(moveOf(map.id, 'j2', 'j2')));
    });
  } finally {
    send(g, { type: 'end' });
    await until(g, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

// Os retratos: o jogador põe o dele; a lista de quem está na mesa leva o resumo, e qualquer um na mesa baixa a imagem.
function face(code, device, image) {
  const form = new FormData();
  form.append('data', JSON.stringify({ device }));
  if (image) form.append('image', image);
  return ask(code, 'face', form);
}
const faceOf = (code, device, seat) => ask(code, 'face-image', JSON.stringify({ device, seat }));

test('os retratos: só de jogador, e todos na mesa veem', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice(), b: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião');
  const a = await join(code, keys.a, 'Ana');
  const b = await join(code, keys.b, 'Bento');
  const faceIn = (me, seat, hash) => msg => msg.type === 'members' && msg.members.find(m => m.seat === seat)?.face === hash;
  let hash = '';
  try {
    await t.test('Ana põe o dela: todos recebem o resumo e baixam a imagem', async () => {
      const sent = await face(code, keys.a, jpeg('ROSTO-DA-ANA', 20000));
      assert.equal(sent.status, 200, sent.text);
      hash = JSON.parse(sent.text).face;
      assert.match(hash, /^[0-9a-f]{12}$/);
      for (const me of [g, a, b]) await until(me, faceIn(me, 'j1', hash));
      for (const key of [keys.g, keys.b]) {
        const got = await faceOf(code, key, 'j1');
        assert.deepEqual([got.status, got.type, got.bytes.length], [200, 'image/jpeg', 20000 + 4 + 'ROSTO-DA-ANA'.length]);
      }
      const back = await join(code, keys.b, 'Bento');
      assert.equal(back.room.members.find(m => m.seat === 'j1').face, hash);
    });

    await t.test('o que não serve é recusado', async () => {
      assert.equal((await face(code, keys.g, jpeg('GUARDIAO'))).error, 'players-only');
      assert.equal((await face(code, keys.b, new Blob(['<svg/>']))).error, 'invalid');
      assert.equal((await face(code, keys.b, jpeg('x', 66000))).error, 'invalid');   // passa do limite do retrato, mas não do pedido
      assert.equal((await face(code, keys.b, jpeg('x', 100000))).error, 'too-big');
      assert.equal((await face(code, newDevice(), jpeg('x'))).status, 403);
      for (const seat of ['j2', 'g', 'j9', 7]) assert.deepEqual([(await faceOf(code, keys.a, seat)).error], ['not-found'], String(seat));
    });

    await t.test('Ana tira o dela', async () => {
      assert.equal(JSON.parse((await face(code, keys.a)).text).face, null);
      await until(g, msg => msg.type === 'members' && !('face' in msg.members.find(m => m.seat === 'j1')));
      assert.equal((await faceOf(code, keys.b, 'j1')).error, 'not-found');
    });

    await t.test('quem é tirado da mesa leva o retrato junto', async () => {
      assert.equal((await face(code, keys.b, jpeg('ROSTO-DO-BENTO'))).status, 200);
      send(g, { type: 'remove', seat: 'j2' });
      await until(b, msg => msg.type === 'removed');
      assert.equal((await faceOf(code, keys.g, 'j2')).error, 'not-found');
      assert.equal((await faceOf(code, keys.b, 'j1')).error, 'removed');
    });

    await t.test('pela conexão ao vivo, nenhuma imagem', () => {
      for (const d of devices) assert.ok(!d.raw.join('\n').includes('ROSTO-D'));
    });
  } finally {
    send(g, { type: 'end' });
    await until(g, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

// Perto do limite de tamanho, várias vezes seguidas: no Cloudflare, cada pedido tem um tempo de processamento
// limitado (no plano gratuito, a documentação não deixa claro quanto, para as salas). Os bytes voltam iguais.
test('as pistas: imagens perto do limite vão e voltam inteiras, várias vezes', { skip: !BASE && 'defina MESA_URL' }, async t => {
  const keys = { g: newDevice(), a: newDevice() };
  const code = await createRoom(keys.g);
  const g = await join(code, keys.g, 'Guardião');
  await join(code, keys.a, 'Ana');
  const times = [];
  try {
    for (let i = 0; i < 10; i++) {
      const bytes = new Uint8Array(1480000);   // bytes sorteados (como uma foto, que o JPEG não consegue encolher)
      bytes.set([0xff, 0xd8, 0xff, 0xe0]);
      for (let k = 4, x = i * 2654435761 + 1; k < bytes.length; k++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; bytes[k] = x >>> 24; }
      const id = newId(), start = Date.now();
      const sent = await show(code, keys.g, { id, title: `Imagem ${i + 1}`, to: 'all' }, new Blob([bytes], { type: 'image/jpeg' }));
      assert.equal(sent.status, 200, sent.text);
      const got = await imageOf(code, keys.a, id);
      times.push(Date.now() - start);
      assert.equal(got.status, 200, got.text.slice(0, 200));
      assert.ok(Buffer.from(got.bytes).equals(Buffer.from(bytes)), `a imagem ${i + 1} voltou diferente`);
    }
    t.diagnostic(`mostrar e baixar 1,48 MB: ${times.join(', ')} ms`);
  } finally {
    send(g, { type: 'end' });
    await until(g, msg => msg.type === 'ended');
    for (const d of devices) d.ws.close();
  }
});

test('mesa criada sem a regra (app antigo): os valores ficam protegidos', { skip: !BASE && 'defina MESA_URL' }, async () => {
  const key = newDevice(), code = await createRoom(key);
  const g = await join(code, key, 'Guardião');
  try {
    assert.deepEqual(g.room.rules, { counters: 'guardian' });
    send(g, { type: 'end' });
    await until(g, msg => msg.type === 'ended');
  } finally {
    for (const d of devices) d.ws.close();
  }
});

test('a sala se apaga sozinha depois do tempo sem uso', { skip: !(BASE && IDLE) && 'defina MESA_URL e MESA_INATIVIDADE' }, async () => {
  const key = newDevice(), code = await createRoom(key);
  const g = await join(code, key, 'Guardião');
  assert.equal(g.room.you, 'g');
  assert.equal((await until(g, msg => msg.type === 'ended', (IDLE + 15) * 1000)).reason, 'idle');
  assert.equal((await join(code, key, 'Guardião')).error, 'room-not-found');
  for (const d of devices) d.ws.close();
});
