// Testes da ficha do investigador, sem navegador: node --test tests/
// As contas (src/themes/arkham/sheet.js) e o arquivo em Markdown (sheet-file.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/themes/arkham/sheet.js';
import { toMarkdown, fromMarkdown, fileName } from '../src/themes/arkham/sheet-file.js';

const extra = (sheet, name, fields = {}) => Object.assign(S.addExtra(sheet, S.EXTRAS.find(e => e.name === name)), fields);

test('Dano Extra e Corpo, pela soma de FOR e TAM', () => {
  const at = sum => { const b = S.damageBonus(sum); return `${b.damage} ${b.build}`; };
  assert.equal(at(2), '−2 -2');
  assert.equal(at(64), '−2 -2');
  assert.equal(at(65), '−1 -1');
  assert.equal(at(84), '−1 -1');
  assert.equal(at(85), 'Nenhum 0');
  assert.equal(at(124), 'Nenhum 0');
  assert.equal(at(125), '+1d4 1');
  assert.equal(at(164), '+1d4 1');
  assert.equal(at(165), '+1d6 2');
  assert.equal(at(204), '+1d6 2');
  assert.equal(at(205), '+2d6 3');
  assert.equal(at(284), '+2d6 3');
  assert.equal(at(285), '+3d6 4');
  assert.equal(at(365), '+4d6 5');
});

test('Movimento: FOR e DES contra TAM, e a idade', () => {
  assert.equal(S.movement(40, 50, 60), 7);
  assert.equal(S.movement(70, 65, 60), 9);
  assert.equal(S.movement(60, 50, 60), 8);   // FOR igual ao TAM não é menor
  assert.equal(S.movement(70, 50, 60), 8);
  assert.equal(S.movement(70, 70, 60, 39), 9);
  assert.equal(S.movement(70, 70, 60, 40), 8);
  assert.equal(S.movement(70, 70, 60, 49), 8);
  assert.equal(S.movement(70, 70, 60, 50), 7);
  assert.equal(S.movement(70, 70, 60, 80), 4);
  assert.equal(S.movement(70, 70, 60, 95), 4);   // até 5 a menos
});

test('PV, PM e SAN saem das características e do Mythos', () => {
  const sheet = S.emptySheet();
  assert.deepEqual(S.sheetCounters(sheet), { hp: null, san: null, luck: { max: 99, start: null }, mp: null });
  sheet.chars = { con: 50, siz: 65, pow: 56, str: 50 };
  sheet.info.age = '42';
  let d = S.derived(sheet);
  assert.equal(d.hp, 11);           // (50 + 65) / 10, para baixo
  assert.equal(d.mp, 11);           // 56 / 5, para baixo
  assert.equal(d.sanStart, 56);
  assert.equal(d.sanMax, 99);
  assert.equal(d.damage, 'Nenhum');   // FOR + TAM = 115
  sheet.skills.mythos = { value: 4 };
  d = S.derived(sheet);
  assert.equal(d.sanMax, 95);
  assert.equal(d.move, null);       // falta a DES
  assert.deepEqual(S.sheetCounters(sheet).san, { max: 95, start: 56 });
});

test('as perícias de cada época', () => {
  const names = (era, skills) => S.skillsFor(era, skills).map(s => s.id);
  assert.ok(names('1920').includes('ride'));
  assert.ok(!names('1920').includes('electronics') && !names('1920').includes('computer'));
  assert.ok(names('moderna').includes('electronics') && names('moderna').includes('computer'));
  assert.ok(!names('moderna').includes('ride'));
  assert.ok(names('moderna', { ride: { value: 40 } }).includes('ride'));          // Cavalgar escrita continua à vista
  assert.ok(!names('1920', { computer: { value: 40 } }).includes('computer'));    // Usar Computadores não existe em 1920
  assert.equal(S.SKILLS.find(s => s.id === 'swim').base, 20);                     // a lista do livro, e não a ficha impressa
  assert.equal(S.SKILLS.find(s => s.id === 'history').base, 5);
  assert.equal(S.SKILLS.find(s => s.id === 'psychology').base, 10);
  assert.ok(S.extrasFor('moderna').some(e => e.name === 'Cavalgar'));
  assert.ok(!S.extrasFor('1920').some(e => e.name === 'Cavalgar'));
});

