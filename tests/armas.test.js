import test from 'node:test';
import assert from 'node:assert/strict';
import { damageRolls, hasDice, malfunctionAt } from '../src/themes/arkham/damage.js';
import { tests, kinds } from '../src/themes/arkham/rules.js';
import { createFormulas } from '../src/core/formula.js';
import * as S from '../src/themes/arkham/sheet.js';
import { bounds } from '../server/room.js';

// As armas roladas pela ficha: o dano escrito à mão virando dados, o ataque e o dano extremo. O dano extremo e o
// "Defeito" são da página de regras da Chaosium (o capítulo de combate do livro ainda não foi conferido).

const F = createFormulas(kinds);
const one = (text, bonus = 'Nenhum') => { const [r, ...more] = damageRolls(text, bonus); assert.deepEqual(more, [], text); return r; };
const formula = (text, bonus) => one(text, bonus)?.formula;

test('O maior total de uma fórmula', () => {
  const max = text => F.max(F.parse(text));
  assert.equal(max('1d10'), 10);
  assert.equal(max('2d6+4'), 16);
  assert.equal(max('1d3+1d4'), 7);      // o d3 é um d6 que vale até 3
  assert.equal(max('1d8-2'), 6);
  for (const t of ['1d3', '3d6+6', '2d4+1d20-3', '1d12']) assert.equal(max(t), bounds(t).max, t);   // como a mesa confere
});

test('O dano escrito à mão vira dados, com o Dano Extra no lugar do DX', () => {
  assert.equal(formula('1d10'), '1d10');
  assert.equal(formula('1D10+2'), '1d10 + 2');
  assert.equal(formula(' 2 D 6 + 4 '), '2d6 + 4');
  assert.equal(formula('d6'), '1d6');
  assert.equal(formula('1d3 + DX', '+1d4'), '1d3 + 1d4');
  assert.equal(formula('1D4+2+DX', '+1d6'), '1d4 + 1d6 + 2');
  assert.equal(formula('1d4 + 2 + DX', '+1d4'), '2d4 + 2');      // os dados iguais se juntam
  assert.equal(formula('1d8+bd', '−1'), '1d8 − 1');
  assert.equal(formula('1d8 + DX', '−2'), '1d8 − 2');
  assert.equal(formula('1d8 + DX', 'Nenhum'), '1d8');
  assert.equal(formula('DX + 1d8', '+2d6'), '1d8 + 2d6');
  assert.equal(formula('DX', '+3d6'), '3d6');                     // o esmagar de um monstro
  assert.equal(formula('1d8 - 1'), '1d8 − 1');
  assert.equal(formula('1d8+1d6+3'), '1d8 + 1d6 + 3');
});

test('O que não dá para rolar', () => {
  for (const text of ['', undefined, null, 'especial', '5', 'DX/2', '3 metros']) assert.deepEqual(damageRolls(text, '+1d4'), [], String(text));
  assert.deepEqual(damageRolls('DX', 'Nenhum'), []);
  assert.deepEqual(damageRolls('DX', null), []);
  for (const text of ['10d6', '1d7', '1d100', '1d6 + DX']) assert.deepEqual(damageRolls(text, '+8d6'), [], text);   // mais de 8 dados, ou um dado que não existe
  for (const text of ['10d6', '1D7', '1 d 100', 'd6 - d4']) assert.equal(hasDice(text), true, text);
  for (const text of ['', undefined, 'especial', 'DX', '5', 'BD + 2']) assert.equal(hasDice(text), false, String(text));
});

