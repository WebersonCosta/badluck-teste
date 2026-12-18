// Um gerador de PDF pequeno, sem biblioteca: páginas com texto, linhas, caixas e imagens, e as letras
// dentro do arquivo (TrueType, lidas de um .woff), ou a Courier, que todo leitor de PDF tem. O texto do
// PDF é texto mesmo: dá para aproximar sem borrar, procurar e copiar.
// As medidas são em pontos (1/72 de polegada), a partir do alto da página, à esquerda.
// Não depende da tela: os testes (tests/pdf.test.js) rodam no Node.

export const A4 = { width: 595.28, height: 841.89 };

const latin = s => Uint8Array.from(s, c => c.charCodeAt(0));   // um byte por letra: a estrutura do PDF só usa essas
const n2 = v => String(Math.round(v * 100) / 100);
const hex = list => Array.from(list, v => v.toString(16).padStart(2, '0')).join('');
const rgb = color => [1, 3, 5].map(i => n2(parseInt(color.slice(i, i + 2), 16) / 255)).join(' ');   // '#rrggbb'
// um texto fora das páginas (o título do arquivo), em qualquer alfabeto
const textString = s => `<feff${Array.from({ length: s.length }, (_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('')}>`;

const pipe = async (bytes, stream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

// O tamanho de um JPEG e quantas cores ele tem por ponto (3: em cores; 1: cinza; 4: de gráfica), lidos do
// cabeçalho dele. null se não for um JPEG que dá para ler.
export function jpegSize(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < bytes.length;) {
    if (bytes[i] !== 0xff) return null;
    if (bytes[i + 1] === 0xff) { i++; continue; }   // bytes de enchimento antes de uma marca
    const mark = bytes[i + 1], size = (bytes[i + 2] << 8) | bytes[i + 3];
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) {
      return { height: (bytes[i + 5] << 8) | bytes[i + 6], width: (bytes[i + 7] << 8) | bytes[i + 8], colors: bytes[i + 9] };
    }
    i += 2 + size;
  }
  return null;
}

/* ---------------------------------------------------------------- as letras */
// O PDF usa aqui a codificação WinAnsi: um byte por letra, com tudo o que o português usa. Estas são as
// letras dela que não têm o mesmo número no Unicode.
const WIN = new Map([[0x20ac, 0x80], [0x201a, 0x82], [0x192, 0x83], [0x201e, 0x84], [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87],
  [0x2c6, 0x88], [0x2030, 0x89], [0x160, 0x8a], [0x2039, 0x8b], [0x152, 0x8c], [0x17d, 0x8e], [0x2018, 0x91], [0x2019, 0x92],
  [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97], [0x2dc, 0x98], [0x2122, 0x99], [0x161, 0x9a],
  [0x203a, 0x9b], [0x153, 0x9c], [0x17e, 0x9e], [0x178, 0x9f], [0x2212, 0x96]]);   // o sinal de menos vira um traço
const UNICODE = new Map([...WIN].filter(([u]) => u !== 0x2212).map(([u, code]) => [code, u]));
const codeOf = u => ((u >= 0x20 && u <= 0x7e) || (u >= 0xa0 && u <= 0xff) ? u : WIN.get(u));

const PLAIN = { Ł: 'L', ł: 'l', Đ: 'D', đ: 'd', ı: 'i' };   // letras de outros alfabetos latinos, sem um acento para tirar

// Um texto → os bytes dele. O que não cabe na codificação perde o acento ("ő" vira "o") ou vira "?".
export function encode(text) {
  const out = [];
  for (const letter of String(text ?? '').normalize('NFC')) {
    const code = codeOf(letter.codePointAt(0)) ?? codeOf((PLAIN[letter] || letter.normalize('NFD')).codePointAt(0));
    if (code !== undefined) out.push(code);
    else if (!/\p{M}|\p{Cf}/u.test(letter)) out.push(/\s/.test(letter) ? 0x20 : 0x3f);
  }
  return out;
}

