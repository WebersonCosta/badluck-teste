// O gerador de PDF (src/lib/pdf.js) e a folha da ficha (src/themes/arkham/sheet-pdf.js):
//   node --test tests/pdf.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync, inflateSync } from 'node:zlib';
import { A4, createPdf, encode, readFont, jpegSize } from '../src/lib/pdf.js';
import { toPdf } from '../src/themes/arkham/sheet-pdf.js';
import * as S from '../src/themes/arkham/sheet.js';

const win = bytes => new TextDecoder('windows-1252').decode(Uint8Array.from(bytes));

// Lê o PDF como um leitor faria: do fim do arquivo para a lista de objetos, e dela para cada um. Devolve
// { title, pages }, cada página uma lista de textos { text, font, size, x, y } (y a partir do alto).
async function read(blob) {
  const bytes = Buffer.from(await blob.arrayBuffer()), raw = bytes.toString('latin1');
  assert.ok(raw.startsWith('%PDF-1.7\n'));
  const xref = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(raw)[1]), count = Number(/^xref\n0 (\d+)\n/.exec(raw.slice(xref))[1]);
  const from = raw.indexOf('\n', xref + 5) + 1, rows = Array.from({ length: count }, (_, i) => raw.slice(from + i * 20, from + i * 20 + 20));
  assert.equal(rows[0], '0000000000 65535 f \n');
  const objects = rows.slice(1).map((row, i) => {
    assert.match(row, /^\d{10} 00000 n \n$/);
    const at = Number(row.slice(0, 10)), head = `${i + 1} 0 obj\n`;
    assert.ok(raw.startsWith(head, at), `o objeto ${i + 1} está onde a lista diz`);
    const body = raw.slice(at + head.length, raw.indexOf('endobj', at)), stream = /^(<<.*>>)\nstream\n/.exec(body);
    if (!stream) return { dict: body.trim() };
    const start = at + head.length + stream[0].length, size = Number(/\/Length (\d+)/.exec(stream[1])[1]), data = bytes.subarray(start, start + size);
    assert.equal(raw.slice(start + size, start + size + 11), '\nendstream\n', 'o tamanho do objeto está certo');
    return { dict: stream[1], data: /FlateDecode/.test(stream[1]) ? inflateSync(data) : data };
  });
  const get = (dict, key) => objects[Number(new RegExp(`/${key} (\\d+) 0 R`).exec(dict)[1]) - 1];
  const trailer = raw.slice(raw.indexOf('trailer', xref)), tree = get(get(trailer, 'Root').dict, 'Pages').dict;
  const title = Buffer.from(/\/Title <feff([0-9a-f]*)>/.exec(get(trailer, 'Info').dict)[1], 'hex').swap16().toString('utf16le');
  const pages = [.../\/Kids \[(.*?)\]/.exec(tree)[1].matchAll(/(\d+) 0 R/g)].map(([, n]) => {
    const ops = get(objects[n - 1].dict, 'Contents').data.toString('latin1');
    return [...ops.matchAll(/^BT \/(F\d+) ([\d.]+) Tf .*? ([-\d.]+) ([-\d.]+) Td <([0-9a-f]*)> Tj(?: 0 Tc)? ET$/gm)]
      .map(([, font, size, x, y, hex]) => ({ text: win(Buffer.from(hex, 'hex')), font, size: +size, x: +x, y: A4.height - y }));
  });
  return { title, pages };
}

test('as letras: tudo o que o português usa; o que não existe perde o acento ou vira "?"', () => {
  assert.equal(win(encode('Ação, pé, você, às, ímã, júri, cinqüenta, 7ª · ½ × “x” ‘y’ … — ç')), 'Ação, pé, você, às, ímã, júri, cinqüenta, 7ª · ½ × “x” ‘y’ … — ç');
  assert.equal(win(encode('−2')), '–2');
  assert.equal(win(encode('á')), 'á', 'o acento separado da letra');
  assert.equal(win(encode('Łódź, Erdős, 龍, 🎲, a\tb​')), 'Lódz, Erdos, ?, ?, a b');
  assert.deepEqual(encode(undefined), []);
});

