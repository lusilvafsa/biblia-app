import { getItem, setItem, getItemStatus, STORAGE_KEYS } from '../utils/storage.js';
import { supabase } from '../supabaseClient.js';
import { usuarioAtual } from '../supabaseAuth.js';

const MAX_NOTE_LENGTH = 5000;
const MAX_TEXT_LENGTH = 5000;

function makeId(bookIndex, chapterIndex, verseIndex) {
  return `${bookIndex}-${chapterIndex}-${verseIndex}`;
}

function indiceValido(valor) {
  return Number.isInteger(valor) && valor >= 0 && valor < 1000;
}

function dataValida(valor) {
  return typeof valor === 'string' &&
    valor.length > 0 &&
    !Number.isNaN(Date.parse(valor));
}

function itemValido(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;

  if (
    !indiceValido(item.bookIndex) ||
    !indiceValido(item.chapterIndex) ||
    !indiceValido(item.verseIndex)
  ) return false;

  if (
    typeof item.id !== 'string' ||
    item.id !== makeId(item.bookIndex, item.chapterIndex, item.verseIndex)
  ) return false;

  if (
    typeof item.bookName !== 'string' ||
    !item.bookName.trim() ||
    item.bookName.length > 100
  ) return false;

  if (
    typeof item.reference !== 'string' ||
    !item.reference.trim() ||
    item.reference.length > 200
  ) return false;

  if (
    typeof item.text !== 'string' ||
    !item.text.trim() ||
    item.text.length > MAX_TEXT_LENGTH
  ) return false;

  if (typeof item.favorite !== 'boolean') return false;

  if (
    typeof item.note !== 'string' ||
    item.note.length > MAX_NOTE_LENGTH
  ) return false;

  if (!dataValida(item.createdAt) || !dataValida(item.updatedAt)) {
    return false;
  }

  return item.favorite || item.note.trim().length > 0;
}

function infoValida(info) {
  return !!info &&
    typeof info === 'object' &&
    !Array.isArray(info) &&
    indiceValido(info.bookIndex) &&
    indiceValido(info.chapterIndex) &&
    indiceValido(info.verseIndex) &&
    typeof info.bookName === 'string' &&
    !!info.bookName.trim() &&
    info.bookName.length <= 100 &&
    typeof info.verseText === 'string' &&
    !!info.verseText.trim() &&
    info.verseText.length <= MAX_TEXT_LENGTH;
}

/*
 * Cada conta possui seu próprio armazenamento local.
 * Sem login, os dados ficam em uma chave anônima separada.
 */
function getUser() {
  return usuarioAtual();
}

function getStorageKey(user = getUser()) {
  return user
    ? `${STORAGE_KEYS.favorites}:${user.id}`
    : STORAGE_KEYS.anonymousFavorites;
}

/*
 * Registros legados são preservados no espaço anônimo.
 * Nunca são importados automaticamente para uma conta.
 */
/*
 * A leitura distingue ausência, corrupção e indisponibilidade.
 * Registros inválidos são mantidos para não serem apagados em gravações.
 */
function separarRegistros(registros) {
  return {
    validos: registros.filter(itemValido),
    invalidos: registros.filter(item => !itemValido(item)),
  };
}

