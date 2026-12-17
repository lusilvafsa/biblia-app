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

function pendingDeletesKey(user) {
  return `biblia:favorites:pending-deletes:${user.id}`;
}

function readPendingDeletes(user) {
  if (!user?.id) {
    return { ok: false, ids: [], reason: 'conta_invalida' };
  }

  const estado = getItemStatus(pendingDeletesKey(user));

  if (estado.status === 'missing') {
    return { ok: true, ids: [] };
  }

  if (estado.status !== 'ok' || !Array.isArray(estado.value)) {
    console.warn('[Favoritos] Fila de exclusões protegida; operação bloqueada.');
    return { ok: false, ids: [], reason: 'fila_indisponivel' };
  }

  const ids = estado.value;

  if (ids.some(id =>
    typeof id !== 'string' ||
    !/^\d{1,3}-\d{1,3}-\d{1,3}$/.test(id)
  )) {
    console.warn('[Favoritos] Fila de exclusões inválida; operação bloqueada.');
    return { ok: false, ids: [], reason: 'fila_corrompida' };
  }

  return { ok: true, ids: [...new Set(ids)] };
}

function writePendingDeletes(user, ids) {
  const key = pendingDeletesKey(user);
  const unicos = [...new Set(ids)];

  if (!setItem(key, unicos)) {
    console.error('[Favoritos] Não foi possível persistir a fila de exclusões.');
    return false;
  }

  const confirmado = getItemStatus(key);

  if (
    confirmado.status !== 'ok' ||
    !Array.isArray(confirmado.value) ||
    JSON.stringify(confirmado.value) !== JSON.stringify(unicos)
  ) {
    console.error('[Favoritos] Persistência da fila não confirmada.');
    return false;
  }

  return true;
}

function queueDelete(id, user = getUser()) {
  if (!user) return true;
  if (typeof id !== 'string' || !/^\d{1,3}-\d{1,3}-\d{1,3}$/.test(id)) {
    return false;
  }

  const fila = readPendingDeletes(user);

  if (!fila.ok) return false;
  if (fila.ids.includes(id)) return true;

  return writePendingDeletes(user, [...fila.ids, id]);
}

function cancelPendingDelete(id, user = getUser()) {
  if (!user) return true;

  const fila = readPendingDeletes(user);

  if (!fila.ok) return false;
  if (!fila.ids.includes(id)) return true;

  return writePendingDeletes(
    user,
    fila.ids.filter(entry => entry !== id)
  );
}

async function flushPendingDeletes(user) {
  if (!user?.id) return { ok: true };

  const fila = readPendingDeletes(user);

  if (!fila.ok) {
    return { ok: false, reason: fila.reason };
  }

  if (!fila.ids.length) return { ok: true };

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, reason: 'offline' };
  }

  for (const id of fila.ids) {
    try {
      const { error } = await supabase
        .from('user_favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('id', id);

      if (error) {
        console.error('[Supabase] Exclusão pendente não confirmada:', error);
        return { ok: false, reason: 'falha_ao_excluir_nuvem' };
      }

      const restantes = readPendingDeletes(user);

      if (!restantes.ok) {
        return { ok: false, reason: restantes.reason };
      }

      if (!writePendingDeletes(
        user,
        restantes.ids.filter(entry => entry !== id)
      )) {
        return { ok: false, reason: 'falha_ao_atualizar_fila' };
      }
    } catch (error) {
      console.error('[Supabase] Erro inesperado ao excluir favorito:', error);
      return { ok: false, reason: 'falha_ao_excluir_nuvem' };
    }
  }

  return { ok: true };
}

function prepareDelete(id, user = getUser()) {
  if (!user) return { ok: true, added: false };

  const fila = readPendingDeletes(user);
  if (!fila.ok) return null;

  if (fila.ids.includes(id)) {
    return { ok: true, added: false };
  }

  if (!writePendingDeletes(user, [...fila.ids, id])) {
    return null;
  }

  return { ok: true, added: true };
}