test('o arquivo: cada objeto no lugar que a lista diz, o título e as páginas', async () => {
  const pdf = createPdf({ ...A4, title: 'Zé – ficha 龍', creator: 'BadLuck' }), font = pdf.font(null);
  pdf.page().text('Olá, São João', 40, 100, { font, size: 10 });
  const second = pdf.page();
  second.rect(10, 10, 20, 20, { fill: '#ff0000', stroke: '#000000', alpha: .5 });
  second.line(0, 0, 10, 10, { color: '#336699' });
  second.image(pdf.image({ data: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), width: 1, height: 1 }), 0, 0, 5, 5, pdf.screenLayer('Fundo'));
  second.text('fim', 100, 50, { font, size: 10, align: 'right' });
  const { title, pages } = await read(await pdf.blob());
  assert.equal(title, 'Zé – ficha 龍');
  assert.deepEqual(pages.map(p => p.map(t => [t.text, Math.round(t.x), Math.round(t.y)])), [[['Olá, São João', 40, 100]], [['fim', 82, 50]]]);
});

test('um texto largo demais encolhe e, se não bastar, é cortado; um comprido é quebrado em linhas', async () => {
  const pdf = createPdf(A4), font = pdf.font(null), page = pdf.page();   // na Courier, cada letra tem 0,6 do tamanho
  assert.equal(page.text('1234567890', 0, 10, { font, size: 10, max: 60 }), 60);
  assert.equal(Math.round(page.text('1234567890', 0, 20, { font, size: 10, max: 50 })), 50);
  assert.ok(page.text('1234567890', 0, 30, { font, size: 10, max: 30 }) <= 30);
  assert.equal(page.text('', 0, 40, { font, size: 10 }), 0);
  const { pages: [texts] } = await read(await pdf.blob());
  assert.deepEqual(texts.map(t => [t.text, t.size]), [['1234567890', 10], ['1234567890', 8.33], ['12345…', 7.2]]);

  assert.deepEqual(font.wrap('um texto de várias palavras', 10, 60), ['um texto', 'de várias', 'palavras']);
  assert.deepEqual(font.wrap('a abcdefghijklmnop q', 10, 60), ['a', 'abcdefghij', 'klmnop q']);
  assert.deepEqual(font.wrap('  ', 10, 60), []);
});

// Uma letra mínima, de mentira: o espaço, o H e o a. woff: comprimida, como vem da internet.
function tinyFont(woff) {
  const words = list => { const b = Buffer.alloc(list.length * 2); list.forEach((v, i) => b.writeUInt16BE(v & 0xffff, i * 2)); return b; };
  const head = Buffer.alloc(54), hhea = Buffer.alloc(36);
  head.writeUInt16BE(2000, 18);
  words([-100, -400, 1900, 1800]).copy(head, 36);
  words([1800, -400]).copy(hhea, 4);
  hhea.writeUInt16BE(3, 34);
  const segments = [   // o espaço pela conta direta; o H e o a pela lista do fim
    ...[0x20, 0x48, 0x61, 0xffff], 0, ...[0x20, 0x48, 0x61, 0xffff], ...[1 - 0x20, 0, 0, 1], ...[0, 6, 6, 0], 2, 3
  ];
  const tables = {
    cmap: words([0, 1, 3, 1, 0, 12, 4, 14 + segments.length * 2, 0, 8, 8, 2, 0, ...segments]),
    glyf: words([1, 0, 0, 1200, 1400, 0]), head, hhea,
    hmtx: words([1000, 0, 500, 0, 1400, 0, 0]),   // a última largura vale também para o a
    loca: words([0, 0, 0, 6, 6])
  };
  const names = Object.keys(tables), n = names.length, size = woff ? 20 : 16, base = woff ? 44 : 12;
  const dir = Buffer.alloc(base + n * size), parts = [dir];
  let at = dir.length;
  if (woff) { dir.write('wOFF'); dir.writeUInt32BE(0x10000, 4); dir.writeUInt16BE(n, 12); }
  else { dir.writeUInt32BE(0x10000, 0); words([n, 64, 2, n * 16 - 64]).copy(dir, 4); }
  names.forEach((name, i) => {
    const data = tables[name], small = deflateSync(data), body = woff && small.length < data.length ? small : data, p = base + i * size;
    dir.write(name, p);
    (woff ? [at, body.length, data.length, 7] : [7, at, data.length]).forEach((v, j) => dir.writeUInt32BE(v, p + 4 + j * 4));
    parts.push(body, Buffer.alloc(-body.length & 3));
    at += body.length + (-body.length & 3);
  });
  const all = Buffer.concat(parts);
  return all.buffer.slice(all.byteOffset, all.byteOffset + all.length);
}