function readAllState(user = getUser()) {
  const key = getStorageKey(user);
  const atual = getItemStatus(key);

  if (atual.status === 'unavailable' || atual.status === 'corrupt') {
    console.warn('[Favoritos] Armazenamento protegido; leitura não confiável.');
    return { protegido: true, items: [], invalidos: [] };
  }

  if (atual.status === 'ok') {
    if (!Array.isArray(atual.value)) {
      console.warn('[Favoritos] Formato local inválido; gravações bloqueadas.');
      return { protegido: true, items: [], invalidos: [] };
    }

    const separados = separarRegistros(atual.value);

    if (separados.invalidos.length) {
      console.warn('[Favoritos] Registros locais incompletos foram preservados.');
    }

    return {
      protegido: false,
      key,
      status: atual.status,
      raw: atual.raw,
      items: separados.validos,
      invalidos: separados.invalidos,
    };
  }

  // A conta autenticada nunca recebe automaticamente os dados anônimos.
  if (user) {
    return {
      protegido: false,
      key,
      status: atual.status,
      raw: atual.raw,
      items: [],
      invalidos: [],
    };
  }

  const legado = getItemStatus(STORAGE_KEYS.favorites);

  if (legado.status === 'unavailable' || legado.status === 'corrupt') {
    console.warn('[Favoritos] Dados legados indisponíveis ou corrompidos.');
    return { protegido: true, items: [], invalidos: [] };
  }

  if (legado.status === 'ok') {
    if (!Array.isArray(legado.value)) {
      console.warn('[Favoritos] Formato legado inválido; migração bloqueada.');
      return { protegido: true, items: [], invalidos: [] };
    }

    const separados = separarRegistros(legado.value);

    return {
      protegido: false,
      key,
      status: atual.status,
      raw: atual.raw,
      legacyStatus: legado.status,
      legacyRaw: legado.raw,
      items: separados.validos,
      invalidos: separados.invalidos,
    };
  }

  return {
    protegido: false,
    key,
    status: atual.status,
    raw: atual.raw,
    legacyStatus: legado.status,
    legacyRaw: legado.raw,
    items: [],
    invalidos: [],
  };
}

function readAll(user = getUser()) {
  return readAllState(user).items;
}

function estadoPublico(estado, filtrar = items => items) {
  return {
    ok: !estado.protegido,
    items: estado.protegido ? [] : filtrar(estado.items),
    motivo: estado.protegido
      ? 'Os dados estão temporariamente indisponíveis. Tente novamente.'
      : null,
  };
}

function writeAll(items, user = getUser()) {
  const estado = readAllState(user);

  if (estado.protegido) {
    console.warn('[Favoritos] Gravação bloqueada para proteger os dados existentes.');
    return false;
  }

  // Confere se o armazenamento mudou durante a preparação da gravação.
  const atual = getItemStatus(estado.key);

  if (
    atual.status !== estado.status ||
    atual.raw !== estado.raw
  ) {
    console.warn('[Favoritos] Armazenamento alterado; gravação cancelada.');
    return false;
  }

  // Na migração anônima, confere também a origem dos dados legados.
  if (estado.legacyStatus !== undefined) {
    const legadoAtual = getItemStatus(STORAGE_KEYS.favorites);

    if (
      legadoAtual.status !== estado.legacyStatus ||
      legadoAtual.raw !== estado.legacyRaw
    ) {
      console.warn('[Favoritos] Dados legados alterados; migração cancelada.');
      return false;
    }
  }

  const validItems = Array.isArray(items)
    ? items.filter(itemValido)
    : [];

  if (Array.isArray(items) && validItems.length !== items.length) {
    console.warn('[Favoritos] Registros inválidos não foram gravados.');
  }

  const payload = [...validItems, ...estado.invalidos];

  if (!setItem(estado.key, payload)) {
    console.warn('[Favoritos] Falha ao gravar dados locais.');
    return false;
  }

  // Confirma a gravação relendo o conteúdo persistido.
  const confirmado = getItemStatus(estado.key);

  if (
    confirmado.status !== 'ok' ||
    !Array.isArray(confirmado.value) ||
    JSON.stringify(confirmado.value) !== JSON.stringify(payload)
  ) {
    console.error('[Favoritos] A gravação local não pôde ser confirmada.');
    return false;
  }

  return true;
}

function itemToRow(item, userId) {
  return {
    user_id: userId,
    id: item.id,
    book_index: item.bookIndex,
    book_name: item.bookName,
    chapter_index: item.chapterIndex,
    verse_index: item.verseIndex,
    reference: item.reference,
    text: item.text,
    favorite: !!item.favorite,
    note: item.note || '',
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  };
}