test('pontos de perícia: ocupação, interesse pessoal e distribuídos', () => {
  const sheet = S.emptySheet('1920');
  sheet.chars = { edu: 70, dex: 60, int: 65 };
  sheet.skills = {
    listen: { value: 50 },        // +30
    dodge: { value: 45 },         // metade da DES é 30: +15
    mythos: { value: 10 },        // não conta
    credit: { value: 40 },        // +40 (comprado com os pontos de ocupação)
    ownLanguage: { value: 70 },   // igual à EDU: +0
    stealth: { value: 10 },       // abaixo do inicial: não desconta
    computer: { value: 50 }       // não existe em 1920
  };
  extra(sheet, 'Lutar (Espadas)', { value: 35 });   // +15
  let p = S.points(sheet);
  assert.equal(p.occupation, 280);
  assert.equal(p.personal, 130);
  assert.equal(p.total, 410);
  assert.equal(p.spent, 100);
  sheet.occupation = { formula: 'dex' };
  assert.equal(S.points(sheet).occupation, 260);
  sheet.occupation = { formula: 'other' };
  p = S.points(sheet);
  assert.equal(p.occupation, null);
  assert.equal(p.total, 130);
  sheet.occupation.points = 300;
  assert.equal(S.points(sheet).total, 430);
});

test('os valores da mesa acompanham a ficha', () => {
  const after = { hp: { max: 12, start: 12 }, san: { max: 99, start: 60 }, luck: { max: 99, start: null }, mp: { max: 12, start: 12 } };
  // ficha nova: cada valor começa no inicial; a Sorte espera ser escrita
  assert.deepEqual(S.followSheet({}, null, after), { hp: { max: 12, cur: 12 }, san: { max: 99, cur: 60 }, mp: { max: 12, cur: 12 } });
  // corrigindo a ficha ainda no começo: acompanha
  const before = after, next = { ...after, hp: { max: 13, start: 13 }, san: { max: 99, start: 65 } };
  assert.deepEqual(S.followSheet({ hp: { max: 12, cur: 12 }, san: { max: 99, cur: 60 } }, before, next),
    { hp: { max: 13, cur: 13 }, san: { max: 99, cur: 65 }, mp: { max: 12, cur: 12 } });   // o PM ainda não existia: começa cheio
  // no meio do jogo: o atual fica onde está
  assert.deepEqual(S.followSheet({ hp: { max: 12, cur: 8 }, san: { max: 99, cur: 52 } }, before, next),
    { hp: { max: 13, cur: 8 }, san: { max: 99, cur: 52 }, mp: { max: 12, cur: 12 } });
  // valores escritos à mão antes da ficha: o máximo vem da ficha; o PV cheio continua cheio
  assert.deepEqual(S.followSheet({ hp: { max: 11, cur: 11 }, san: { max: 60, cur: 60 }, luck: { max: 60, cur: 45 } }, null, after),
    { hp: { max: 12, cur: 12 }, san: { max: 99, cur: 60 }, luck: { max: 99, cur: 45 }, mp: { max: 12, cur: 12 } });
  // o máximo que diminui leva o atual junto
  assert.deepEqual(S.followSheet({ san: { max: 99, cur: 70 } }, after, { ...after, san: { max: 60, start: 60 } }).san, { max: 60, cur: 60 });
  // sem o valor na ficha (falta uma característica), fica como está
  assert.deepEqual(S.followSheet({ hp: { max: 11, cur: 4 } }, null, { hp: null }), { hp: { max: 11, cur: 4 } });
});

