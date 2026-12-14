import test from 'node:test';
import assert from 'node:assert/strict';
import { tests, critical, modes } from '../src/themes/arkham/rules.js';
import * as S from '../src/themes/arkham/sheet.js';

// Os testes rolados pela ficha: o nível de sucesso de cada número do d100 e o que se toca na ficha. As regras
// são as do capítulo 5 do livro ("Sistema de Regras").

const skill = value => ({ value, check: false });
const label = (total, t, mode) => tests.outcome(total, t, mode).label;
const [penalty, normal, bonus] = [modes.d100.options[1], modes.d100.options[2], modes.d100.options[3]];

// de que número a que número vai cada nível, do 01 ao 100
function ranges(t) {
  const out = [];
  for (let r = 1; r <= 100; r++) {
    const name = label(r, t), last = out.at(-1);
    if (last?.[0] === name) last[2] = r;
    else out.push([name, r, r]);
  }
  return out.map(([name, a, b]) => `${name} ${a}-${b}`);
}

test('Os níveis de uma perícia de 60: até um quinto, até a metade, até o valor', () => {
  assert.deepEqual(ranges(skill(60)), ['Sucesso crítico 1-1', 'Sucesso extremo 2-12', 'Sucesso sólido 13-30',
    'Sucesso regular 31-60', 'Fracasso 61-99', 'Desastre 100-100']);
});

test('Abaixo de 50, o desastre vai de 96 a 100', () => {
  assert.deepEqual(ranges(skill(49)), ['Sucesso crítico 1-1', 'Sucesso extremo 2-9', 'Sucesso sólido 10-24',
    'Sucesso regular 25-49', 'Fracasso 50-95', 'Desastre 96-100']);
  assert.deepEqual(ranges(skill(50)).slice(-2), ['Fracasso 51-99', 'Desastre 100-100']);
});

test('Valores muito baixos: 01 é sempre crítico, mesmo com 0', () => {
  assert.deepEqual(ranges(skill(0)), ['Sucesso crítico 1-1', 'Fracasso 2-95', 'Desastre 96-100']);
  assert.deepEqual(ranges(skill(1)), ['Sucesso crítico 1-1', 'Fracasso 2-95', 'Desastre 96-100']);
  assert.deepEqual(ranges(skill(5)), ['Sucesso crítico 1-1', 'Sucesso sólido 2-2', 'Sucesso regular 3-5', 'Fracasso 6-95', 'Desastre 96-100']);
});

test('Valores muito altos: 100 é sempre desastre', () => {
  assert.deepEqual(ranges(skill(99)).slice(-2), ['Sucesso regular 50-99', 'Desastre 100-100']);
  assert.deepEqual(ranges(skill(120)).slice(-2), ['Sucesso regular 61-99', 'Desastre 100-100']);
  assert.deepEqual(ranges(skill(500)).slice(-2), ['Sucesso extremo 2-99', 'Desastre 100-100']);
});

test('A SAN e a Sorte não têm sólido nem extremo', () => {
  assert.deepEqual(ranges({ value: 55, plain: true }), ['Sucesso crítico 1-1', 'Sucesso 2-55', 'Fracasso 56-99', 'Desastre 100-100']);
  assert.deepEqual(ranges({ value: 30, plain: true }), ['Sucesso crítico 1-1', 'Sucesso 2-30', 'Fracasso 31-95', 'Desastre 96-100']);
  assert.deepEqual(tests.levels({ value: 55, plain: true }), []);
});

test('O exemplo do livro: 55% num teste Difícil pede 27, e 96 a 100 já é desastre', () => {
  assert.equal(label(96, skill(55)), 'Fracasso');
  assert.equal(tests.outcome(96, skill(55)).hint, 'desastre, se o teste era Difícil ou Extremo');
  assert.equal(tests.outcome(99, skill(55)).hint, 'desastre, se o teste era Difícil ou Extremo');
  assert.equal(tests.outcome(95, skill(55)).hint, '');
  assert.equal(tests.outcome(100, skill(55)).hint, '');   // já é desastre
  assert.equal(tests.outcome(97, skill(40)).hint, '');    // já é desastre
  assert.equal(tests.outcome(97, skill(99)).hint, 'desastre, se o teste era Difícil ou Extremo');   // metade: 49
  assert.equal(tests.outcome(97, skill(100)).hint, 'desastre, se o teste era Extremo');             // metade: 50
  assert.equal(tests.outcome(97, skill(250)).hint, '');
  assert.equal(tests.outcome(97, { value: 60, plain: true }).hint, '');
});