function rollbackPreparedDelete(id, prepared, user = getUser()) {
  if (prepared?.added && user) {
    cancelPendingDelete(id, user);
  }
}

function syncItem(item) {
  const user = getUser();

  if (!user || !itemValido(item)) {
    return;
  }

  // Uma recriação cancela a exclusão pendente antes de qualquer upsert.
  if (!cancelPendingDelete(item.id, user)) {
    console.warn('[Favoritos] Envio bloqueado: não foi possível verificar a fila.');
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  void supabase
    .from('user_favorites')
    .upsert(
      itemToRow(item, user.id),
      { onConflict: 'user_id,id' }
    )
    .then(({ error }) => {
      if (error) {
        console.error('[Supabase] Erro ao enviar favorito/anotação:', error);
      }
    })
    .catch(error => {
      console.error('[Supabase] Erro inesperado ao enviar favorito/anotação:', error);
    });
}

function deleteItem(id) {
  const user = getUser();

  if (!user || !id) return true;

  if (!queueDelete(id, user)) {
    console.error('[Favoritos] Exclusão não registrada na fila.');
    return false;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }

  void flushPendingDeletes(user);
  return true;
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
  async syncWithCloud(user = getUser(), detalhado = false) {
    const estadoInicial = readAllState(user);
    let localItems = estadoInicial.items;

    const result = (items, synchronized, reason = null) =>
      detalhado
        ? { items, synchronized, reason }
        : (synchronized ? items : null);

    if (estadoInicial.protegido) {
      return result([], false, 'local_indisponivel_ou_corrompido');
    }

    if (!user) {
      return result(localItems, true);
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return result(localItems, false, 'offline');
    }

    const filaInicial = readPendingDeletes(user);

    if (!filaInicial.ok) {
      return result(localItems, false, filaInicial.reason);
    }

    // A fila é a intenção persistida do usuário, inclusive após interrupções.
    if (filaInicial.ids.length) {
      const semExcluidos = localItems.filter(
        item => !filaInicial.ids.includes(item.id)
      );

      if (semExcluidos.length !== localItems.length) {
        if (!writeAll(semExcluidos, user)) {
          return result(localItems, false, 'falha_ao_gravar_local');
        }

        localItems = semExcluidos;
      }

      const exclusoes = await flushPendingDeletes(user);

      if (!exclusoes.ok) {
        return result(localItems, false, exclusoes.reason);
      }

      // Atualiza a fotografia local após a espera pela exclusão remota.
      const estadoDepoisExclusoes = readAllState(user);

      if (estadoDepoisExclusoes.protegido) {
        return result(localItems, false, 'local_indisponivel_ou_corrompido');
      }

      localItems = estadoDepoisExclusoes.items;

      const filaDepoisExclusoes = readPendingDeletes(user);

      if (!filaDepoisExclusoes.ok) {
        return result(localItems, false, filaDepoisExclusoes.reason);
      }

      if (filaDepoisExclusoes.ids.length) {
        return result(localItems, false, 'exclusoes_pendentes');
      }
    }

    try {
      const { data, error } = await supabase
        .from('user_favorites')
        .select(
          'id, book_index, book_name, chapter_index, verse_index, reference, text, favorite, note, created_at, updated_at'
        )
        .eq('user_id', user.id);

      if (error) {
        console.error('[Supabase] Erro ao ler favoritos:', error);
        return result(localItems, false, 'falha_ao_ler_nuvem');
      }

      const cloudItems = Array.isArray(data)
        ? data.map(rowToItem).filter(Boolean)
        : [];

      // A leitura remota também é assíncrona: relê o estado local antes
      // da mesclagem para não sobrescrever alterações feitas nesse intervalo.
      const estadoAntesMesclagem = readAllState(user);

      if (estadoAntesMesclagem.protegido) {
        return result(localItems, false, 'local_indisponivel_ou_corrompido');
      }

      localItems = estadoAntesMesclagem.items;

      const filaAntesMesclagem = readPendingDeletes(user);

      if (!filaAntesMesclagem.ok) {
        return result(localItems, false, filaAntesMesclagem.reason);
      }

      if (filaAntesMesclagem.ids.length) {
        return result(localItems, false, 'exclusoes_pendentes');
      }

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

      if (!writeAll(mergedItems, user)) {
        console.warn('[Favoritos] Gravação local não confirmada.');
        return result(localItems, false, 'falha_ao_gravar_local');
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

          return result(mergedItems, false, 'falha_ao_atualizar_nuvem');
        }
      }

      return result(mergedItems, true);
    } catch (error) {
      console.error('[Supabase] Erro ao sincronizar favoritos:', error);
      return result(localItems, false, 'falha_ao_sincronizar');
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

    const porId = new Map(readAll(user).map((item) => [item.id, item]));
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
    const estado = readAllState();
    const ok = !estado.protegido && estado.invalidos.length === 0;

    return {
      ok,
      items: estado.items,
      motivo: estado.protegido
        ? 'Armazenamento de favoritos protegido ou indisponível.'
        : estado.invalidos.length
          ? 'Existem registros de favoritos inválidos que não podem ser omitidos.'
          : null,
    };
  },

  getFavoritesState() {
    const estado = readAllState();
    const ok = !estado.protegido && estado.invalidos.length === 0;

    return {
      ok,
      items: estado.items.filter(item => item.favorite === true),
      motivo: estado.protegido
        ? 'Armazenamento de favoritos protegido ou indisponível.'
        : estado.invalidos.length
          ? 'Existem registros inválidos; a contagem de favoritos pode estar incompleta.'
          : null,
    };
  },

  getNotesState() {
    const estado = readAllState();
    const ok = !estado.protegido && estado.invalidos.length === 0;

    return {
      ok,
      items: estado.items.filter(
        item => typeof item.note === 'string' && item.note.trim().length > 0
      ),
      motivo: estado.protegido
        ? 'Armazenamento de favoritos protegido ou indisponível.'
        : estado.invalidos.length
          ? 'Existem registros inválidos; a contagem de anotações pode estar incompleta.'
          : null,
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
    const id = makeId(
      bookIndex,
      chapterIndex,
      verseIndex
    );

    return (
      readAll().find(
        entry => entry.id === id
      ) || null
    );
  },

  isFavorite(
    bookIndex,
    chapterIndex,
    verseIndex
  ) {
    const item = this.get(
      bookIndex,
      chapterIndex,
      verseIndex
    );

    return !!item?.favorite;
  },

  toggleFavorite(info) {
    if (!infoValida(info)) {
      console.warn('[Favoritos] Dados do versículo inválidos; operação bloqueada.');
      return null;
    }

    const items = readAll();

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

      const user = getUser();
      const preparada = prepareDelete(id, user);
      if (!preparada) return null;

      if (!writeAll(items)) {
        rollbackPreparedDelete(id, preparada, user);
        return null;
      }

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

    const items = readAll();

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

      const user = getUser();
      const preparada = prepareDelete(id, user);
      if (!preparada) return null;

      if (!writeAll(items)) {
        rollbackPreparedDelete(id, preparada, user);
        return null;
      }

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
    const items = readAll();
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

    const user = getUser();
    const preparada = prepareDelete(id, user);
    if (!preparada) return null;

    if (!writeAll(items.filter(entry => entry.id !== id))) {
      rollbackPreparedDelete(id, preparada, user);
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
    const items = readAll();
    const id = makeId(bookIndex, chapterIndex, verseIndex);
    const item = items.find(entry => entry.id === id);

    if (!item) return false;

    item.note = '';
    item.updatedAt = new Date().toISOString();

    if (!item.favorite) {
      const user = getUser();
      const preparada = prepareDelete(id, user);
      if (!preparada) return null;

      if (!writeAll(items.filter(entry => entry.id !== id))) {
        rollbackPreparedDelete(id, preparada, user);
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