test('a letra: as larguras, a altura das maiúsculas, o que falta nela; um .woff volta a ser TrueType', async () => {
  const font = await readFont(tinyFont(true)), width = c => font.widths[c.charCodeAt(0) - 32];
  assert.deepEqual([width(' '), width('H'), width('a'), width('b')], [250, 700, 700, 500]);
  assert.deepEqual([font.cap, font.ascent, font.descent, font.box], [700, 900, -200, [-50, -200, 950, 900]]);
  assert.deepEqual(['H', 'a', ' ', 'b', 'ç'].map(c => font.missing.has(c.charCodeAt(0))), [false, false, false, true, true]);
  assert.deepEqual(Buffer.from(font.data), Buffer.from(tinyFont(false)));
  const pdf = createPdf(A4), f = pdf.font(font);
  assert.equal(pdf.page().text('Ha H', 0, 10, { font: f, size: 10 }), 7 + 7 + 2.5 + 7);
  await read(await pdf.blob());
});

// As páginas da ficha, com a Courier (a letra mais larga das que ela usa: o que cabe nela cabe nas outras).
const sheetPages = async (record, opts) => (await read(await toPdf(record, { face: async () => null, now: new Date(2026, 11, 13), ...opts }))).pages;
const inside = pages => pages.flat().filter(t => t.x < 35 || t.x + t.text.length * t.size * .6 > A4.width - 35 || t.y < 30 || t.y > A4.height - 24);
// os textos da mesma linha de t, da esquerda para a direita
const beside = (texts, t, wide = 600) => texts.filter(x => Math.abs(x.y - t.y) < 2.5 && x.x >= t.x - 20 && x.x < t.x + wide).sort((a, b) => a.x - b.x).map(x => x.text);

// Um JPEG de mentira, só com o cabeçalho (o tamanho e as cores): basta para montar o PDF.
const fakeJpeg = (w, h, colors = 3) => Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0,
  0xff, 0xc0, 0, 8 + 3 * colors, 8, h >> 8, h & 255, w >> 8, w & 255, colors, ...Array.from({ length: colors }, (_, i) => [i + 1, 0x11, 0]).flat(),
  0xff, 0xd9]);
const asText = bytes => `data:image/jpeg;base64,${Buffer.from(bytes).toString('base64')}`;

test('o tamanho de um JPEG e as cores dele, lidos do cabeçalho', () => {
  assert.deepEqual(jpegSize(fakeJpeg(256, 200)), { width: 256, height: 200, colors: 3 });
  assert.deepEqual(jpegSize(fakeJpeg(16, 16, 1)), { width: 16, height: 16, colors: 1 });
  assert.equal(jpegSize(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0])), null);
  assert.equal(jpegSize(new Uint8Array([0xff, 0xd8, 0xff])), null);
});

test('a folha da ficha: o retrato colado no alto, e o nome ao lado dele', async () => {
  const record = { name: 'Amélia Prado', sheet: S.emptySheet(), counters: {} };
  const made = async face => {
    const blob = await toPdf({ ...record, face }, { face: async () => null, now: new Date(2026, 11, 13) });
    const raw = Buffer.from(await blob.arrayBuffer()).toString('latin1'), { pages } = await read(blob);
    return { x: Math.round(pages[0].find(t => t.text === 'Amélia Prado').x), images: (raw.match(/\/Subtype \/Image/g) || []).length, raw, pages };
  };
  const plain = await made(undefined), framed = await made(asText(fakeJpeg(256, 256)));
  assert.deepEqual([plain.x, plain.images], [36, 0]);
  assert.deepEqual([framed.x, framed.images], [90, 1]);
  assert.match(framed.raw, /\/Width 256 \/Height 256 \/ColorSpace \/DeviceRGB/);
  assert.deepEqual(inside(framed.pages), []);
  // em cinza, em outro formato ou estragado: a folha sai sem ele
  for (const wrong of [asText(fakeJpeg(16, 16, 1)), 'data:image/png;base64,iVBORw0KGgo=', 'qualquer coisa']) {
    assert.equal((await made(wrong)).images, 0, wrong.slice(0, 30));
  }
});