// Um .woff é um arquivo de letra TrueType com as tabelas comprimidas, uma a uma: aqui ele volta a ser
// TrueType, que é o que o PDF aceita.
async function unwoff(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint32(0) !== 0x774f4646) return bytes;   // "wOFF"; senão, já é TrueType
  const count = v.getUint16(12), tables = [];
  for (let i = 0; i < count; i++) {
    const p = 44 + i * 20, [tag, offset, packed, size, sum] = [0, 4, 8, 12, 16].map(o => v.getUint32(p + o));
    const data = bytes.subarray(offset, offset + packed);
    tables.push({ tag, sum, data: packed < size ? await pipe(data, new DecompressionStream('deflate')) : data });
  }
  const log = Math.floor(Math.log2(count)), head = 12 + count * 16, pad = n => (n + 3) & ~3;
  const out = new Uint8Array(head + tables.reduce((total, t) => total + pad(t.data.length), 0)), o = new DataView(out.buffer);
  o.setUint32(0, v.getUint32(4));
  [count, 16 << log, log, count * 16 - (16 << log)].forEach((n, i) => o.setUint16(4 + i * 2, n));
  let at = head;
  tables.forEach((t, i) => {
    [t.tag, t.sum, at, t.data.length].forEach((n, j) => o.setUint32(12 + i * 16 + j * 4, n));
    out.set(t.data, at);
    at += pad(t.data.length);
  });
  return out;
}

// Um arquivo de letra (.woff ou .ttf) → { data, widths, ascent, descent, cap, box }, as medidas em
// milésimos do tamanho da letra. widths: a largura de cada letra da codificação, a partir do espaço.
export async function readFont(buffer) {
  const data = await unwoff(new Uint8Array(buffer)), v = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const u16 = p => v.getUint16(p), i16 = p => v.getInt16(p), at = {};
  for (let i = 0; i < u16(4); i++) at[String.fromCharCode(...data.subarray(12 + i * 16, 16 + i * 16))] = v.getUint32(20 + i * 16);
  const unit = u16(at.head + 18), k = x => Math.round(x * 1000 / unit);
  // o cmap diz o desenho de cada letra: vale a tabela do Unicode, no formato 4
  let map = 0;
  for (let i = 0; i < u16(at.cmap + 2); i++) {
    const p = at.cmap + 4 + i * 8, sub = at.cmap + v.getUint32(p + 4), unicode = u16(p) === 0 || (u16(p) === 3 && u16(p + 2) === 1);
    if (unicode && u16(sub) === 4) map = sub;
  }
  if (!map) throw new Error('Letra sem a tabela do Unicode');
  const double = u16(map + 6), ends = map + 14, starts = ends + double + 2, deltas = starts + double, ranges = deltas + double;
  const glyph = u => {
    for (let s = 0; s < double; s += 2) {
      if (u > u16(ends + s)) continue;
      if (u < u16(starts + s)) return 0;
      const range = u16(ranges + s);
      if (!range) return (u + u16(deltas + s)) & 0xffff;
      const g = u16(ranges + s + range + (u - u16(starts + s)) * 2);
      return g ? (g + u16(deltas + s)) & 0xffff : 0;
    }
    return 0;
  };
  const metrics = u16(at.hhea + 34), advance = g => u16(at.hmtx + Math.min(g, metrics - 1) * 4), widths = [], missing = new Set();
  for (let code = 32; code < 256; code++) {
    const u = code >= 0x80 && code < 0xa0 ? UNICODE.get(code) : code, g = u === undefined ? 0 : glyph(u);
    if (!g) missing.add(code);
    widths.push(k(advance(g)));
  }
  // a altura das maiúsculas, medida no desenho do H (o número que a letra declara nem sempre é verdade)
  const place = g => (u16(at.head + 50) ? v.getUint32(at.loca + g * 4) : u16(at.loca + g * 2) * 2);
  return {
    data, widths, missing, ascent: k(i16(at.hhea + 4)), descent: k(i16(at.hhea + 6)),
    cap: k(i16(at.glyf + place(glyph(0x48)) + 8)),
    box: [36, 38, 40, 42].map(o => k(i16(at.head + o)))
  };
}