function rowToItem(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;

  const item = {
    id: row.id,
    bookIndex: row.book_index,
    bookName: row.book_name,
    chapterIndex: row.chapter_index,
    verseIndex: row.verse_index,
    reference: row.reference,
    text: row.text,
    favorite: row.favorite,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  return itemValido(item) ? item : null;
}

function syncItem(item) {
  const user = getUser();

  if (!user) {
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  if (!itemValido(item)) {
    console.warn('[Favoritos] Registro inválido; sincronização bloqueada.');
    return;
  }

  void supabase
    .from('user_favorites')
    .upsert(
      itemToRow(item, user.id),
      {
        onConflict: 'user_id,id',
      }
    )
    .then(({ error }) => {
      if (error) {
        console.error(
          '[Supabase] Erro ao enviar favorito/anotação:',
          error
        );
      }
    })
    .catch((error) => {
      console.error(
        '[Supabase] Erro inesperado ao enviar favorito/anotação:',
        error
      );
    });
}

function deleteItem(id) {
  const user = getUser();

  if (!user || !id) {
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  void supabase
    .from('user_favorites')
    .delete()
    .eq('user_id', user.id)
    .eq('id', id)
    .then(({ error }) => {
      if (error) {
        console.error(
          '[Supabase] Erro ao remover favorito/anotação:',
          error
        );
      }
    })
    .catch((error) => {
      console.error(
        '[Supabase] Erro inesperado ao remover favorito/anotação:',
        error
      );
    });
}

function createEntry(info) {
  const now = new Date().toISOString();

  return {
    id: makeId(
      info.bookIndex,
      info.chapterIndex,
      info.verseIndex
    ),
    bookIndex: info.bookIndex,
    bookName: info.bookName,
    chapterIndex: info.chapterIndex,
    verseIndex: info.verseIndex,
    reference: `${info.bookName} ${info.chapterIndex + 1}:${info.verseIndex + 1}`,
    text: info.verseText,
    favorite: false,
    note: '',
    createdAt: now,
    updatedAt: now,
  };
}

export const favoritesRepository = {
  async syncWithCloud(user = getUser()) {
    const estadoLocal = readAllState(user);

    if (estadoLocal.protegido) {
      console.warn('[Favoritos] Sincronização bloqueada: leitura local protegida.');
      return null;
    }

    const localItems = estadoLocal.items;

    if (!user) {
      return localItems;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return localItems;
    }

    try {
      const { data, error } = await supabase
        .from('user_favorites')
        .select(
          'id, book_index, book_name, chapter_index, verse_index, reference, text, favorite, note, created_at, updated_at'
        )
        .eq('user_id', user.id);

      if (error) {
        throw error;
      }

      const cloudItems = Array.isArray(data)
        ? data.map(rowToItem).filter(Boolean)
        : [];
      if (Array.isArray(data) && cloudItems.length !== data.length) {
        console.warn('[Favoritos] Registros inválidos recebidos do Supabase foram ignorados.');
      }

      const mergedById = new Map();

      for (const item of cloudItems) {
        mergedById.set(item.id, item);
      }

      for (const item of localItems) {
        const cloudItem = mergedById.get(item.id);

        if (!cloudItem) {
          mergedById.set(item.id, item);
          continue;
        }

        const localTime = new Date(
          item.updatedAt || item.createdAt || 0
        ).getTime();

        const cloudTime = new Date(
          cloudItem.updatedAt || cloudItem.createdAt || 0
        ).getTime();

        if (localTime >= cloudTime) {
          mergedById.set(item.id, item);
        }
      }

      const mergedItems = Array.from(mergedById.values());

      // A gravação usa a conta capturada no início da sincronização.
      if (!writeAll(mergedItems, user)) {
        console.warn('[Favoritos] Sincronização interrompida: gravação local não confirmada.');
        return localItems;
      }

      if (mergedItems.length > 0) {
        const rows = mergedItems.map(item =>
          itemToRow(item, user.id)
        );

        const { error: upsertError } = await supabase
          .from('user_favorites')
          .upsert(rows, {
            onConflict: 'user_id,id',
          });

        if (upsertError) {
          console.error(
            '[Supabase] Erro ao enviar favoritos mesclados:',
            upsertError
          );
        }
      }

      return mergedItems;
    } catch (error) {
      console.error(
        '[Supabase] Erro ao sincronizar favoritos:',
        error
      );

      return localItems;
    }
  },

  async importItems(incoming) {
    const user = getUser();

    if (!user || !Array.isArray(incoming)) {
      return {
        ok: false,
        adicionados: 0,
        atualizados: 0,
        mantidos: 0,
        descartados: Array.isArray(incoming) ? 0 : 1,
      };
    }

    const validIncoming = incoming.filter(itemValido);
    const descartados = incoming.length - validIncoming.length;

    if (descartados > 0) {
      console.warn('[Favoritos] Registros inválidos rejeitados na importação.');
    }

    const estadoLocal = readAllState(user);
    if (estadoLocal.protegido) {
      return {
        ok: false,
        adicionados: 0,
        atualizados: 0,
        mantidos: 0,
        descartados,
        motivo: 'Os favoritos locais estão indisponíveis. A importação foi interrompida.',
      };
    }

    const porId = new Map(estadoLocal.items.map((item) => [item.id, item]));
    let adicionados = 0;
    let atualizados = 0;
    let mantidos = 0;
    for (const novo of validIncoming) {
      const atual = porId.get(novo.id);
      if (!atual) {
        porId.set(novo.id, novo);
        adicionados++;
        continue;
      }
      const tAtual = new Date(atual.updatedAt || atual.createdAt || 0).getTime();
      const tNovo = new Date(novo.updatedAt || novo.createdAt || 0).getTime();
      if (tNovo > tAtual) {
        porId.set(novo.id, novo);
        atualizados++;
      } else {
        mantidos++;
      }
    }
    if (!writeAll(Array.from(porId.values()), user)) {
      return {
        ok: false,
        adicionados: 0,
        atualizados: 0,
        mantidos: 0,
        descartados,
      };
    }
    await this.syncWithCloud(user);
    return { ok: true, adicionados, atualizados, mantidos, descartados };
  },

  getAllState() {
    return estadoPublico(readAllState());
  },

  getFavoritesState() {
    return estadoPublico(
      readAllState(),
      items => items.filter(item => item.favorite === true)
    );
  },

  getNotesState() {
    return estadoPublico(
      readAllState(),
      items => items.filter(
        item => typeof item.note === 'string' && item.note.trim().length > 0
      )
    );
  },

  getState(bookIndex, chapterIndex, verseIndex) {
    const estado = readAllState();
    if (estado.protegido) {
      return {
        ok: false,
        item: null,
        motivo: 'Os dados do versículo estão temporariamente indisponíveis.',
      };
    }

    const id = makeId(bookIndex, chapterIndex, verseIndex);
    return {
      ok: true,
      item: estado.items.find(entry => entry.id === id) || null,
      motivo: null,
    };
  },

  getAll() {
    return readAll();
  },

  getFavorites() {
    return readAll().filter(
      item => item.favorite === true
    );
  },

  getNotes() {
    return readAll().filter(
      item =>
        typeof item.note === 'string' &&
        item.note.trim().length > 0
    );
  },

  get(bookIndex, chapterIndex, verseIndex) {
    const estado = readAllState();
    if (estado.protegido) return null;

    const id = makeId(bookIndex, chapterIndex, verseIndex);
    return estado.items.find(entry => entry.id === id) || null;
  },

  isFavoriteState(bookIndex, chapterIndex, verseIndex) {
    const estado = this.getState(bookIndex, chapterIndex, verseIndex);

    return {
      ok: estado.ok,
      favorite: estado.ok && estado.item?.favorite === true,
      motivo: estado.motivo,
    };
  },

  isFavorite(
    bookIndex,
    chapterIndex,
    verseIndex
  ) {
    const estado = this.isFavoriteState(
      bookIndex,
      chapterIndex,
      verseIndex
    );

    return estado.ok ? estado.favorite : false;
  },

  toggleFavorite(info) {
    if (!infoValida(info)) {
      console.warn('[Favoritos] Dados do versículo inválidos; operação bloqueada.');
      return null;
    }

    const estado = readAllState();
    if (estado.protegido) {
      console.warn('[Favoritos] Operação bloqueada: armazenamento protegido.');
      return null;
    }
    const items = estado.items;

    const id = makeId(
      info.bookIndex,
      info.chapterIndex,
      info.verseIndex
    );

    let item = items.find(
      entry => entry.id === id
    );

    if (!item) {
      item = createEntry(info);
      item.favorite = true;
      items.push(item);
    } else {
      item.favorite = !item.favorite;
      item.updatedAt = new Date().toISOString();
    }

    const index = items.findIndex(
      entry => entry.id === id
    );

    items[index] = item;

    if (
      !item.favorite &&
      !item.note.trim()
    ) {
      items.splice(index, 1);

      if (!writeAll(items)) return null;
      deleteItem(id);

      return false;
    }

    if (!writeAll(items)) return null;
    syncItem(item);

    return item.favorite;
  },

  saveNote(info, note) {
    if (!infoValida(info) || typeof note !== 'string') {
      console.warn('[Favoritos] Dados da anotação inválidos; operação bloqueada.');
      return null;
    }

    const estado = readAllState();
    if (estado.protegido) {
      console.warn('[Favoritos] Operação bloqueada: armazenamento protegido.');
      return null;
    }
    const items = estado.items;

    const id = makeId(
      info.bookIndex,
      info.chapterIndex,
      info.verseIndex
    );

    let item = items.find(
      entry => entry.id === id
    );

    if (!item) {
      item = createEntry(info);
      items.push(item);
    }

    const nota = note.trim();
    if (nota.length > MAX_NOTE_LENGTH) {
      console.warn('[Favoritos] Anotação excede o limite de 5000 caracteres.');
      return null;
    }

    item.note = nota;
    item.updatedAt = new Date().toISOString();

    if (!itemValido(item) && (item.favorite || item.note)) {
      console.warn('[Favoritos] Registro inválido; anotação não foi gravada.');
      return null;
    }

    const index = items.findIndex(
      entry => entry.id === id
    );

    items[index] = item;

    if (
      !item.favorite &&
      !item.note
    ) {
      items.splice(index, 1);

      if (!writeAll(items)) return null;
      deleteItem(id);

      return item;
    }

    if (!writeAll(items)) return null;
    syncItem(item);

    return item;
  },

  removeFavorite(
    bookIndex,
    chapterIndex,
    verseIndex
  ) {
    const estado = readAllState();
    if (estado.protegido) {
      console.warn('[Favoritos] Operação bloqueada: armazenamento protegido.');
      return null;
    }
    const items = estado.items;
    const id = makeId(bookIndex, chapterIndex, verseIndex);
    const item = items.find(entry => entry.id === id);

    if (!item) return false;

    if (item.note && item.note.trim()) {
      item.favorite = false;
      item.updatedAt = new Date().toISOString();

      if (!writeAll(items)) return null;
      syncItem(item);
      return true;
    }

    if (!writeAll(items.filter(entry => entry.id !== id))) {
      return null;
    }

    deleteItem(id);
    return true;
  },

  removeNote(
    bookIndex,
    chapterIndex,
    verseIndex
  ) {
    const estado = readAllState();
    if (estado.protegido) {
      console.warn('[Favoritos] Operação bloqueada: armazenamento protegido.');
      return null;
    }
    const items = estado.items;
    const id = makeId(bookIndex, chapterIndex, verseIndex);
    const item = items.find(entry => entry.id === id);

    if (!item) return false;

    item.note = '';
    item.updatedAt = new Date().toISOString();

    if (!item.favorite) {
      if (!writeAll(items.filter(entry => entry.id !== id))) {
        return null;
      }

      deleteItem(id);
      return true;
    }

    if (!writeAll(items)) return null;

    syncItem(item);
    return true;
  },

};