test('a folha da ficha: o nome, a época, os valores da mesa e todas as perícias, dentro das margens', async () => {
  const sheet = S.emptySheet();
  Object.assign(sheet.info, { player: 'Ana', occupation: 'Antiquária', age: '34' });
  Object.assign(sheet.chars, { str: 50, con: 60, siz: 65, dex: 70, app: 45, int: 75, pow: 55, edu: 80 });
  sheet.skills.library = { value: 70, check: true };
  sheet.skills.science = { value: 41, spec: 'Química' };
  const pages = await sheetPages({ name: 'Amélia Prado', sheet, counters: { hp: { max: 12, cur: 9 }, luck: { max: 99, cur: 47 } } }), [texts] = pages;
  const has = (...list) => { for (const t of list) assert.ok(texts.some(x => x.text === t), t); };
  has('Amélia Prado', 'Investigador dos anos 1920', 'Antiquária', '34', 'Nenhum', 'inicial 55', 'de 12', '9', '47', 'de 99', 'Ciência (Química)',
    'Pontos distribuídos: 90 de 470 (ocupação 320, interesse pessoal 150)', 'metade da DES', 'BadLuck · 13/12/2026 · 1 de 2');
  const row = name => beside(texts, texts.find(x => x.text === name), 240);
  assert.deepEqual(row('Usar Bibliotecas'), ['Usar Bibliotecas', '20%', '70', '35', '14']);
  assert.deepEqual(row('Língua (Nativa)'), ['Língua (Nativa)', 'EDU', '80', '40', '16']);
  for (const r of S.skillRows(sheet)) assert.ok(texts.some(t => t.text === r.name || t.text.endsWith('…') && r.name.startsWith(t.text.slice(0, -1))), r.name);
  assert.equal(pages.length, 2, 'uma folha, frente e verso');
  assert.deepEqual(inside(pages), []);
});

test('a folha da ficha: as armas, embaixo das perícias, e o verso, com os antecedentes, o equipamento e o dinheiro', async () => {
  const sheet = S.emptySheet();
  Object.assign(sheet.chars, { str: 70, siz: 65, dex: 50 });
  sheet.skills.handgun = { value: 45 };
  sheet.skills.credit = { value: 30 };
  Object.assign(S.addWeapon(sheet), { name: 'Revólver .38', skill: 'Armas de Fogo (Pistolas)', damage: '1d10', range: '15 m', attacks: '1 (3)', ammo: '6', malfunction: '100' });
  Object.assign(S.addWeapon(sheet), { name: 'Cajado', damage: '1d8 + DX' });
  S.addWeapon(sheet);   // em branco: não aparece
  sheet.story = { description: 'Alta e magra.\n\nÓculos redondos.', encounters: 'Nenhum, ainda.' };
  sheet.gear = 'Lanterna\nLupa';
  sheet.money = { cash: 'US$ 41', details: 'A loja.' };
  const pages = await sheetPages({ name: 'Amélia Prado', sheet: S.cleanSheet(sheet), counters: {} }), [front, back] = pages;
  const at = (texts, name) => { const t = texts.find(x => x.text === name); assert.ok(t, name); return t; };
  assert.deepEqual(beside(front, at(front, 'Desarmado')), ['Desarmado', 'Lutar (Briga)', '25', '12', '5', '1d3 + DX', '1']);
  assert.deepEqual(beside(front, at(front, 'Revólver .38')), ['Revólver .38', 'Armas de Fogo (Pistolas)', '45', '22', '9', '1d10', '15 m', '1 (3)', '6', '100']);
  assert.deepEqual(beside(front, at(front, 'Cajado')), ['Cajado', '1d8 + DX']);
  at(front, 'DX é o Dano Extra: +1d4');

  assert.equal(pages.length, 2);
  for (const t of ['Amélia Prado', 'Investigador dos anos 1920', 'Antecedentes', 'Equipamento e pertences', 'Lanterna', 'Lupa', 'A loja.', 'BadLuck · 13/12/2026 · 2 de 2']) at(back, t);
  for (const f of S.STORY) at(back, f.name);
  const under = name => { const t = at(back, name); return back.filter(x => Math.abs(x.x - t.x) < 1 && x.y > t.y && x.y < t.y + 70).map(x => x.text); };
  assert.deepEqual(under('Descrição pessoal').slice(0, 2), ['Alta e magra.', 'Óculos redondos.']);
  assert.ok(under('Encontros com entidades estranhas').includes('Nenhum, ainda.'));
  assert.deepEqual(['Nível de gastos', 'Dinheiro', 'Patrimônio'].map(n => beside(back, at(back, n))), [['Nível de gastos', 'US$ 10'], ['Dinheiro', 'US$ 41'], ['Patrimônio', 'US$ 1.500']]);
  assert.deepEqual(inside(pages), []);
});