/* ---------------------------------------------------------------- o arquivo */
export function createPdf({ width, height, title = '', creator = '' }) {
  const objects = [];   // { dict, data, packed }: o objeto número 1 é o objects[0]
  const add = (dict = '', data = null, packed = false) => objects.push({ dict, data, packed });   // devolve o número dele
  const ref = n => `${n} 0 R`;
  const catalog = add(), tree = add(), resources = add(), info = add();   // preenchidos no fim
  const fonts = [], images = [], layers = [], alphas = [], pages = [];

  // Uma letra para os textos. face: o que o readFont leu; sem ela, a Courier (bold: a Courier em negrito).
  function font(face, { name = 'Letra', bold = false } = {}) {
    let n;
    if (face) {
      const file = add(`/Length1 ${face.data.length}`, face.data);
      const about = add(`<< /Type /FontDescriptor /FontName /${name} /Flags 32 /FontBBox [${face.box.join(' ')}] /ItalicAngle 0 ` +
        `/Ascent ${face.ascent} /Descent ${face.descent} /CapHeight ${face.cap} /StemV 80 /FontFile2 ${ref(file)} >>`);
      n = add(`<< /Type /Font /Subtype /TrueType /BaseFont /${name} /FirstChar 32 /LastChar 255 /Widths [${face.widths.join(' ')}] ` +
        `/FontDescriptor ${ref(about)} /Encoding /WinAnsiEncoding >>`);
    } else n = add(`<< /Type /Font /Subtype /Type1 /BaseFont /Courier${bold ? '-Bold' : ''} /Encoding /WinAnsiEncoding >>`);
    const f = { id: `F${fonts.length + 1}`, n, cap: (face?.cap ?? 562) / 1000 };
    f.codes = text => encode(text).map(c => (face?.missing.has(c) ? 0x3f : c));
    f.width = (codes, size, spacing = 0) => codes.reduce((sum, c) => sum + (face ? face.widths[c - 32] : 600) * size / 1000 + spacing, 0);
    // um texto comprido, quebrado em linhas que cabem em max (uma palavra maior que a linha é partida)
    f.wrap = (text, size, max) => {
      const fits = line => f.width(f.codes(line), size) <= max, lines = [''];
      for (let word of String(text ?? '').split(/\s+/).filter(Boolean)) {
        const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
        if (fits(joined)) { lines[lines.length - 1] = joined; continue; }
        if (lines.at(-1)) lines.push('');
        while (!fits(word)) {
          let n = [...word].length - 1;
          while (n > 1 && !fits([...word].slice(0, n).join(''))) n--;
          lines.splice(-1, 1, [...word].slice(0, n).join(''), '');
          word = [...word].slice(n).join('');
          if (!word) break;
        }
        lines[lines.length - 1] = word;
      }
      return lines.filter(Boolean);
    };
    fonts.push(f);
    return f;
  }

  // Uma imagem JPEG ({ data, width, height }).
  function image({ data, width: w, height: h }) {
    const n = add(`/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, data, true);
    images.push({ id: `I${images.length + 1}`, n });
    return images.at(-1);
  }

  // Uma camada que aparece na tela e fica de fora da impressão, nos leitores que sabem disso.
  function screenLayer(name) {
    const n = add(`<< /Type /OCG /Name ${textString(name)} /Usage << /View << /ViewState /ON >> /Print << /PrintState /OFF >> >> >>`);
    layers.push({ id: `L${layers.length + 1}`, n });
    return layers.at(-1);
  }

  function page() {
    const ops = [], contents = add(), up = y => n2(height - y);
    pages.push({ n: add(`<< /Type /Page /Parent ${ref(tree)} /MediaBox [0 0 ${width} ${height}] /Resources ${ref(resources)} /Contents ${ref(contents)} >>`), contents, ops });
    const faded = (alpha, op) => {
      if (alpha >= 1) return ops.push(op);
      if (!alphas.includes(alpha)) alphas.push(alpha);
      ops.push(`q /A${Math.round(alpha * 100)} gs ${op} Q`);
    };
    return {
      // y é a linha em que o texto se apoia; com middle, o meio da altura das maiúsculas. max: a largura que
      // ele pode ter: um texto mais largo encolhe até least (do tamanho pedido) e, se não bastar, é cortado.
      // Devolve a largura que ocupou.
      text(text, x, y, { font: f, size, color = '#000000', align = 'left', spacing = 0, middle = false, max = 0, least = .72 }) {
        let codes = f.codes(text), w = f.width(codes, size, spacing);
        if (max && w > max) {
          const small = Math.max(size * least, size * max / w);
          [size, spacing] = [small, spacing * small / size];
          w = f.width(codes, size, spacing);
          if (w > max + .01) {
            const dots = f.codes('…');
            while (codes.length && f.width([...codes, ...dots], size, spacing) > max) codes = codes.slice(0, -1);
            codes = [...codes, ...dots];
            w = f.width(codes, size, spacing);
          }
        }
        if (!codes.length) return 0;
        const left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
        ops.push(`BT /${f.id} ${n2(size)} Tf ${rgb(color)} rg ${spacing ? `${n2(spacing)} Tc ` : ''}${n2(left)} ${up(middle ? y + f.cap * size / 2 : y)} Td <${hex(codes)}> Tj${spacing ? ' 0 Tc' : ''} ET`);
        return w;
      },
      rect(x, y, w, h, { fill, stroke, line = .6, alpha = 1 }) {
        const box = `${n2(x)} ${up(y + h)} ${n2(w)} ${n2(h)} re`;
        if (fill) faded(alpha, `${rgb(fill)} rg ${box} f`);
        if (stroke) ops.push(`${rgb(stroke)} RG ${n2(line)} w ${box} S`);
      },
      line(x1, y1, x2, y2, { color, line = .5, round = false }) {
        ops.push(`${round ? 1 : 0} J ${rgb(color)} RG ${n2(line)} w ${n2(x1)} ${up(y1)} m ${n2(x2)} ${up(y2)} l S`);
      },
      image(img, x, y, w, h, layer) {
        const op = `q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${up(y + h)} cm /${img.id} Do Q`;
        ops.push(layer ? `/OC /${layer.id} BDC ${op} EMC` : op);
      }
    };
  }

  async function blob(now = new Date()) {
    const named = list => list.map(e => `/${e.id} ${ref(e.n)}`).join(' '), all = layers.map(l => ref(l.n)).join(' ');
    const when = now.toISOString().replace(/\D/g, '').slice(0, 14);
    objects[catalog - 1].dict = `<< /Type /Catalog /Pages ${ref(tree)} /Lang (pt-BR) /ViewerPreferences << /DisplayDocTitle true >>` +
      (all ? ` /OCProperties << /OCGs [${all}] /D << /ON [${all}] /AS [${['View', 'Print'].map(e => `<< /Event /${e} /Category [/${e}] /OCGs [${all}] >>`).join(' ')}] >> >>` : '') + ' >>';
    objects[tree - 1].dict = `<< /Type /Pages /Kids [${pages.map(p => ref(p.n)).join(' ')}] /Count ${pages.length} >>`;
    objects[resources - 1].dict = `<< /Font << ${named(fonts)} >> /XObject << ${named(images)} >> /Properties << ${named(layers)} >> ` +
      `/ExtGState << ${alphas.map(a => `/A${Math.round(a * 100)} << /ca ${a} >>`).join(' ')} >> >>`;
    objects[info - 1].dict = `<< /Title ${textString(title)} /Creator ${textString(creator)} /CreationDate (D:${when}Z) >>`;
    for (const p of pages) objects[p.contents - 1].data = latin(p.ops.join('\n'));

    const parts = [], starts = [];
    let size = 0;
    const put = part => { const b = typeof part === 'string' ? latin(part) : part; parts.push(b); size += b.length; };
    put('%PDF-1.7\n%\xe2\xe3\xcf\xd3\n');
    for (const [i, { dict, data, packed }] of objects.entries()) {
      starts.push(size);
      if (data) {
        const pack = !packed && !!globalThis.CompressionStream, body = pack ? await pipe(data, new CompressionStream('deflate')) : data;
        put(`${i + 1} 0 obj\n<< ${dict} /Length ${body.length}${pack ? ' /Filter /FlateDecode' : ''} >>\nstream\n`);
        put(body);
        put('\nendstream\nendobj\n');
      } else put(`${i + 1} 0 obj\n${dict}\nendobj\n`);
    }
    const xref = size;
    put(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${starts.map(s => `${String(s).padStart(10, '0')} 00000 n \n`).join('')}` +
      `trailer\n<< /Size ${objects.length + 1} /Root ${ref(catalog)} /Info ${ref(info)} >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  return { font, image, screenLayer, page, blob };
}
