// As pistas guardadas neste aparelho, num banco do próprio navegador (IndexedDB): as que o Guardião
// preparou e as que o jogador recebeu. Os dados de cada uma ({ id, kind, title, thumb, … }) ficam
// separados da imagem, para a lista abrir sem carregar todas. Se o navegador não deixar guardar, elas
// valem enquanto o app estiver aberto.

// Sem a lista do banco nesse tempo, o app segue sem as pistas guardadas (elas aparecem na próxima vez que
// ele abrir), mas continua guardando as novas quando o banco responder. Não é o tempo de abrir o banco (uns
// 100 ms): logo depois, o app passa alguns segundos montando a mesa 3D, e a resposta do banco espera na fila.
const LIST_WAIT = 15000;

const result = request => new Promise((done, fail) => {
  request.onsuccess = () => done(request.result);
  request.onerror = () => fail(request.error);
});

async function openBase(name) {
  const request = indexedDB.open(name, 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('clues', { keyPath: 'id' });
    request.result.createObjectStore('images');
  };
  return result(request);
}

export function createClueStore(name) {
  const memory = new Map();   // id → a imagem que o banco ainda não guardou, ou não conseguiu guardar
  const opening = openBase(name).catch(() => null);   // null: o navegador não deixa guardar

  async function read(box, ask) {
    const base = await opening;
    return base ? result(ask(base.transaction(box).objectStore(box))).catch(() => undefined) : undefined;
  }
  async function change(work) {
    const base = await opening;
    if (!base) throw new Error('sem banco');
    const step = base.transaction(['clues', 'images'], 'readwrite');
    work(step.objectStore('clues'), step.objectStore('images'));
    await new Promise((done, fail) => {
      step.oncomplete = done;
      step.onerror = step.onabort = () => fail(step.error);
    });
  }

  return {
    all: () => Promise.race([read('clues', box => box.getAll()).then(found => found || []), new Promise(done => setTimeout(done, LIST_WAIT, []))]),
    image: async id => memory.get(id) || read('images', box => box.get(id)),
    // Guarda os dados de uma pista e, se vier, a imagem dela (os bytes). false se o aparelho não deixou.
    async save(clue, image) {
      if (image) memory.set(clue.id, image);
      try {
        await change((clues, images) => {
          clues.put(clue);
          if (image) images.put(image, clue.id);
        });
        if (image) memory.delete(clue.id);
        return true;
      } catch (e) {
        return false;
      }
    },
    async remove(id) {
      memory.delete(id);
      await change((clues, images) => { clues.delete(id); images.delete(id); }).catch(() => {});
    }
  };
}

// Só nos endereços de teste, com "?aba": cada aba tem o seu banco (prefix + a hora em que nasceu), e os
// de mais de um dia atrás se apagam (menos o desta aba, keep).
export async function sweepTabs(prefix, keep) {
  try {
    for (const { name } of await indexedDB.databases()) {
      if (name !== keep && name.startsWith(prefix) && Date.now() - Number(name.slice(prefix.length)) > 86400000) indexedDB.deleteDatabase(name);
    }
  } catch (e) {}
}