test('a folha da ficha: em branco, e com tudo comprido e o máximo de perícias a mais, ainda cabe', async () => {
  const blank = await sheetPages({ name: 'Zé', sheet: S.emptySheet('moderna') });
  assert.deepEqual([blank.length, inside(blank)], [2, []]);
  const sheet = S.emptySheet('moderna'), long = 'W'.repeat(19);
  for (const f of S.IDENTITY) sheet.info[f.id] = f.number ? '100' : `${long} ${long} ${long}`;
  for (const c of S.CHARACTERISTICS) sheet.chars[c.id] = 999;
  while (sheet.extra.length < S.MAX_EXTRAS) Object.assign(S.addExtra(sheet, S.EXTRAS.find(e => e.custom)), { name: 'W'.repeat(S.MAX_SKILL), value: 999 });
  while (sheet.weapons.length < S.MAX_WEAPONS) Object.assign(S.addWeapon(sheet), Object.fromEntries(S.WEAPON.map(f => [f.id, 'W'.repeat(f.max)])));
  const words = (tag, count) => Array.from({ length: count }, (_, i) => `${tag}${i}`);   // palavras que não se repetem, para dar falta de alguma
  const written = [...S.STORY.map((f, i) => [f.id, words(`${'abcdefghij'[i]}`, 200)]), ['gear', words('x', 280)], ['details', words('z', 120)]];
  for (const [id, list] of written) {
    if (id === 'gear') sheet.gear = list.join('\n');
    else if (id === 'details') sheet.money.details = list.join(' ');
    else sheet.story[id] = list.join(' ');
  }
  for (const f of S.MONEY) sheet.money[f.id] = 'W'.repeat(S.MAX_MONEY);
  const full = S.cleanSheet(sheet), pages = await sheetPages({ name: 'W'.repeat(30), sheet: full, counters: { hp: { max: 199, cur: 199 } } }), [texts] = pages;
  assert.deepEqual(inside(pages), []);
  const found = pages.slice(1).flat().flatMap(t => t.text.split(' ')).filter(w => /^[a-jxz]\d+$/.test(w));
  const all = [...S.STORY.map(f => full.story[f.id]), full.gear, full.money.details].flatMap(t => t.split(/\s+/));
  assert.ok(all.length > 2000);
  assert.deepEqual([...found].sort(), [...all].sort(), 'nenhuma palavra se perde nem se repete');
  assert.ok(!texts.some(t => t.text === 'Armas') && pages[1].some(t => t.text === 'Armas'), 'as armas, que não cabem na frente, vão para o verso');
  const left = texts.filter(t => t.x > 48 && t.x < 50 && t.y > 360 && t.y < 805).map(t => t.y);   // os nomes da primeira coluna
  assert.equal(left.length, Math.ceil(S.skillRows(sheet).length / 2));
  assert.ok(left.every((y, i) => !i || y - left[i - 1] > 8), 'as linhas não se encostam');
  assert.ok(Math.max(...left) < 800, 'a última perícia fica acima do pé da página');
});