test('O que o app não entende fica fora da conta, e ele diz o quê', () => {
  const rest = (text, bonus) => { const r = one(text, bonus); return [r.formula, r.rest]; };
  assert.deepEqual(rest('1d6 + fogo'), ['1d6', 'fogo']);
  assert.deepEqual(rest('1d8 + DX', null), ['1d8', 'DX']);                              // faltam FOR e TAM
  for (const text of ['1d8 + ½ DX', '1d8+½DX', '1D8 + metade do DX', '1d8 + DX/2', '1d8+1/2 DX', '1d8 + metade de BD']) {
    assert.deepEqual(rest(text, '+1d4'), ['1d8', 'metade de 1d4'], text);
    assert.deepEqual(rest(text, '−2'), ['1d8', 'metade de −2'], text);
    assert.deepEqual(rest(text, 'Nenhum'), ['1d8', ''], text);                          // metade de nada é nada
    assert.deepEqual(rest(text, null), ['1d8', 'metade do DX'], text);
  }
  assert.deepEqual(rest('1d10 (1d6 no gelo)'), ['1d10', '(1d6 no gelo)']);
  assert.deepEqual(rest('4d6 (10-20 m)'), ['4d6', '(10-20 m)']);                        // um traço que não é uma conta
  assert.deepEqual(rest('1d6x2'), ['1d6', 'x2']);
  assert.deepEqual(rest('4D10/3 metros'), ['4d10', '3 metros']);
  assert.deepEqual(rest('1d6 + semi-automática'), ['1d6', 'semi-automática']);
});

test('Uma espingarda tem um dano para cada distância', () => {
  const list = text => damageRolls(text, '+1d4').map(r => [r.formula, r.max]);
  assert.deepEqual(list('4D6/2D6/1D6'), [['4d6', 24], ['2d6', 12], ['1d6', 6]]);
  assert.deepEqual(list('2d6+2 / 1d6+1 / 1d4'), [['2d6 + 2', 14], ['1d6 + 1', 7], ['1d4', 4]]);
  assert.deepEqual(list('1d8 + DX ou 1d10 + DX'), [['1d8 + 1d4', 12], ['1d10 + 1d4', 14]]);
});

test('O dano de um sucesso extremo com lâmina ou bala: o máximo, mais uma jogada do dano da arma', () => {
  const at = (text, bonus) => { const r = one(text, bonus); return [r.max, r.pierce]; };
  assert.deepEqual(at('1d10'), [10, '1d10 + 10']);                  // a pistola, no exemplo da página: 10 + 1D10
  assert.deepEqual(at('1d4 + DX', '+1d4'), [8, '1d4 + 8']);         // a faca, no exemplo da página: 4 + 4 + 1D4
  assert.deepEqual(at('1d10+2'), [12, '1d10 + 14']);                // 12, mais 1d10 + 2
  assert.deepEqual(at('1d4+2+DX', '+1d4'), [10, '1d4 + 12']);       // a segunda jogada não leva o Dano Extra
  assert.deepEqual(at('1d8 + DX', '−2'), [6, '1d8 + 6']);
  assert.deepEqual(at('DX', '+2d6'), [12, null]);                   // só o Dano Extra: não há o que jogar de novo
  assert.deepEqual(at('8d12'), [96, '8d12 + 96']);
  assert.deepEqual(at('8d12+4'), [100, null]);                      // não cabe no número fixo
});

test('Toda conta que o app põe na mesa passa pela conferência da mesa compartilhada', () => {
  for (const bonus of ['−2', '−1', 'Nenhum', '+1d4', '+1d6', '+2d6', '+3d6']) {
    for (const text of ['1d3 + DX', '1D4+2+DX', '1d10', '1D10+2', '2d6+4', '4D6/2D6/1D6', '1d8+1d6+3', '3d6+4', 'DX']) {
      for (const r of damageRolls(text, bonus)) {
        for (const f of [r.formula, r.pierce].filter(Boolean)) {
          const id = F.toSet(F.parse(f)).id, limits = bounds(id);
          assert.ok(limits, `${text} com ${bonus}: ${f}`);
          assert.equal(limits.max, F.max(F.parse(f)), f);
        }
      }
    }
  }
});

test('O número de "Defeito"', () => {
  const list = [['96', 96], ['96-00', 96], ['96–100', 96], ['00', 100], ['100', 100], ['98+', 98], ['88', 88], ['', null], [undefined, null], ['—', null], ['N/A', null]];
  for (const [text, at] of list) assert.equal(malfunctionAt(text), at, String(text));
});