test('a ficha guardada ou lida de fora fica só com o que vale', () => {
  const s = S.cleanSheet({
    era: 'xx', info: { player: '  Ana   Maria ', age: 'quarenta', sex: 42 }, chars: { str: 50, dex: -5, int: 1000, con: '50', foo: 3 },
    skills: { listen: { value: 50, check: 'yes', spec: 'x' }, mythos: { value: 5, check: true }, science: { spec: '  Química  ' }, nope: { value: 1 } },
    extra: [{ id: 'x1', name: 'A', base: 5 }, { id: 'x1', name: 'B', base: 5 }, { name: '', base: 1 }, { name: '', base: 1, custom: true },
      { name: 'C', base: -1 }, 'lixo'],
    occupation: { formula: 'other', points: 300 }
  });
  assert.equal(s.era, '1920');
  assert.deepEqual(s.info, { player: 'Ana Maria' });
  assert.deepEqual(s.chars, { str: 50 });
  assert.deepEqual(s.skills, { listen: { value: 50 }, mythos: { value: 5 }, science: { spec: 'Química' } });
  assert.deepEqual(s.extra.map(e => `${e.id} ${e.name}`), ['x1 A', 'x2 B', 'x3 ']);
  assert.deepEqual(s.occupation, { formula: 'other', points: 300 });
  assert.deepEqual(S.cleanSheet('lixo'), S.emptySheet());
});

test('armas: o valor vem da perícia, a da ficha ou a da lista do livro', () => {
  const sheet = S.emptySheet('1920'), at = skill => S.weaponValue(sheet, { skill });
  assert.equal(S.weaponValue(sheet, S.UNARMED), 25);       // Lutar (Briga), em branco: o valor inicial
  sheet.skills.brawl = { value: 60 };
  assert.equal(S.weaponValue(sheet, S.UNARMED), 60);
  assert.equal(at('Armas de Fogo (Pistolas)'), 20);
  assert.equal(at('Lutar (Espadas)'), 20);                 // fora da ficha: o valor inicial da lista
  extra(sheet, 'Lutar (Espadas)', { value: 45 });
  assert.equal(at('Lutar (Espadas)'), 45);
  extra(sheet, '', { name: 'Boleadeira', value: 33 });      // uma perícia escrita à mão
  assert.equal(at('Boleadeira'), 33);
  assert.equal(at('Escutar'), null);
  assert.equal(S.weaponValue(sheet, {}), null);
  const { here, rest } = S.weaponSkills(sheet);
  assert.deepEqual(here.map(s => s.name), ['Armas de Fogo (Pistolas)', 'Armas de Fogo (Rifles/Espingardas)', 'Arremessar', 'Lutar (Briga)',
    'Lutar (Espadas)', 'Boleadeira']);
  assert.ok(rest.some(s => s.name === 'Armas de Fogo (Submetralhadoras)') && !rest.some(s => s.name === 'Lutar (Espadas)'));
  for (let i = 0; i < S.MAX_WEAPONS; i++) assert.equal(S.addWeapon(sheet).id, `w${i + 1}`);
  assert.equal(S.addWeapon(sheet), null);
});

test('armas: o Dano Extra no lugar do DX', () => {
  assert.equal(S.damageWith('1d3 + DX', '+1d4'), '1d3 + 1d4');
  assert.equal(S.damageWith('1d8+dx', '−1'), '1d8 − 1');
  assert.equal(S.damageWith('1d8 + DX', 'Nenhum'), '1d8');
  assert.equal(S.damageWith('1d8+DX ou 1d10+DX', '+2d6'), '1d8 + 2d6 ou 1d10 + 2d6');
  for (const [text, bonus] of [['1d10', '+1d4'], ['1d8+DX/2', '+1d4'], ['1d8 + DX / 2', '+1d4'], ['1d8 + DX', null], [undefined, '+1d4']]) {
    assert.equal(S.damageWith(text, bonus), null, String(text));
  }
});

test('o dinheiro sai do Nível de Crédito e da época', () => {
  const at = (era, value) => { const w = S.wealth({ era, skills: { credit: { value } } }); return w && [w.spending, w.cash, w.assets].join(' · '); };
  assert.equal(S.wealth(S.emptySheet()), null);
  assert.equal(at('1920', 0), 'US$ 0,50 · US$ 0,50 · nenhum');
  assert.equal(at('1920', 9), 'US$ 2 · US$ 9 · US$ 90');
  assert.equal(at('1920', 10), 'US$ 10 · US$ 20 · US$ 500');
  assert.equal(at('1920', 49), 'US$ 10 · US$ 98 · US$ 2.450');
  assert.equal(at('1920', 70), 'US$ 50 · US$ 350 · US$ 35.000');
  assert.equal(at('1920', 98), 'US$ 250 · US$ 1.960 · US$ 196.000');
  assert.equal(at('1920', 99), 'US$ 5.000 · US$ 50.000 · US$ 5 milhões ou mais');
  assert.equal(at('moderna', 0), 'US$ 10 · US$ 10 · nenhum');
  assert.equal(at('moderna', 9), 'US$ 40 · US$ 180 · US$ 1.800');
  assert.equal(at('moderna', 49), 'US$ 200 · US$ 1.960 · US$ 49.000');
  assert.equal(at('moderna', 50), 'US$ 1.000 · US$ 5.000 · US$ 500.000');
  assert.equal(at('moderna', 98), 'US$ 5.000 · US$ 39.200 · US$ 3.920.000');
});

