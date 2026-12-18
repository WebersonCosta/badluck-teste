// As imagens das pistas e os retratos, antes de viajarem: lidos do aparelho, reduzidos e gravados de novo em
// JPEG. Uma foto do celular tem uns 5 MB; assim, fica com menos de 1 MB, na posição certa e sem os dados que a
// câmera põe nela (como o lugar em que foi tirada).

const AREA = 3e6;        // pontos: numa folha A4 (uns 1450 × 2060), a letra miúda continua legível
const LIMIT = 1400000;   // bytes: a mesa aceita até 1,5 MB (MAX_IMAGE, em server/room.js)
const THUMB = 144;       // o lado maior da miniatura

// O tamanho em que uma imagem viaja: a mesma forma, com no máximo `area` pontos (nunca aumenta).
export function reduced(w, h, area = AREA) {
  const k = Math.min(1, Math.sqrt(area / (w * h)));
  return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))];
}

// Abre uma imagem num <img>, usa e fecha.
async function withImage(blob, use) {
  const url = URL.createObjectURL(blob), img = new Image();
  try {
    await new Promise((done, fail) => {
      img.onload = done;
      img.onerror = () => fail(new Error('image'));
      img.src = url;
    });
    return await use(img, img.naturalWidth, img.naturalHeight);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Um pedaço (x, y, w, h) da imagem, pintado em outro tamanho. O fundo é branco: o JPEG não tem partes
// transparentes, e elas sairiam pretas.
function paint(source, [x, y, w, h], width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, x, y, w, h, 0, 0, width, height);
  return canvas;
}

// A miniatura: a imagem inteira, pequena, como texto, para ficar junto com os dados da pista.
function thumb(source, w, h) {
  const k = Math.min(1, THUMB / Math.max(w, h));
  return paint(source, [0, 0, w, h], Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))).toDataURL('image/jpeg', .72);
}

// Uma imagem escolhida no aparelho, pronta para guardar e mandar: { image: os bytes, thumb }. Lança um
// erro se o navegador não souber abrir o arquivo.
export function packPicture(file) {
  return withImage(file, async (img, w, h) => {
    for (let area = AREA; ; area *= .6) {
      const [width, height] = reduced(w, h, area), canvas = paint(img, [0, 0, w, h], width, height);
      for (const quality of [.82, .7, .6]) {
        const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', quality));
        if (!blob) throw new Error('image');
        if (blob.size <= LIMIT) return { image: await blob.arrayBuffer(), thumb: thumb(canvas, width, height) };
      }
    }
  });
}

// A miniatura de uma imagem que chegou da mesa.
export const thumbOf = bytes => withImage(new Blob([bytes], { type: 'image/jpeg' }), thumb);

// O retrato do investigador: um quadrado de 256 pontos, que aparece no alto da ficha, no arquivo, no PDF e no
// marcador dos mapas da mesa. Recortado do meio da imagem; numa foto em pé, um pouco acima do meio, onde
// costuma estar o rosto. Fica guardado como texto (data:image/jpeg;base64,…), junto com a ficha.
export const FACE = 256;
export const FACE_LIMIT = 60000;   // bytes: a mesa aceita até 64 KB (MAX_FACE, em server/room.js)

// O pedaço quadrado (x, y, lado) de uma imagem de w × h que vira o retrato.
export function faceCrop(w, h) {
  const side = Math.min(w, h);
  return [(w - side) / 2, h > w ? (h - side) * .3 : (h - side) / 2, side];
}

export function packFace(file) {
  return withImage(file, async (img, w, h) => {
    const [x, y, side] = faceCrop(w, h), canvas = paint(img, [x, y, side, side], FACE, FACE);
    for (const quality of [.85, .75, .65, .5]) {
      const url = canvas.toDataURL('image/jpeg', quality);
      if (url.startsWith('data:image/jpeg;') && bytesOf(url).length <= FACE_LIMIT) return url;
    }
    throw new Error('image');
  });
}

// Um retrato guardado (ou lido de um arquivo) que serve: um JPEG em texto, sem passar do tamanho. '' se não.
const FACE_TEXT = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/;
export const cleanFace = url => (typeof url === 'string' && url.length <= FACE_LIMIT * 1.4 && FACE_TEXT.test(url) ? url : '');

// Os bytes de um retrato guardado como texto.
export const bytesOf = url => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