test('Os números do sólido e do extremo, para baixo', () => {
  assert.deepEqual(tests.levels(skill(60)), [{ name: 'sólido', value: 30 }, { name: 'extremo', value: 12 }]);
  assert.deepEqual(tests.levels(skill(55)).map(l => l.value), [27, 11]);
  assert.deepEqual(tests.levels(skill(4)).map(l => l.value), [2, 0]);
});

test('A marca da evolução: só com sucesso, só em quem tem a caixinha, e nunca com dado de bônus', () => {
  const earns = (total, t, mode) => tests.outcome(total, t, mode).earns;
  assert.equal(earns(60, skill(60), normal), true);
  assert.equal(earns(1, skill(60), normal), true);
  assert.equal(earns(60, skill(60), penalty), true);
  assert.equal(earns(60, skill(60), bonus), false);
  assert.equal(earns(61, skill(60), normal), false);
  assert.equal(earns(100, skill(60), normal), false);
  assert.equal(earns(10, { value: 60 }, normal), false);                // uma característica
  assert.equal(earns(10, { value: 60, plain: true }, normal), false);   // a SAN
});

test('Sem um teste, o d100 continua com o crítico no 01 e o desastre no 100', () => {
  assert.equal(critical('d100', { total: 1 }).kind, 'critical');
  assert.equal(critical('d100', { total: 100 }).kind, 'fumble');
  assert.equal(critical('d100', { total: 96 }), null);
  assert.equal(critical('1d20', { total: 1 }), null);
});

test('O nível escrito na nota de uma rolagem da mesa', () => {
  assert.equal(tests.read('Sucesso sólido').kind, 'success');
  assert.equal(tests.read('Desastre · 1 dado de penalidade').kind, 'fumble');
  assert.equal(tests.read('Fracasso · desastre, se o teste era Difícil ou Extremo').label, 'Fracasso');
  assert.equal(tests.read('1 dado de bônus'), null);
  assert.equal(tests.read(undefined), null);
  assert.equal(tests.read(''), null);
});

test('O que se toca na ficha: perícias, características, a SAN e a Sorte', () => {
  const sheet = S.emptySheet();
  sheet.chars = { str: 50, dex: 45 };
  sheet.skills = { spot: { value: 60, check: true }, art: { value: 35, spec: 'Fotografia' }, mythos: { value: 3 } };
  const latin = S.addExtra(sheet, S.EXTRAS.find(e => e.name === 'Língua (Outra)'));
  Object.assign(latin, { value: 40, spec: 'Latim' });
  const counters = { san: { max: 99, cur: 52 }, hp: { max: 11, cur: 9 } };
  const at = id => S.testOf(sheet, counters, id);
  assert.deepEqual(at('skill:spot'), { name: 'Encontrar', value: 60, check: true });
  assert.deepEqual(at('skill:listen'), { name: 'Escutar', value: 20, check: false });       // em branco: o valor inicial
  assert.deepEqual(at('skill:dodge'), { name: 'Esquivar', value: 22, check: false });       // metade da DES
  assert.deepEqual(at('skill:art'), { name: 'Arte e Ofício (Fotografia)', value: 35, check: false });
  assert.deepEqual(at(`extra:${latin.id}`), { name: 'Língua (Latim)', value: 40, check: false });
  assert.deepEqual(at('skill:mythos'), { name: 'Mythos de Cthulhu', value: 3 });            // sem a caixinha
  assert.deepEqual(at('skill:credit'), { name: 'Nível de Crédito', value: 0 });
  assert.deepEqual(at('char:str'), { name: 'Força', value: 50 });
  assert.deepEqual(at('cur:san'), { name: 'Sanidade', value: 52, plain: true });
  // ainda sem valor
  assert.deepEqual(at('cur:luck'), { name: 'Sorte', value: null, plain: true });
  assert.equal(at('char:pow').value, null);
  assert.equal(at('skill:ownLanguage').value, null);   // a EDU está em branco
  // o que não se testa, ou não está (mais) na ficha
  assert.equal(at('cur:hp'), null);
  assert.equal(at('char:mov'), null);
  assert.equal(at('extra:x99'), null);
  assert.equal(at('skill:computer'), null);            // só na era moderna
});