test('armas, antecedentes, equipamento e dinheiro: só o que vale fica guardado', () => {
  const s = S.cleanSheet({
    weapons: [{ id: 'w2', name: '  Revólver   .38 ', damage: '1d10', foo: 1 }, { id: 'w2', skill: 'Lutar (Espadas)' }, { id: 'w9' }, 'lixo', null, { name: 5, ammo: '6' }],
    story: { description: ' Alta. \r\n\r\n\r\n\r\n  Óculos   redondos. ', traits: 7, nope: 'x', phobias: '   ' },
    gear: 'Lanterna\t\n  Caderno  ', money: { cash: ' US$  12 ', spending: 3, details: 'Casa\n\nCarro' }
  });
  assert.deepEqual(s.weapons, [{ id: 'w2', name: 'Revólver .38', damage: '1d10' }, { id: 'w1', skill: 'Lutar (Espadas)' }, { id: 'w3', ammo: '6' }]);
  assert.deepEqual(s.story, { description: 'Alta.\n\nÓculos redondos.' });
  assert.equal(s.gear, 'Lanterna\nCaderno');
  assert.deepEqual(s.money, { cash: 'US$ 12', details: 'Casa\n\nCarro' });
  const full = S.cleanSheet({ weapons: Array.from({ length: 30 }, () => ({ name: 'A'.repeat(99) })), story: { people: 'é'.repeat(5000) }, gear: 'x\n'.repeat(5000) });
  assert.equal(full.weapons.length, S.MAX_WEAPONS);
  assert.equal(full.weapons[0].name.length, 30);
  assert.equal(full.story.people.length, S.MAX_STORY);
  assert.ok(full.gear.length <= S.MAX_GEAR);
  // uma ficha de antes deste envio, sem nada disso, continua valendo
  const { weapons, story, gear, money, ...old } = S.emptySheet('moderna');
  assert.deepEqual(S.cleanSheet(old), S.emptySheet('moderna'));
});

function sample() {
  const sheet = S.emptySheet('moderna');
  sheet.info = { player: 'Weberson', occupation: 'Antiquário', age: '42', residence: 'Arkham' };
  sheet.chars = { str: 50, dex: 60, int: 65, con: 55, app: 45, pow: 70, siz: 65, edu: 75 };
  sheet.skills = {
    listen: { value: 50, check: true },
    dodge: { value: 45 },
    science: { value: 41, spec: 'Química' },
    otherLanguage: { value: 31, spec: 'Inglês' },
    pilot: { spec: 'Aeronave' },
    computer: { value: 35 },
    mythos: { value: 4 },
    credit: { value: 40 }
  };
  extra(sheet, 'Lutar (Espadas)', { value: 40 });
  extra(sheet, 'Língua (Outra)', { spec: 'Latim', value: 21, check: true });
  extra(sheet, '', { name: 'Cartografia', value: 30 });   // "Outra perícia…": o nome escrito à mão
  extra(sheet, 'Ciência (Física)', { value: 11 });
  sheet.occupation = { formula: 'dex' };
  Object.assign(S.addWeapon(sheet), { name: 'Revólver .38', skill: 'Armas de Fogo (Pistolas)', damage: '1d10', range: '15 m', attacks: '1 (3)', ammo: '6', malfunction: '100' });
  Object.assign(S.addWeapon(sheet), { name: 'Bengala-espada', skill: 'Lutar (Espadas)', damage: '1d6 + DX' });
  sheet.story = {
    description: 'Alta, cabelos presos.\nÓculos redondos.\n\nManca da perna esquerda.', beliefs: '# não é um título\n| nem uma tabela |\n\\# nem isto',
    traits: 'Curiosidade sem freio', encounters: '- um vulto no farol\n- a coisa do poço'
  };
  sheet.gear = 'Lanterna\nCaderno de campo\n\n- Corda (10 m)\n#1 da lista';
  sheet.money = { cash: 'US$ 12', details: 'Casa em French Hill.\nCarro velho.' };
  return S.cleanSheet(sheet);
}
const counters = { hp: { max: 12, cur: 9 }, san: { max: 95, cur: 60 }, luck: { max: 99, cur: 55 }, mp: { max: 14, cur: 14 } };