// uma ficha com um revólver, uma faca, uma espingarda e uma arma ainda em branco
function armed() {
  const sheet = S.emptySheet();
  Object.assign(sheet.chars, { str: 70, siz: 65 });   // Dano Extra +1d4
  sheet.skills = { handgun: { value: 45, check: true }, brawl: { value: 60 } };
  const add = fields => Object.assign(S.addWeapon(sheet), fields);
  add({ name: 'Revólver .38', skill: 'Armas de Fogo (Pistolas)', damage: '1D10', malfunction: '100' });
  add({ name: 'Faca', skill: 'Lutar (Briga)', damage: '1d4 + 2 + DX' });
  add({ name: 'Calibre 12', skill: 'Armas de Fogo (Rifles/Espingardas)', damage: '4D6/2D6/1D6', malfunction: '00' });
  add({});
  return sheet;
}

test('O ataque é o teste da perícia da arma, com o nome da arma', () => {
  const sheet = armed(), at = id => S.testOf(sheet, {}, id);
  assert.deepEqual(at('weapon:w1'), {
    name: 'Revólver .38', value: 45, check: true, marks: 'skill:handgun', malfunction: 100,
    next: { id: 'damage:w1', name: 'Dano' }, harm: { max: '10', pierce: '1d10 + 10', next: 'damage:w1:extreme' }
  });
  assert.deepEqual(at('weapon:unarmed'), {
    name: 'Desarmado', value: 60, check: false, marks: 'skill:brawl',
    next: { id: 'damage:unarmed', name: 'Dano' }, harm: { max: '7', pierce: null, next: 'damage:unarmed' }   // um soco não perfura
  });
  assert.equal(at('weapon:w2').harm.pierce, '1d4 + 12');
  assert.deepEqual(at('weapon:w3').harm, { max: '24/12/6', pierce: null, next: 'damage:w3' });
  assert.equal(at('weapon:w3').value, 25);                       // sem nada escrito, o valor inicial da perícia
  assert.deepEqual(at('weapon:w4'), { name: 'Arma', value: null, missing: 'skill' });
  assert.equal(at('weapon:w9'), null);
});

test('O ataque com uma perícia a mais, com uma que não está na ficha e com uma que saiu dela', () => {
  const sheet = armed(), [gun] = sheet.weapons, at = () => S.testOf(sheet, {}, 'weapon:w1');
  const swords = S.addExtra(sheet, S.EXTRAS.find(e => e.name === 'Lutar (Espadas)'));
  swords.value = 35;
  gun.skill = 'Lutar (Espadas)';
  assert.deepEqual([at().value, at().check, at().marks], [35, false, `extra:${swords.id}`]);
  gun.skill = 'Armas de Fogo (Submetralhadoras)';                // da lista do livro, com o valor inicial: sem caixinha
  assert.deepEqual([at().value, at().check, at().marks], [15, undefined, undefined]);
  gun.skill = 'Arco élfico';
  assert.equal(at().value, null);
  assert.equal(at().missing, 'skill');
  gun.skill = 'Lutar (Briga)';
  gun.name = '';
  assert.equal(at().name, 'Lutar (Briga)');                      // sem nome, o da perícia
  gun.damage = '';
  assert.equal(at().next, undefined);                            // sem dano, não há para onde ir
  assert.equal(at().harm, undefined);
});

