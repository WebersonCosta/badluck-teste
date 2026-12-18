import { A4, createPdf, readFont, jpegSize } from '../../lib/pdf.js';
import { cleanFace, bytesOf } from '../../lib/picture.js';
import {
  ERAS, IDENTITY, CHARACTERISTICS, UNARMED, STORY, MONEY, half, fifth, derived, combat, points, skillRows, sheetCounters,
  valueOf, weaponValue, writtenWeapons, wealth, baseText, pct
} from './sheet.js';
import { counters as COUNTERS } from './rules.js';

// A ficha do investigador em PDF, para ler fora do app e imprimir: uma folha A4 clara, frente e verso,
// com as letras e as tintas da ficha na tela. O papel antigo aparece na tela e fica de fora na impressão
// (nos leitores que sabem disso), para não gastar tinta. O app não abre o PDF de volta: para isso existe
// o arquivo em Markdown (sheet-file.js).

const INK = '#2a1c11', DIM = '#574227', PALE = '#644f2e', RED = '#7a2817';   // as tintas do theme.css
const LINE = '#bdab8b', STRONG = '#8a7452', BOX = '#fffdf4';
const MARGIN = 36, LEFT = MARGIN, RIGHT = A4.width - MARGIN, WIDTH = RIGHT - LEFT, BOTTOM = 798;

// As letras da ficha (as mesmas da tela, de uso livre), que vão dentro do PDF. São buscadas na primeira
// vez que um PDF é feito e ficam guardadas no aparelho (sw.js). Sem internet nessa primeira vez, o PDF
// sai com a Courier, que todo leitor tem.
const FACES = { title: ['im-fell-english-sc', 400], type: ['special-elite', 400], number: ['cinzel', 700] };
const loaded = {};
function loadFace(id) {
  const [name, weight] = FACES[id];
  return loaded[id] ||= fetch(`https://cdn.jsdelivr.net/npm/@fontsource/${name}@5.3.1/files/${name}-latin-${weight}-normal.woff`,
    { signal: AbortSignal.timeout?.(8000) })
    .then(async r => { if (!r.ok) throw new Error(String(r.status)); return readFont(await r.arrayBuffer()); })
    .catch(() => { delete loaded[id]; return null; });
}

// O retrato do investigador, para o PDF: um JPEG em cores ({ data, width, height }), ou null.
function portrait(url) {
  const data = cleanFace(url) && bytesOf(url), size = data && jpegSize(data);
  return size?.colors === 3 && size.width && size.height ? { data, width: size.width, height: size.height } : null;
}