test('Markdown: a ficha vai e volta igual', () => {
  const sheet = sample();
  const text = toMarkdown({ name: 'Ana Souza', sheet, counters });
  assert.match(text, /^# Ana Souza$/m);
  assert.match(text, /^\| PV \(Pontos de Vida\) \| 12 \| 9 \|$/m);
  assert.match(text, /^\| Escutar \| 50 \| 25 \| 10 \| 20 \| x \|$/m);
  assert.match(text, /^\| Ciência \(Química\) \| 41 \| 20 \| 8 \| 1 \|  \|$/m);
  assert.match(text, /^\| Dano Extra \| Nenhum \|$/m);
  assert.match(text, /^\| Ocupação \(EDU × 2 \+ DES × 2\) \| 270 \|$/m);
  assert.match(text, /^\| Desarmado \| Lutar \(Briga\) \| 25 \| 12 \| 5 \| 1d3 \+ DX \|  \| 1 \|  \|  \|$/m);
  assert.match(text, /^\| Bengala-espada \| Lutar \(Espadas\) \| 40 \| 20 \| 8 \| 1d6 \+ DX \|/m);
  assert.match(text, /^\| Nível de gastos \| US\$ 200 \| US\$ 200 \|$/m);
  assert.match(text, /^\| Dinheiro \| US\$ 12 \| US\$ 1.600 \|$/m);
  assert.match(text, /^### Fobias e manias$/m);
  assert.match(text, /^- Caderno de campo$/m);
  const back = fromMarkdown(text);
  assert.equal(back.name, 'Ana Souza');
  assert.deepEqual(back.sheet, sheet);
  assert.deepEqual(back.counters, counters);
  assert.deepEqual(fromMarkdown(text.replace(/\n/g, '\r\n')).sheet, sheet);   // arquivo salvo no Windows
  assert.deepEqual(fromMarkdown(text.replace(/ +$/gm, '')).sheet, sheet);       // um editor que tira os espaços do fim das linhas
  const blank = S.emptySheet('moderna');
  assert.deepEqual(fromMarkdown(toMarkdown({ name: 'Zé', sheet: blank })).sheet, blank);
});

test('Markdown: o retrato vai dentro do arquivo e volta', () => {
  const sheet = sample(), face = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q==';
  const text = toMarkdown({ name: 'Ana Souza', sheet, counters, face });
  assert.match(text, /^!\[Retrato\]\(data:image\/jpeg;base64,\/9j\/4AAQ/m);
  const back = fromMarkdown(text);
  assert.equal(back.face, face);
  assert.deepEqual(back.sheet, sheet);   // a imagem não entra em nenhum texto da ficha
  assert.deepEqual(fromMarkdown(text.replace(/\n/g, '\r\n')).face, face);
  assert.ok(!('face' in fromMarkdown(toMarkdown({ name: 'Ana Souza', sheet, counters }))));
  assert.ok(!toMarkdown({ name: 'Ana', sheet, face: 'data:image/png;base64,iVBORw0KGgo=' }).includes('!['));   // só JPEG
  // uma imagem de fora, posta num editor, não é o retrato; um retrato estragado é deixado de lado
  assert.ok(!('face' in fromMarkdown(text.replace(face, 'https://exemplo.com/a.jpg'))));
  assert.ok(!('face' in fromMarkdown(text.replace(face, 'data:image/jpeg;base64,/9j/<script>'))));
});

test('Markdown: as armas e os textos mudados num editor', () => {
  let text = toMarkdown({ name: 'Ana Souza', sheet: sample(), counters });
  text = text.replace('| Desarmado | Lutar (Briga) | 25 |', '| Desarmado | Lutar (Briga) | 99 |')
    .replace(/^\| Bengala-espada .*$/m, '| Adaga | arremessar |  |  |  | 1d4 + 2 + DX/2 | — | 1 |\n| Desarmado | Lutar (Karatê) |')
    .replace('### Fobias e manias\n', '### Fobias e manias\n\nMedo de altura,\ndesde o farol.\n')
    .replace('- Caderno de campo', '* Caderno\nLápis')
    .replace('| Patrimônio | US$ 40.000 |', '| Patrimônio | uma casa |').replace('| Nível de Crédito | 40 |', '| Nível de Crédito | 60 |');
  const { sheet } = fromMarkdown(text);
  assert.deepEqual(sheet.weapons.slice(1), [{ id: 'w2', name: 'Adaga', skill: 'Arremessar', damage: '1d4 + 2 + DX/2', attacks: '1' },
    { id: 'w3', name: 'Desarmado', skill: 'Lutar (Karatê)' }]);
  assert.equal(S.weaponValue(sheet, S.UNARMED), 25, 'o valor da arma é o da perícia, e não o da tabela das armas');
  assert.equal(sheet.story.phobias, 'Medo de altura,\ndesde o farol.');
  assert.equal(sheet.gear, 'Lanterna\nCaderno\nLápis\n\n- Corda (10 m)\n#1 da lista');
  assert.deepEqual(sheet.money, { cash: 'US$ 12', assets: 'uma casa', details: 'Casa em French Hill.\nCarro velho.' });   // o gasto segue o Nível de Crédito novo
  assert.equal(S.wealth(sheet).spending, 'US$ 1.000');
});

test('Markdown mudado num editor de texto', () => {
  let text = toMarkdown({ name: 'Ana Souza', sheet: sample(), counters });
  text = text.replace('| FOR (Força) | 50 | 25 | 10 |', '| FOR | 60 |  |  |')
    .replace('| Escutar | 50 |', '| Escutar | 55% |')
    .replace('| Cartografia | 30 | 15 | 6 | 1 |  |', '| Astrologia | 12 | | | 5 | sim |')
    .replace('| SAN (Sanidade) | 95 | 60 |', '| SAN | 95 | 58 |');
  const back = fromMarkdown(text);
  assert.equal(back.sheet.chars.str, 60);
  assert.deepEqual(back.sheet.skills.listen, { value: 55, check: true });
  assert.deepEqual(back.sheet.extra.find(e => e.name === 'Astrologia'), { id: 'x3', name: 'Astrologia', base: 5, custom: true, value: 12, check: true });
  assert.deepEqual(back.counters.san, { max: 95, cur: 58 });

  const mini = fromMarkdown('# João\n\n| Característica | Valor |\n|---|---|\n| FOR | 70 |\n| TAM | 80 |\n\n' +
    '| Perícia | Valor |\n|---|---|\n| Lutar (Espadas) | 50 |\n| Ciência (Biologia) | 30 |\n| Escutar | 20 |\n');
  assert.equal(mini.name, 'João');
  assert.equal(mini.sheet.era, '1920');
  assert.deepEqual(mini.sheet.chars, { str: 70, siz: 80 });
  assert.deepEqual(mini.sheet.skills, { science: { value: 30, spec: 'Biologia' } });   // Escutar 20 é o inicial
  assert.deepEqual(mini.sheet.extra, [{ id: 'x1', name: 'Lutar (Espadas)', base: 20, value: 50 }]);
  assert.deepEqual(mini.counters, {});
});

test('um arquivo que não é ficha', () => {
  assert.throws(() => fromMarkdown('# Lista de compras\n\n- pão\n- café\n'));
  assert.throws(() => fromMarkdown(''));
  assert.equal(fileName('Ana / Souza?'), 'Ana Souza - ficha.md');
  assert.equal(fileName('  '), 'investigador - ficha.md');
  assert.equal(fileName('Ana', 'pdf'), 'Ana - ficha.pdf');
});