test('O dano: os dados que vão para a mesa e o caminho de volta para o ataque', () => {
  const sheet = armed(), at = id => S.testOf(sheet, {}, id), back = { id: 'weapon:w1', name: 'Ataque' };
  assert.deepEqual(at('damage:w1'), { name: 'Revólver .38', part: 'dano', formula: '1d10', rest: '', choices: [], next: back });
  assert.equal(at('damage:unarmed').formula, '1d3 + 1d4');
  assert.deepEqual(at('damage:w4'), { name: 'Arma', part: 'dano', value: null, missing: 'dice' });
  assert.equal(at('damage:w9'), null);
  // depois de um sucesso extremo, o normal e o extremo
  const pick = on => [{ id: 'damage:w1:normal', name: 'normal', formula: '1d10', on: !on }, { id: 'damage:w1:extreme', name: 'extremo', formula: '1d10 + 10', on }];
  assert.deepEqual(at('damage:w1:extreme'), { name: 'Revólver .38', part: 'dano', formula: '1d10 + 10', rest: '', choices: pick(true), next: back });
  assert.deepEqual(at('damage:w1:normal'), { name: 'Revólver .38', part: 'dano', formula: '1d10', rest: '', choices: pick(false), next: back });
  assert.deepEqual(at('damage:unarmed:extreme').choices, []);    // quem não perfura fica com o normal
  // a espingarda, uma distância de cada vez
  assert.deepEqual(at('damage:w3').choices.map(c => [c.id, c.formula, c.on]), [['damage:w3:0', '4d6', true], ['damage:w3:1', '2d6', false], ['damage:w3:2', '1d6', false]]);
  assert.equal(at('damage:w3:2').formula, '1d6');
  assert.equal(at('damage:w3:7').formula, '4d6');
  // sem perícia, o dano ainda se rola, mas não há ataque; com dados demais, o app explica
  Object.assign(sheet.weapons[3], { name: 'Dinamite', damage: '4d10' });
  assert.equal(at('damage:w4').next, undefined);
  sheet.weapons[3].damage = '10d6';
  assert.equal(at('damage:w4').missing, 'fit');
});

test('Um ataque extremo ou crítico traz o dano dele, e o que rolar depois', () => {
  const sheet = armed(), roll = (total, id, mode) => tests.outcome(total, S.testOf(sheet, {}, id), mode);
  const gun = roll(9, 'weapon:w1');                              // um quinto de 45
  assert.deepEqual([gun.label, gun.aside, gun.next], ['Sucesso extremo', 'dano máximo: 10\nlâmina ou bala: 1d10 + 10', 'damage:w1:extreme']);
  assert.equal(roll(1, 'weapon:w1').label, 'Sucesso crítico');
  assert.equal(roll(1, 'weapon:w1').aside, gun.aside);
  assert.deepEqual([roll(10, 'weapon:w1').aside, roll(10, 'weapon:w1').next], ['', null]);
  assert.deepEqual([roll(5, 'weapon:unarmed').aside, roll(5, 'weapon:unarmed').next], ['dano máximo: 7', 'damage:unarmed']);
  assert.equal(roll(5, 'weapon:w3').aside, 'dano máximo: 24/12/6');
  sheet.weapons[1].damage = '1d6 + fogo';
  assert.equal(roll(5, 'weapon:w2').aside, 'dano máximo: 6 + fogo\nlâmina ou bala: 1d6 + 6');
  const spot = tests.outcome(2, S.testOf(sheet, {}, 'skill:spot'));
  assert.deepEqual([spot.label, spot.aside, spot.next], ['Sucesso extremo', '', null]);   // uma perícia comum não tem dano
});

test('A arma que falha: o número de "Defeito" ou um maior', () => {
  const sheet = armed(), [gun] = sheet.weapons, roll = total => tests.outcome(total, S.testOf(sheet, {}, 'weapon:w1'));
  assert.deepEqual([roll(99).label, roll(99).hint], ['Desastre', '']);
  assert.deepEqual([roll(100).label, roll(100).hint], ['Desastre', 'a arma não dispara (defeito 100)']);
  gun.malfunction = '95';
  assert.deepEqual([roll(95).label, roll(95).hint], ['Fracasso', 'a arma não dispara (defeito 95)']);
  assert.equal(roll(94).hint, '');
  sheet.skills.handgun = { value: 98 };
  const hit = roll(96);                                          // o número é um sucesso, mas a arma não disparou: sem a marca
  assert.deepEqual([hit.label, hit.hint, hit.earns], ['Sucesso regular', 'desastre, se o teste era Difícil ou Extremo\na arma não dispara (defeito 95)', false]);
  assert.equal(roll(90).earns, true);
});