// record: { name, sheet, counters, face }, como guardado no aparelho (face: o retrato, que vai colado no alto
// da frente). paper: de onde vem o papel (uma função async que dá um JPEG, { data, width, height }; sem ele, o
// fundo fica branco). Devolve o arquivo pronto (um Blob).
export async function toPdf({ name, sheet, counters = {}, face: picture }, { paper, face = loadFace, now = new Date() } = {}) {
  const [title, type, number, back] = await Promise.all([face('title'), face('type'), face('number'), paper?.().catch(() => null)]);
  const pdf = createPdf({ ...A4, title: `${name} - ficha do investigador`, creator: 'BadLuck' });
  const F = {
    title: pdf.font(title, { name: 'IMFellEnglishSC' }),
    type: pdf.font(type, { name: 'SpecialElite' }),
    number: pdf.font(number, { name: 'Cinzel-Bold', bold: true })
  };
  const skin = back && { image: pdf.image(back), layer: pdf.screenLayer('Papel antigo') }, pages = [];
  const photo = portrait(picture), still = photo && pdf.image(photo);
  const era = ERAS.find(e => e.id === sheet.era) || ERAS[0], d = derived(sheet);
  let p = null;   // a página em que se escreve

  // Uma página nova. No verso, o papel aparece espelhado, como numa folha virada.
  function turn() {
    pages.push(p = pdf.page());
    const front = pages.length % 2;
    if (skin) p.image(skin.image, front ? 0 : A4.width, 0, front ? A4.width : -A4.width, A4.height, skin.layer);
  }

  // os tipos de texto da ficha
  const small = (text, x, y, more) => p.text(text, x, y, { font: F.type, size: 6.8, color: DIM, ...more });
  const figure = (text, x, y, size, more) => p.text(text, x, y, { font: F.number, size, color: INK, align: 'center', middle: true, ...more });
  const heading = (text, x, y, right, note) => {
    p.text(text, x, y, { font: F.title, size: 13, color: RED, spacing: .7 });
    if (note) small(note, right, y, { align: 'right', size: 7.2 });
    p.line(x, y + 5, right, y + 5, { color: STRONG, line: .7 });
  };
  const box = (x, y, w, h) => p.rect(x, y, w, h, { fill: BOX, alpha: .5, stroke: LINE });
  const field = (x, y, w, h, value) => {
    p.rect(x, y, w, h, { fill: BOX, alpha: .65, stroke: STRONG, line: .75 });
    if (value !== null && value !== undefined) figure(String(value), x + w / 2, y + h / 2, 14, { max: w - 6 });
  };

  // As armas: o Desarmado e as escritas na ficha, com a perícia de cada uma e o valor dela. Sobram linhas
  // em branco, para escrever à mão. Ficam na frente, embaixo das perícias, ou no verso, se não couberem.
  const arms = [UNARMED, ...writtenWeapons(sheet)], armLines = Math.max(4, arms.length), armsTall = 28 + armLines * 15;
  const ARMS = {   // onde fica cada coluna: [título, posição, largura (as sem largura são centradas)]
    name: ['Arma', 0, 100], skill: ['Perícia', 106, 116], value: ['valor', 236], half: ['metade', 259], fifth: ['quinto', 281],
    damage: ['Dano', 297, 72], range: ['Alcance', 375, 50], attacks: ['Ataques', 444], ammo: ['Munição', 477], malfunction: ['Defeito', 509]
  };
  function weapons(top) {
    heading('Armas', LEFT, top + 10, RIGHT, `DX é o Dano Extra${d.damage ? `: ${d.damage.toLowerCase()}` : ''}`);
    for (const [label, at, wide] of Object.values(ARMS)) small(label, LEFT + at, top + 24, { align: wide ? 'left' : 'center', size: 5.8 });
    for (let i = 0; i < armLines; i++) {
      const weapon = arms[i], y = top + 28 + i * 15, mid = y + 7.5;
      p.line(LEFT, y + 15, RIGHT, y + 15, { color: LINE, line: .45 });
      if (!weapon) continue;
      for (const id of ['name', 'skill', 'damage', 'range', 'attacks', 'ammo', 'malfunction']) {
        const [, at, wide] = ARMS[id], look = id === 'skill' ? { font: F.title, size: 9 } : { font: F.type, size: 8.6 };
        if (weapon[id]) p.text(weapon[id], LEFT + at, mid, { ...look, color: INK, middle: true, align: wide ? 'left' : 'center', max: wide || 28, least: .6 });
      }
      const v = weaponValue(sheet, weapon);
      if (v !== null) [[v, 'value', 9.6], [half(v), 'half', 7.4], [fifth(v), 'fifth', 7.4]].forEach(([n, id, size]) => figure(String(n), LEFT + ARMS[id][1], mid, size));
    }
  }

  // A frente. Devolve se as armas couberam nela.
  function front() {
    turn();
    // ---- o alto: o retrato (colado no canto, como uma foto), o nome, a época e a identificação
    if (still) {
      p.image(still, LEFT, 26, 44, 44);
      p.rect(LEFT, 26, 44, 44, { stroke: STRONG, line: .75 });
    }
    p.text(name, still ? LEFT + 54 : LEFT, 62, { font: F.title, size: 28, color: INK, max: still ? 266 : 320, least: .5 });
    p.text(era.title, RIGHT, 48, { font: F.title, size: 13, color: RED, align: 'right', spacing: .5, max: 190 });
    small('Chamado de Cthulhu, 7ª edição', RIGHT, 61, { align: 'right', size: 7.4 });
    p.line(LEFT, 72, RIGHT, 72, { color: STRONG, line: 1.5 });
    p.line(LEFT, 75, RIGHT, 75, { color: STRONG, line: .5 });
    const columns = [['player', 'residence'], ['occupation', 'birthplace'], ['age', 'sex']], wide = [208, 208, WIDTH - 208 * 2 - 28];
    columns.forEach((ids, i) => ids.forEach((id, j) => {
      const x = LEFT + wide.slice(0, i).reduce((a, b) => a + b + 14, 0), y = 85 + j * 30, w = wide[i], value = sheet.info[id] || '';
      small(IDENTITY.find(f => f.id === id).name, x, y + 6);
      // um texto comprido demais para uma linha vai em duas, menores
      const [first, ...rest] = F.type.wrap(value, 8, w);
      if (!rest.length) p.text(value, x, y + 20, { font: F.type, size: 11, color: INK, max: w });
      else {
        p.text(first, x, y + 14.6, { font: F.type, size: 8, color: INK });
        p.text(rest.join(' '), x, y + 22.4, { font: F.type, size: 8, color: INK, max: w, least: .9 });
      }
      p.line(x, y + 24.5, x + w, y + 24.5, { color: LINE, line: .7 });
    }));

    // ---- as características, com a metade e o quinto, e os valores
    const top = 178, tall = 43, step = tall + 6, third = 100, pools = LEFT + third * 3 + 12 + 18;
    const head = (short, full, x, y, w) => {
      const used = p.text(short, x + 6, y + 11.5, { font: F.number, size: 9.5, color: RED });
      if (full) small(full, x + 11 + used, y + 11.2, { max: w - used - 16 });
    };
    heading('Características', LEFT, top - 12, pools - 18, 'o valor, a metade e o quinto');
    CHARACTERISTICS.forEach((c, i) => {
      const x = LEFT + (i % 3) * (third + 6), y = top + Math.floor(i / 3) * step, v = sheet.chars[c.id];
      box(x, y, third, tall);
      head(c.short, c.name, x, y, third);
      field(x + 6, y + 16.5, 52, 21, v);
      if (Number.isInteger(v)) {
        figure(String(half(v)), x + third - 10, y + 21.8, 9, { align: 'right', color: DIM });
        figure(String(fifth(v)), x + third - 10, y + 33, 9, { align: 'right', color: DIM });
      }
    });
    const mov = [LEFT + 2 * (third + 6), top + 2 * step];
    box(...mov, third, tall);
    head('MOV', 'Movimento', ...mov, third);
    figure(String(d.move ?? '—'), mov[0] + 32, mov[1] + 27, 15);

    heading('Valores', pools, top - 12, RIGHT);
    const made = sheetCounters(sheet), halfBox = (RIGHT - pools - 6) / 2;
    COUNTERS.forEach((c, i) => {
      const x = pools + (i % 2) * (halfBox + 6), y = top + Math.floor(i / 2) * step, max = made[c.id]?.max ?? counters[c.id]?.max;
      box(x, y, halfBox, tall);
      head(c.short, c.short === c.name ? '' : c.name, x, y, halfBox);
      field(x + 6, y + 16.5, 46, 21, counters[c.id]?.cur);
      const start = c.id === 'san' ? d.sanStart : null;
      if (max) p.text(`de ${max}`, x + 57, y + (start === null ? 27 : 23), { font: F.type, size: 9, color: DIM, middle: true });
      if (start !== null) small(`inicial ${start}`, x + 57, y + 34, { size: 6.2, middle: true, max: halfBox - 60 });
    });
    const fight = (RIGHT - pools - 12) / 3;
    combat(sheet).forEach(([label, v], i) => {
      const x = pools + i * (fight + 6), y = top + 2 * step;
      box(x, y, fight, tall);
      small(label, x + fight / 2, y + 12, { align: 'center', max: fight - 8 });
      figure(String(v ?? '—'), x + fight / 2, y + 27, 13, { max: fight - 10, least: .5 });
    });

    // ---- as perícias, em duas colunas, de cima para baixo como na ficha de papel, e as armas embaixo.
    // Com mais perícias ou mais armas, as linhas ficam mais baixas; se ficariam baixas demais, as armas
    // vão para o verso.
    const start = 354, rows = skillRows(sheet).filter(r => !r.extra?.custom || r.extra.name), count = Math.ceil(rows.length / 2);
    const fit = end => Math.min(17.4, (end - start - 10) / count), under = BOTTOM - armsTall - 14, room = fit(under) >= 11.5;
    const high = fit(room ? under : BOTTOM - 4), size = Math.min(11, high * .7);
    const colWidth = (WIDTH - 22) / 2, [atValue, atHalf, atFifth] = [64, 35, 10].map(v => colWidth - v), sum = points(sheet);
    heading('Perícias', LEFT, start - 10, RIGHT,
      sum.total ? `Pontos distribuídos: ${sum.spent} de ${sum.total} (ocupação ${sum.occupation ?? 0}, interesse pessoal ${sum.personal ?? 0})` : '');
    for (const x of [LEFT, LEFT + colWidth + 22]) {
      [['valor', atValue], ['metade', atHalf], ['quinto', atFifth]].forEach(([label, at]) => small(label, x + at, start + 5, { align: 'center', size: 5.8 }));
    }
    rows.forEach(({ skill, extra, entry, base, name: label }, i) => {
      const x = LEFT + (i < count ? 0 : colWidth + 22), y = start + 10 + (i % count) * high, mid = y + high / 2, side = Math.min(8, high * .55);
      const v = valueOf(entry, base), own = Number.isInteger(entry?.value);
      const initial = (skill ? baseText(skill) : pct(extra.base)).replace('½', 'metade da');
      if (!skill?.noCheck) {
        p.rect(x, mid - side / 2, side, side, { fill: BOX, alpha: .65, stroke: STRONG, line: .65 });
        if (entry?.check) {
          const [a, b, c, e] = [x + 1.5, x + side - 1.5, mid - side / 2 + 1.5, mid + side / 2 - 1.5];
          p.line(a, c, b, e, { color: RED, line: 1.2, round: true });
          p.line(b, c, a, e, { color: RED, line: 1.2, round: true });
        }
      }
      const tiny = { font: F.type, size: size * .6, color: DIM, middle: true }, tail = F.type.width(F.type.codes(initial), tiny.size) + 4;
      const used = p.text(label, x + 13, mid, { font: F.title, size, color: INK, middle: true, max: atValue - 13 - 13 - tail });
      p.text(initial, x + 13 + used + 4, mid + size * .05, tiny);
      if (v !== null) {
        const color = own ? INK : PALE;
        figure(String(v), x + atValue, mid, size * 1.02, { color });
        figure(String(half(v)), x + atHalf, mid, size * .76, { color });
        figure(String(fifth(v)), x + atFifth, mid, size * .76, { color });
      }
      p.line(x, y + high, x + colWidth, y + high, { color: LINE, line: .45 });
    });
    if (room) weapons(start + 10 + count * high + 14);
    return room;
  }

  // O verso: os antecedentes, o equipamento e o dinheiro (e as armas, se não couberam na frente). Os textos
  // ficam sobre linhas, e as que sobram são para escrever à mão.
  function overleaf(withWeapons) {
    const TOP = 80, column = (WIDTH - 18) / 2, left = 318, item = (left - 14) / 2, purse = WIDTH - left - 18;
    let y = 0;
    const page = () => {
      turn();
      p.text(name, LEFT, 54, { font: F.title, size: 19, color: INK, max: 330, least: .5 });
      p.text(era.title, RIGHT, 54, { font: F.title, size: 11, color: RED, align: 'right', spacing: .4, max: 180 });
      p.line(LEFT, 62, RIGHT, 62, { color: STRONG, line: 1.5 });
      p.line(LEFT, 65, RIGHT, 65, { color: STRONG, line: .5 });
      y = TOP;
    };
    const keep = tall => { if (y + tall > BOTTOM + .01 && tall <= BOTTOM - TOP) page(); };   // não separa o que cabe numa página só
    const wrap = (text, size, wide) => (text ? text.split('\n').flatMap(row => (row ? F.type.wrap(row, size, wide) : [''])) : []);

    // As partes do verso, com as linhas de uma certa altura. least: quantas linhas cada antecedente tem, no
    // mínimo; tall: a altura de tudo.
    const begin = wealth(sheet) || {}, offset = withWeapons ? armsTall + 14 : 0;
    const compose = ({ pitch, size, least }) => {
      const texts = STORY.map(f => wrap(sheet.story[f.id], size, column));
      const story = [0, 1, 2, 3, 4].map(i => ({ pair: [i, i + 5], count: Math.max(least, texts[i].length, texts[i + 5].length) }));
      const gear = wrap(sheet.gear, size, item);   // em duas colunas
      const money = [...MONEY.map(f => ({ label: f.name, value: sheet.money[f.id] || begin[f.id], color: sheet.money[f.id] ? INK : PALE })),
        ...wrap(sheet.money.details, size, purse)];
      const lines = Math.max(least * 2, Math.ceil(gear.length / 2), money.length);
      const tall = offset + 20 + story.reduce((sum, s) => sum + 18 + s.count * pitch, 0) + 24 + lines * pitch;
      return { pitch, size, texts, story, gear, money, lines, tall };
    };
    // com textos compridos, as linhas ficam mais juntas, para tudo caber numa página; se nem assim couber,
    // a ficha continua em outra, com as linhas folgadas
    const options = [{ pitch: 15.5, size: 9.2, least: 4 }, { pitch: 14, size: 9, least: 3 }, { pitch: 12.4, size: 8.6, least: 2 }].map(compose);
    const { pitch, size, texts, story, gear, money, lines } = options.find(o => o.tall <= BOTTOM - TOP) || options[0];

    // linhas lado a lado: columns: [{ x, wide, lines }], cada linha um texto ou { label, value, color }
    const ruled = (columns, count) => {
      for (let i = 0; i < count; i++, y += pitch) {
        if (y + pitch > BOTTOM + .01) page();
        for (const { x, wide, lines } of columns) {
          const at = y + pitch * .76, line = lines[i];
          p.line(x, y + pitch, x + wide, y + pitch, { color: LINE, line: .45 });
          if (line?.label) {
            small(line.label, x, at, { size: 7.2 });
            if (line.value) p.text(line.value, x + wide, at, { font: F.type, size, color: line.color, align: 'right', max: wide - 70, least: .6 });
          } else if (line) p.text(line, x, at, { font: F.type, size, color: INK, max: wide });
        }
      }
    };

    page();
    if (withWeapons) weapons(y);
    y += offset;
    heading('Antecedentes', LEFT, y + 8, RIGHT);
    y += 20;
    for (const { pair, count } of story) {
      keep(18 + count * pitch);
      const places = pair.map((n, i) => ({ n, x: LEFT + i * (column + 18) }));
      for (const { n, x } of places) small(STORY[n].name, x, y + 7, { size: 7.2 });
      y += 11;
      ruled(places.map(({ n, x }) => ({ x, wide: column, lines: texts[n] })), count);
      y += 7;
    }
    keep(24 + Math.min(lines, 8) * pitch);
    do {
      const rows = Math.floor((BOTTOM - y - 24) / pitch + .01);   // até o fim da página
      heading('Equipamento e pertences', LEFT, y + 15, LEFT + left);
      heading('Dinheiro e recursos', RIGHT - purse, y + 15, RIGHT);
      y += 24;
      ruled([{ x: LEFT, wide: item, lines: gear.splice(0, rows) }, { x: LEFT + item + 14, wide: item, lines: gear.splice(0, rows) },
        { x: RIGHT - purse, wide: purse, lines: money.splice(0, rows) }], rows);
      if (gear.length || money.length) page();
    } while (gear.length || money.length);
  }

  overleaf(!front());

  // ---- o pé de cada página
  pages.forEach((page, i) => {
    p = page;
    if (!i) small('Números mais claros: o valor inicial, sem pontos. Caixinha marcada: perícia usada com sucesso, para a evolução.', LEFT, 816, { max: WIDTH - 130 });
    small(`BadLuck · ${now.toLocaleDateString('pt-BR')} · ${i + 1} de ${pages.length}`, RIGHT, 816, { align: 'right' });
  });
  return pdf.blob(now);
}
