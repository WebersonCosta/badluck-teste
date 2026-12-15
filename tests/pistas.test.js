// Testes das pistas, sem navegador: node --test tests/pistas.test.js
// O que cada um lê sobre uma pista (src/room-clues.js), o tamanho em que a imagem viaja (src/lib/picture.js) e
// as contas de ampliar e arrastar (src/image-view.js). O caminho inteiro, com a mesa e vários aparelhos, é
// testado em server/test/three-devices.test.js (o servidor) e no navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forPlayer, statusOf, covered } from '../src/room-clues.js';
import { reduced } from '../src/lib/picture.js';
import { WHOLE, bounded, zoomed, grip } from '../src/image-view.js';

const names = { j1: 'Ana', j2: 'Bento', j3: 'Carla' };
const nameOf = seat => names[seat] || '?';

test('para quem foi a pista, do jeito que o jogador lê', () => {
  assert.equal(forPlayer('all', 'j1', nameOf), 'para todos');
  assert.equal(forPlayer(['j1'], 'j1', nameOf), 'só para você');
  assert.equal(forPlayer(['j1', 'j2'], 'j1', nameOf), 'para você e Bento');
  assert.equal(forPlayer(['j3', 'j1', 'j2'], 'j1', nameOf), 'para você e Carla e Bento');
});

test('como está a pista na mesa, do jeito que o Guardião lê', () => {
  assert.equal(statusOf(undefined, false, nameOf), 'ainda não mostrada');
  assert.equal(statusOf(undefined, true, nameOf), 'recolhida');
  assert.equal(statusOf('all', false, nameOf), 'mostrada a todos');
  assert.equal(statusOf(['j2'], false, nameOf), 'mostrada a Bento');
  assert.equal(statusOf(['j1', 'j2', 'j3'], false, nameOf), 'mostrada a Ana, Bento e Carla');
  assert.equal(statusOf(['j1'], true, nameOf), 'mostrada a Ana');   // mostrada de novo depois de recolhida
});

test('"Mostrar de novo": quando a escolha não acrescenta ninguém', () => {
  assert.equal(covered(undefined, 'all'), false);
  assert.equal(covered(['j1'], 'all'), false);
  assert.equal(covered(['j1'], ['j1']), true);
  assert.equal(covered(['j1', 'j2'], ['j2']), true);
  assert.equal(covered(['j1'], ['j1', 'j2']), false);
  assert.equal(covered('all', ['j2']), true);
  assert.equal(covered('all', 'all'), true);
});

test('a imagem viaja com no máximo 3 milhões de pontos, na mesma forma, e nunca aumenta', () => {
  assert.deepEqual(reduced(800, 1200), [800, 1200]);                 // pequena: fica como está
  assert.deepEqual(reduced(2000, 1500), [2000, 1500]);               // exatamente o limite
  const [w, h] = reduced(4032, 3024);                                // uma foto de celular (12 MP)
  assert.ok(w * h <= 3e6 * 1.001 && w * h > 2.99e6, `${w} × ${h}`);
  assert.ok(Math.abs(w / h - 4032 / 3024) < .002);
  assert.deepEqual(reduced(1, 100000), [1, 100000].map((v, i) => (i ? Math.round(100000 * Math.min(1, Math.sqrt(3e6 / 100000))) : 1)));
  for (const [a, b] of [[8000, 8000], [12000, 300], [300, 12000], [6000, 4000]]) {
    const [x, y] = reduced(a, b);
    assert.ok(x >= 1 && y >= 1 && x * y <= 3e6 * 1.002, `${a} × ${b} → ${x} × ${y}`);
  }
  assert.deepEqual(reduced(4000, 3000, 1e6), [1155, 866]);           // mais leve, se ainda passar do limite de bytes
});

test('ampliar em volta de um ponto: o que estava sob o dedo continua ali', () => {
  const point = { x: 60, y: -40 };
  const view = zoomed(WHOLE, 2.5, point, 8);
  assert.equal(view.z, 2.5);
  // o ponto da imagem que estava em (60, −40) na tela continua em (60, −40)
  const before = { x: (point.x - WHOLE.x) / WHOLE.z, y: (point.y - WHOLE.y) / WHOLE.z };
  assert.deepEqual({ x: view.x + before.x * view.z, y: view.y + before.y * view.z }, point);
  // e não passa do máximo nem fica menor que a imagem inteira
  assert.equal(zoomed(view, 100, point, 8).z, 8);
  assert.equal(zoomed(view, .01, point, 8).z, 1);
});

test('a imagem não deixa faixa vazia de um lado com parte dela escondida do outro', () => {
  const size = { w: 400, h: 300 }, box = { w: 400, h: 700 };
  assert.deepEqual(bounded({ z: 1, x: 50, y: 80 }, size, box, 8), WHOLE);           // inteira: sempre no centro
  // ampliada 2 vezes: 800 × 600, numa caixa de 400 × 700: de lado anda até 200; de cima a baixo, nada
  assert.deepEqual(bounded({ z: 2, x: 500, y: 90 }, size, box, 8), { z: 2, x: 200, y: 0 });
  assert.deepEqual(bounded({ z: 2, x: -500, y: -90 }, size, box, 8), { z: 2, x: -200, y: 0 });
  assert.deepEqual(bounded({ z: 3, x: 0, y: 500 }, size, box, 8), { z: 3, x: 0, y: 100 });
  assert.equal(bounded({ z: 20, x: 0, y: 0 }, size, box, 8).z, 8);
});

test('os dedos como uma coisa só: o meio e a distância', () => {
  assert.deepEqual(grip([{ x: 10, y: 20 }]), { x: 10, y: 20, spread: 0 });
  assert.deepEqual(grip([{ x: 0, y: 0 }, { x: 30, y: 40 }]), { x: 15, y: 20, spread: 50 });
});
